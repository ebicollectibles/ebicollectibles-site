import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { and, asc, desc, eq, gte, inArray, isNotNull, isNull, lt, ne, notInArray, or, sql } from 'drizzle-orm'
import { getDb } from '~/lib/db/client'
import {
  affiliateContacts,
  affiliateProducts,
  affiliates,
  authEvents,
  dropnotifyAlertEvents,
  emailEvents,
  marketplaceOrderItems,
  marketplaceOrders,
  marketplaceShipmentItems,
  marketplaceShipments,
  notifyMeBlasts,
  notifyMeEvents,
  notifyMeSignups,
  orderItems,
  orderStatusEvents,
  orders,
  paymentAttempts,
  productEditEvents,
  products as productsTable,
  refundEvents,
  shipmentItems,
  shipments,
  shortLinks,
  stagedShipmentItems,
  stagedShipments,
  storeCreditBalances,
  storeCreditEvents,
  subscriberEvents,
  subscribers,
  users,
} from '~/lib/db/schema'
import { CARRIERS } from '~/lib/carriers'
import { PRODUCT_CATEGORIES, SUBCATEGORIES_BY_CATEGORY, ALL_SUBCATEGORIES, isValidGtin13, GOOGLE_CONDITIONS } from '~/lib/products'
import { buildShipmentsByOrder, computeFulfillmentStatus, groupBy, ordersWithStagedLabels, remainingQtyByItem, shipmentLinesError, stagedQtyForOrder } from '~/lib/shipments'
import { computeRefundable, customerRefundReason, isCancellationRefund, REFUND_REASON_MAX_LENGTH, validatePartialRefund } from '~/lib/refunds'
import { assertAdmin } from './admin-auth'
import { buildAffiliateDashboard } from './affiliate-dashboard'
import { adjustCommission, completedRefundTotals } from './affiliate-refunds'
import {
  sendCheckoutIssueEmail,
  sendMarketplaceShipmentEmail,
  sendNotifyMeAlertEmail,
  sendOrderCancellationEmail,
  sendPartialRefundEmail,
  sendShipmentEmail,
  sendShippingDelayEmail,
  type EmailSendResult,
} from './email'
import {
  completeSquareOrderFulfillment,
  getSquareCatalogDetails,
  getSquareCatalogImages,
  overlaySquareData,
  refundSquarePayment,
  searchMarketplaceOrders,
  searchSquareCatalogItems,
} from './square'
import { upsertSubscriber } from './subscribers'
import { trafficSourceKey } from '~/lib/traffic-source'
import { addressesUsed, computeProfileStats, countLabels, namesUsed, normalizeEmail, phonesUsed, topProducts } from '~/lib/customer-profile'

// Base object (not yet refined) so adminUpdateProduct can still .extend() it
// with originalId — z.object().refine() returns a ZodEffects, which has no
// .extend(), so the subcategory-belongs-to-category check is applied
// separately to each final shape via withSubcategoryCheck below.
const productBaseSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  category: z.enum(PRODUCT_CATEGORIES),
  subcategory: z.enum(ALL_SUBCATEGORIES as [string, ...string[]]),
  price: z.number().nonnegative(),
  compareAtPrice: z.number().nonnegative().nullable().optional(),
  stock: z.number().int().nonnegative(),
  squareVariationId: z.string().nullable().optional(),
  img: z.string().optional(),
  imgTablet: z.string().optional(),
  imgMobile: z.string().optional(),
  imgAlt: z.string().optional(),
  images: z.array(z.string()).optional().default([]),
  tags: z.array(z.string()).optional().default([]),
  bestSellingRank: z.number().int().nullable().optional(),
  newAndUpcomingRank: z.number().int().nullable().optional(),
  shopSortOrder: z.number().int().nullable().optional(),
  hideFromBestSelling: z.boolean().optional().default(false),
  hideFromNewAndUpcoming: z.boolean().optional().default(false),
  description: z.string().optional(),
  preorder: z.boolean().optional().default(false),
  shipsWithDelay: z.boolean().optional().default(false),
  restockNote: z.string().optional(),
  comingSoon: z.boolean().optional().default(false),
  hidePrice: z.boolean().optional().default(false),
  notSellable: z.boolean().optional().default(false),
  placeholder: z.string().optional(),
  published: z.boolean().optional().default(true),
  dropnotifyAlert: z.boolean().optional().default(false),
  gtin: z
    .string()
    .trim()
    .refine(isValidGtin13, 'Must be a valid 13-digit GTIN (correct check digit).')
    .nullable()
    .optional(),
  brand: z.string().trim().optional(),
  condition: z.enum(GOOGLE_CONDITIONS).nullable().optional(),
  googleProductCategory: z.string().trim().optional(),
  weightLb: z.number().positive().nullable().optional(),
  variantGroupId: z.string().trim().optional(),
  variantLabel: z.string().trim().optional(),
  variantSortOrder: z.number().int().nullable().optional(),
  hideFromShopGrid: z.boolean().optional().default(false),
})

function withSubcategoryCheck<T extends z.ZodObject<z.ZodRawShape>>(schema: T) {
  return schema.refine((data) => (SUBCATEGORIES_BY_CATEGORY[data.category as keyof typeof SUBCATEGORIES_BY_CATEGORY] as string[]).includes(data.subcategory as string), {
    message: 'Subcategory does not belong to the selected category.',
    path: ['subcategory'],
  })
}

const productSchema = withSubcategoryCheck(productBaseSchema)

export const adminListProducts = createServerFn({ method: 'GET' }).handler(async () => {
  await assertAdmin()
  const db = getDb()
  const rows = await db.select().from(productsTable).orderBy(asc(productsTable.createdAt))
  const withLiveData = await overlaySquareData(rows, { fresh: true })

  // What the Square link actually points to, right next to the product
  // it's attached on — so a wrong/stale squareVariationId (wrong item
  // picked, or copy-pasted from a different product while duplicating) is
  // obvious on sight instead of only surfacing later as a price or stock
  // mismatch a customer hits first. Best-effort: Square being unreachable
  // just means the list falls back to showing no linked-item details, same
  // as overlaySquareData's own fallback above.
  const catalogIds = withLiveData.map((p) => p.squareVariationId).filter((id): id is string => !!id)
  const catalogDetails = catalogIds.length === 0 ? {} : await getSquareCatalogDetails(catalogIds).catch(() => ({}))

  return withLiveData.map((p) => ({
    ...p,
    squareItemName: p.squareVariationId ? catalogDetails[p.squareVariationId]?.name : undefined,
    squareItemImage: p.squareVariationId ? catalogDetails[p.squareVariationId]?.imageUrl : undefined,
  }))
})

const RANK_COLUMNS = {
  bestSellingRank: productsTable.bestSellingRank,
  newAndUpcomingRank: productsTable.newAndUpcomingRank,
  shopSortOrder: productsTable.shopSortOrder,
} as const

// Saves the admin's curated Best Selling / New & Upcoming list: orderedIds
// is the *complete* membership + order of that list (Shopify-style manual
// collection, not the whole catalog) — every id gets rewritten to its
// 1-based position, and any product previously ranked for this field but
// no longer in orderedIds (removed in the admin UI) has its rank cleared
// back to null, i.e. unfeatured. A full rewrite of the set (not a
// diff/shift) is what makes "drag one item, everything between its old and
// new spot shifts" work for free.
export const adminSetProductRanks = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      field: z.enum(['bestSellingRank', 'newAndUpcomingRank', 'shopSortOrder']),
      orderedIds: z.array(z.string()),
    }),
  )
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    const column = RANK_COLUMNS[data.field]

    const clearWhere =
      data.orderedIds.length > 0
        ? and(isNotNull(column), notInArray(productsTable.id, data.orderedIds))
        : isNotNull(column)
    await db.update(productsTable).set({ [data.field]: null }).where(clearWhere)

    for (let i = 0; i < data.orderedIds.length; i++) {
      await db
        .update(productsTable)
        .set({ [data.field]: i + 1, updatedAt: new Date() })
        .where(eq(productsTable.id, data.orderedIds[i]))
    }
    return { ok: true }
  })

export const adminGetProduct = createServerFn({ method: 'GET' })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    const [row] = await db.select().from(productsTable).where(eq(productsTable.id, data.id)).limit(1)
    if (!row) return null
    const [withLiveStock] = await overlaySquareData([row], { fresh: true })

    const editHistory = await db
      .select({ field: productEditEvents.field, oldValue: productEditEvents.oldValue, newValue: productEditEvents.newValue, createdAt: productEditEvents.createdAt })
      .from(productEditEvents)
      .where(eq(productEditEvents.productId, data.id))
      .orderBy(desc(productEditEvents.createdAt))
      .limit(50)

    const dropnotifyHistory = await db
      .select({ trigger: dropnotifyAlertEvents.trigger, status: dropnotifyAlertEvents.status, errorMessage: dropnotifyAlertEvents.errorMessage, createdAt: dropnotifyAlertEvents.createdAt })
      .from(dropnotifyAlertEvents)
      .where(eq(dropnotifyAlertEvents.productId, data.id))
      .orderBy(desc(dropnotifyAlertEvents.createdAt))
      .limit(20)

    return { ...withLiveStock, editHistory, dropnotifyHistory }
  })

export const adminSearchSquareCatalog = createServerFn({ method: 'GET' })
  .validator(z.object({ query: z.string().optional() }))
  .handler(async ({ data }) => {
    await assertAdmin()
    return searchSquareCatalogItems(data.query)
  })

export const adminListVariantSiblings = createServerFn({ method: 'GET' })
  .validator(z.object({ variantGroupId: z.string(), excludeId: z.string().optional() }))
  .handler(async ({ data }) => {
    await assertAdmin()
    const groupId = data.variantGroupId.trim()
    if (!groupId) return []
    const db = getDb()
    const where = data.excludeId
      ? and(eq(productsTable.variantGroupId, groupId), sql`${productsTable.id} != ${data.excludeId}`)
      : eq(productsTable.variantGroupId, groupId)
    const rows = await db
      .select({ id: productsTable.id, name: productsTable.name, variantLabel: productsTable.variantLabel, variantSortOrder: productsTable.variantSortOrder })
      .from(productsTable)
      .where(where)
      .orderBy(asc(productsTable.variantSortOrder), asc(productsTable.name))
    return rows
  })

// One-time cleanup for product lines created before variant grouping
// existed (e.g. 30 figures each made as their own standalone product) —
// sets variantGroupId/variantLabel/variantSortOrder on many existing
// products at once from a pasted sheet, instead of 30 trips through the
// single-product edit form. Only touches those three columns — everything
// else about each product (price, images, stock, ...) is left as-is.
export const adminBulkAssignVariants = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      variantGroupId: z.string().trim().min(1),
      rows: z
        .array(
          z.object({
            id: z.string().trim().min(1),
            variantLabel: z.string().trim().optional(),
            variantSortOrder: z.number().int().nullable().optional(),
          }),
        )
        .min(1),
    }),
  )
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    const results: { id: string; ok: boolean; error?: string }[] = []
    for (const row of data.rows) {
      try {
        const updated = await db
          .update(productsTable)
          .set({
            variantGroupId: data.variantGroupId,
            variantLabel: row.variantLabel || null,
            variantSortOrder: row.variantSortOrder ?? null,
            updatedAt: new Date(),
          })
          .where(eq(productsTable.id, row.id))
          .returning({ id: productsTable.id })
        results.push(updated.length > 0 ? { id: row.id, ok: true } : { id: row.id, ok: false, error: 'No product with this ID' })
      } catch (err: any) {
        results.push({ id: row.id, ok: false, error: err?.message ?? 'Unknown error' })
      }
    }
    return { results }
  })

// '23505' = Postgres unique_violation. Drizzle wraps the real driver error
// (which has .code) inside its own DrizzleQueryError, whose own message is
// just the raw "Failed query: ...\nparams: ..." dump and which has NO .code
// of its own — the original error (and its .code) lands on .cause instead.
// Checking err?.code alone silently never matches that wrapper, so the
// friendly message below it never fires and the raw query dump surfaces to
// the admin instead — checking both levels is what actually catches it.
function isUniqueViolation(err: unknown): boolean {
  const code = (err as { code?: unknown })?.code ?? (err as { cause?: { code?: unknown } })?.cause?.code
  return code === '23505'
}

export const adminCreateProduct = createServerFn({ method: 'POST' })
  .validator(productSchema)
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    try {
      await db.insert(productsTable).values(data)
    } catch (err: any) {
      // id is the product's slug and primary key, so a unique violation
      // here only ever means someone already used it (typically from
      // cloning another product's form values and forgetting to change the
      // id). Surface that plainly instead of the raw SQL error.
      if (isUniqueViolation(err)) {
        throw new Error(`"${data.id}" is already in use by another product — choose a different ID.`)
      }
      throw err
    }
    // A brand-new product can launch already in stock and opted in — same
    // claim-based gating as a restock (see claimDropnotifyAlert in
    // discord-webhook.ts), just against a row that was only just inserted.
    // dropnotifyArmed defaults to true on insert, so this is a normal claim
    // attempt, not a special case.
    const { isDropnotifyAlertable, claimDropnotifyAlert, sendDropnotifyAlert } = await import('./discord-webhook')
    if (isDropnotifyAlertable(data) && (await claimDropnotifyAlert(db, data.id))) {
      await sendDropnotifyAlert({ id: data.id, name: data.name, price: data.price, stock: data.stock, img: data.img ?? null }, 'admin_save')
    }
    return { ok: true }
  })

const TRACKED_EDIT_FIELDS = ['price', 'compareAtPrice', 'stock'] as const

export const adminUpdateProduct = createServerFn({ method: 'POST' })
  .validator(withSubcategoryCheck(productBaseSchema.extend({ originalId: z.string() })))
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    const { originalId, ...rest } = data

    const [before] = await db.select().from(productsTable).where(eq(productsTable.id, originalId)).limit(1)

    try {
      await db
        .update(productsTable)
        .set({ ...rest, updatedAt: new Date() })
        .where(eq(productsTable.id, originalId))
    } catch (err: any) {
      // Same failure mode as adminCreateProduct — here it means the id/slug
      // was changed to one another product already uses.
      if (isUniqueViolation(err)) {
        throw new Error(`"${rest.id}" is already in use by another product — choose a different ID.`)
      }
      throw err
    }

    if (before) {
      const edits = TRACKED_EDIT_FIELDS.filter((field) => before[field] !== rest[field]).map((field) => ({
        productId: originalId,
        productName: rest.name,
        field,
        oldValue: before[field] == null ? null : String(before[field]),
        newValue: rest[field] == null ? null : String(rest[field]),
      }))
      if (edits.length > 0) await db.insert(productEditEvents).values(edits)
    }

    // Claim-gated rather than a before/after comparison — see
    // claimDropnotifyAlert in discord-webhook.ts for why. Re-arms on every
    // save that leaves the product not currently alertable, so the next
    // real restock fires again; otherwise attempts to claim, and only
    // sends if this request actually won the claim (not refired by a
    // concurrent duplicate save, and not refired by price/etc. changing on
    // an already-in-stock item). Note this only covers a restock entered
    // by hand on the product form — a seller who manages stock in Square
    // directly (not by editing stock here) is covered separately by the
    // Square inventory webhook (see handleSquareInventoryCountUpdate).
    // Targets rest.id, not originalId — the update above already renamed
    // the row to rest.id if admin changed the product's slug, so by this
    // point originalId no longer exists as a row to match against.
    const { isDropnotifyAlertable, claimDropnotifyAlert, rearmDropnotifyAlert, sendDropnotifyAlert } = await import('./discord-webhook')
    if (isDropnotifyAlertable(rest)) {
      if (await claimDropnotifyAlert(db, rest.id)) {
        await sendDropnotifyAlert({ id: rest.id, name: rest.name, price: rest.price, stock: rest.stock, img: rest.img ?? null }, 'admin_save')
      }
    } else {
      await rearmDropnotifyAlert(db, rest.id)
    }

    return { ok: true }
  })

