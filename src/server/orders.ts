import { createServerFn } from '@tanstack/react-start'
import { getCookie } from '@tanstack/react-start/server'
import { z } from 'zod'
import { and, desc, eq, inArray, isNull, sql } from 'drizzle-orm'
import { getDb } from '~/lib/db/client'
import { withTransaction } from '~/lib/db/transactional-client'
import {
  emailEvents,
  orderCounters,
  orderItems,
  orderStatusEvents,
  orders,
  paymentAttempts,
  pendingStoreCredits,
  products as productsTable,
  storeCreditBalances,
  storeCreditEvents,
  users,
} from '~/lib/db/schema'
import { computeOrderTotals, findUnorderableLine, isHiOrAk, referralDiscountFor } from '~/lib/order-math'
import { lookupReferralCode } from './referral-codes'
import { ENVELOPE_TO_BOX_SHIPPING_TOP_UP, FLAT_SHIPPING_RATE, addOnShippingFor, flatShippingRateFor } from '~/lib/products'
import { US_STATE_CODES } from '~/lib/us-states'
import { BLOCK_HI_AK_CHECKOUT, REFERRAL_CODES_ENABLED } from '~/lib/feature-flags'
import { clearProductsCache } from './products'
import { chargeSquarePayment, createSquareOrder, getSquareCatalogPrices, getSquareInventoryCounts, recordSquareInventorySale } from './square'
import { sendOrderConfirmationEmail } from './email'
import { getCurrentUserId } from './customer-auth'
import { resolveSalesTaxRate } from './tax'
import { resolveHiAkShippingRate } from './shippo'
import { upsertSubscriber } from './subscribers'
import { computeAffiliateCommission, computeAffiliateLineCommissions, resolveAffiliateAttribution } from './affiliates'
import { AFFILIATE_REF_COOKIE } from '~/lib/affiliate-ref'
import { TRAFFIC_SOURCE_COOKIE, decodeTrafficSource } from '~/lib/traffic-source'
import { activeGiftProductIds, computeFreeGifts } from '~/lib/promotions'
import { contestLive, freePacksFor } from '~/lib/contest'
import { recordHiAkBlocked } from './invoice-requests'

const placeOrderSchema = z.object({
  lines: z.array(z.object({ productId: z.string(), qty: z.number().int().positive() })).min(1),
  contact: z.object({
    email: z.string().trim().email(),
    phone: z.string().optional().default(''),
    firstName: z.string().trim().min(1),
    lastName: z.string().trim().min(1),
    street: z.string().trim().min(1),
    apartment: z.string().optional().default(''),
    city: z.string().trim().min(1),
    state: z.enum(US_STATE_CODES),
    zip: z.string().trim().min(1),
  }),
  billing: z.object({
    firstName: z.string().trim().min(1),
    lastName: z.string().trim().min(1),
    street: z.string().trim().min(1),
    apartment: z.string().optional().default(''),
    city: z.string().trim().min(1),
    state: z.enum(US_STATE_CODES),
    zip: z.string().trim().min(1),
  }),
  sourceId: z.string().nullable().optional(),
  emailOptIn: z.boolean().optional().default(false),
  // How much store credit the shopper asked to apply — always re-clamped
  // below against their real balance and the order's own total; never
  // trusted as-is. Silently ignored for guest checkout (credit only exists
  // for signed-in accounts — see server/store-credit.ts).
  creditApplied: z.number().min(0).optional().default(0),
  // Required when the cart contains a pre-order item — see
  // preorderAcknowledgedAt in schema.ts for why this needs to be a real,
  // server-enforced checkbox rather than just disabling the button
  // client-side. Harmless/ignored for a cart with no pre-order item.
  preorderAcknowledged: z.boolean().optional().default(false),
  // Set when the shopper chose "wait and ship together" for a pending
  // pre-order at checkout (see resolveMismatchedTypeShippingWaiver below)
  // — always revalidated server-side, never trusted as-is, same reasoning
  // as creditApplied above. Only ever grants the shipping waiver, not the
  // combineWithOrderId link itself — see resolveAutoCombineLink, which
  // sets that automatically regardless of this field.
  combineWithOrderId: z.string().optional(),
  // Referral code typed on the cart or checkout page. Looked up again
  // below (lookupReferralCode) and the discount worked out here; an
  // invalid code stops the order with a message rather than charging the
  // full price the shopper didn't expect.
  referralCode: z.string().max(40).optional(),
})

