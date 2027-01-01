import { createServerFn } from '@tanstack/react-start'
import { desc, eq, inArray } from 'drizzle-orm'
import { getDb } from '~/lib/db/client'
import { affiliateContacts, affiliateProducts, affiliates, orderItems, orders, products } from '~/lib/db/schema'
import type { AffiliateDashboardData } from '~/components/AffiliateDashboard'
import { adjustCommission, completedRefundTotals, shippingRefundTotals } from './affiliate-refunds'
import { getCurrentCustomer } from './customer-auth'

/**
 * The dashboard's numbers for one already-known affiliate — shared between
 * getMyAffiliate below (resolves which affiliate from the logged-in
 * customer's email) and admin's adminGetAffiliateDashboard (admin already
 * knows the id), so both ultimately render from the exact same query
 * rather than two hand-kept-in-sync copies.
 */
export async function buildAffiliateDashboard(affiliateId: string): Promise<AffiliateDashboardData | null> {
  const db = getDb()
  const [affiliate] = await db.select().from(affiliates).where(eq(affiliates.id, affiliateId)).limit(1)
  if (!affiliate) return null

  const overrideRows = await db
    .select({ productId: affiliateProducts.productId, commissionRate: affiliateProducts.commissionRate })
    .from(affiliateProducts)
    .where(eq(affiliateProducts.affiliateId, affiliate.id))
  const overrideByProduct = new Map(overrideRows.map((r) => [r.productId, r.commissionRate]))

  // Every published product, each with its effective rate — not just the
  // ones with an override — so the dashboard shows the whole picture
  // instead of making the viewer infer "everything else is the default."
  // Resolved here rather than on the client since this is already what
  // gets charged at checkout, no reason to make the UI re-derive it.
  const allProducts = await db
    .select({ productId: products.id, productName: products.name, productImg: products.img })
    .from(products)
    .where(eq(products.published, true))
  const productRates = allProducts.map((p) => {
    const hasOverride = overrideByProduct.has(p.productId)
    const excluded = affiliate.restrictToScopedProducts && !hasOverride
    const commissionRate = excluded ? 0 : overrideByProduct.get(p.productId) ?? affiliate.commissionRate
    return { productName: p.productName, productImg: p.productImg ?? undefined, commissionRate, isDefault: !hasOverride && !excluded, excluded }
  })

  const orderRows = await db
    .select({
      id: orders.id,
      orderNo: orders.orderNo,
      createdAt: orders.createdAt,
      subtotal: orders.subtotal,
      affiliateCommission: orders.affiliateCommission,
      affiliateCommissionRate: orders.affiliateCommissionRate,
      affiliateCommissionPaidAt: orders.affiliateCommissionPaidAt,
      fulfillmentStatus: orders.fulfillmentStatus,
    })
    .from(orders)
    .where(eq(orders.affiliateId, affiliate.id))
    .orderBy(desc(orders.createdAt))

  // Refunds reduce commission by the share of the subtotal refunded (see
  // commissionAfterRefunds), same rule as adminListAffiliates.
  const refundTotals = await completedRefundTotals(db, orderRows.map((o) => o.id))
  const shippingRefunds = await shippingRefundTotals(db, orderRows.map((o) => o.id))

  // Per-item breakdown for each of this affiliate's orders — lets the
  // dashboard show which specific lines earned what, not just the one
  // blended rate on the order itself (see computeAffiliateLineCommissions).
  // A line with a null rate earned nothing (out of scope for a restricted
  // affiliate), same meaning as the order-level null meaning "placed
  // before this was tracked."
  const itemRows =
    orderRows.length === 0
      ? []
      : await db
          .select({
            orderId: orderItems.orderId,
            productName: orderItems.productName,
            productImg: orderItems.img,
            unitPrice: orderItems.unitPrice,
            qty: orderItems.qty,
            affiliateCommissionRate: orderItems.affiliateCommissionRate,
            affiliateCommission: orderItems.affiliateCommission,
          })
          .from(orderItems)
          .where(inArray(orderItems.orderId, orderRows.map((o) => o.id)))
  const itemsByOrderId = new Map<string, typeof itemRows>()
  for (const item of itemRows) {
    const list = itemsByOrderId.get(item.orderId)
    if (list) list.push(item)
    else itemsByOrderId.set(item.orderId, [item])
  }

  let totalCommission = 0
  let paidCommission = 0
  let owedCommission = 0
  const orderSummaries = orderRows.map((o) => {
    const { commission, refunded, partlyRefunded } = adjustCommission(o, refundTotals.get(o.id) ?? 0)
    const paid = !!o.affiliateCommissionPaidAt
    totalCommission += commission
    if (paid) paidCommission += commission
    else owedCommission += commission
    const items = (itemsByOrderId.get(o.id) ?? []).map((i) => ({
      productName: i.productName,
      productImg: i.productImg ?? undefined,
      unitPrice: i.unitPrice,
      qty: i.qty,
      commissionRate: i.affiliateCommissionRate,
      commission: Number(i.affiliateCommission ?? 0),
    }))
    // A short note for the partner wherever an order's commission is not
    // simply rate x subtotal, so nothing in the report needs explaining.
    const shipBack = shippingRefunds.get(o.id) ?? 0
    const note = refunded
      ? o.fulfillmentStatus === 'cancelled'
        ? 'Order cancelled and refunded. No commission is earned.'
        : 'Order returned and refunded. No commission is earned.'
      : partlyRefunded
        ? 'Part of this order was refunded, so the commission was reduced by the same share.'
        : shipBack > 0
          ? 'Shipping was refunded to the customer. Commission is earned on items only, so it is not affected.'
          : undefined
    return { orderNo: o.orderNo, createdAt: o.createdAt, subtotal: o.subtotal, commission, commissionRate: o.affiliateCommissionRate, paid, refunded, partlyRefunded, note, items }
  })

  return {
    code: affiliate.code,
    name: affiliate.name,
    commissionRate: affiliate.commissionRate,
    productRates,
    restrictToScopedProducts: affiliate.restrictToScopedProducts,
    orderCount: orderRows.length,
    totalCommission: Math.round(totalCommission * 100) / 100,
    paidCommission: Math.round(paidCommission * 100) / 100,
    owedCommission: Math.round(owedCommission * 100) / 100,
    orders: orderSummaries,
  }
}