export const adminDeleteProduct = createServerFn({ method: 'POST' })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    await db.delete(productsTable).where(eq(productsTable.id, data.id))
    return { ok: true }
  })

// Surface-level only (no items/status history/shipments/emails) — the list
// view is meant to be scannable, with everything else a click away on
// adminGetOrder. Still pulls a refund total since "this order was refunded"
// is worth flagging at a glance.
export const adminListOrders = createServerFn({ method: 'GET' }).handler(async () => {
  await assertAdmin()
  const db = getDb()
  const orderRows = await db.select().from(orders).orderBy(desc(orders.createdAt))
  const refundRows = await db
    .select({ orderId: refundEvents.orderId, amount: refundEvents.amount, status: refundEvents.status })
    .from(refundEvents)
    .where(eq(refundEvents.status, 'COMPLETED'))
  // Item names per order — just enough to filter/display "orders containing
  // this product" on the list page (e.g. picking out everyone still waiting
  // on one specific item to send a delay notice), not the full line items.
  const itemRows = await db.select({ orderId: orderItems.orderId, productName: orderItems.productName }).from(orderItems)

  const refundedByOrder = new Map<string, number>()
  for (const r of refundRows) {
    if (!r.orderId) continue
    refundedByOrder.set(r.orderId, (refundedByOrder.get(r.orderId) ?? 0) + (r.amount ?? 0))
  }
  const itemNamesByOrder = groupBy(itemRows, (i) => i.orderId)
  // Orders packed with a label saved but not yet sent (see stagedShipments
  // in schema.ts) — the "Label ready" badge and filter.
  const stagedRows = await db.select({ orderId: stagedShipments.orderId }).from(stagedShipments)
  const stagedItemRows = await db.select({ orderId: stagedShipmentItems.orderId }).from(stagedShipmentItems)
  const stagedOrderIds = ordersWithStagedLabels(stagedRows, stagedItemRows)

  return orderRows.map((order) => ({
    ...order,
    totalRefunded: refundedByOrder.get(order.id) ?? 0,
    itemNames: (itemNamesByOrder.get(order.id) ?? []).map((i) => i.productName),
    hasStagedLabel: stagedOrderIds.has(order.id),
  }))
})

export const adminSendDelayNotice = createServerFn({ method: 'POST' })
  .validator(z.object({ orderIds: z.array(z.string()).min(1), message: z.string().trim().min(1) }))
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()

    const orderRows = await db.select().from(orders).where(inArray(orders.id, data.orderIds))
    const itemRows = await db.select().from(orderItems).where(inArray(orderItems.orderId, data.orderIds))
    const itemsByOrder = groupBy(itemRows, (i) => i.orderId)

    const results: { orderId: string; orderNo: number; status: EmailSendResult['status'] }[] = []
    for (const order of orderRows) {
      const items = (itemsByOrder.get(order.id) ?? []).map((i) => ({
        productName: i.productName,
        qty: i.qty,
        unitPrice: i.unitPrice,
        img: i.img,
      }))
      let sendResult: EmailSendResult
      try {
        sendResult = await sendShippingDelayEmail({
          orderNo: order.orderNo,
          orderId: order.id,
          email: order.email,
          firstName: order.firstName,
          message: data.message,
          items,
        })
      } catch (err) {
        console.error(`Failed to send delay email for order ${order.orderNo}:`, err)
        sendResult = { status: 'failed', error: err instanceof Error ? err.message : String(err) }
      }
      await db.insert(emailEvents).values({
        orderId: order.id,
        email: order.email,
        type: 'shipping_delay',
        status: sendResult.status,
        errorMessage: sendResult.error ?? null,
        resendId: sendResult.resendId ?? null,
      })
      results.push({ orderId: order.id, orderNo: order.orderNo, status: sendResult.status })
    }

    return { results }
  })

// Sends the real content (a real order's items, the message as typed) to
// one address of the admin's choosing instead of the customer on file —
// lets admin see exactly what's about to go out before committing to the
// real send. Deliberately not logged to email_events (it's not a
// customer-facing send) and doesn't touch fulfillment/order state.
export const adminSendDelayNoticeTest = createServerFn({ method: 'POST' })
  .validator(z.object({ orderId: z.string(), message: z.string().trim().min(1), testEmail: z.string().trim().email() }))
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()

    const [order] = await db.select().from(orders).where(eq(orders.id, data.orderId)).limit(1)
    if (!order) throw new Error('Order not found.')
    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, data.orderId))

    const sendResult = await sendShippingDelayEmail({
      orderNo: order.orderNo,
      orderId: order.id,
      email: data.testEmail,
      firstName: order.firstName,
      message: data.message,
      items: items.map((i) => ({ productName: i.productName, qty: i.qty, unitPrice: i.unitPrice, img: i.img })),
    })

    return { result: sendResult }
  })

export const adminGetOrder = createServerFn({ method: 'GET' })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    const [order] = await db.select().from(orders).where(eq(orders.id, data.id)).limit(1)
    if (!order) return null

    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, data.id))
    const statusHistory = await db
      .select({ status: orderStatusEvents.status, createdAt: orderStatusEvents.createdAt })
      .from(orderStatusEvents)
      .where(eq(orderStatusEvents.orderId, data.id))
      .orderBy(asc(orderStatusEvents.createdAt))
    const refunds = await db
      .select({
        id: refundEvents.id,
        squareRefundId: refundEvents.squareRefundId,
        amount: refundEvents.amount,
        status: refundEvents.status,
        reason: refundEvents.reason,
        createdAt: refundEvents.createdAt,
      })
      .from(refundEvents)
      .where(eq(refundEvents.orderId, data.id))
      .orderBy(desc(refundEvents.createdAt))
    const emails = await db
      .select({
        type: emailEvents.type,
        status: emailEvents.status,
        errorMessage: emailEvents.errorMessage,
        refundEventId: emailEvents.refundEventId,
        email: emailEvents.email,
        createdAt: emailEvents.createdAt,
      })
      .from(emailEvents)
      .where(eq(emailEvents.orderId, data.id))
      .orderBy(asc(emailEvents.createdAt))
    const shipmentRows = await db.select().from(shipments).where(eq(shipments.orderId, data.id)).orderBy(asc(shipments.createdAt))
    const shipmentIds = shipmentRows.map((s) => s.id)
    const shipmentItemRows = shipmentIds.length === 0 ? [] : await db.select().from(shipmentItems).where(inArray(shipmentItems.shipmentId, shipmentIds))

    const itemById = new Map(items.map((i) => [i.id, i]))
    const orderShipments = buildShipmentsByOrder(shipmentRows, shipmentItemRows, itemById).get(data.id) ?? []

    let affiliate: { code: string; name: string } | null = null
    if (order.affiliateId) {
      const [row] = await db.select({ code: affiliates.code, name: affiliates.name }).from(affiliates).where(eq(affiliates.id, order.affiliateId)).limit(1)
      affiliate = row ?? null
    }

    // If the shopper chose "wait and ship together" at checkout (see
    // combineWithOrderId in schema.ts), surface which order this one is
    // waiting on...
    let combineWithOrder: { id: string; orderNo: number; fulfillmentStatus: string } | null = null
    if (order.combineWithOrderId) {
      const [anchor] = await db
        .select({ id: orders.id, orderNo: orders.orderNo, fulfillmentStatus: orders.fulfillmentStatus })
        .from(orders)
        .where(eq(orders.id, order.combineWithOrderId))
        .limit(1)
      combineWithOrder = anchor ?? null
    }

    // ...and the reverse: any order(s) waiting on THIS one, with enough
    // (items + their own shipments) for the ship form to let admin include
    // any or all of them in the same shipment action — see
    // adminCreateShipment's combined param. Excludes anything already fully shipped or
    // cancelled independently of this flow — nothing left there worth
    // offering to combine. combineWithOrderId itself is left untouched in
    // that case (it's a historical record of why shipping was waived, not
    // a live pointer that needs clearing).
    const waitingRows = await db
      .select()
      .from(orders)
      .where(and(eq(orders.combineWithOrderId, data.id), notInArray(orders.fulfillmentStatus, ['shipped', 'cancelled'])))
    const waitingOnThis = await Promise.all(
      waitingRows.map(async (w) => {
        const wItems = await db.select().from(orderItems).where(eq(orderItems.orderId, w.id))
        const wShipmentRows = await db.select().from(shipments).where(eq(shipments.orderId, w.id)).orderBy(asc(shipments.createdAt))
        const wShipmentIds = wShipmentRows.map((s) => s.id)
        const wShipmentItemRows = wShipmentIds.length === 0 ? [] : await db.select().from(shipmentItems).where(inArray(shipmentItems.shipmentId, wShipmentIds))
        const wItemById = new Map(wItems.map((i) => [i.id, i]))
        const wShipments = buildShipmentsByOrder(wShipmentRows, wShipmentItemRows, wItemById).get(w.id) ?? []
        return { id: w.id, orderNo: w.orderNo, fulfillmentStatus: w.fulfillmentStatus, items: wItems, shipments: wShipments }
      }),
    )

    const { stagedShipments: orderStagedShipments, stagedElsewhere } = await loadStagedShipmentsForOrder(db, data.id)

    return {
      ...order,
      items,
      statusHistory,
      refunds,
      emails,
      shipments: orderShipments,
      stagedShipments: orderStagedShipments,
      stagedElsewhere,
      affiliate,
      combineWithOrder,
      waitingOnThis,
    }
  })

// Staged labels saved on this order's page (with every line they cover,
// including combined orders'), plus any saved on another order's page that
// also cover some of this order's items — shown as a pointer to that order.
async function loadStagedShipmentsForOrder(db: ReturnType<typeof getDb>, orderId: string) {
  const ownRows = await db.select().from(stagedShipments).where(eq(stagedShipments.orderId, orderId)).orderBy(asc(stagedShipments.createdAt))
  const coveringItemRows = await db.select().from(stagedShipmentItems).where(eq(stagedShipmentItems.orderId, orderId))
  const ownIds = ownRows.map((r) => r.id)
  const otherIds = [...new Set(coveringItemRows.map((r) => r.stagedShipmentId))].filter((id) => !ownIds.includes(id))
  const otherRows = otherIds.length === 0 ? [] : await db.select().from(stagedShipments).where(inArray(stagedShipments.id, otherIds))
  const ownItemRows = ownIds.length === 0 ? [] : await db.select().from(stagedShipmentItems).where(inArray(stagedShipmentItems.stagedShipmentId, ownIds))

  const orderIds = [...new Set([...ownItemRows.map((r) => r.orderId), ...otherRows.map((r) => r.orderId)])]
  const orderNoRows = orderIds.length === 0 ? [] : await db.select({ id: orders.id, orderNo: orders.orderNo }).from(orders).where(inArray(orders.id, orderIds))
  const orderNoById = new Map(orderNoRows.map((o) => [o.id, o.orderNo]))
  const itemIds = [...new Set(ownItemRows.map((r) => r.orderItemId))]
  const itemRows = itemIds.length === 0 ? [] : await db.select({ id: orderItems.id, productName: orderItems.productName }).from(orderItems).where(inArray(orderItems.id, itemIds))
  const nameById = new Map(itemRows.map((i) => [i.id, i.productName]))
  const itemsByStaged = groupBy(ownItemRows, (r) => r.stagedShipmentId)

  return {
    stagedShipments: ownRows.map((r) => ({
      id: r.id,
      carrier: r.carrier,
      trackingNumber: r.trackingNumber,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
      items: (itemsByStaged.get(r.id) ?? []).map((i) => ({
        orderId: i.orderId,
        orderNo: orderNoById.get(i.orderId) ?? null,
        orderItemId: i.orderItemId,
        qty: i.qty,
        productName: nameById.get(i.orderItemId) ?? 'Unknown item',
      })),
    })),
    stagedElsewhere: otherRows.map((r) => ({
      id: r.id,
      orderId: r.orderId,
      orderNo: orderNoById.get(r.orderId) ?? null,
      carrier: r.carrier,
      trackingNumber: r.trackingNumber,
      items: coveringItemRows.filter((i) => i.stagedShipmentId === r.id).map((i) => ({ orderItemId: i.orderItemId, qty: i.qty })),
    })),
  }
}

// Manually sets combineWithOrderId (see schema.ts) for any case the
// checkout-time flow doesn't cover — e.g. two pending orders where
// neither is a mismatched preorder/non-preorder pair, or shipping was
// waived through a path (two same-type pending preorders) that never
// recorded the link in the first place. Works in either direction
// regardless of which side is the "preorder" — the ship form only
// cares that a link exists, not why.
export const adminLinkCombineOrder = createServerFn({ method: 'POST' })
  .validator(z.object({ id: z.string(), targetOrderNo: z.number().int().positive() }))
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    const [target] = await db
      .select({ id: orders.id, orderNo: orders.orderNo, fulfillmentStatus: orders.fulfillmentStatus, combineWithOrderId: orders.combineWithOrderId })
      .from(orders)
      .where(eq(orders.orderNo, data.targetOrderNo))
      .limit(1)
    if (!target) throw new Error(`No order #EBI-${data.targetOrderNo} found.`)
    if (target.id === data.id) throw new Error("An order can't be linked to itself.")
    if (target.fulfillmentStatus === 'shipped' || target.fulfillmentStatus === 'cancelled') {
      throw new Error(`#EBI-${data.targetOrderNo} is already ${target.fulfillmentStatus} — nothing left to combine.`)
    }
    if (target.combineWithOrderId === data.id) {
      throw new Error(`#EBI-${data.targetOrderNo} already waits on this order — link it from that order's own page instead, not both ways.`)
    }
    await db.update(orders).set({ combineWithOrderId: target.id }).where(eq(orders.id, data.id))
    return { ok: true, orderNo: target.orderNo }
  })

// Clears a link made either by checkout (the shopper's own "wait and
// ship together" choice) or by adminLinkCombineOrder above — same
// field, same undo either way.
export const adminUnlinkCombineOrder = createServerFn({ method: 'POST' })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    await db.update(orders).set({ combineWithOrderId: null }).where(eq(orders.id, data.id))
    return { ok: true }
  })

// "shipped" and "partially_shipped" are never set directly — they're always
// derived from recorded shipments (see adminCreateShipment). Admin can only
// force a cancel or revert to pending here.
export const adminUpdateOrderStatus = createServerFn({ method: 'POST' })
  .validator(z.object({ orderId: z.string(), status: z.enum(['pending', 'cancelled']) }))
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    await db.update(orders).set({ fulfillmentStatus: data.status }).where(eq(orders.id, data.orderId))
    await db.insert(orderStatusEvents).values({ orderId: data.orderId, status: data.status })
    return { ok: true }
  })

// Refunds the full amount actually charged to the card (total minus any
// store credit applied — same amountCharged the refund webhook itself
// computes for its own store-credit-restore check in square-webhook.ts),
// then cancels the order. Only a full refund — a partial one is rare enough,
// and risky enough to get wrong, that it stays a manual Square-dashboard
// action rather than something this button guesses an amount for.
//
// Deliberately does NOT write orders.paymentStatus or refundEvents itself —
// the refund webhook is the single source of truth for that (see
// refundSquarePayment's own comment); this just makes the request and
// reports whether Square accepted it. The order page's "Refunded $X" badge
// lags a few seconds behind, same as a refund issued from Square's own
// dashboard always has.
// 5% per refund-policy.tsx's "Cancellations" section — deducted from the
// refund to cover the non-refundable payment processing fee already
// incurred on the original charge. Waiving it has been the norm so far
// (every past cancellation through this tool was a full refund), but it's
// a real option on the policy page, not just a hypothetical — admin can
// charge it per-order instead of waiving it.
const CANCELLATION_FEE_RATE = 0.05