// Waives the flat shipping rate when this signed-in account already has an
// order nothing has shipped on yet — it can go in the same box, so a second
// flat rate would just double-charge for one shipment. Account-scoped only
// (sessionUserId, not the later guest-email-matched userId) — email alone
// isn't a reliable enough identity check for waiving a real charge. Mirrors
// hasPendingOrder in server/customers.ts, which checkout.tsx calls to show
// the same thing before the order is even placed; this is the independent
// server-side recompute so a stale client can't skip paying for shipping
// it's not actually entitled to waive.
// hasPreorder must match the pending order's own snapshot — see the comment
// on hasPendingOrder for why a pre-order and an in-stock order can never
// meaningfully combine into one box.
// Not for pre-orders: new items can no longer be added onto a pre-order
// that's already been placed (owner's call, Nov 2026). A pre-order only
// ships with in-stock items bought in the same cart.
// Back on (owner's call, Dec 2026, "just like how it used to be"): a
// signed-in customer with an in-stock order that hasn't shipped pays no
// shipping on the next in-stock order, and the two are linked to ship in one
// box. Pre-orders still stay out of it (see above).
// Not always free (owner's call, Dec 2026): when every unshipped order is
// promo cards going out in an envelope and this cart needs a box, this order
// pays ENVELOPE_TO_BOX_SHIPPING_TOP_UP instead of nothing. The rule itself is
// addOnShippingFor in lib/products.ts; this only loads what it needs, from
// the database and the validated cart lines, never from the client.
const ALLOW_ADDING_ONTO_PENDING_ORDERS = true
async function resolveFreeShippingOverride(sessionUserId: string | null, hasPreorder: boolean, cartProductIds: string[]): Promise<number | undefined> {
  if (!ALLOW_ADDING_ONTO_PENDING_ORDERS) return undefined
  if (!sessionUserId || hasPreorder) return undefined
  const db = getDb()
  const rows = await db
    .select({ id: orders.id, shippingCost: orders.shippingCost, productId: orderItems.productId })
    .from(orders)
    .leftJoin(orderItems, eq(orderItems.orderId, orders.id))
    .where(and(eq(orders.userId, sessionUserId), eq(orders.fulfillmentStatus, 'pending'), eq(orders.hasPreorder, false)))
  const pendingById = new Map<string, { shippingCost: number; productIds: string[] }>()
  for (const row of rows) {
    const pending = pendingById.get(row.id) ?? { shippingCost: row.shippingCost, productIds: [] }
    if (row.productId != null) pending.productIds.push(row.productId)
    pendingById.set(row.id, pending)
  }
  return addOnShippingFor(cartProductIds, [...pendingById.values()], hasPreorder)
}

// The explicit, customer-chosen counterpart to resolveFreeShippingOverride
// above — that one auto-waives shipping for a SAME-type pending order; this
// one only grants the waiver when the shopper actively opted in to wait for
// a DIFFERENT-type one. Only ever grants the shipping waiver, never the
// combineWithOrderId link itself — see resolveAutoCombineLink below, which
// sets that unconditionally regardless of this function's result. One
// direction only: the pending order being waited on must be a pre-order,
// and the order being placed now must not be — see combineWithOrderId in
// schema.ts for why the reverse (holding an already-fast regular order
// hostage to a brand-new pre-order) isn't offered. Re-validates everything
// the client claims (ownership, that it's actually still pending, that
// it's actually a pre-order) rather than trusting requestedOrderId as-is —
// a stale or tampered id just silently gets no discount, never an error,
// so a direct API call can't use this to force a free-shipping order with
// no real anchor behind it.
// On (owner's call, Nov 2026): a signed-in customer with an unshipped
// pre-order can place an in-stock order that waits and ships with it, with
// no second shipping charge, if they pick that option at checkout. Only in
// that direction, and only onto a pre-order: adding onto a regular order
// stays off (ALLOW_ADDING_ONTO_PENDING_ORDERS).
const ALLOW_JOINING_PENDING_PREORDER = true
async function resolveMismatchedTypeShippingWaiver(sessionUserId: string | null, requestedOrderId: string | undefined): Promise<string | undefined> {
  if (!ALLOW_JOINING_PENDING_PREORDER) return undefined
  if (!sessionUserId || !requestedOrderId) return undefined
  const db = getDb()
  const [anchor] = await db
    .select({ id: orders.id })
    .from(orders)
    .where(and(eq(orders.id, requestedOrderId), eq(orders.userId, sessionUserId), eq(orders.fulfillmentStatus, 'pending'), eq(orders.hasPreorder, true)))
    .limit(1)
  return anchor?.id
}

// Sets combineWithOrderId (see schema.ts) on every new order placed by a
// signed-in account that already has ANY order nothing has shipped on yet
// — regardless of whether the two are the same pre-order/in-stock type.
// Entirely automatic: no checkbox, no admin action, and no dependency on
// whether shipping actually ends up waived by either function above. Safe
// to run unconditionally because the field is purely advisory (see
// schema.ts) — it never forces admin's hand on when either order actually
// ships, so there's no downside to always recording it when there's
// something to point at, even for a mismatched-type pair the shopper chose
// not to combine shipping on, or an AK/HI order on the live Shippo rate.
// Account-scoped only, same identity reasoning as the functions above.
// Picks whichever pending order was created most recently when more than
// one exists on the account — harmless either way, since this is advisory
// only.
// Pre-orders are left out on both sides: a new pre-order is never linked to
// an earlier order, and nothing is linked onto a pending pre-order (see
// resolveFreeShippingOverride).
async function resolveAutoCombineLink(sessionUserId: string | null, hasPreorder: boolean): Promise<string | undefined> {
  if (!ALLOW_ADDING_ONTO_PENDING_ORDERS) return undefined
  if (!sessionUserId || hasPreorder) return undefined
  const db = getDb()
  const [pending] = await db
    .select({ id: orders.id })
    .from(orders)
    .where(and(eq(orders.userId, sessionUserId), eq(orders.fulfillmentStatus, 'pending'), eq(orders.hasPreorder, false)))
    .orderBy(desc(orders.createdAt))
    .limit(1)
  return pending?.id
}