/**
 * Cheap existence check for the header's "Affiliate" nav link — same
 * matching rule as getMyAffiliate below, without pulling every attributed
 * order just to decide whether to show a link.
 */
export const hasMyAffiliate = createServerFn({ method: 'GET' }).handler(async () => {
  const customer = await getCurrentCustomer()
  if (!customer) return false
  const email = customer.email.trim().toLowerCase()

  const db = getDb()
  const [viaContact] = await db.select({ affiliateId: affiliateContacts.affiliateId }).from(affiliateContacts).where(eq(affiliateContacts.email, email)).limit(1)
  if (viaContact) return true
  const [viaEmail] = await db.select({ id: affiliates.id }).from(affiliates).where(eq(affiliates.email, email)).limit(1)
  return !!viaEmail
})

/**
 * Resolves the logged-in customer's own affiliate record, if any, by
 * matching their account email against affiliateContacts — the same
 * accounts allowed to see this dashboard can also be two or more people at
 * the same affiliate (e.g. co-owners), each with their own site login — or
 * the affiliate's own legacy email field, for one created before that
 * table existed. Returns null for anyone who isn't registered as (or on)
 * any affiliate — the account page hides the "Affiliate" nav link entirely
 * in that case (see isAffiliateUser in __root.tsx), so this is a defensive
 * fallback, not the primary gate.
 *
 * Deliberately exposes only this affiliate's own numbers — no other
 * customer's name, email, or address, and no per-order product detail —
 * same privacy bar as everything else under /account.
 */
export const getMyAffiliate = createServerFn({ method: 'GET' }).handler(async () => {
  const customer = await getCurrentCustomer()
  if (!customer) return null
  const email = customer.email.trim().toLowerCase()

  const db = getDb()
  const [viaContact] = await db
    .select({ affiliateId: affiliateContacts.affiliateId })
    .from(affiliateContacts)
    .where(eq(affiliateContacts.email, email))
    .limit(1)

  const [affiliate] = viaContact
    ? await db.select({ id: affiliates.id }).from(affiliates).where(eq(affiliates.id, viaContact.affiliateId)).limit(1)
    : await db.select({ id: affiliates.id }).from(affiliates).where(eq(affiliates.email, email)).limit(1)
  if (!affiliate) return null

  return buildAffiliateDashboard(affiliate.id)
})