function computeCancellationAmounts(order: { total: number; creditApplied: number }, waiveFee: boolean) {
  const fullAmount = Math.round((order.total - order.creditApplied) * 100) / 100
  const cancellationFee = waiveFee ? 0 : Math.round(fullAmount * CANCELLATION_FEE_RATE * 100) / 100
  const amountCharged = Math.round((fullAmount - cancellationFee) * 100) / 100
  return { fullAmount, cancellationFee, amountCharged }
}

export const adminCancelAndRefundOrder = createServerFn({ method: 'POST' })
  .validator(z.object({ orderId: z.string(), waiveFee: z.boolean() }))
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    const [order] = await db.select().from(orders).where(eq(orders.id, data.orderId)).limit(1)
    if (!order) throw new Error('Order not found.')
    if (order.fulfillmentStatus === 'cancelled') throw new Error('This order is already cancelled.')

    // Atomically claims the cancellation before touching Square — the WHERE
    // clause only matches a row that isn't already 'cancelled', and Postgres
    // serializes concurrent UPDATEs on the same row, so if two cancel
    // requests land for this order at once (an admin double-click, or two
    // tabs), only one of them actually flips the status and the other gets
    // zero rows back here and bails out instead of issuing a second refund.
    // The plain read above is just an early, friendlier error for the
    // common case; this is the real guard. If the refund below then fails,
    // the status is reverted so the claim doesn't leave the order stuck
    // "cancelled" without ever having been refunded.
    const [claimed] = await db
      .update(orders)
      .set({ fulfillmentStatus: 'cancelled' })
      .where(and(eq(orders.id, data.orderId), ne(orders.fulfillmentStatus, 'cancelled')))
      .returning({ id: orders.id })
    if (!claimed) throw new Error('This order is already cancelled.')

    const { cancellationFee, amountCharged } = computeCancellationAmounts(order, data.waiveFee)
    let refunded = false

    // No Square payment to reverse — a test-mode order (SQUARE_ACCESS_TOKEN
    // unset when it was placed) or one fully covered by store credit.
    // Nothing to refund; still proceed with cancelling it below.
    if (order.squarePaymentId && amountCharged > 0) {
      const result = await refundSquarePayment({
        squarePaymentId: order.squarePaymentId,
        amount: amountCharged,
        orderNo: order.orderNo,
        reason: cancellationFee > 0 ? `Order #EBI-${order.orderNo} cancelled by admin, 5% cancellation fee withheld` : `Order #EBI-${order.orderNo} cancelled by admin`,
      })
      if (result.status === 'failed') {
        await db.update(orders).set({ fulfillmentStatus: order.fulfillmentStatus }).where(eq(orders.id, data.orderId))
        throw new Error(`${result.error || 'Refund failed.'} Order was NOT cancelled — fix the payment issue and try again.`)
      }
      refunded = true
    }

    await db.insert(orderStatusEvents).values({ orderId: data.orderId, status: 'cancelled' })

    // The Square refund webhook (square-webhook.ts) auto-restores store
    // credit on its own, but only for what it considers a FULL refund of
    // order.total - order.creditApplied — true exactly when refunded is
    // true and no cancellation fee was withheld. A fee-withheld refund
    // sends Square less than that, so the webhook's check never fires; and
    // an order with no Square payment to reverse at all (test-mode, or
    // fully covered by store credit) never triggers the webhook in the
    // first place. Both cases are handled here instead — this condition and
    // the webhook's are complementary by construction, so there's no risk
    // of restoring the same credit twice.
    let creditRestored = 0
    if (order.userId && order.creditApplied > 0 && !(refunded && cancellationFee === 0)) {
      creditRestored = order.creditApplied
      await db
        .insert(storeCreditBalances)
        .values({ userId: order.userId, balance: creditRestored })
        .onConflictDoUpdate({
          target: storeCreditBalances.userId,
          set: { balance: sql`${storeCreditBalances.balance} + ${creditRestored}`, updatedAt: new Date() },
        })
      await db.insert(storeCreditEvents).values({
        userId: order.userId,
        type: 'reversed',
        amount: creditRestored,
        orderId: order.id,
        reason: 'Order cancelled',
      })
    }

    // Best-effort, same contract as the shipment email above — a failed/
    // skipped send shouldn't undo the cancellation or the refund that
    // already went through.
    try {
      const allItems = await db.select().from(orderItems).where(eq(orderItems.orderId, data.orderId))
      const sendResult = await sendOrderCancellationEmail({
        orderId: order.id,
        orderNo: order.orderNo,
        email: order.email,
        firstName: order.firstName,
        subtotal: order.subtotal,
        shippingCost: order.shippingCost,
        tax: order.tax,
        total: order.total,
        refundedAmount: amountCharged,
        cancellationFee,
        creditRestored,
        paymentMethodSummary: order.paymentMethodSummary,
        items: allItems.map((i) => ({ productName: i.productName, qty: i.qty, unitPrice: i.unitPrice, img: i.img })),
      })
      await db.insert(emailEvents).values({
        orderId: order.id,
        email: order.email,
        type: 'order_cancellation',
        status: sendResult.status,
        errorMessage: sendResult.error ?? null,
        resendId: sendResult.resendId ?? null,
      })
    } catch (err) {
      console.error(`Failed to send cancellation email for order ${order.orderNo}:`, err)
    }

    return { ok: true, refunded, amount: amountCharged, cancellationFee, creditRestored }
  })

// Same "never writes anything, never charges anything" contract as
// adminSendShipmentTest — sends the real cancellation email through the
// real pipeline (real items, real amounts, real fee math) to an address
// admin picks, without touching the order's status, issuing any Square
// refund, or logging an emailEvents row. Lets admin preview exactly what
// the customer would see for either the fee-waived or fee-charged version
// before actually committing to one with adminCancelAndRefundOrder.
export const adminSendCancellationEmailTest = createServerFn({ method: 'POST' })
  .validator(z.object({ orderId: z.string(), waiveFee: z.boolean(), testEmail: z.string().email() }))
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    const [order] = await db.select().from(orders).where(eq(orders.id, data.orderId)).limit(1)
    if (!order) throw new Error('Order not found.')

    const { cancellationFee, amountCharged } = computeCancellationAmounts(order, data.waiveFee)
    const allItems = await db.select().from(orderItems).where(eq(orderItems.orderId, data.orderId))

    // Mirrors adminCancelAndRefundOrder's `refunded` and creditRestored
    // logic without actually calling Square — just predicting what the real
    // cancellation would do, for this preview.
    const wouldRefund = !!order.squarePaymentId && amountCharged > 0
    const creditRestored = order.creditApplied > 0 && !(wouldRefund && cancellationFee === 0) ? order.creditApplied : 0

    const sendResult = await sendOrderCancellationEmail({
      orderId: order.id,
      orderNo: order.orderNo,
      email: data.testEmail,
      firstName: order.firstName,
      subtotal: order.subtotal,
      shippingCost: order.shippingCost,
      tax: order.tax,
      total: order.total,
      refundedAmount: amountCharged,
      creditRestored,
      cancellationFee,
      paymentMethodSummary: order.paymentMethodSummary,
      items: allItems.map((i) => ({ productName: i.productName, qty: i.qty, unitPrice: i.unitPrice, img: i.img })),
    })

    if (sendResult.status !== 'sent') throw new Error(sendResult.error || `Test send ${sendResult.status}.`)
    return { ok: true }
  })

// Refunds part of what the customer paid by card. Unlike
// adminCancelAndRefundOrder this never cancels the order or touches
// fulfillment, and it never restores store credit itself. Same contract
// with the refund webhook as the full refund: this only asks Square for the
// refund; square-webhook.ts records it in refund_events (with the reason we
// send Square, which is what the customer later sees) and the order page
// shows it once that arrives, usually within seconds.
//
// The cap is recomputed here from refund_events, never taken from the
// client. PENDING refunds count as already refunded so one that is still
// settling can't be refunded again; Square also rejects any refund past the
// payment's own remaining amount, as a second backstop. attemptId is made by
// the page each time the admin confirms, so a double-submitted request for
// one confirmation reaches Square with the same idempotency key and is the
// same refund, not two.
export const adminPartialRefundOrder = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      orderId: z.string().uuid(),
      amount: z.string().max(20),
      reason: z.string().max(REFUND_REASON_MAX_LENGTH + 50),
      attemptId: z.string().uuid(),
    }),
  )
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    const [order] = await db.select().from(orders).where(eq(orders.id, data.orderId)).limit(1)
    if (!order) throw new Error('Order not found.')
    if (!order.squarePaymentId) throw new Error('This order has no Square card payment to refund.')

    const refunds = await db
      .select({ amount: refundEvents.amount, status: refundEvents.status })
      .from(refundEvents)
      .where(eq(refundEvents.orderId, order.id))
    const { remainingCents } = computeRefundable(order, refunds)
    const checked = validatePartialRefund({ amount: data.amount, reason: data.reason, remainingCents })
    if ('error' in checked) throw new Error(checked.error)

    const result = await refundSquarePayment({
      squarePaymentId: order.squarePaymentId,
      amount: checked.cents / 100,
      orderNo: order.orderNo,
      reason: checked.reason,
      idempotencyKey: `prf${order.orderNo}-${data.attemptId.replace(/-/g, '')}`.slice(0, 45),
    })
    if (result.status === 'failed') throw new Error(result.error || 'Refund failed.')

    return { ok: true, amountCents: checked.cents, squareRefundId: result.squareRefundId ?? null, refundStatus: result.refundStatus ?? null }
  })

async function loadPartialRefundEmail(db: ReturnType<typeof getDb>, orderId: string, refundEventId: string) {
  const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1)
  if (!order) throw new Error('Order not found.')
  const [refund] = await db
    .select()
    .from(refundEvents)
    .where(and(eq(refundEvents.id, refundEventId), eq(refundEvents.orderId, orderId)))
    .limit(1)
  if (!refund) throw new Error('Refund not found on this order.')
  if (refund.status !== 'COMPLETED' || refund.amount == null) throw new Error("This refund hasn't completed in Square yet.")
  if (isCancellationRefund(refund.reason)) throw new Error('This refund came from Cancel & refund, which already sends the cancellation email.')
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, orderId))
  return {
    order,
    refund,
    emailData: {
      orderId: order.id,
      orderNo: order.orderNo,
      firstName: order.firstName,
      amount: refund.amount,
      reason: customerRefundReason(refund.reason),
      paymentMethodSummary: order.paymentMethodSummary,
      items: items.map((i) => ({ productName: i.productName, qty: i.qty, unitPrice: i.unitPrice, img: i.img })),
    },
  }
}

// Sends the partial refund email for one completed refund to the order's
// email. Only from the admin's button, never automatic. Logged to
// email_events with the refund's id so the page can show it was sent and
// when; sending again is allowed (the page asks first).
export const adminSendPartialRefundEmail = createServerFn({ method: 'POST' })
  .validator(z.object({ orderId: z.string().uuid(), refundEventId: z.string().uuid() }))
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    const { order, refund, emailData } = await loadPartialRefundEmail(db, data.orderId, data.refundEventId)
    if (!order.email) throw new Error('This order has no email address.')

    const sendResult = await sendPartialRefundEmail({ ...emailData, email: order.email })
    await db.insert(emailEvents).values({
      orderId: order.id,
      email: order.email,
      type: 'partial_refund',
      status: sendResult.status,
      errorMessage: sendResult.error ?? null,
      resendId: sendResult.resendId ?? null,
      refundEventId: refund.id,
    })
    if (sendResult.status !== 'sent') throw new Error(sendResult.error || `Send ${sendResult.status}.`)
    return { ok: true }
  })

// Same email to an address the admin types in, for checking it first.
// Logs nothing and changes nothing.
export const adminSendPartialRefundEmailTest = createServerFn({ method: 'POST' })
  .validator(z.object({ orderId: z.string().uuid(), refundEventId: z.string().uuid(), testEmail: z.string().email() }))
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    const { emailData } = await loadPartialRefundEmail(db, data.orderId, data.refundEventId)
    const sendResult = await sendPartialRefundEmail({ ...emailData, email: data.testEmail })
    if (sendResult.status !== 'sent') throw new Error(sendResult.error || `Test send ${sendResult.status}.`)
    return { ok: true }
  })

// Factored out of adminCreateShipment so the same per-order sequence (record
// the shipment, recompute fulfillment status, email the customer, sync
// Square) can run for a "combined" held order too, without duplicating any
// of it — see combinedOrderId below.
async function shipOneOrder(
  db: ReturnType<typeof getDb>,
  orderId: string,
  carrier: string | null,
  trackingNumber: string | null,
  items: Array<{ orderItemId: string; qty: number }>,
) {
  const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1)
  if (!order) throw new Error('Order not found.')

  const allItems = await db.select().from(orderItems).where(eq(orderItems.orderId, orderId))
  const itemById = new Map(allItems.map((i) => [i.id, i]))

  const priorShipments = await db.select({ id: shipments.id }).from(shipments).where(eq(shipments.orderId, orderId))
  const priorShipmentIds = priorShipments.map((s) => s.id)
  const priorShipmentItemRows =
    priorShipmentIds.length === 0 ? [] : await db.select().from(shipmentItems).where(inArray(shipmentItems.shipmentId, priorShipmentIds))
  const priorShippedItems = priorShipmentItemRows.map((si) => ({ orderItemId: si.orderItemId, qty: si.qty }))

  const remaining = remainingQtyByItem(allItems, priorShippedItems)
  for (const line of items) {
    const item = itemById.get(line.orderItemId)
    if (!item) throw new Error('One of the selected items does not belong to this order.')
    const available = remaining.get(line.orderItemId) ?? 0
    if (line.qty > available) throw new Error(`Only ${available} of "${item.productName}" remain to be shipped.`)
  }

  const [shipment] = await db.insert(shipments).values({ orderId, carrier, trackingNumber }).returning()
  await db.insert(shipmentItems).values(items.map((line) => ({ shipmentId: shipment.id, orderItemId: line.orderItemId, qty: line.qty })))

  const newStatus = computeFulfillmentStatus(allItems, [...priorShippedItems, ...items])
  await db.update(orders).set({ fulfillmentStatus: newStatus }).where(eq(orders.id, orderId))
  await db.insert(orderStatusEvents).values({ orderId, status: newStatus })

  // Best-effort: email the customer about this specific shipment — only
  // the items/quantities actually in it, not the whole order — since a
  // failed/skipped send shouldn't block the shipment record itself.
  try {
    const shippedLines = items.map((line) => {
      const item = itemById.get(line.orderItemId)!
      return { productName: item.productName, qty: line.qty, unitPrice: item.unitPrice, img: item.img }
    })
    const sendResult = await sendShipmentEmail({
      orderId: order.id,
      orderNo: order.orderNo,
      email: order.email,
      firstName: order.firstName,
      lastName: order.lastName,
      street: order.street,
      apartment: order.apartment,
      city: order.city,
      state: order.state,
      zip: order.zip,
      carrier,
      trackingNumber,
      isFinalShipment: newStatus === 'shipped',
      items: shippedLines,
    })
    await db.insert(emailEvents).values({
      orderId: order.id,
      email: order.email,
      type: 'shipment_notice',
      status: sendResult.status,
      errorMessage: sendResult.error ?? null,
      resendId: sendResult.resendId ?? null,
    })
  } catch (err) {
    console.error(`Failed to send shipment email for order ${order.orderNo}:`, err)
  }

  // Best-effort: tell Square this order actually shipped, so its
  // dashboard doesn't just sit at whatever state checkout left it in.
  // Only once the order is fully shipped (not on a partial shipment) —
  // the one fulfillment attached at checkout covers the whole order, not
  // per-line-item, so completing it early would misrepresent an order
  // that still has items left to go out.
  if (newStatus === 'shipped' && order.squareOrderId) {
    try {
      const result = await completeSquareOrderFulfillment({ squareOrderId: order.squareOrderId, trackingNumber, carrier })
      if ('error' in result) console.error(`Failed to sync shipped status to Square for order ${order.orderNo}:`, result.error)
    } catch (err) {
      console.error(`Failed to sync shipped status to Square for order ${order.orderNo}:`, err)
    }
  }

  return newStatus
}