export const placeOrder = createServerFn({ method: 'POST' })
  .validator(placeOrderSchema)
  .handler(async ({ data }) => {
    // Checked first, before any DB/external work — see BLOCK_HI_AK_CHECKOUT
    // in feature-flags.ts. The checkout form already blocks submission for
    // AK/HI while this is on, but this is the authoritative guard (a direct
    // API call, or a bypass like the Apple Pay quick-pay flow which collects
    // its own address, must never slip through).
    if (BLOCK_HI_AK_CHECKOUT && isHiOrAk(data.contact.state)) {
      await recordHiAkBlocked({
        state: data.contact.state.trim().toUpperCase() as 'AK' | 'HI',
        source: 'place-order',
        email: data.contact.email,
        name: [data.contact.firstName, data.contact.lastName].filter(Boolean).join(' '),
        city: data.contact.city,
        zip: data.contact.zip,
        lines: data.lines.map((l) => ({ productId: l.productId, qty: l.qty })),
      }).catch((err) => console.error('Failed to report AK/HI blocked order:', err))
      throw new Error(
        "We can't ship to Alaska or Hawaii through checkout yet. Send your cart as an invoice request from the cart page and we'll email you an invoice with shipping.",
      )
    }

    const sessionUserId = await getCurrentUserId()
    const checkoutMode: 'guest' | 'account' = sessionUserId ? 'account' : 'guest'
    const db = getDb()

    let referral: { code: string; percentOff: number; kind: string } | null = null
    if (REFERRAL_CODES_ENABLED && data.referralCode && data.referralCode.trim()) {
      const lookup = await lookupReferralCode(data.referralCode, data.contact.email, { placing: true })
      if (!lookup.ok) throw new Error(`${lookup.error} Remove the code or try another, then place your order again.`)
      referral = { code: lookup.code, percentOff: lookup.percentOff, kind: lookup.kind }
    }

    const affiliateAttribution = await resolveAffiliateAttribution(getCookie(AFFILIATE_REF_COOKIE), data.contact.email)
    // Tracked link the shopper arrived through (lib/traffic-source.ts).
    // Advisory only: a missing or broken cookie is just "no source".
    let traffic: ReturnType<typeof decodeTrafficSource> = null
    try {
      traffic = decodeTrafficSource(getCookie(TRAFFIC_SOURCE_COOKIE))
    } catch {
      traffic = null
    }

    // Guest checkout under an email that already has an account still gets
    // linked to it — same trust reasoning as linking past guest orders at
    // signup (they typed their own email). checkoutMode above still records
    // that this specific purchase happened while logged out.
    let userId = sessionUserId
    if (!userId && data.contact.email) {
      const [existing] = await db
        .select({ id: users.id })
        .from(users)
        .where(sql`lower(${users.email}) = ${data.contact.email.trim().toLowerCase()}`)
        .limit(1)
      userId = existing?.id ?? null
    }

    const productRows = await db
      .select()
      .from(productsTable)
      .where(inArray(productsTable.id, data.lines.map((l) => l.productId)))
    const productById = new Map(productRows.map((p) => [p.id, p]))
    // Computed ahead of the mixed-cart validation below — just "does any
    // line have preorder=true", needed now for resolveFreeShippingOverride.
    // Harmless to compute before that validation runs; a mixed cart gets
    // rejected regardless of what this boolean says.
    const hasPreorder = productRows.some((p) => p.preorder)

    // Resolved outside the transaction below — these are external HTTP
    // calls (WA Dept. of Revenue; Shippo), and a DB transaction holding row
    // locks is the wrong place to be waiting on either. shippingCostOverride
    // stays undefined outside AK/HI (computeOrderTotals then uses the flat
    // rate) and also falls back to it if the Shippo lookup fails for any
    // reason — never blocks checkout on a shipping-API hiccup. The
    // mismatched-type shipping waiver only makes sense for a non-pre-order
    // placed against the flat rate — never in the AK/HI live-rate branch
    // (that's a real, address-specific cost, not the flat fee this waives)
    // and never for a pre-order order itself (see
    // resolveMismatchedTypeShippingWaiver's one-direction comment).
    // resolveAutoCombineLink has no such restriction — see its own comment
    // for why it always runs. All resolved in the same Promise.all since
    // none of this is the external HTTP calls above.
    const isHiAk = isHiOrAk(data.contact.state)
    const [taxRate, shippingCostOverride, mismatchedTypeWaiverAnchorId, autoCombineLinkId] = await Promise.all([
      resolveSalesTaxRate(data.contact),
      isHiAk
        ? resolveHiAkShippingRate({
            items: data.lines.map((l) => ({ weightLb: productById.get(l.productId)?.weightLb, qty: l.qty })),
            toAddress: {
              name: `${data.contact.firstName} ${data.contact.lastName}`.trim(),
              street: data.contact.street,
              apartment: data.contact.apartment,
              city: data.contact.city,
              state: data.contact.state,
              zip: data.contact.zip,
            },
          }).then((rate) => rate ?? undefined)
        : resolveFreeShippingOverride(sessionUserId, hasPreorder, data.lines.map((l) => l.productId)),
      hasPreorder || isHiAk ? Promise.resolve(undefined) : resolveMismatchedTypeShippingWaiver(sessionUserId, data.combineWithOrderId),
      resolveAutoCombineLink(sessionUserId, hasPreorder),
    ])
    // The link itself is always whatever resolveAutoCombineLink found —
    // except an explicitly-consented mismatched-type anchor wins over it,
    // in case the account somehow has more than one pending order and the
    // shopper specifically chose a particular one at checkout.
    const combineWithOrderId = mismatchedTypeWaiverAnchorId ?? autoCombineLinkId
    // Matching-type waiver (above) wins if both somehow apply; otherwise an
    // explicitly-consented combine target also means free shipping on this
    // order. autoCombineLinkId alone never waives shipping — see its own
    // comment for why that's deliberate.
    // A Starbucks-promo-only cart pays the envelope rate instead of the flat
    // rate (see flatShippingRateFor); any waiver above still wins.
    // The add-on rule above can also come back as the envelope-to-box top-up
    // rather than 0, only ever for a cart that needs a box, so it never meets
    // the envelope rate below.
    const lowFlatRate = flatShippingRateFor(data.lines.map((l) => l.productId))
    const effectiveShippingOverride =
      shippingCostOverride ?? (mismatchedTypeWaiverAnchorId ? 0 : undefined) ?? (lowFlatRate !== FLAT_SHIPPING_RATE ? lowFlatRate : undefined)

    // Defense-in-depth beyond the disabled add-to-cart button — a coming-soon
    // or unpublished product is listed (or was, before being hidden) but
    // never purchasable, so reject it here too even if a stale cart or a
    // direct API call tries to check one out.
    const unorderableError = findUnorderableLine(data.lines, productById)
    if (unorderableError) throw new Error(unorderableError)

    // Pre-order items ship separately from in-stock ones by default — but a
    // shopper can explicitly choose to keep a mixed cart as one order and
    // wait for everything to ship together once the pre-order item
    // arrives, same checkbox/consent as any other pre-order (see
    // preorderAcknowledged just below and MIXED_PREORDER_INFO in
    // order-math.ts for what they're actually agreeing to). Without that
    // consent, reject the mixed cart here too, beyond the client-side
    // guard, for the same stale-cart/direct-API-call reasons as above.
    // Owner's call (Nov 2026): no checkbox. Any cart, pre-order or mixed,
    // can be placed; the cart and checkout say up front that everything
    // ships together once the pre-order item arrives, and that placing the
    // order agrees to the pre-order terms. preorderAcknowledgedAt below
    // still records when that happened.

    const squareLines = data.lines.filter((l) => productById.get(l.productId)?.squareVariationId)

    // Free-gift promotions (lib/promotions.ts). Gift rows are read on their
    // own, not into productRows, so they never count towards the
    // pre-order or mixed-cart checks above. Only published, Square-linked
    // gifts are given, so stock is real; the quantity is worked out from
    // live stock inside the transaction below.
    const giftIds = activeGiftProductIds()
    const giftRows = giftIds.length
      ? (await db.select().from(productsTable).where(inArray(productsTable.id, giftIds))).filter((g) => g.published && g.squareVariationId)
      : []
    const giftById = new Map(giftRows.map((g) => [g.id, g]))
    let giftLines: Array<{ productId: string; qty: number; variationId: string }> = []

    const result = await withTransaction(async (tx) => {
      // Products linked to Square (squareVariationId set) are stock- and
      // price-tracked in Square, not locally — check both live there,
      // right before we build line details and charge, rather than
      // earlier in the request. This is a check-then-charge gap (Square
      // has no atomic reserve/decrement-if-available API the way our own
      // Postgres UPDATE below does), so it can't be made fully race-proof,
      // but doing it this late shrinks the window to essentially just the
      // createSquareOrder + chargeSquarePayment calls that follow, instead
      // of also covering tax resolution and everything else above. Stock:
      // another app selling against the same Square account may have moved
      // it since our last read. Price: the product page already shows
      // Square's live price (see overlaySquareData), so charging the stale
      // locally-stored price here would silently charge a different amount
      // than what the customer saw on the page.
      let squareLivePrices: Record<string, number> = {}
      const earnable = computeFreeGifts(data.lines).filter((g) => giftById.has(g.productId))
      if (squareLines.length > 0 || earnable.length > 0) {
        const variationIds = squareLines.map((l) => productById.get(l.productId)!.squareVariationId!)
        const giftVariationIds = earnable.map((g) => giftById.get(g.productId)!.squareVariationId!)
        const [counts, prices] = await Promise.all([
          getSquareInventoryCounts([...new Set([...variationIds, ...giftVariationIds])]),
          variationIds.length ? getSquareCatalogPrices(variationIds) : Promise.resolve({} as Record<string, number>),
        ])
        squareLivePrices = prices
        // A gift that has run out is simply left off (while supplies last),
        // never an error that blocks the paid order.
        const giftStock = Object.fromEntries(earnable.map((g) => [g.productId, counts[giftById.get(g.productId)!.squareVariationId!] ?? 0]))
        giftLines = computeFreeGifts(data.lines, giftStock)
          .filter((g) => giftById.has(g.productId))
          .map((g) => ({ productId: g.productId, qty: g.qty, variationId: giftById.get(g.productId)!.squareVariationId! }))
        for (const line of squareLines) {
          const product = productById.get(line.productId)!
          const available = counts[product.squareVariationId!] ?? 0
          if (available < line.qty) {
            throw new Error(`Not enough stock for "${product.name}" — refresh your cart and try again.`)
          }
        }
      }

      // Lock and validate stock, decrementing atomically per line — only
      // for products not tracked in Square (already validated above).
      const lineDetails: Array<{
        productId: string
        name: string
        img: string | null
        unitPrice: number
        qty: number
        preorder: boolean
      }> = []

      for (const line of data.lines) {
        const product = productById.get(line.productId)
        if (!product) throw new Error('One of the items in your cart no longer exists — refresh your cart and try again.')

        if (product.squareVariationId) {
          // Variable-pricing items have no fixed price in Square (absent from
          // squareLivePrices) — fall back to the stored price rather than
          // treat them as free, same as the product page's own fallback.
          const unitPrice = squareLivePrices[product.squareVariationId] ?? product.price
          lineDetails.push({ productId: product.id, name: product.name, img: product.img, unitPrice, qty: line.qty, preorder: !!product.preorder })
          continue
        }

        const [updated] = await tx
          .update(productsTable)
          .set({ stock: sql`${productsTable.stock} - ${line.qty}`, updatedAt: new Date() })
          .where(sql`${productsTable.id} = ${line.productId} AND ${productsTable.stock} >= ${line.qty}`)
          .returning()
        // Stock kept on the site (no Square link) just changed, and the
        // cached catalog would keep showing the old number.
        if (updated) await clearProductsCache()

        if (!updated) {
          throw new Error(`Not enough stock for "${product.name}" — refresh your cart and try again.`)
        }

        lineDetails.push({
          productId: updated.id,
          name: updated.name,
          img: updated.img,
          unitPrice: updated.price,
          qty: line.qty,
          preorder: !!updated.preorder,
        })
      }

      for (const g of giftLines) {
        const gift = giftById.get(g.productId)!
        lineDetails.push({ productId: gift.id, name: `${gift.name} (free gift)`, img: gift.img, unitPrice: 0, qty: g.qty, preorder: false })
      }

      // Black Friday Promotion (lib/contest.ts): the free Chinese packs this
      // order earns go on it as a $0 line, so they show on the confirmation
      // email, the admin order page and in Square, and get packed.
      if (contestLive()) {
        const paidSubtotal = lineDetails.reduce((t, l) => t + l.unitPrice * l.qty, 0)
        const packs = freePacksFor(paidSubtotal)
        if (packs > 0) {
          lineDetails.push({ productId: 'promo-free-chinese-pack', name: 'Free Chinese pack (Black Friday Promotion)', img: null, unitPrice: 0, qty: packs, preorder: false })
        }
      }

      const merchandiseSubtotal = lineDetails.reduce((t, l) => t + l.unitPrice * l.qty, 0)
      const referralDiscount = referral ? referralDiscountFor(merchandiseSubtotal, referral.percentOff) : 0
      const { subtotal, discountAmount, shippingCost, tax, total } = computeOrderTotals(lineDetails, taxRate, effectiveShippingOverride, 0, referralDiscount)

      // Store credit: clamp the requested amount to what's actually
      // possible (signed-in only, never more than this order costs), then
      // atomically decrement the balance right away — same guarded
      // UPDATE ... WHERE balance >= amount shape as the stock decrement
      // above, so a stale/concurrent redemption elsewhere fails cleanly
      // here rather than allowing a double-spend. This happens before the
      // Square charge (and before the order row exists) specifically so a
      // failed charge below rolls the decrement back too — the ledger event
      // itself is written after the order row exists, once its id is known.
      let creditApplied = 0
      if (userId && data.creditApplied > 0) {
        const requested = Math.min(data.creditApplied, total)
        const [updated] = await tx
          .update(storeCreditBalances)
          .set({ balance: sql`${storeCreditBalances.balance} - ${requested}`, updatedAt: new Date() })
          .where(sql`${storeCreditBalances.userId} = ${userId} AND ${storeCreditBalances.balance} >= ${requested}`)
          .returning()
        if (!updated) throw new Error('Your store credit balance changed — please refresh and try again.')
        creditApplied = requested
      }

      // Pending (email-only, no-account-yet) credit grants — see
      // server/store-credit.ts's claimPendingStoreCredit, which claims
      // these at signup. Someone who never creates an account still
      // deserves the grant the moment they actually complete an order
      // under that email, guest or not, so claim and apply it right here
      // too rather than only at signup. Guarded claim (same shape as the
      // balance decrement above) so a concurrent order can't double-spend
      // the same pending grant. Folded straight into creditApplied — the
      // single storeCreditEvents row for the combined total gets written
      // below once order.id exists, same as the explicit-balance case;
      // writing a second one here would double-log it. No ledger row at
      // all when there's no userId to attach one to (a true guest with no
      // account) — the order's own creditApplied field is the record of
      // what happened there.
      // A bonus discount is never allowed to be the reason a checkout fails
      // outright — if this query/update has a problem for any reason
      // (table doesn't exist yet in some environment, transient DB hiccup),
      // swallow it and place the order with no pending credit applied
      // rather than letting an unrelated-to-payment table abort the whole
      // transaction. Same defensive reasoning as claimPendingStoreCredit's
      // try/catch in store-credit.ts.
      if (data.contact.email) {
        try {
          const email = data.contact.email.trim().toLowerCase()
          const pending = await tx
            .select()
            .from(pendingStoreCredits)
            .where(and(sql`lower(${pendingStoreCredits.email}) = ${email}`, isNull(pendingStoreCredits.claimedAt), isNull(pendingStoreCredits.canceledAt)))
          for (const row of pending) {
            const [claimed] = await tx
              .update(pendingStoreCredits)
              .set({ claimedAt: new Date(), claimedUserId: userId ?? null })
              .where(and(eq(pendingStoreCredits.id, row.id), isNull(pendingStoreCredits.claimedAt), isNull(pendingStoreCredits.canceledAt)))
              .returning()
            if (!claimed) continue
            creditApplied += Math.min(row.amount, Math.max(0, total - creditApplied))
          }
        } catch (err) {
          console.error(`Failed to check/claim pending store credit for ${data.contact.email}:`, err)
        }
      }
      const amountDue = Math.max(0, Math.round((total - creditApplied) * 100) / 100)

      const [counter] = await tx
        .update(orderCounters)
        .set({ nextOrderNo: sql`${orderCounters.nextOrderNo} + 1` })
        .where(eq(orderCounters.id, 'main'))
        .returning()
      const orderNo = counter.nextOrderNo - 1

      // Best-effort: itemizes the sale in the Square Dashboard by creating a
      // Square Order alongside the payment. Only linked to the payment below
      // if Square's own computed total matches what we're actually charging
      // (amountDue, i.e. total minus any store credit — see createSquareOrder's
      // creditApplied comment for why the Square Order needs that same
      // discount applied) — a mismatch (rare rounding edge case) just means
      // this order won't show line items in Square, never a failed or
      // overcharged payment. Either way, squareOrderLinkError below records
      // exactly why so it's visible on the order itself instead of only in
      // Worker logs.
      const squareOrder = await createSquareOrder({
        orderNo,
        lineItems: lineDetails.map((l) => ({ name: l.name, quantity: l.qty, unitPrice: l.unitPrice })),
        shippingCost,
        tax,
        creditApplied,
        discount: discountAmount > 0 && referral ? { name: `${referral.kind === 'welcome' ? 'Welcome' : 'Referral'} code ${referral.code}`, amount: discountAmount } : undefined,
        recipient: {
          name: `${data.contact.firstName} ${data.contact.lastName}`,
          phone: data.contact.phone || null,
          street: data.contact.street,
          apartment: data.contact.apartment || null,
          city: data.contact.city,
          state: data.contact.state,
          zip: data.contact.zip,
        },
      })
      let squareOrderId: string | null = null
      let squareOrderLinkError: string | null = null
      if ('error' in squareOrder) {
        squareOrderLinkError = squareOrder.error
      } else if (squareOrder.totalCents !== Math.round(amountDue * 100)) {
        squareOrderLinkError = `Square computed a different total ($${(squareOrder.totalCents / 100).toFixed(2)}) than ours ($${amountDue.toFixed(2)}) — order wasn't linked.`
      } else {
        squareOrderId = squareOrder.orderId
      }

      // Fully covered by store credit — skip Square entirely rather than
      // send it a $0 charge (which it'd reject anyway). No card was
      // involved, so there's nothing to tokenize on the client side either
      // (see checkout.tsx's submit()).
      const charge =
        amountDue <= 0
          ? { status: 'paid' as const, squarePaymentId: undefined, paymentMethodSummary: 'Store credit', riskLevel: undefined, avsStatus: undefined, cvvStatus: undefined }
          : await chargeSquarePayment({
              sourceId: data.sourceId ?? null,
              amount: amountDue,
              orderNo,
              squareOrderId,
              billingAddress: {
                addressLine1: data.billing.street,
                addressLine2: data.billing.apartment || undefined,
                locality: data.billing.city,
                administrativeDistrictLevel1: data.billing.state,
                postalCode: data.billing.zip,
              },
            })
      if (charge.status === 'failed') {
        // Logged on the outer (non-transactional) connection so it survives
        // this transaction's rollback — no order row exists for a failed
        // charge, so this is the only record it leaves behind.
        try {
          // Square's raw error (e.g. "Authorization error: 'GENERIC_DECLINE'")
          // goes here for admin to actually diagnose a pattern of declines —
          // the thrown Error below is the friendly, customer-facing version.
          await db.insert(paymentAttempts).values({
            userId,
            email: data.contact.email || null,
            amount: amountDue,
            errorMessage: charge.errorDetail || charge.error || 'Payment failed',
          })
        } catch (err) {
          console.error('Failed to record payment attempt:', err)
        }
        throw new Error(charge.error || 'Payment failed — please check your card details and try again.')
      }

      // Only commissioned on a real 'paid' order — never 'test' (no real
      // money changed hands, SQUARE_ACCESS_TOKEN unset). A referred order
      // fully covered by store credit still reports 'paid' above and still
      // counts: it's a real sale the referral drove, just not a card charge.
      // A scoped affiliate (see computeAffiliateCommission) can land on
      // exactly 0 here if nothing in the cart matches what they're assigned
      // to — still attributed (affiliateId gets set below) so admin can see
      // the click converted to *something*, just with no commission owed.
      const affiliateCommission =
        affiliateAttribution && charge.status === 'paid'
          ? computeAffiliateCommission(
              lineDetails,
              affiliateAttribution.commissionRate,
              affiliateAttribution.restrictToScopedProducts,
              affiliateAttribution.productRates,
            )
          : null
      // Blended effective rate this order actually earned at, snapshotted
      // alongside the dollar amount for the same reason — see the
      // affiliateCommissionRate column's comment in schema.ts.
      const affiliateCommissionRate = affiliateCommission !== null && subtotal > 0 ? Math.round((affiliateCommission / subtotal) * 10000) / 100 : affiliateCommission !== null ? 0 : null
      // Per-line breakdown of the same computation, for order_items below
      // — lets an affiliate see which specific items earned what, not
      // just one blended number for the whole order.
      const lineCommissions =
        affiliateAttribution && charge.status === 'paid'
          ? computeAffiliateLineCommissions(lineDetails, affiliateAttribution.commissionRate, affiliateAttribution.restrictToScopedProducts, affiliateAttribution.productRates)
          : null

      const [order] = await tx
        .insert(orders)
        .values({
          orderNo,
          userId,
          checkoutMode,
          utmSource: traffic?.source ?? null,
          utmMedium: traffic?.medium ?? null,
          utmCampaign: traffic?.campaign ?? null,
          email: data.contact.email,
          phone: data.contact.phone || null,
          firstName: data.contact.firstName,
          lastName: data.contact.lastName,
          street: data.contact.street,
          apartment: data.contact.apartment,
          city: data.contact.city,
          state: data.contact.state,
          zip: data.contact.zip,
          billingFirstName: data.billing.firstName,
          billingLastName: data.billing.lastName,
          billingStreet: data.billing.street,
          billingApartment: data.billing.apartment,
          billingCity: data.billing.city,
          billingState: data.billing.state,
          billingZip: data.billing.zip,
          shipMethod: 'flat',
          subtotal,
          shippingCost,
          tax,
          total,
          creditApplied,
          discountCode: discountAmount > 0 && referral ? referral.code : null,
          discountAmount,
          paymentStatus: charge.status,
          squarePaymentId: charge.squarePaymentId,
          squareOrderId,
          squareOrderLinkError,
          paymentMethodSummary: charge.paymentMethodSummary ?? null,
          riskLevel: charge.riskLevel ?? null,
          avsStatus: charge.avsStatus ?? null,
          cvvStatus: charge.cvvStatus ?? null,
          affiliateId: affiliateCommission !== null ? affiliateAttribution!.affiliateId : null,
          affiliateCommission,
          affiliateCommissionRate,
          hasPreorder,
          preorderAcknowledgedAt: hasPreorder ? new Date() : null,
          combineWithOrderId: combineWithOrderId ?? null,
        })
        .returning()

      await tx.insert(orderItems).values(
        lineDetails.map((l, i) => ({
          orderId: order.id,
          productId: l.productId,
          productName: l.name,
          img: l.img,
          unitPrice: l.unitPrice,
          qty: l.qty,
          isPreorder: l.preorder,
          affiliateCommissionRate: lineCommissions?.[i]?.rate ?? null,
          affiliateCommission: lineCommissions ? lineCommissions[i].commission : null,
        })),
      )

      await tx.insert(orderStatusEvents).values({ orderId: order.id, status: order.fulfillmentStatus })

      // Ledger event written now that the order's id exists — the balance
      // itself was already decremented atomically above, before the Square
      // charge, so this is just the audit trail (account page history,
      // admin visibility) catching up.
      if (creditApplied > 0 && userId) {
        await tx.insert(storeCreditEvents).values({ userId, type: 'redeemed', amount: -creditApplied, orderId: order.id })
      }

      if (data.emailOptIn && data.contact.email) {
        await upsertSubscriber(tx, data.contact.email.trim().toLowerCase(), 'checkout', data.contact.firstName, traffic)
      }

      return {
        orderId: order.id,
        orderNo,
        total,
        creditApplied,
        amountDue,
        paymentStatus: charge.status,
        paymentMethodSummary: charge.paymentMethodSummary ?? null,
        subtotal,
        discountAmount,
        discountCode: discountAmount > 0 && referral ? referral.code : null,
        shippingCost,
        tax,
        lineDetails,
      }
    })

    // Best-effort: record the sale in Square so it shows up as reduced
    // stock for any other app selling against the same Square account. Runs
    // after the order is already placed and paid for — a failure here
    // shouldn't undo a successful, already-charged order.
    for (const line of squareLines) {
      const product = productById.get(line.productId)!
      try {
        await recordSquareInventorySale(product.squareVariationId!, line.qty, result.orderNo)
      } catch (err) {
        console.error(`Failed to record Square inventory sale for order ${result.orderNo}:`, err)
      }
    }
    for (const g of giftLines) {
      try {
        await recordSquareInventorySale(g.variationId, g.qty, result.orderNo)
      } catch (err) {
        console.error(`Failed to record Square inventory for free gift on order ${result.orderNo}:`, err)
      }
    }

    // Looked up here (not just passed through) because the email needs the
    // anchor's human-facing order NUMBER, not the id resolved above —
    // same reasoning as the equivalent lookup in
    // customers.ts/admin.ts for the order detail pages' own "waiting to
    // ship together" banner.
    let combineWithOrderNo: number | undefined
    if (combineWithOrderId) {
      const [anchor] = await db.select({ orderNo: orders.orderNo }).from(orders).where(eq(orders.id, combineWithOrderId)).limit(1)
      combineWithOrderNo = anchor?.orderNo
    }

    // Best-effort: email the customer a confirmation with what they bought.
    // Also runs after the order is already placed and paid for — a failed
    // send should never undo or block a successful, already-charged order.
    // The outcome is logged to email_events either way so it's visible in
    // admin instead of only living in Cloudflare's worker logs.
    try {
      const sendResult = await sendOrderConfirmationEmail({
        orderId: result.orderId,
        orderNo: result.orderNo,
        email: data.contact.email || null,
        firstName: data.contact.firstName || null,
        lastName: data.contact.lastName || null,
        street: data.contact.street || null,
        apartment: data.contact.apartment || null,
        city: data.contact.city || null,
        state: data.contact.state || null,
        zip: data.contact.zip || null,
        subtotal: result.subtotal,
        discountAmount: result.discountAmount,
        discountCode: result.discountCode,
        shippingCost: result.shippingCost,
        tax: result.tax,
        total: result.total,
        paymentMethodSummary: result.paymentMethodSummary,
        items: result.lineDetails.map((l) => ({ productName: l.name, qty: l.qty, unitPrice: l.unitPrice, img: l.img })),
        hasPreorder,
        combineWithOrderNo,
        // Never in the AK/HI branch, where shippingCostOverride is a live
        // rate that could happen to equal the top-up.
        envelopeTopUp: !isHiAk && shippingCostOverride === ENVELOPE_TO_BOX_SHIPPING_TOP_UP,
        hasAccount: !!userId,
      })
      await db.insert(emailEvents).values({
        orderId: result.orderId,
        email: data.contact.email || null,
        type: 'order_confirmation',
        status: sendResult.status,
        errorMessage: sendResult.error ?? null,
        resendId: sendResult.resendId ?? null,
      })
    } catch (err) {
      console.error(`Failed to send confirmation email for order ${result.orderNo}:`, err)
    }

    // A gift earned but not given because it ran out between the cart and
    // the charge: tell the shopper on the confirmation, kindly.
    const earnedGifts = computeFreeGifts(data.lines).filter((g) => giftById.has(g.productId))
    const shortGift = earnedGifts.find((g) => (giftLines.find((l) => l.productId === g.productId)?.qty ?? 0) < g.qty)
    const giftNote = shortGift
      ? (giftLines.find((l) => l.productId === shortGift.productId)?.qty ?? 0) > 0
        ? `We had fewer free ${giftById.get(shortGift.productId)!.name.replace(/^Pokemon\s+/, '').replace(/\s*\(Simplified Chinese\)/, '')}s left than your order earned, so it includes the last ones we had. Everything else in your order is complete.`
        : `The free ${giftById.get(shortGift.productId)!.name.replace(/^Pokemon\s+/, '').replace(/\s*\(Simplified Chinese\)/, '')} ran out just before your order went through, so it isn't included. Everything else in your order is complete and you weren't charged for it.`
      : undefined

    return {
      orderNo: result.orderNo,
      total: result.total,
      creditApplied: result.creditApplied,
      amountDue: result.amountDue,
      paymentStatus: result.paymentStatus,
      giftNote,
    }
  })