export const adminCreateShipment = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      orderId: z.string(),
      carrier: z.enum(CARRIERS).nullable().optional(),
      trackingNumber: z.string().trim().nullable().optional(),
      items: z.array(z.object({ orderItemId: z.string(), qty: z.number().int().positive() })).min(1),
      // Any number of held "wait and ship together" orders (see
      // combineWithOrderId in schema.ts) to ship in this same action, same
      // carrier/tracking — so admin doesn't have to open each one's ship
      // form separately the moment their anchor order actually ships. An
      // anchor can have more than one order waiting on it at once (e.g. two
      // separate later orders both held for the same pre-order), so this is
      // a list, not a single id — each entry still becomes a completely
      // independent shipment record under the hood (orders have their own
      // shipments table rows regardless), just created together in one
      // submit.
      combined: z
        .array(
          z.object({
            orderId: z.string(),
            items: z.array(z.object({ orderItemId: z.string(), qty: z.number().int().positive() })).min(1),
          }),
        )
        .optional(),
    }),
  )
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    return shipOrders(db, {
      orderId: data.orderId,
      carrier: data.carrier || null,
      trackingNumber: data.trackingNumber || null,
      items: data.items,
      combined: data.combined ?? [],
    })
  })

// The body of adminCreateShipment — the primary order, then each combined
// "ship together" order — shared with adminSendStagedShipment so a staged
// label goes out through exactly the same steps (shipment record, status,
// shipped email, Square sync).
async function shipOrders(
  db: ReturnType<typeof getDb>,
  data: {
    orderId: string
    carrier: string | null
    trackingNumber: string | null
    items: Array<{ orderItemId: string; qty: number }>
    combined: Array<{ orderId: string; items: Array<{ orderItemId: string; qty: number }> }>
  },
) {
  const newStatus = await shipOneOrder(db, data.orderId, data.carrier, data.trackingNumber, data.items)

  const combinedStatuses: Array<{ orderId: string; status: 'pending' | 'partially_shipped' | 'shipped' }> = []
  for (const c of data.combined) {
    const status = await shipOneOrder(db, c.orderId, data.carrier, data.trackingNumber, c.items)
    combinedStatuses.push({ orderId: c.orderId, status })
  }

  return { ok: true, status: newStatus, combinedStatuses }
}

// ---- Staged shipments ("label ready, not sent") ----
// See stagedShipments in schema.ts. Saving one never touches the order's
// fulfillment status, never writes a shipments row and never emails anyone;
// only adminSendStagedShipment does, by handing the saved label to the
// same shipOrders flow the ship form's "Confirm shipment" uses.

const shipmentLinesSchema = z.array(z.object({ orderItemId: z.string(), qty: z.number().int().positive() }))

// Shipped (and, when countStaged, other staged) quantities for one order,
// for validating new lines.
async function takenQtyForOrder(db: ReturnType<typeof getDb>, orderId: string, excludeStagedShipmentId: string, countStaged: boolean) {
  const shipmentRows = await db.select({ id: shipments.id }).from(shipments).where(eq(shipments.orderId, orderId))
  const shipmentIds = shipmentRows.map((s) => s.id)
  const shippedRows = shipmentIds.length === 0 ? [] : await db.select().from(shipmentItems).where(inArray(shipmentItems.shipmentId, shipmentIds))
  const stagedRows = countStaged ? await db.select().from(stagedShipmentItems).where(eq(stagedShipmentItems.orderId, orderId)) : []
  return [
    ...shippedRows.map((si) => ({ orderItemId: si.orderItemId, qty: si.qty })),
    ...stagedQtyForOrder(stagedRows, orderId, excludeStagedShipmentId),
  ]
}

async function assertShipmentLines(
  db: ReturnType<typeof getDb>,
  orderId: string,
  lines: Array<{ orderItemId: string; qty: number }>,
  opts: { excludeStagedShipmentId: string | null; countStaged: boolean },
) {
  const [order] = await db.select({ orderNo: orders.orderNo, fulfillmentStatus: orders.fulfillmentStatus }).from(orders).where(eq(orders.id, orderId)).limit(1)
  if (!order) throw new Error('Order not found.')
  if (order.fulfillmentStatus === 'cancelled') throw new Error(`#EBI-${order.orderNo} is cancelled.`)
  const allItems = await db.select({ id: orderItems.id, qty: orderItems.qty, productName: orderItems.productName }).from(orderItems).where(eq(orderItems.orderId, orderId))
  const taken = await takenQtyForOrder(db, orderId, opts.excludeStagedShipmentId ?? '', opts.countStaged)
  const error = shipmentLinesError(allItems, taken, lines)
  if (error) throw new Error(`#EBI-${order.orderNo}: ${error}`)
}

export const adminSaveStagedShipment = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      // Set when editing an existing staged label; omitted to save a new one.
      stagedShipmentId: z.string().uuid().nullable().optional(),
      orderId: z.string(),
      carrier: z.enum(CARRIERS).nullable().optional(),
      trackingNumber: z.string().trim().max(100).nullable().optional(),
      items: shipmentLinesSchema.min(1),
      combined: z.array(z.object({ orderId: z.string(), items: shipmentLinesSchema.min(1) })).optional(),
    }),
  )
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    const editingId = data.stagedShipmentId ?? null

    if (editingId) {
      const [existing] = await db.select().from(stagedShipments).where(eq(stagedShipments.id, editingId)).limit(1)
      if (!existing) throw new Error('That saved label no longer exists — it may have been sent or deleted already.')
      if (existing.orderId !== data.orderId) throw new Error('That saved label belongs to a different order.')
    }

    const combined = (data.combined ?? []).filter((c) => c.orderId !== data.orderId)
    const checkOpts = { excludeStagedShipmentId: editingId, countStaged: true }
    await assertShipmentLines(db, data.orderId, data.items, checkOpts)
    for (const c of combined) await assertShipmentLines(db, c.orderId, c.items, checkOpts)

    const values = { carrier: data.carrier || null, trackingNumber: data.trackingNumber?.trim() || null }
    let id: string
    if (editingId) {
      await db.update(stagedShipments).set({ ...values, updatedAt: new Date() }).where(eq(stagedShipments.id, editingId))
      await db.delete(stagedShipmentItems).where(eq(stagedShipmentItems.stagedShipmentId, editingId))
      id = editingId
    } else {
      const [row] = await db.insert(stagedShipments).values({ orderId: data.orderId, ...values }).returning({ id: stagedShipments.id })
      id = row.id
    }
    await db.insert(stagedShipmentItems).values([
      ...data.items.map((l) => ({ stagedShipmentId: id, orderId: data.orderId, orderItemId: l.orderItemId, qty: l.qty })),
      ...combined.flatMap((c) => c.items.map((l) => ({ stagedShipmentId: id, orderId: c.orderId, orderItemId: l.orderItemId, qty: l.qty }))),
    ])
    return { ok: true, id }
  })

export const adminDeleteStagedShipment = createServerFn({ method: 'POST' })
  .validator(z.object({ id: z.string().uuid() }))
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    await db.delete(stagedShipments).where(eq(stagedShipments.id, data.id))
    return { ok: true }
  })

// The one place a staged label actually goes out: runs the normal ship
// flow (shipOrders — shipment record, fulfillment status, the customer's
// "your order has shipped" email, Square sync) with the saved carrier,
// tracking and items, then the staged row is gone.
export const adminSendStagedShipment = createServerFn({ method: 'POST' })
  .validator(z.object({ id: z.string().uuid() }))
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    const [staged] = await db.select().from(stagedShipments).where(eq(stagedShipments.id, data.id)).limit(1)
    if (!staged) throw new Error('That saved label no longer exists — it may have been sent or deleted already.')
    const stagedItems = await db.select().from(stagedShipmentItems).where(eq(stagedShipmentItems.stagedShipmentId, staged.id))

    const linesFor = (orderId: string) => stagedItems.filter((s) => s.orderId === orderId).map((s) => ({ orderItemId: s.orderItemId, qty: s.qty }))
    const items = linesFor(staged.orderId)
    const combinedOrderIds = [...new Set(stagedItems.map((s) => s.orderId))].filter((id) => id !== staged.orderId)
    const combined = combinedOrderIds.map((orderId) => ({ orderId, items: linesFor(orderId) }))

    // Check everything up front against what's actually shipped (other
    // staged labels don't block a send) so a problem stops the send before
    // any order is marked shipped or emailed, leaving the label in place.
    const checkOpts = { excludeStagedShipmentId: staged.id, countStaged: false }
    await assertShipmentLines(db, staged.orderId, items, checkOpts)
    for (const c of combined) await assertShipmentLines(db, c.orderId, c.items, checkOpts)

    // Claim the row before shipping so a double click (or two tabs) can't
    // send the same label twice — only the request whose delete actually
    // removed it goes on.
    const claimed = await db.delete(stagedShipments).where(eq(stagedShipments.id, staged.id)).returning({ id: stagedShipments.id })
    if (claimed.length === 0) throw new Error('That label was already sent.')

    return shipOrders(db, { orderId: staged.orderId, carrier: staged.carrier, trackingNumber: staged.trackingNumber, items, combined })
  })

// Shared by adminSendShipmentTest for both the primary order and, when
// staged, its combined "ship together" order (see combineWithOrderId in
// schema.ts) — same preview-only behavior either way: nothing written,
// just the real email through the real pipeline.
async function sendTestShipmentEmailForOrder(
  db: ReturnType<typeof getDb>,
  orderId: string,
  testEmail: string,
  carrier: string | null,
  trackingNumber: string | null,
  items: Array<{ orderItemId: string; qty: number }>,
) {
  const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1)
  if (!order) throw new Error('Order not found.')

  const allItems = await db.select().from(orderItems).where(eq(orderItems.orderId, orderId))
  const itemById = new Map(allItems.map((i) => [i.id, i]))

  const priorShipments = await db.select({ id: shipments.id }).from(shipments).where(eq(shipments.orderId, orderId))
  const priorShipmentIds = priorShipments.map((s) => s.id)
  const priorShipmentItemRows =
    priorShipmentIds.length === 0 ? [] : await db.select().from(shipmentItems).where(inArray(shipmentItems.shipmentId, priorShipmentIds))
  const priorShippedItems = priorShipmentItemRows.map((si) => ({ orderItemId: si.orderItemId, qty: si.qty }))
  const isFinalShipment = computeFulfillmentStatus(allItems, [...priorShippedItems, ...items]) === 'shipped'

  const sendResult = await sendShipmentEmail({
    orderId: order.id,
    orderNo: order.orderNo,
    email: testEmail,
    firstName: order.firstName,
    lastName: order.lastName,
    street: order.street,
    apartment: order.apartment,
    city: order.city,
    state: order.state,
    zip: order.zip,
    carrier,
    trackingNumber,
    isFinalShipment,
    items: items.map((line) => {
      const item = itemById.get(line.orderItemId)
      if (!item) throw new Error('One of the selected items does not belong to this order.')
      return { productName: item.productName, qty: line.qty, unitPrice: item.unitPrice, img: item.img }
    }),
  })

  if (sendResult.status !== 'sent') throw new Error(sendResult.error || `Test send ${sendResult.status}.`)
}

// Same idea as adminSendMarketplaceShipmentTest — sends the real email
// through the real pipeline (images, formatting, and all) to an address
// admin picks, previewing whichever items/qty are currently staged in the
// ship form, but never writes anything (no shipment record, no order row
// change, no email_events row, doesn't count as "sent"). When one or more
// combined "ship together" orders are staged too (see adminCreateShipment's
// combined), sends each of their previews as well — same carrier/tracking,
// same as the real combined shipment would.
export const adminSendShipmentTest = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      orderId: z.string(),
      testEmail: z.string().email(),
      carrier: z.enum(CARRIERS).nullable().optional(),
      trackingNumber: z.string().trim().nullable().optional(),
      items: z.array(z.object({ orderItemId: z.string(), qty: z.number().int().positive() })).min(1),
      combined: z
        .array(
          z.object({
            orderId: z.string(),
            items: z.array(z.object({ orderItemId: z.string(), qty: z.number().int().positive() })).min(1),
          }),
        )
        .optional(),
    }),
  )
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    const carrier = data.carrier || null
    const trackingNumber = data.trackingNumber?.trim() || null

    await sendTestShipmentEmailForOrder(db, data.orderId, data.testEmail, carrier, trackingNumber, data.items)

    for (const c of data.combined ?? []) {
      await sendTestShipmentEmailForOrder(db, c.orderId, data.testEmail, carrier, trackingNumber, c.items)
    }

    return { ok: true }
  })

// "Recent" means recent — the old limit(30) alone let this show arbitrarily
// stale failures (anything up to the 30 most recent ever, regardless of
// age) whenever failure volume was low, permanently cluttering the top of
// the orders page. 14 days keeps it meaningful without admin needing to
// manually dismiss anything.
const PAYMENT_FAILURE_RECENT_DAYS = 14

export const adminListPaymentFailures = createServerFn({ method: 'GET' }).handler(async () => {
  await assertAdmin()
  const db = getDb()
  const since = new Date(Date.now() - PAYMENT_FAILURE_RECENT_DAYS * 24 * 60 * 60 * 1000)
  return db
    .select({ id: paymentAttempts.id, email: paymentAttempts.email, amount: paymentAttempts.amount, errorMessage: paymentAttempts.errorMessage, createdAt: paymentAttempts.createdAt })
    .from(paymentAttempts)
    .where(gte(paymentAttempts.createdAt, since))
    .orderBy(desc(paymentAttempts.createdAt))
    .limit(30)
})

// Lets admin notify someone whose checkout never became a real order (see
// "Recent payment failures" on the orders page) — there's no order row to
// hang this off, so unlike adminSendDelayNotice this takes a bare email
// address rather than orderIds. firstName is best-effort: a failed
// attempt never reaches the point where we'd know their name, so the
// email just skips the greeting when it's not given.
export const adminSendCheckoutIssueNotice = createServerFn({ method: 'POST' })
  .validator(z.object({ email: z.string().trim().email(), firstName: z.string().trim().optional(), message: z.string().trim().min(1) }))
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    const sendResult = await sendCheckoutIssueEmail({ email: data.email, firstName: data.firstName || null, message: data.message })
    await db.insert(emailEvents).values({
      orderId: null,
      email: data.email,
      type: 'checkout_issue_resolved',
      status: sendResult.status,
      errorMessage: sendResult.error ?? null,
      resendId: sendResult.resendId ?? null,
    })
    return { result: sendResult }
  })

// Same "never writes anything" contract as adminSendDelayNoticeTest — runs
// the real email through the real pipeline to an address admin picks, logs
// no emailEvents row, doesn't count as sent.
export const adminSendCheckoutIssueNoticeTest = createServerFn({ method: 'POST' })
  .validator(z.object({ testEmail: z.string().trim().email(), message: z.string().trim().min(1) }))
  .handler(async ({ data }) => {
    await assertAdmin()
    const sendResult = await sendCheckoutIssueEmail({ email: data.testEmail, firstName: null, message: data.message })
    return { result: sendResult }
  })

// For each real (non-test) checkout-issue notice actually sent, checks
// whether that email shows up again afterward — a new failed attempt
// (payment_attempts) or, better, a real order (orders). Answers "did they
// come back after I told them it was fixed" directly from what's already
// logged, rather than admin having to cross-reference two separate lists
// by hand. One extra pair of queries per notice sent — cheap at this
// volume (a handful of one-off notices, not a bulk campaign).
// "Did they come back?" only has anything useful to say about someone who
// HASN'T come back yet — once laterOrder is set below, that's a resolved
// case with nothing left to follow up on, so it's dropped from the
// returned list rather than piling up on the orders page forever (this had
// no cap at all before, so after enough checkout-issue emails sent over
// time, it had grown into a permanently-expanding block pushing the actual
// orders table further down the page every time admin visits).
// notifiedAt desc + a cap on the source query bounds the per-notice
// follow-up lookups below, even if the email volume grows a lot.
export const adminListCheckoutIssueFollowups = createServerFn({ method: 'GET' }).handler(async () => {
  await assertAdmin()
  const db = getDb()

  const notices = await db
    .select({ email: emailEvents.email, notifiedAt: emailEvents.createdAt })
    .from(emailEvents)
    .where(and(eq(emailEvents.type, 'checkout_issue_resolved'), eq(emailEvents.status, 'sent'), isNotNull(emailEvents.email)))
    .orderBy(desc(emailEvents.createdAt))
    .limit(50)

  const results: {
    email: string
    notifiedAt: Date
    laterFailure: { createdAt: Date; amount: number | null; errorMessage: string | null } | null
  }[] = []

  for (const n of notices) {
    const email = n.email!
    const [laterOrder] = await db
      .select({ id: orders.id })
      .from(orders)
      .where(and(sql`lower(${orders.email}) = ${email.toLowerCase()}`, sql`${orders.createdAt} > ${n.notifiedAt}`))
      .orderBy(desc(orders.createdAt))
      .limit(1)
    if (laterOrder) continue // resolved — they came back, nothing left to follow up on

    const [laterFailure] = await db
      .select({ createdAt: paymentAttempts.createdAt, amount: paymentAttempts.amount, errorMessage: paymentAttempts.errorMessage })
      .from(paymentAttempts)
      .where(and(eq(paymentAttempts.email, email), sql`${paymentAttempts.createdAt} > ${n.notifiedAt}`))
      .orderBy(desc(paymentAttempts.createdAt))
      .limit(1)
    results.push({ email, notifiedAt: n.notifiedAt, laterFailure: laterFailure ?? null })
  }

  return results
})

export const adminListSecurityEvents = createServerFn({ method: 'GET' }).handler(async () => {
  await assertAdmin()
  const db = getDb()
  return db
    .select({
      id: authEvents.id,
      type: authEvents.type,
      email: authEvents.email,
      ipAddress: authEvents.ipAddress,
      asOrganization: authEvents.asOrganization,
      country: authEvents.country,
      createdAt: authEvents.createdAt,
    })
    .from(authEvents)
    .orderBy(desc(authEvents.createdAt))
    .limit(100)
})

export const adminListCustomers = createServerFn({ method: 'GET' }).handler(async () => {
  await assertAdmin()
  const db = getDb()
  const customerRows = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      hasPassword: sql<boolean>`${users.passwordHash} is not null`,
      hasGoogle: sql<boolean>`${users.googleId} is not null`,
      lastLoginAt: users.lastLoginAt,
      createdAt: users.createdAt,
    })
    .from(users)
    .orderBy(desc(users.createdAt))

  const counts = await db
    .select({ userId: orders.userId, count: sql<number>`count(*)::int` })
    .from(orders)
    .where(sql`${orders.userId} is not null`)
    .groupBy(orders.userId)
  const countByUser = new Map(counts.map((c) => [c.userId, c.count]))

  const balances = await db.select({ userId: storeCreditBalances.userId, balance: storeCreditBalances.balance }).from(storeCreditBalances)
  const balanceByUser = new Map(balances.map((b) => [b.userId, b.balance]))

  return customerRows.map((c) => ({ ...c, orderCount: countByUser.get(c.id) ?? 0, creditBalance: balanceByUser.get(c.id) ?? 0 }))
})

export const adminListSubscribers = createServerFn({ method: 'GET' }).handler(async () => {
  await assertAdmin()
  const db = getDb()
  return db
    .select({
      id: subscribers.id,
      email: subscribers.email,
      firstName: subscribers.firstName,
      source: subscribers.source,
      subscribedAt: subscribers.subscribedAt,
      unsubscribedAt: subscribers.unsubscribedAt,
      createdAt: subscribers.createdAt,
    })
    .from(subscribers)
    .orderBy(desc(subscribers.subscribedAt))
})

// Full subscribe/unsubscribe/resubscribe history across every email — this
// is what answers "did they leave and come back, and when," not just the
// current state adminListSubscribers returns.
export const adminListSubscriberEvents = createServerFn({ method: 'GET' }).handler(async () => {
  await assertAdmin()
  const db = getDb()
  return db
    .select({ id: subscriberEvents.id, email: subscriberEvents.email, type: subscriberEvents.type, source: subscriberEvents.source, utmCampaign: subscriberEvents.utmCampaign, createdAt: subscriberEvents.createdAt })
    .from(subscriberEvents)
    .orderBy(desc(subscriberEvents.createdAt))
})

export const adminUnsubscribe = createServerFn({ method: 'POST' })
  .validator(z.object({ email: z.string() }))
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    const [row] = await db
      .update(subscribers)
      .set({ unsubscribedAt: sql`now()` })
      .where(and(eq(subscribers.email, data.email), isNull(subscribers.unsubscribedAt)))
      .returning({ id: subscribers.id })
    if (row) {
      await db.insert(subscriberEvents).values({ email: data.email, type: 'unsubscribed', source: null })
    }
    return { ok: true }
  })

export const adminResubscribe = createServerFn({ method: 'POST' })
  .validator(z.object({ email: z.string() }))
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    await upsertSubscriber(db, data.email, 'admin')
    return { ok: true }
  })

export const adminGetCustomer = createServerFn({ method: 'GET' })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    const [customer] = await db
      .select({
        id: users.id,
        email: users.email,
        name: users.name,
        hasPassword: sql<boolean>`${users.passwordHash} is not null`,
        hasGoogle: sql<boolean>`${users.googleId} is not null`,
        lastLoginAt: users.lastLoginAt,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, data.id))
      .limit(1)
    if (!customer) return null

    const authEventRows = await db
      .select({
        type: authEvents.type,
        createdAt: authEvents.createdAt,
        ipAddress: authEvents.ipAddress,
        asOrganization: authEvents.asOrganization,
        country: authEvents.country,
      })
      .from(authEvents)
      .where(eq(authEvents.userId, data.id))
      .orderBy(desc(authEvents.createdAt))
      .limit(50)

    const failedPayments = await db
      .select({ amount: paymentAttempts.amount, errorMessage: paymentAttempts.errorMessage, createdAt: paymentAttempts.createdAt })
      .from(paymentAttempts)
      .where(or(eq(paymentAttempts.userId, data.id), eq(paymentAttempts.email, customer.email)))
      .orderBy(desc(paymentAttempts.createdAt))
      .limit(50)

    const events = [
      ...authEventRows.map((e) => ({
        type: e.type,
        createdAt: e.createdAt,
        detail: [e.ipAddress, e.asOrganization, e.country].filter(Boolean).join(' · ') || null,
      })),
      ...failedPayments.map((p) => ({ type: 'payment_failed', createdAt: p.createdAt, detail: p.errorMessage })),
    ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())

    const orderRows = await db.select().from(orders).where(eq(orders.userId, data.id)).orderBy(desc(orders.createdAt))
    const orderIds = orderRows.map((o) => o.id)
    const itemRows = orderIds.length === 0 ? [] : await db.select().from(orderItems).where(inArray(orderItems.orderId, orderIds))
    const statusRows =
      orderIds.length === 0
        ? []
        : await db
            .select({ orderId: orderStatusEvents.orderId, status: orderStatusEvents.status, createdAt: orderStatusEvents.createdAt })
            .from(orderStatusEvents)
            .where(inArray(orderStatusEvents.orderId, orderIds))
            .orderBy(asc(orderStatusEvents.createdAt))
    const emailRows =
      orderIds.length === 0
        ? []
        : await db
            .select({ orderId: emailEvents.orderId, type: emailEvents.type, status: emailEvents.status, errorMessage: emailEvents.errorMessage, createdAt: emailEvents.createdAt })
            .from(emailEvents)
            .where(inArray(emailEvents.orderId, orderIds))
            .orderBy(asc(emailEvents.createdAt))
    const shipmentRows = orderIds.length === 0 ? [] : await db.select().from(shipments).where(inArray(shipments.orderId, orderIds)).orderBy(asc(shipments.createdAt))
    const shipmentIds = shipmentRows.map((s) => s.id)
    const shipmentItemRows = shipmentIds.length === 0 ? [] : await db.select().from(shipmentItems).where(inArray(shipmentItems.shipmentId, shipmentIds))

    const itemsByOrder = groupBy(itemRows, (i) => i.orderId)
    const statusByOrder = groupBy(statusRows, (s) => s.orderId)
    const emailsByOrder = groupBy(emailRows.filter((e) => e.orderId), (e) => e.orderId as string)
    const itemById = new Map(itemRows.map((i) => [i.id, i]))
    const shipmentsByOrder = buildShipmentsByOrder(shipmentRows, shipmentItemRows, itemById)

    return {
      customer,
      orders: orderRows.map((order) => ({
        ...order,
        items: itemsByOrder.get(order.id) ?? [],
        statusHistory: statusByOrder.get(order.id) ?? [],
        emails: emailsByOrder.get(order.id) ?? [],
        shipments: shipmentsByOrder.get(order.id) ?? [],
      })),
      events,
    }
  })

// Customer profile keyed by email rather than account, so guest checkouts
// (no users row) get one too. Read-only. Orders match on lower(email) —
// orders_email_lower_idx covers it — plus any order placed while signed in
// to an account whose email is this one (an account order can carry a
// different contact email). The email is never logged.
export const adminGetCustomerByEmail = createServerFn({ method: 'GET' })
  .validator(z.object({ email: z.string().trim().min(3).max(320) }))
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    const email = normalizeEmail(data.email)

    const accountRows = await db
      .select({ id: users.id, email: users.email, name: users.name, createdAt: users.createdAt })
      .from(users)
      .where(sql`lower(${users.email}) = ${email}`)
    const accountIds = accountRows.map((u) => u.id)

    const orderRows = await db
      .select()
      .from(orders)
      .where(accountIds.length > 0 ? or(sql`lower(${orders.email}) = ${email}`, inArray(orders.userId, accountIds)) : sql`lower(${orders.email}) = ${email}`)
      .orderBy(desc(orders.createdAt))
    const orderIds = orderRows.map((o) => o.id)

    const [itemRows, refundRows] =
      orderIds.length === 0
        ? [[], []]
        : await Promise.all([
            db
              .select({ orderId: orderItems.orderId, productId: orderItems.productId, productName: orderItems.productName, unitPrice: orderItems.unitPrice, qty: orderItems.qty, isPreorder: orderItems.isPreorder })
              .from(orderItems)
              .where(inArray(orderItems.orderId, orderIds)),
            db
              .select({ orderId: refundEvents.orderId, amount: refundEvents.amount })
              .from(refundEvents)
              .where(and(inArray(refundEvents.orderId, orderIds), eq(refundEvents.status, 'COMPLETED'))),
          ])

    // Accounts: the one registered under this email, plus any account an
    // order by this email was placed from (e.g. the account's email changed).
    const orderUserIds = [...new Set(orderRows.map((o) => o.userId).filter((id): id is string => !!id && !accountIds.includes(id)))]
    const linkedAccounts =
      orderUserIds.length === 0
        ? []
        : await db.select({ id: users.id, email: users.email, name: users.name, createdAt: users.createdAt }).from(users).where(inArray(users.id, orderUserIds))
    const allAccounts = [...accountRows, ...linkedAccounts]
    const balances =
      allAccounts.length === 0
        ? []
        : await db
            .select({ userId: storeCreditBalances.userId, balance: storeCreditBalances.balance })
            .from(storeCreditBalances)
            .where(inArray(storeCreditBalances.userId, allAccounts.map((a) => a.id)))
    const balanceByUser = new Map(balances.map((b) => [b.userId, b.balance]))

    const [subscriber] = await db
      .select({ subscribedAt: subscribers.subscribedAt, unsubscribedAt: subscribers.unsubscribedAt, source: subscribers.source })
      .from(subscribers)
      .where(sql`lower(${subscribers.email}) = ${email}`)
      .limit(1)

    const affiliateIds = [...new Set(orderRows.map((o) => o.affiliateId).filter((id): id is string => !!id))]
    const affiliateRows =
      affiliateIds.length === 0 ? [] : await db.select({ id: affiliates.id, code: affiliates.code, name: affiliates.name }).from(affiliates).where(inArray(affiliates.id, affiliateIds))
    const affiliateById = new Map(affiliateRows.map((a) => [a.id, a]))

    const refundedByOrder = new Map<string, number>()
    for (const r of refundRows) {
      if (!r.orderId) continue
      refundedByOrder.set(r.orderId, (refundedByOrder.get(r.orderId) ?? 0) + (r.amount ?? 0))
    }
    const itemsByOrder = groupBy(itemRows, (i) => i.orderId)

    const profileOrders = orderRows.map((o) => ({
      id: o.id,
      orderNo: o.orderNo,
      userId: o.userId,
      email: o.email,
      createdAt: o.createdAt,
      paymentStatus: o.paymentStatus,
      fulfillmentStatus: o.fulfillmentStatus,
      hasPreorder: o.hasPreorder,
      subtotal: o.subtotal,
      total: o.total,
      firstName: o.firstName,
      lastName: o.lastName,
      phone: o.phone,
      street: o.street,
      apartment: o.apartment,
      city: o.city,
      state: o.state,
      zip: o.zip,
      utmSource: o.utmSource,
      utmMedium: o.utmMedium,
      utmCampaign: o.utmCampaign,
      affiliateCode: o.affiliateId ? (affiliateById.get(o.affiliateId)?.code ?? null) : null,
      refunded: refundedByOrder.get(o.id) ?? 0,
      items: (itemsByOrder.get(o.id) ?? []).map(({ orderId: _orderId, ...item }) => item),
    }))

    return {
      email,
      accounts: allAccounts.map((a) => ({ ...a, creditBalance: balanceByUser.get(a.id) ?? 0, emailMatches: normalizeEmail(a.email) === email })),
      subscriber: subscriber ?? null,
      orders: profileOrders,
      stats: computeProfileStats(profileOrders, refundedByOrder),
      names: namesUsed(profileOrders),
      phones: phonesUsed(profileOrders),
      addresses: addressesUsed(profileOrders),
      otherEmails: countLabels(profileOrders.map((o) => (normalizeEmail(o.email) !== email ? normalizeEmail(o.email) : null))),
      sources: countLabels(profileOrders.filter((o) => o.paymentStatus === 'paid').map((o) => (o.utmSource ? [o.utmSource, o.utmMedium, o.utmCampaign].filter(Boolean).join(' / ') : null))),
      affiliateCodes: countLabels(profileOrders.filter((o) => o.paymentStatus === 'paid').map((o) => o.affiliateCode)),
      topProducts: topProducts(profileOrders, 6),
    }
  })

// --- Marketplace orders (DropNotify, or whatever else sells against this
// same Square location/inventory) — see marketplace_orders in schema.ts for
// why these are a separate table rather than rows in orders/order_items. ---

export const adminListMarketplaceOrders = createServerFn({ method: 'GET' }).handler(async () => {
  await assertAdmin()
  const db = getDb()
  const orderRows = await db.select().from(marketplaceOrders).orderBy(desc(marketplaceOrders.placedAt))
  const orderIds = orderRows.map((o) => o.id)
  const itemRows = orderIds.length === 0 ? [] : await db.select().from(marketplaceOrderItems).where(inArray(marketplaceOrderItems.marketplaceOrderId, orderIds))
  const itemsByOrder = groupBy(itemRows, (i) => i.marketplaceOrderId)

  const shipmentRows =
    orderIds.length === 0 ? [] : await db.select().from(marketplaceShipments).where(inArray(marketplaceShipments.marketplaceOrderId, orderIds)).orderBy(asc(marketplaceShipments.createdAt))
  const shipmentIds = shipmentRows.map((s) => s.id)
  const shipmentItemRows =
    shipmentIds.length === 0 ? [] : await db.select().from(marketplaceShipmentItems).where(inArray(marketplaceShipmentItems.shipmentId, shipmentIds))
  const itemById = new Map(itemRows.map((i) => [i.id, i]))
  const shipmentsByOrder = buildMarketplaceShipmentsByOrder(shipmentRows, shipmentItemRows, itemById)

  return orderRows.map((order) => ({
    ...order,
    items: itemsByOrder.get(order.id) ?? [],
    shipments: shipmentsByOrder.get(order.id) ?? [],
  }))
})

// Same shape as buildShipmentsByOrder (lib/shipments.ts), kept local since
// marketplace shipment rows use marketplaceOrderId/marketplaceOrderItemId
// rather than orderId/orderItemId — not worth genericizing the shared
// helper over both field-name shapes.
function buildMarketplaceShipmentsByOrder(
  shipmentRows: (typeof marketplaceShipments.$inferSelect)[],
  shipmentItemRows: (typeof marketplaceShipmentItems.$inferSelect)[],
  itemById: Map<string, { productName: string }>,
) {
  const itemsByShipment = groupBy(shipmentItemRows, (si) => si.shipmentId)
  const shipmentsWithItems = shipmentRows.map((s) => ({
    ...s,
    items: (itemsByShipment.get(s.id) ?? []).map((si) => ({
      marketplaceOrderItemId: si.marketplaceOrderItemId,
      qty: si.qty,
      productName: itemById.get(si.marketplaceOrderItemId)?.productName ?? 'Unknown item',
    })),
  }))
  return groupBy(shipmentsWithItems, (s) => s.marketplaceOrderId)
}

// Pulls orders from Square (filtered to MARKETPLACE_ORDER_SOURCES, paid —
// see searchMarketplaceOrders) and either inserts ones never seen before or
// refreshes ones already imported but still unshipped (contact/carrier/
// tracking/items, including re-resolving each item's photo) — an unshipped
// order hasn't gone out to anyone yet, so overwriting its derived data with
// fresher data from Square is always safe. A SHIPPED order is left alone
// entirely: its email already went out, there's nothing left to refresh,
// and touching it risks clobbering the record of what was actually sent.
export const adminSyncMarketplaceOrders = createServerFn({ method: 'POST' }).handler(async () => {
  await assertAdmin()
  const sourceNames = (process.env.MARKETPLACE_ORDER_SOURCES ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  if (sourceNames.length === 0) {
    throw new Error('Set MARKETPLACE_ORDER_SOURCES (comma-separated Square order source names, e.g. "DropNotify") to sync marketplace orders.')
  }

  const db = getDb()
  const squareOrders = await searchMarketplaceOrders(sourceNames)
  if (squareOrders.length === 0) return { imported: 0, refreshed: 0 }

  const existing = await db.select({ squareOrderId: marketplaceOrders.squareOrderId, id: marketplaceOrders.id, shippedAt: marketplaceOrders.shippedAt }).from(marketplaceOrders)
  const existingBySquareId = new Map(existing.map((r) => [r.squareOrderId, r]))

  // Orders that already have at least one recorded (partial or full)
  // shipment must never be refreshed below — the refresh path deletes and
  // reinserts marketplace_order_items, and marketplace_shipment_items
  // cascade-deletes off those same item ids, which would silently wipe the
  // shipment history. !row.shippedAt alone isn't enough to guard against
  // this once an order can be partially shipped (shippedAt only gets set
  // once nothing is left to ship — see adminCreateMarketplaceShipment).
  const shipmentCounts = await db
    .select({ marketplaceOrderId: marketplaceShipments.marketplaceOrderId, count: sql<number>`count(*)::int` })
    .from(marketplaceShipments)
    .groupBy(marketplaceShipments.marketplaceOrderId)
  const orderIdsWithShipments = new Set(shipmentCounts.map((r) => r.marketplaceOrderId))

  const newOrders = squareOrders.filter((o) => !existingBySquareId.has(o.squareOrderId))
  const refreshOrders = squareOrders.filter((o) => {
    const row = existingBySquareId.get(o.squareOrderId)
    return row && !row.shippedAt && !orderIdsWithShipments.has(row.id)
  })

  // Best-effort photo for each line item, purely for display — a miss just
  // means no image, never blocks the import/refresh. Square's own catalog
  // photo (see getSquareCatalogImages) is tried first since it doesn't
  // depend on the item being linked to anything on our own site; falls
  // back to a match against our own products table for anything Square
  // has no photo for but happens to also be one of our own linked products.
  const allTouched = [...newOrders, ...refreshOrders]
  const catalogIds = [...new Set(allTouched.flatMap((o) => o.items.map((i) => i.squareCatalogObjectId)).filter((id): id is string => !!id))]
  const [squareImages, matchedProducts] = await Promise.all([
    catalogIds.length === 0 ? Promise.resolve({} as Record<string, string>) : getSquareCatalogImages(catalogIds).catch(() => ({}) as Record<string, string>),
    catalogIds.length === 0
      ? Promise.resolve([])
      : db
          .select({ img: productsTable.img, squareVariationId: productsTable.squareVariationId })
          .from(productsTable)
          .where(inArray(productsTable.squareVariationId, catalogIds)),
  ])
  const imgByCatalogId = new Map(matchedProducts.map((p) => [p.squareVariationId, p.img]))
  const resolveImg = (catalogObjectId: string | null) => (catalogObjectId ? squareImages[catalogObjectId] ?? imgByCatalogId.get(catalogObjectId) ?? null : null)

  if (newOrders.length > 0) {
    // Two batched multi-row inserts instead of two per order — a sync can
    // pull in many new orders at once, and there's no per-order dependency
    // besides needing each order's own new id for its items, which the
    // first insert's RETURNING already gives us keyed by squareOrderId (so
    // this doesn't rely on row order matching input order).
    const insertedRows = await db
      .insert(marketplaceOrders)
      .values(
        newOrders.map((order) => ({
          squareOrderId: order.squareOrderId,
          sourceName: order.sourceName,
          referenceId: order.referenceId,
          email: order.email,
          firstName: order.firstName,
          lastName: order.lastName,
          phone: order.phone,
          street: order.street,
          apartment: order.apartment,
          city: order.city,
          state: order.state,
          zip: order.zip,
          placedAt: new Date(order.placedAt),
          // Pre-fill from Square when the other storefront already recorded
          // a carrier/tracking number itself — admin still reviews and
          // clicks "send" (see adminSendMarketplaceShipment), this just
          // saves retyping.
          carrier: order.carrier,
          trackingNumber: order.trackingNumber,
        })),
      )
      .returning({ id: marketplaceOrders.id, squareOrderId: marketplaceOrders.squareOrderId })
    const newRowIdBySquareOrderId = new Map(insertedRows.map((r) => [r.squareOrderId, r.id]))

    await db.insert(marketplaceOrderItems).values(
      newOrders.flatMap((order) =>
        order.items.map((item) => ({
          marketplaceOrderId: newRowIdBySquareOrderId.get(order.squareOrderId)!,
          productName: item.productName,
          img: resolveImg(item.squareCatalogObjectId),
          squareCatalogObjectId: item.squareCatalogObjectId,
          unitPrice: item.unitPrice,
          qty: item.qty,
        })),
      ),
    )
  }

  for (const order of refreshOrders) {
    const row = existingBySquareId.get(order.squareOrderId)!
    await db
      .update(marketplaceOrders)
      .set({
        referenceId: order.referenceId,
        email: order.email,
        firstName: order.firstName,
        lastName: order.lastName,
        phone: order.phone,
        street: order.street,
        apartment: order.apartment,
        city: order.city,
        state: order.state,
        zip: order.zip,
        carrier: order.carrier,
        trackingNumber: order.trackingNumber,
      })
      .where(eq(marketplaceOrders.id, row.id))

    // Simplest correct way to refresh items without diffing line-by-line —
    // safe because this order hasn't shipped, so nothing downstream is
    // pinned to these item ids yet.
    await db.delete(marketplaceOrderItems).where(eq(marketplaceOrderItems.marketplaceOrderId, row.id))
    await db.insert(marketplaceOrderItems).values(
      order.items.map((item) => ({
        marketplaceOrderId: row.id,
        productName: item.productName,
        img: resolveImg(item.squareCatalogObjectId),
        squareCatalogObjectId: item.squareCatalogObjectId,
        unitPrice: item.unitPrice,
        qty: item.qty,
      })),
    )
  }

  return { imported: newOrders.length, refreshed: refreshOrders.length }
})

// Same idea as adminCreateShipment for regular orders — a marketplace order
// can now go out in more than one package. Validates the requested items/
// qty against what's actually still owed (via remainingQtyByItem, using the
// same generic {id,qty}/{orderItemId,qty} shapes as regular orders), records
// the shipment, emails the customer about just this shipment, and only marks
// the order's legacy shippedAt once nothing is left to ship.
export const adminCreateMarketplaceShipment = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      id: z.string(),
      carrier: z.enum(CARRIERS).nullable().optional(),
      trackingNumber: z.string().trim().nullable().optional(),
      items: z.array(z.object({ marketplaceOrderItemId: z.string(), qty: z.number().int().positive() })).min(1),
    }),
  )
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()

    const [order] = await db.select().from(marketplaceOrders).where(eq(marketplaceOrders.id, data.id)).limit(1)
    if (!order) throw new Error('Marketplace order not found.')

    const allItems = await db.select().from(marketplaceOrderItems).where(eq(marketplaceOrderItems.marketplaceOrderId, data.id))
    const itemById = new Map(allItems.map((i) => [i.id, i]))

    const priorShipments = await db.select({ id: marketplaceShipments.id }).from(marketplaceShipments).where(eq(marketplaceShipments.marketplaceOrderId, data.id))
    const priorShipmentIds = priorShipments.map((s) => s.id)
    const priorShipmentItemRows =
      priorShipmentIds.length === 0 ? [] : await db.select().from(marketplaceShipmentItems).where(inArray(marketplaceShipmentItems.shipmentId, priorShipmentIds))
    const priorShippedItems = priorShipmentItemRows.map((si) => ({ orderItemId: si.marketplaceOrderItemId, qty: si.qty }))

    const remaining = remainingQtyByItem(allItems, priorShippedItems)
    for (const line of data.items) {
      const item = itemById.get(line.marketplaceOrderItemId)
      if (!item) throw new Error('One of the selected items does not belong to this order.')
      const available = remaining.get(line.marketplaceOrderItemId) ?? 0
      if (line.qty > available) throw new Error(`Only ${available} of "${item.productName}" remain to be shipped.`)
    }

    const carrier = data.carrier || null
    const trackingNumber = data.trackingNumber || null

    const [shipment] = await db.insert(marketplaceShipments).values({ marketplaceOrderId: data.id, carrier, trackingNumber }).returning()
    await db
      .insert(marketplaceShipmentItems)
      .values(data.items.map((line) => ({ shipmentId: shipment.id, marketplaceOrderItemId: line.marketplaceOrderItemId, qty: line.qty })))

    const thisShipmentItems = data.items.map((line) => ({ orderItemId: line.marketplaceOrderItemId, qty: line.qty }))
    const newStatus = computeFulfillmentStatus(allItems, [...priorShippedItems, ...thisShipmentItems])
    const isFinalShipment = newStatus === 'shipped'

    // Best-effort: a failed/skipped send shouldn't block the shipment record
    // itself — same contract as adminCreateShipment for regular orders.
    let sendResult: { status: 'sent' | 'failed' | 'skipped'; error?: string }
    try {
      const shippedLines = data.items.map((line) => {
        const item = itemById.get(line.marketplaceOrderItemId)!
        return { productName: item.productName, qty: line.qty, unitPrice: item.unitPrice ?? 0, img: item.img }
      })
      sendResult = await sendMarketplaceShipmentEmail({
        sourceName: order.sourceName,
        referenceId: order.referenceId,
        email: order.email,
        firstName: order.firstName,
        lastName: order.lastName,
        street: order.street,
        apartment: order.apartment,
        city: order.city,
        state: order.state,
        zip: order.zip,
        carrier,
        trackingNumber,
        isFinalShipment,
        items: shippedLines,
      })
    } catch (err) {
      console.error(`Failed to send marketplace shipment email for order ${order.id}:`, err)
      sendResult = { status: 'failed', error: err instanceof Error ? err.message : 'Unknown error' }
    }

    await db.update(marketplaceShipments).set({ emailStatus: sendResult.status, emailError: sendResult.error ?? null }).where(eq(marketplaceShipments.id, shipment.id))

    // Legacy columns mirror the most recent shipment (quick-glance display,
    // and orders shipped before this table existed) — shippedAt only once
    // fully shipped, matching orders.fulfillmentStatus's derivation.
    await db
      .update(marketplaceOrders)
      .set({
        carrier,
        trackingNumber,
        emailStatus: sendResult.status,
        emailError: sendResult.error ?? null,
        ...(isFinalShipment ? { shippedAt: new Date() } : {}),
      })
      .where(eq(marketplaceOrders.id, data.id))

    return { ok: true, status: newStatus }
  })

// Sends the real email through the real pipeline (so it's an honest
// preview of what a customer would get, image loading and all) but to an
// address admin picks — never the order's own email — and never writes
// anything (no shipment record, no order row change, doesn't count as
// "sent"). Purely a "does this look right" check before using the real
// send above, previewing whichever items/qty are currently staged for it.
export const adminSendMarketplaceShipmentTest = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      id: z.string(),
      testEmail: z.string().email(),
      carrier: z.enum(CARRIERS).nullable().optional(),
      trackingNumber: z.string().trim().nullable().optional(),
      items: z.array(z.object({ marketplaceOrderItemId: z.string(), qty: z.number().int().positive() })).min(1),
    }),
  )
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()

    const [order] = await db.select().from(marketplaceOrders).where(eq(marketplaceOrders.id, data.id)).limit(1)
    if (!order) throw new Error('Marketplace order not found.')

    const allItems = await db.select().from(marketplaceOrderItems).where(eq(marketplaceOrderItems.marketplaceOrderId, data.id))
    const itemById = new Map(allItems.map((i) => [i.id, i]))

    const priorShipments = await db.select({ id: marketplaceShipments.id }).from(marketplaceShipments).where(eq(marketplaceShipments.marketplaceOrderId, data.id))
    const priorShipmentIds = priorShipments.map((s) => s.id)
    const priorShipmentItemRows =
      priorShipmentIds.length === 0 ? [] : await db.select().from(marketplaceShipmentItems).where(inArray(marketplaceShipmentItems.shipmentId, priorShipmentIds))
    const priorShippedItems = priorShipmentItemRows.map((si) => ({ orderItemId: si.marketplaceOrderItemId, qty: si.qty }))
    const thisShipmentItems = data.items.map((line) => ({ orderItemId: line.marketplaceOrderItemId, qty: line.qty }))
    const isFinalShipment = computeFulfillmentStatus(allItems, [...priorShippedItems, ...thisShipmentItems]) === 'shipped'

    const sendResult = await sendMarketplaceShipmentEmail({
      sourceName: order.sourceName,
      referenceId: order.referenceId,
      email: data.testEmail,
      firstName: order.firstName,
      lastName: order.lastName,
      street: order.street,
      apartment: order.apartment,
      city: order.city,
      state: order.state,
      zip: order.zip,
      carrier: data.carrier || null,
      trackingNumber: data.trackingNumber?.trim() || null,
      isFinalShipment,
      items: data.items.map((line) => {
        const item = itemById.get(line.marketplaceOrderItemId)
        if (!item) throw new Error('One of the selected items does not belong to this order.')
        return { productName: item.productName, qty: line.qty, unitPrice: item.unitPrice ?? 0, img: item.img }
      }),
    })

    if (sendResult.status !== 'sent') throw new Error(sendResult.error || `Test send ${sendResult.status}.`)
    return { ok: true }
  })

// Each link with what it led to: new email sign-ups and paid orders whose
// saved UTM tags match the link's (see lib/traffic-source.ts). Only counts
// visitors who allowed marketing cookies, and only from when tracking began.
// Links that share the same three UTM tags share the same numbers.
export const adminListShortLinks = createServerFn({ method: 'GET' }).handler(async () => {
  await assertAdmin()
  const db = getDb()
  const [links, signupRows, orderRows] = await Promise.all([
    db.select().from(shortLinks).orderBy(desc(shortLinks.createdAt)),
    db
      .select({
        source: subscriberEvents.utmSource,
        medium: subscriberEvents.utmMedium,
        campaign: subscriberEvents.utmCampaign,
        count: sql<number>`count(*)::int`,
      })
      .from(subscriberEvents)
      .where(and(eq(subscriberEvents.type, 'subscribed'), isNotNull(subscriberEvents.utmSource)))
      .groupBy(subscriberEvents.utmSource, subscriberEvents.utmMedium, subscriberEvents.utmCampaign),
    db
      .select({
        source: orders.utmSource,
        medium: orders.utmMedium,
        campaign: orders.utmCampaign,
        count: sql<number>`count(*)::int`,
        sales: sql<number>`coalesce(sum(${orders.total}), 0)::float8`,
      })
      .from(orders)
      .where(and(eq(orders.paymentStatus, 'paid'), isNotNull(orders.utmSource)))
      .groupBy(orders.utmSource, orders.utmMedium, orders.utmCampaign),
  ])
  const signups = new Map(signupRows.map((r) => [trafficSourceKey(r.source, r.medium, r.campaign), Number(r.count)]))
  const sales = new Map(orderRows.map((r) => [trafficSourceKey(r.source, r.medium, r.campaign), { orders: Number(r.count), sales: Number(r.sales) }]))
  return links.map((l) => {
    const key = trafficSourceKey(l.utmSource, l.utmMedium, l.utmCampaign)
    const s = l.utmSource ? sales.get(key) : undefined
    return { ...l, signups: l.utmSource ? (signups.get(key) ?? 0) : 0, orders: s?.orders ?? 0, sales: s?.sales ?? 0 }
  })
})

// Lowercase/digits/hyphens only — keeps every /links/{slug} link readable
// and safe to paste anywhere without URL-encoding surprises.
const shortLinkSlugSchema = z
  .string()
  .trim()
  .min(1, 'Slug is required.')
  .regex(/^[a-z0-9-]+$/, 'Lowercase letters, numbers, and hyphens only.')

const shortLinkBaseSchema = z.object({
  slug: shortLinkSlugSchema,
  // Anything /links/{slug} should send visitors to — a path on this site
  // ("/products/abc123", "/shop") or a full external URL. Not limited to
  // products: same mechanism works for a Discord post pointing at the FAQ,
  // a sale, or anywhere else.
  destinationPath: z.string().trim().min(1, 'Destination is required.'),
  utmSource: z.string().trim().optional(),
  utmMedium: z.string().trim().optional(),
  utmCampaign: z.string().trim().optional(),
})

export const adminCreateShortLink = createServerFn({ method: 'POST' })
  .validator(shortLinkBaseSchema)
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    const existing = await db.select({ id: shortLinks.id }).from(shortLinks).where(eq(shortLinks.slug, data.slug)).limit(1)
    if (existing.length > 0) throw new Error(`/links/${data.slug} is already taken.`)
    await db.insert(shortLinks).values({
      slug: data.slug,
      destinationPath: data.destinationPath,
      utmSource: data.utmSource || null,
      utmMedium: data.utmMedium || null,
      utmCampaign: data.utmCampaign || null,
    })
    return { ok: true }
  })

export const adminUpdateShortLink = createServerFn({ method: 'POST' })
  .validator(shortLinkBaseSchema.extend({ id: z.string() }))
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    const existing = await db.select({ id: shortLinks.id }).from(shortLinks).where(eq(shortLinks.slug, data.slug)).limit(1)
    if (existing.length > 0 && existing[0].id !== data.id) throw new Error(`/links/${data.slug} is already taken.`)
    await db
      .update(shortLinks)
      .set({
        slug: data.slug,
        destinationPath: data.destinationPath,
        utmSource: data.utmSource || null,
        utmMedium: data.utmMedium || null,
        utmCampaign: data.utmCampaign || null,
      })
      .where(eq(shortLinks.id, data.id))
    return { ok: true }
  })

export const adminDeleteShortLink = createServerFn({ method: 'POST' })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    await db.delete(shortLinks).where(eq(shortLinks.id, data.id))
    return { ok: true }
  })

// One row per product that has at least one signup, most-signed-up first —
// only products anyone actually cares about show up here, not the whole
// catalog. `pending` (not yet notified) is what "Send now" would actually
// email right now; `total` also counts people already notified by an
// earlier blast on the same product.
export const adminListNotifyMeSignups = createServerFn({ method: 'GET' }).handler(async () => {
  await assertAdmin()
  const db = getDb()
  const rows = await db
    .select({
      productId: notifyMeSignups.productId,
      productName: productsTable.name,
      productImg: productsTable.img,
      notifiedAt: notifyMeSignups.notifiedAt,
    })
    .from(notifyMeSignups)
    .innerJoin(productsTable, eq(notifyMeSignups.productId, productsTable.id))

  const byProduct = groupBy(rows, (r) => r.productId)
  const results = [...byProduct.entries()].map(([productId, signups]) => ({
    productId,
    productName: signups[0].productName,
    productImg: signups[0].productImg,
    total: signups.length,
    pending: signups.filter((s) => !s.notifiedAt).length,
  }))
  results.sort((a, b) => b.total - a.total)
  return results
})

// Who's actually on the list for one product — the per-person drill-down
// behind adminListNotifyMeSignups' per-product totals above. notifiedAt on
// notifyMeSignups only ever reflects the *latest* notify (it gets cleared
// again on a re-arm — see notifyMeSignUp), so notifiedCount/notifiedDates
// are pulled from notifyMeEvents instead, which is what actually keeps the
// full history across every batch this person was ever notified in.
export const adminListNotifyMeSignupsForProduct = createServerFn({ method: 'GET' })
  .validator(z.object({ productId: z.string() }))
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    const signups = await db
      .select({ id: notifyMeSignups.id, userId: notifyMeSignups.userId, email: users.email, name: users.name, createdAt: notifyMeSignups.createdAt, notifiedAt: notifyMeSignups.notifiedAt })
      .from(notifyMeSignups)
      .innerJoin(users, eq(notifyMeSignups.userId, users.id))
      .where(eq(notifyMeSignups.productId, data.productId))
      .orderBy(desc(notifyMeSignups.createdAt))

    const notifiedEvents = await db
      .select({ userId: notifyMeEvents.userId, createdAt: notifyMeEvents.createdAt })
      .from(notifyMeEvents)
      .where(and(eq(notifyMeEvents.productId, data.productId), eq(notifyMeEvents.type, 'notified')))
    const notifiedDatesByUser = groupBy(
      notifiedEvents.filter((e) => e.userId),
      (e) => e.userId as string,
    )

    return signups.map((s) => {
      const dates = (notifiedDatesByUser.get(s.userId) ?? []).map((e) => e.createdAt).sort((a, b) => a.getTime() - b.getTime())
      return { ...s, notifiedCount: dates.length, notifiedDates: dates }
    })
  })

// Every past "Send now" batch for one product, newest first — the
// per-product notification history: when each blast went out and its
// tally. adminListNotifyMeBlastRecipients below fills in who, per batch.
export const adminListNotifyMeBlastsForProduct = createServerFn({ method: 'GET' })
  .validator(z.object({ productId: z.string() }))
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    return db
      .select({
        id: notifyMeBlasts.id,
        sentCount: notifyMeBlasts.sentCount,
        failedCount: notifyMeBlasts.failedCount,
        skippedCount: notifyMeBlasts.skippedCount,
        createdAt: notifyMeBlasts.createdAt,
      })
      .from(notifyMeBlasts)
      .where(eq(notifyMeBlasts.productId, data.productId))
      .orderBy(desc(notifyMeBlasts.createdAt))
  })

// Who actually got emailed in one specific batch — the drill-down behind
// a single row from adminListNotifyMeBlastsForProduct.
export const adminListNotifyMeBlastRecipients = createServerFn({ method: 'GET' })
  .validator(z.object({ blastId: z.string() }))
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    return db
      .select({
        id: notifyMeEvents.id,
        email: notifyMeEvents.email,
        createdAt: notifyMeEvents.createdAt,
        deliveredAt: emailEvents.deliveredAt,
        openedAt: emailEvents.openedAt,
        clickedAt: emailEvents.clickedAt,
        bouncedAt: emailEvents.bouncedAt,
        complainedAt: emailEvents.complainedAt,
      })
      .from(notifyMeEvents)
      .leftJoin(emailEvents, eq(notifyMeEvents.emailEventId, emailEvents.id))
      .where(and(eq(notifyMeEvents.blastId, data.blastId), eq(notifyMeEvents.type, 'notified')))
      .orderBy(desc(notifyMeEvents.createdAt))
  })

// Full signup/cancel history across every product — this is what answers
// "who signed up and backed out, and when," not just the current totals
// adminListNotifyMeSignups returns.
export const adminListNotifyMeEvents = createServerFn({ method: 'GET' }).handler(async () => {
  await assertAdmin()
  const db = getDb()
  return db
    .select({
      id: notifyMeEvents.id,
      email: notifyMeEvents.email,
      productId: notifyMeEvents.productId,
      productName: notifyMeEvents.productName,
      type: notifyMeEvents.type,
      createdAt: notifyMeEvents.createdAt,
    })
    .from(notifyMeEvents)
    .orderBy(desc(notifyMeEvents.createdAt))
})

// Emails everyone still pending (not yet notified) for one product — a
// second blast on the same product only reaches whoever signed up since
// the last one, since notifiedAt is what marks someone as done. Best-
// effort per recipient: one failed/skipped send never blocks the rest.
export const adminSendNotifyMeBlast = createServerFn({ method: 'POST' })
  .validator(z.object({ productId: z.string() }))
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()

    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, data.productId)).limit(1)
    if (!product) throw new Error('Product not found.')

    const pending = await db
      .select({ id: notifyMeSignups.id, userId: notifyMeSignups.userId, email: users.email })
      .from(notifyMeSignups)
      .innerJoin(users, eq(notifyMeSignups.userId, users.id))
      .where(and(eq(notifyMeSignups.productId, data.productId), isNull(notifyMeSignups.notifiedAt)))

    if (pending.length === 0) return { sent: 0, failed: 0, skipped: 0 }

    // One row per blast — created up front (counts filled in once the loop
    // finishes) so every 'notified' event below can tag itself with which
    // batch it belongs to, letting a product's notification history read
    // as discrete sends rather than one flat stream.
    const [blast] = await db
      .insert(notifyMeBlasts)
      .values({ productId: product.id, productName: product.name, sentCount: 0 })
      .returning({ id: notifyMeBlasts.id })

    const tally = { sent: 0, failed: 0, skipped: 0 }
    for (const signup of pending) {
      let sendResult: EmailSendResult
      try {
        sendResult = await sendNotifyMeAlertEmail({
          email: signup.email,
          productId: product.id,
          productName: product.name,
          productImg: product.img,
          price: product.price,
        })
      } catch (err) {
        console.error(`Failed to send notify-me alert to ${signup.email} for product ${product.id}:`, err)
        sendResult = { status: 'failed', error: err instanceof Error ? err.message : String(err) }
      }
      const [emailEvent] = await db
        .insert(emailEvents)
        .values({
          orderId: null,
          email: signup.email,
          type: 'notify_me_alert',
          status: sendResult.status,
          errorMessage: sendResult.error ?? null,
          resendId: sendResult.resendId ?? null,
        })
        .returning({ id: emailEvents.id })
      // Only a real send marks someone as done — 'failed'/'skipped' leave
      // notifiedAt null so a retry (fix the config, click Send again)
      // actually reaches them instead of silently skipping them forever.
      if (sendResult.status === 'sent') {
        await db.update(notifyMeSignups).set({ notifiedAt: new Date() }).where(eq(notifyMeSignups.id, signup.id))
        await db.insert(notifyMeEvents).values({
          userId: signup.userId,
          email: signup.email,
          productId: product.id,
          productName: product.name,
          type: 'notified',
          blastId: blast.id,
          emailEventId: emailEvent.id,
        })
      }
      tally[sendResult.status]++
    }
    await db
      .update(notifyMeBlasts)
      .set({ sentCount: tally.sent, failedCount: tally.failed, skippedCount: tally.skipped })
      .where(eq(notifyMeBlasts.id, blast.id))
    return tally
  })

// Sends the real "it's live" email through the real pipeline (image,
// price, copy and all) to an address admin picks, previewing the exact
// alert signups for this product will get — but never touches real state
// (no notifiedAt update, no email_events row, doesn't count as a send).
export const adminSendNotifyMeTestEmail = createServerFn({ method: 'POST' })
  .validator(z.object({ productId: z.string(), testEmail: z.string().email() }))
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, data.productId)).limit(1)
    if (!product) throw new Error('Product not found.')
    return sendNotifyMeAlertEmail({
      email: data.testEmail,
      productId: product.id,
      productName: product.name,
      productImg: product.img,
      price: product.price,
    })
  })

// --- Affiliates ---

// Letters/numbers/hyphens only, lowercased — this is the literal ?ref=
// value a real person types or pastes, so anything that needs escaping in
// a URL (spaces, punctuation) is rejected outright rather than silently
// mangled. Matching at checkout (resolveAffiliateAttribution) lowercases
// the cookie value the same way, so "Zephyr"/"zephyr" are always one code.
const affiliateCodeSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, 'At least 2 characters.')
  .max(40, 'At most 40 characters.')
  .regex(/^[a-z0-9-]+$/, 'Letters, numbers, and hyphens only.')

const affiliateFieldsSchema = z.object({
  code: affiliateCodeSchema,
  name: z.string().trim().min(1, 'Name is required.'),
  email: z.string().trim().toLowerCase().email().optional().or(z.literal('')),
  // Percent of subtotal — bounded to a sane range rather than just
  // "positive," since this is a plain number field an admin fat-fingers
  // once and every future order silently commissions at that rate until
  // someone notices.
  commissionRate: z.number().min(0, 'Must be 0 or more.').max(50, "Over 50% isn't allowed — check the number."),
  // Gives these products their own rate (null = inherit commissionRate
  // above) without by itself excluding any other product — see
  // restrictToScopedProducts below and computeAffiliateCommission in
  // server/affiliates.ts.
  scopedProducts: z
    .array(z.object({ productId: z.string(), commissionRate: z.number().min(0, 'Must be 0 or more.').max(50, "Over 50% isn't allowed.").nullable() }))
    .default([]),
  // false (default): scopedProducts above only sets special rates —
  // everything else still earns commissionRate. true: ONLY scopedProducts
  // earn anything; everything else in the cart earns nothing.
  restrictToScopedProducts: z.boolean().default(false),
  // Extra site accounts (beyond `email` above) allowed to see this
  // affiliate's own dashboard — e.g. a co-owner at the affiliate's
  // business covering while the usual contact is away. See affiliateContacts
  // in lib/db/schema.ts.
  contactEmails: z.array(z.string().trim().toLowerCase().email()).default([]),
})

/** email + contactEmails, deduped — the full set of logins allowed to see this affiliate's dashboard. */
function allContactEmails(data: { email?: string; contactEmails: string[] }): string[] {
  return [...new Set([data.email, ...data.contactEmails].filter((e): e is string => !!e))]
}

export const adminListAffiliates = createServerFn({ method: 'GET' }).handler(async () => {
  await assertAdmin()
  const db = getDb()
  const affiliateRows = await db.select().from(affiliates).orderBy(desc(affiliates.createdAt))

  const scopedRows = await db
    .select({
      affiliateId: affiliateProducts.affiliateId,
      productId: affiliateProducts.productId,
      productName: productsTable.name,
      commissionRate: affiliateProducts.commissionRate,
    })
    .from(affiliateProducts)
    .innerJoin(productsTable, eq(productsTable.id, affiliateProducts.productId))
  const scopedByAffiliate = groupBy(scopedRows, (r) => r.affiliateId)

  const contactRows = await db.select({ affiliateId: affiliateContacts.affiliateId, email: affiliateContacts.email }).from(affiliateContacts)
  const contactsByAffiliate = groupBy(contactRows, (r) => r.affiliateId)

  const attributedOrders = await db
    .select({ affiliateId: orders.affiliateId, orderId: orders.id, subtotal: orders.subtotal, affiliateCommission: orders.affiliateCommission, paidAt: orders.affiliateCommissionPaidAt })
    .from(orders)
    .where(isNotNull(orders.affiliateId))

  // Refunds reduce commission by the share of the subtotal refunded (see
  // commissionAfterRefunds); a fully refunded order earns nothing.
  const refundTotals = await completedRefundTotals(db, attributedOrders.map((o) => o.orderId))

  const byAffiliate = groupBy(attributedOrders, (o) => o.affiliateId!)

  return affiliateRows.map((affiliate) => {
    const orderRows = byAffiliate.get(affiliate.id) ?? []
    let totalCommission = 0
    let paidCommission = 0
    let owedCommission = 0
    for (const o of orderRows) {
      const { commission } = adjustCommission(o, refundTotals.get(o.orderId) ?? 0)
      totalCommission += commission
      if (o.paidAt) paidCommission += commission
      else owedCommission += commission
    }
    const scoped = scopedByAffiliate.get(affiliate.id) ?? []
    const contacts = contactsByAffiliate.get(affiliate.id) ?? []
    return {
      ...affiliate,
      orderCount: orderRows.length,
      totalCommission: Math.round(totalCommission * 100) / 100,
      paidCommission: Math.round(paidCommission * 100) / 100,
      owedCommission: Math.round(owedCommission * 100) / 100,
      scopedProducts: scoped.map((s) => ({ productId: s.productId, productName: s.productName, commissionRate: s.commissionRate })),
      contactEmails: contacts.map((c) => c.email),
    }
  })
})

export const adminListAffiliateOrders = createServerFn({ method: 'GET' })
  .validator(z.object({ affiliateId: z.string() }))
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    const orderRows = await db
      .select({
        id: orders.id,
        orderNo: orders.orderNo,
        createdAt: orders.createdAt,
        subtotal: orders.subtotal,
        affiliateCommission: orders.affiliateCommission,
        affiliateCommissionRate: orders.affiliateCommissionRate,
        affiliateCommissionPaidAt: orders.affiliateCommissionPaidAt,
      })
      .from(orders)
      .where(eq(orders.affiliateId, data.affiliateId))
      .orderBy(desc(orders.createdAt))
    if (orderRows.length === 0) return []

    const refundTotals = await completedRefundTotals(db, orderRows.map((o) => o.id))
    // affiliateCommission is what's earned after refunds; originalCommission is what the order earned when placed.
    return orderRows.map((o) => {
      const adj = adjustCommission(o, refundTotals.get(o.id) ?? 0)
      return { ...o, affiliateCommission: o.affiliateCommission == null ? null : adj.commission, originalCommission: o.affiliateCommission, refundedAmount: adj.refundedAmount, refunded: adj.refunded, partlyRefunded: adj.partlyRefunded }
    })
  })

// Read-only preview of exactly what this affiliate sees on their own
// /account/affiliate page — renders through the same AffiliateDashboardView
// component, from the same buildAffiliateDashboard query, so this is
// provably identical rather than a hand-kept-in-sync lookalike.
export const adminGetAffiliateDashboard = createServerFn({ method: 'GET' })
  .validator(z.object({ affiliateId: z.string() }))
  .handler(async ({ data }) => {
    await assertAdmin()
    return buildAffiliateDashboard(data.affiliateId)
  })

async function assertAffiliateCodeAvailable(code: string, excludingId?: string) {
  const db = getDb()
  const [existing] = await db
    .select({ id: affiliates.id })
    .from(affiliates)
    .where(excludingId ? and(eq(affiliates.code, code), sql`${affiliates.id} != ${excludingId}`) : eq(affiliates.code, code))
    .limit(1)
  if (existing) throw new Error(`"${code}" is already taken by another affiliate.`)
}

async function replaceAffiliateContacts(db: ReturnType<typeof getDb>, affiliateId: string, emails: string[]) {
  await db.delete(affiliateContacts).where(eq(affiliateContacts.affiliateId, affiliateId))
  if (emails.length === 0) return
  try {
    await db.insert(affiliateContacts).values(emails.map((email) => ({ affiliateId, email })))
  } catch (err: any) {
    // affiliateContacts.email is the primary key — one email can only ever
    // see one affiliate's dashboard, so this means it's already registered
    // to a different affiliate.
    if (isUniqueViolation(err)) {
      throw new Error('One of those emails is already registered to a different affiliate.')
    }
    throw err
  }
}

export const adminCreateAffiliate = createServerFn({ method: 'POST' })
  .validator(affiliateFieldsSchema)
  .handler(async ({ data }) => {
    await assertAdmin()
    await assertAffiliateCodeAvailable(data.code)
    const db = getDb()
    const [created] = await db
      .insert(affiliates)
      .values({ code: data.code, name: data.name, email: data.email || null, commissionRate: data.commissionRate, restrictToScopedProducts: data.restrictToScopedProducts })
      .returning()
    if (data.scopedProducts.length > 0) {
      await db.insert(affiliateProducts).values(data.scopedProducts.map((p) => ({ affiliateId: created.id, productId: p.productId, commissionRate: p.commissionRate })))
    }
    await replaceAffiliateContacts(db, created.id, allContactEmails(data))
    return created
  })

export const adminUpdateAffiliate = createServerFn({ method: 'POST' })
  .validator(affiliateFieldsSchema.extend({ id: z.string(), active: z.boolean() }))
  .handler(async ({ data }) => {
    await assertAdmin()
    await assertAffiliateCodeAvailable(data.code, data.id)
    const db = getDb()
    await db
      .update(affiliates)
      .set({
        code: data.code,
        name: data.name,
        email: data.email || null,
        commissionRate: data.commissionRate,
        restrictToScopedProducts: data.restrictToScopedProducts,
        active: data.active,
      })
      .where(eq(affiliates.id, data.id))
    // Full replace rather than a diff — simpler, and this is a handful of
    // rows per affiliate at most, not a hot path.
    await db.delete(affiliateProducts).where(eq(affiliateProducts.affiliateId, data.id))
    if (data.scopedProducts.length > 0) {
      await db.insert(affiliateProducts).values(data.scopedProducts.map((p) => ({ affiliateId: data.id, productId: p.productId, commissionRate: p.commissionRate })))
    }
    await replaceAffiliateContacts(db, data.id, allContactEmails(data))
    return { ok: true }
  })

// Bulk rather than per-order — in practice admin pays an affiliate out
// (Venmo/PayPal/etc., outside this app) once for everything accumulated
// since the last payout, not order by order.
export const adminMarkAffiliateCommissionPaid = createServerFn({ method: 'POST' })
  .validator(z.object({ affiliateId: z.string() }))
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    const candidates = await db
      .select({ id: orders.id, subtotal: orders.subtotal, affiliateCommission: orders.affiliateCommission })
      .from(orders)
      .where(and(eq(orders.affiliateId, data.affiliateId), isNotNull(orders.affiliateCommission), isNull(orders.affiliateCommissionPaidAt)))
    if (candidates.length === 0) return { markedCount: 0 }

    // Same rule as adminListAffiliates' owed total: an order whose
    // commission refunds took to $0 has nothing to pay, so it isn't marked.
    const refundTotals = await completedRefundTotals(db, candidates.map((o) => o.id))
    const payableIds = candidates.filter((o) => adjustCommission(o, refundTotals.get(o.id) ?? 0).commission > 0).map((o) => o.id)
    if (payableIds.length === 0) return { markedCount: 0 }

    const updated = await db
      .update(orders)
      .set({ affiliateCommissionPaidAt: sql`now()` })
      .where(inArray(orders.id, payableIds))
      .returning({ id: orders.id })
    return { markedCount: updated.length }
  })

// Same payout mechanics as adminMarkAffiliateCommissionPaid above, scoped to
// one calendar month — lets admin settle up a single month (e.g. paying out
// October) without sweeping in commission from orders placed after that
// payout was already sent. Month boundaries are computed in UTC from the
// 'YYYY-MM' string; a day's worth of orders near midnight could land in the
// adjacent month if the admin is far from UTC, same tradeoff the rest of
// this app's date handling already makes.
export const adminMarkAffiliateCommissionPaidForMonth = createServerFn({ method: 'POST' })
  .validator(z.object({ affiliateId: z.string(), month: z.string().regex(/^\d{4}-\d{2}$/) }))
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    const [year, month] = data.month.split('-').map(Number)
    const monthStart = new Date(Date.UTC(year, month - 1, 1))
    const monthEnd = new Date(Date.UTC(year, month, 1))

    const candidates = await db
      .select({ id: orders.id, subtotal: orders.subtotal, affiliateCommission: orders.affiliateCommission })
      .from(orders)
      .where(
        and(
          eq(orders.affiliateId, data.affiliateId),
          isNotNull(orders.affiliateCommission),
          isNull(orders.affiliateCommissionPaidAt),
          gte(orders.createdAt, monthStart),
          lt(orders.createdAt, monthEnd),
        ),
      )
    if (candidates.length === 0) return { markedCount: 0 }

    const refundTotals = await completedRefundTotals(db, candidates.map((o) => o.id))
    const payableIds = candidates.filter((o) => adjustCommission(o, refundTotals.get(o.id) ?? 0).commission > 0).map((o) => o.id)
    if (payableIds.length === 0) return { markedCount: 0 }

    const updated = await db
      .update(orders)
      .set({ affiliateCommissionPaidAt: sql`now()` })
      .where(inArray(orders.id, payableIds))
      .returning({ id: orders.id })
    return { markedCount: updated.length }
  })

// --- List emails (src/emails/campaigns.ts) ---
// Sent only from the admin Subscribers page: a test copy to the shop's own
// address first, then everyone still subscribed who hasn't been sent this
// campaign yet (logged in email_events as type 'campaign:<id>', so pressing
// Send twice never emails anyone twice).
const CAMPAIGN_TEST_RECIPIENT = 'eastblueinternational@gmail.com'

// Who a list email goes to: everyone still subscribed, or, when the email
// names an audienceSource, only people who signed up from that source (their
// latest sign-up or any earlier one), e.g. the Pikachu gift box post.
async function campaignAudience(db: ReturnType<typeof getDb>, audienceSource?: string): Promise<string[]> {
  if (!audienceSource) {
    const list = await db.select({ email: subscribers.email }).from(subscribers).where(isNull(subscribers.unsubscribedAt))
    return list.map((r) => r.email.trim())
  }
  const list = await db
    .select({ email: subscribers.email })
    .from(subscribers)
    .where(
      and(
        isNull(subscribers.unsubscribedAt),
        sql`(${subscribers.source} = ${audienceSource} or exists (select 1 from ${subscriberEvents} e where lower(e.email) = lower(${subscribers.email}) and e.source = ${audienceSource}))`,
      ),
    )
  return list.map((r) => r.email.trim())
}

export const adminCampaignStatus = createServerFn({ method: 'GET' }).handler(async () => {
  await assertAdmin()
  const { CAMPAIGNS } = await import('~/emails/campaigns')
  const db = getDb()
  const [active] = await db.select({ n: sql<number>`count(*)::int` }).from(subscribers).where(isNull(subscribers.unsubscribedAt))
  const out = []
  for (const c of CAMPAIGNS) {
    const [sent] = await db
      .select({ n: sql<number>`count(distinct ${emailEvents.email})::int` })
      .from(emailEvents)
      .where(and(eq(emailEvents.type, `campaign:${c.id}`), eq(emailEvents.status, 'sent')))
    const [unsub] = await db
      .select({ n: sql<number>`count(*)::int` })
      .from(subscriberEvents)
      .where(and(eq(subscriberEvents.type, 'unsubscribed'), eq(subscriberEvents.utmCampaign, c.id)))
    const audience = await campaignAudience(db, c.audienceSource)
    out.push({
      id: c.id,
      label: c.label,
      subject: c.subject,
      sent: sent?.n ?? 0,
      unsubscribed: unsub?.n ?? 0,
      audienceCount: new Set(audience.map((e) => e.toLowerCase())).size,
      audienceLabel: c.audienceLabel ?? 'everyone subscribed',
    })
  }
  return { activeSubscribers: active?.n ?? 0, testRecipient: CAMPAIGN_TEST_RECIPIENT, campaigns: out }
})

export const adminSendCampaign = createServerFn({ method: 'POST' })
  .validator(z.object({ campaignId: z.string(), mode: z.enum(['test', 'all']) }))
  .handler(async ({ data }) => {
    await assertAdmin()
    const { campaignById } = await import('~/emails/campaigns')
    const { sendCampaignEmails } = await import('./email')
    const campaign = campaignById(data.campaignId)
    if (!campaign) throw new Error('Unknown email.')
    const db = getDb()
    if (data.mode === 'test') {
      const [r] = await sendCampaignEmails({ ...campaign, subject: `[TEST] ${campaign.subject}` }, [CAMPAIGN_TEST_RECIPIENT])
      return { mode: 'test' as const, sent: r?.status === 'sent' ? 1 : 0, failed: r?.status === 'failed' ? 1 : 0, error: r?.error }
    }
    const type = `campaign:${campaign.id}`
    const already = await db
      .select({ email: emailEvents.email })
      .from(emailEvents)
      .where(and(eq(emailEvents.type, type), eq(emailEvents.status, 'sent')))
    const done = new Set(already.map((r) => (r.email ?? '').toLowerCase()))
    const list = await campaignAudience(db, campaign.audienceSource)
    const recipients = [...new Set(list.filter((e) => e && !done.has(e.toLowerCase())))]
    if (recipients.length === 0) return { mode: 'all' as const, sent: 0, failed: 0, skippedAlreadySent: done.size }
    const results = await sendCampaignEmails(campaign, recipients)
    await db.insert(emailEvents).values(
      results.map((r) => ({ email: r.email, type, status: r.status, errorMessage: r.error ?? null, resendId: r.resendId ?? null })),
    )
    return {
      mode: 'all' as const,
      sent: results.filter((r) => r.status === 'sent').length,
      failed: results.filter((r) => r.status === 'failed').length,
      skippedAlreadySent: done.size,
      error: results.find((r) => r.error)?.error,
    }
  })
