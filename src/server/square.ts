// Plain fetch against Square's REST API — deliberately avoids the official
// Square Node SDK so this keeps working unmodified on Cloudflare Workers.

const SQUARE_VERSION = '2025-01-23'

// Square hard-caps idempotency_key at 45 characters ("Field must not be
// greater than 45 length" on the request) — a limit a previous fix here
// didn't account for (`ebi-order-${orderNo}-${crypto.randomUUID()}` runs
// ~49 chars), which is what broke checkout again right after fixing the
// original key-collision bug. Builds a short, still-per-attempt-unique
// key (prefix + orderNo + a de-hyphenated UUID), then hard-truncates to
// 45 as a backstop so this exact mistake can't recur even if the prefix
// changes later without someone re-checking the arithmetic.
export function freshIdempotencyKey(prefix: string, id: string | number): string {
  return `${prefix}${id}-${crypto.randomUUID().replace(/-/g, '')}`.slice(0, 45)
}

interface ChargeResult {
  status: 'paid' | 'test' | 'failed'
  squarePaymentId?: string
  paymentMethodSummary?: string
  // Square's fraud risk assessment and AVS/CVV match results — see the
  // riskLevel/avsStatus/cvvStatus columns in schema.ts for what these mean
  // and why they're worth keeping. Only ever set on a 'paid' result.
  riskLevel?: string
  avsStatus?: string
  cvvStatus?: string
  // Customer-facing — see DECLINE_MESSAGES below. Never Square's raw
  // errors[0].detail text (things like "Authorization error:
  // 'GENERIC_DECLINE'" read as a broken site to a shopper, not a declined
  // card).
  error?: string
  // Square's own error code/detail, unfiltered — logged to
  // paymentAttempts.errorMessage in orders.ts for admin to actually
  // diagnose a pattern of declines, never shown to the customer.
  errorDetail?: string
}

// Square's own reference for payments.errors[].code — only the card-decline
// codes a shopper can personally act on get a specific message; anything
// else (and anything not in this map) falls back to the generic one below
// rather than ever surfacing Square's raw error text to a customer.
const DECLINE_MESSAGES: Record<string, string> = {
  CVV_FAILURE: "The security code (CVV) didn't match your card. Please check it and try again.",
  ADDRESS_VERIFICATION_FAILURE: "The billing address didn't match your card. Please check it and try again.",
  INVALID_EXPIRATION: 'Please check your card\'s expiration date and try again.',
  CARD_EXPIRED: 'That card has expired. Please use a different card.',
  INSUFFICIENT_FUNDS: 'Your card was declined for insufficient funds.',
  CARD_NOT_SUPPORTED: "This card type isn't supported. Please try a different card.",
  TRANSACTION_LIMIT: 'This purchase exceeds a limit your bank has set on the card. Please contact your bank or try a different card.',
  PAYMENT_LIMIT_EXCEEDED: 'This purchase exceeds a limit on your account. Please contact your bank or try a smaller order.',
}
const GENERIC_DECLINE_MESSAGE = 'Your card was declined. Please try a different card, contact your bank, or try again in a moment.'

const CARD_BRAND_LABEL: Record<string, string> = {
  VISA: 'Visa',
  MASTERCARD: 'Mastercard',
  AMERICAN_EXPRESS: 'Amex',
  DISCOVER: 'Discover',
  DISCOVER_DINERS: 'Diners Club',
  JCB: 'JCB',
  UNIONPAY: 'UnionPay',
  INTERAC: 'Interac',
}

const WALLET_BRAND_LABEL: Record<string, string> = {
  APPLE_PAY: 'Apple Pay',
  GOOGLE_PAY: 'Google Pay',
  CASH_APP: 'Cash App Pay',
  SQUARE_CASH: 'Cash App Pay',
}

// Square's Payments API already redacts card numbers to brand + last 4 in
// its response (never the full PAN or CVV) — this just picks the most
// readable label out of what it gives us, same "Visa ending in 4242" /
// "Apple Pay" style every card processor's own receipts use.
function describeSquarePaymentMethod(payment: any): string | undefined {
  const walletBrand = payment?.wallet_details?.brand
  if (walletBrand) return WALLET_BRAND_LABEL[walletBrand] ?? walletBrand

  const card = payment?.card_details?.card
  if (card?.last_4) {
    const brand = CARD_BRAND_LABEL[card.card_brand] ?? card.card_brand ?? 'Card'
    return `${brand} •••• ${card.last_4}`
  }

  return undefined
}

function squareConfig() {
  const accessToken = process.env.SQUARE_ACCESS_TOKEN
  const locationId = process.env.SQUARE_LOCATION_ID
  const environment = process.env.SQUARE_ENVIRONMENT === 'production' ? 'production' : 'sandbox'
  const baseUrl = environment === 'production' ? 'https://connect.squareup.com' : 'https://connect.squareupsandbox.com'
  return { accessToken, locationId, baseUrl }
}

function squareHeaders(accessToken: string) {
  return {
    Authorization: `Bearer ${accessToken}`,
    'Content-Type': 'application/json',
    'Square-Version': SQUARE_VERSION,
  }
}

// A fixed uid (not Square-generated) for the one shipment fulfillment every
// order gets — lets completeSquareOrderFulfillment below target it directly
// with an UpdateOrder call instead of first fetching the order to look it
// up. Only meaningful within one order, so a constant is fine.
const SHIPMENT_FULFILLMENT_UID = 'shipment'

// Creates a Square Order carrying line items (plus shipping/tax as their own
// ad-hoc lines) so the sale shows up itemized in the Square Dashboard —
// otherwise CreatePayment alone only ever tells Square a single dollar
// amount, with no idea what was actually sold. Ad-hoc line items (name +
// price) are used instead of catalog_object_id so this works whether or not
// the product is linked to Square's catalog. Best-effort: returns a human-
// readable `error` on any failure (including Square not configured) instead
// of throwing, and the caller should still charge the payment without an
// order_id rather than block checkout over dashboard cosmetics — but the
// caller also persists that error (orders.squareOrderLinkError) so "why
// didn't this show up in Square" is answerable from the admin panel instead
// of needing Cloudflare Worker logs. Also returns Square's own computed
// total so the caller can refuse to link a mismatched order rather than
// risk CreatePayment rejecting (or silently overcharging) over a rounding
// difference.
//
// Carries a SHIPMENT fulfillment (state PROPOSED) rather than none — Square
// auto-completes an order the moment it's fully paid *only when it has no
// fulfillments*; without this, every order would show as "Completed" in
// Square's dashboard the instant it's paid, even though nothing has shipped
// yet, and Shippo's "import from Square" flow needs a real fulfillment to
// recognize the order as still needing a label in the first place.
export async function createSquareOrder(opts: {
  orderNo: number
  lineItems: Array<{ name: string; quantity: number; unitPrice: number }>
  shippingCost: number
  tax: number
  // Store credit applied at checkout (orders.ts's amountDue = total -
  // creditApplied) — must be mirrored here as an order-level discount so
  // Square's own computed total lands on amountDue, not the pre-credit
  // total. Without this, the payment (charged at amountDue) and the Square
  // Order it's linked to (totaling the full pre-credit amount) disagree,
  // and Square's Payments API rejects the charge outright with "The
  // payment total does not match the order total" — every time, for every
  // customer who applies any store credit, not an occasional glitch.
  creditApplied?: number
  // Referral code discount (orders.ts), already taken off the subtotal
  // before tax. Sent as its own named order-level discount so the Square
  // dashboard shows which code was used, and so Square's total matches the
  // charge for the same reason as creditApplied above.
  discount?: { name: string; amount: number }
  recipient: {
    name: string
    phone: string | null
    street: string
    apartment: string | null
    city: string
    state: string
    zip: string
  }
}): Promise<{ orderId: string; totalCents: number } | { error: string }> {
  const { accessToken, locationId, baseUrl } = squareConfig()
  if (!accessToken || !locationId) return { error: 'Square is not configured (missing access token or location id).' }

  const lineItems = opts.lineItems.map((l) => ({
    name: l.name,
    quantity: String(l.quantity),
    base_price_money: { amount: Math.round(l.unitPrice * 100), currency: 'USD' },
  }))
  if (opts.shippingCost > 0) {
    lineItems.push({ name: 'Shipping', quantity: '1', base_price_money: { amount: Math.round(opts.shippingCost * 100), currency: 'USD' } })
  }
  if (opts.tax > 0) {
    lineItems.push({ name: 'Tax', quantity: '1', base_price_money: { amount: Math.round(opts.tax * 100), currency: 'USD' } })
  }

  try {
    const res = await fetch(`${baseUrl}/v2/orders`, {
      method: 'POST',
      headers: squareHeaders(accessToken),
      body: JSON.stringify({
        // Same reasoning as chargeSquarePayment's idempotency_key below —
        // this call and the charge share the same orderNo, allocated inside
        // the same transaction a failed charge rolls back, so a bare
        // `-create` key can collide across unrelated retries just like the
        // payment key did.
        idempotency_key: freshIdempotencyKey('ord', opts.orderNo),
        order: {
          location_id: locationId,
          line_items: lineItems,
          // Mirrors the credit already subtracted from the actual charge
          // (see the comment on creditApplied above) — an order-level,
          // fixed-amount discount so Square's own total comes out to
          // amountDue, matching what chargeSquarePayment actually charges.
          ...(() => {
            const discounts = [
              ...(opts.discount && opts.discount.amount > 0
                ? [{ name: opts.discount.name, amount_money: { amount: Math.round(opts.discount.amount * 100), currency: 'USD' }, scope: 'ORDER' }]
                : []),
              ...(opts.creditApplied && opts.creditApplied > 0
                ? [{ name: 'Store credit', amount_money: { amount: Math.round(opts.creditApplied * 100), currency: 'USD' }, scope: 'ORDER' }]
                : []),
            ]
            return discounts.length > 0 ? { discounts } : {}
          })(),
          fulfillments: [
            {
              uid: SHIPMENT_FULFILLMENT_UID,
              type: 'SHIPMENT',
              state: 'PROPOSED',
              shipment_details: {
                recipient: {
                  display_name: opts.recipient.name,
                  phone_number: opts.recipient.phone || undefined,
                  address: {
                    address_line_1: opts.recipient.street,
                    address_line_2: opts.recipient.apartment || undefined,
                    locality: opts.recipient.city,
                    administrative_district_level_1: opts.recipient.state,
                    postal_code: opts.recipient.zip,
                    country: 'US',
                  },
                },
              },
            },
          ],
        },
      }),
    })
    const json = await res.json().catch(() => null)
    if (!res.ok) {
      const message = json?.errors?.[0]?.detail || `Square API error (${res.status})`
      console.error(`Failed to create Square order for order ${opts.orderNo}:`, json?.errors)
      return { error: message }
    }
    const orderId = json?.order?.id
    const totalCents = json?.order?.total_money?.amount
    if (!orderId || typeof totalCents !== 'number') return { error: 'Unexpected response from Square (missing order id or total).' }
    return { orderId, totalCents }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error(`Failed to create Square order for order ${opts.orderNo}:`, err)
    return { error: message }
  }
}

// Marks the order's shipment fulfillment (and the order itself) COMPLETED
// in Square with the real tracking info attached — called when admin
// records a shipment on this site (see adminCreateShipment), so Square's
// own dashboard reflects reality instead of sitting stale at whatever
// state it was in from checkout. Best-effort, same as createSquareOrder:
// never blocks or fails the actual shipment record, just logs on failure.
// UpdateOrder requires the order's current version (optimistic concurrency)
// — fetched fresh right before updating rather than trusting a stale one.
export async function completeSquareOrderFulfillment(opts: {
  squareOrderId: string
  trackingNumber: string | null
  carrier: string | null
}): Promise<{ ok: true } | { error: string }> {
  const { accessToken, locationId, baseUrl } = squareConfig()
  if (!accessToken || !locationId) return { error: 'Square is not configured (missing access token or location id).' }

  try {
    const getRes = await fetch(`${baseUrl}/v2/orders/${opts.squareOrderId}`, {
      method: 'GET',
      headers: squareHeaders(accessToken),
    })
    const getJson = await getRes.json().catch(() => null)
    if (!getRes.ok) {
      const message = getJson?.errors?.[0]?.detail || `Square API error (${getRes.status})`
      console.error(`Failed to fetch Square order ${opts.squareOrderId} before completing fulfillment:`, getJson?.errors)
      return { error: message }
    }
    const version = getJson?.order?.version
    if (typeof version !== 'number') return { error: 'Unexpected response from Square (missing order version).' }

    const res = await fetch(`${baseUrl}/v2/orders/${opts.squareOrderId}`, {
      method: 'PUT',
      headers: squareHeaders(accessToken),
      body: JSON.stringify({
        // Square order/catalog ids run ~20-30 chars on their own, so a bare
        // `-ship` suffix was already close to the 45-char cap (see
        // freshIdempotencyKey's comment) — same fix, applied before it
        // actually broke here too.
        idempotency_key: freshIdempotencyKey('shp', opts.squareOrderId),
        order: {
          location_id: locationId,
          version,
          state: 'COMPLETED',
          fulfillments: [
            {
              uid: SHIPMENT_FULFILLMENT_UID,
              state: 'COMPLETED',
              shipment_details: {
                tracking_number: opts.trackingNumber || undefined,
                carrier: opts.carrier || undefined,
              },
            },
          ],
        },
      }),
    })
    const json = await res.json().catch(() => null)
    if (!res.ok) {
      const message = json?.errors?.[0]?.detail || `Square API error (${res.status})`
      console.error(`Failed to complete Square order fulfillment ${opts.squareOrderId}:`, json?.errors)
      return { error: message }
    }
    return { ok: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error(`Failed to complete Square order fulfillment ${opts.squareOrderId}:`, err)
    return { error: message }
  }
}

export async function chargeSquarePayment(opts: {
  sourceId: string | null
  amount: number
  orderNo: number
  squareOrderId?: string | null
  billingAddress?: { addressLine1: string; addressLine2?: string; locality: string; administrativeDistrictLevel1: string; postalCode: string }
}): Promise<ChargeResult> {
  const { accessToken, locationId, baseUrl } = squareConfig()

  if (!accessToken || !locationId) {
    // Square isn't configured yet — record the order without charging so the
    // rest of the flow (DB, admin panel) can still be exercised end to end.
    // Set SQUARE_ACCESS_TOKEN / SQUARE_LOCATION_ID to go live.
    return { status: 'test' }
  }

  if (!opts.sourceId) {
    return { status: 'failed', error: 'Missing payment token from Square Web Payments SDK.' }
  }

  // Generated once, outside the retry loop below — reusing the SAME key
  // across retries of this one logical attempt is exactly what Square's
  // own idempotency docs recommend for a transient failure (network
  // error, 429, 5xx): it's how a retry is guaranteed to either land the
  // original charge or safely no-op, never double-charge the card. A
  // fresh key per call still only ever happens once per actual checkout
  // attempt (see freshIdempotencyKey's own comment) — this loop is all
  // one attempt, just retried.
  const idempotencyKey = freshIdempotencyKey('pay', opts.orderNo)
  const body = JSON.stringify({
    source_id: opts.sourceId,
    idempotency_key: idempotencyKey,
    amount_money: {
      amount: Math.round(opts.amount * 100),
      currency: 'USD',
    },
    location_id: locationId,
    ...(opts.squareOrderId && { order_id: opts.squareOrderId }),
    // Full billing address strengthens Square's AVS fraud check beyond
    // the postal-code-only check baked into the card widget itself.
    ...(opts.billingAddress && {
      billing_address: {
        address_line_1: opts.billingAddress.addressLine1,
        address_line_2: opts.billingAddress.addressLine2 || undefined,
        locality: opts.billingAddress.locality,
        administrative_district_level_1: opts.billingAddress.administrativeDistrictLevel1,
        postal_code: opts.billingAddress.postalCode,
        country: 'US',
      },
    }),
  })

  // Up to 3 attempts total. Only ever retries a TRANSIENT failure — a
  // network error, a 429 (rate limited), or a 5xx (Square's own server
  // trouble) — never a real decline or validation error (4xx other than
  // 429), which would just fail again identically. Square documents 429
  // and 5xx as the cases worth retrying; everything else is final.
  let lastError = 'Payment failed — please check your card details and try again.'
  let lastErrorDetail = lastError
  for (let attempt = 1; attempt <= 3; attempt++) {
    let res: Response
    try {
      res = await fetch(`${baseUrl}/v2/payments`, { method: 'POST', headers: squareHeaders(accessToken), body })
    } catch (err) {
      lastErrorDetail = err instanceof Error ? err.message : 'Could not reach Square — please try again.'
      lastError = 'Could not reach Square — please try again.'
      if (attempt < 3) {
        await new Promise((r) => setTimeout(r, attempt * 400))
        continue
      }
      return { status: 'failed', error: lastError, errorDetail: lastErrorDetail }
    }

    const json = await res.json().catch(() => null)

    if (res.ok) {
      return {
        status: 'paid',
        squarePaymentId: json?.payment?.id,
        paymentMethodSummary: describeSquarePaymentMethod(json?.payment),
        riskLevel: json?.payment?.risk_evaluation?.risk_level,
        avsStatus: json?.payment?.card_details?.avs_status,
        cvvStatus: json?.payment?.card_details?.cvv_status,
      }
    }

    // PAYMENT_METHOD_ERROR is Square's own category for an actual card
    // decline — map its code to a message the shopper can act on. Anything
    // else (validation, rate limit, Square's own server trouble) keeps the
    // generic fallback rather than guessing at a decline reason that isn't
    // one.
    const squareError = json?.errors?.[0]
    lastErrorDetail = squareError?.detail || `Square API error (${res.status})`
    lastError =
      squareError?.category === 'PAYMENT_METHOD_ERROR'
        ? (DECLINE_MESSAGES[squareError?.code] ?? GENERIC_DECLINE_MESSAGE)
        : 'Payment failed — please check your card details and try again.'
    const transient = res.status === 429 || res.status >= 500
    if (!transient || attempt === 3) {
      return { status: 'failed', error: lastError, errorDetail: lastErrorDetail }
    }
    await new Promise((r) => setTimeout(r, attempt * 400))
  }

  return { status: 'failed', error: lastError, errorDetail: lastErrorDetail }
}

interface RefundResult {
  status: 'refunded' | 'failed'
  squareRefundId?: string
  // Square's own refund status — PENDING | COMPLETED | REJECTED | FAILED.
  // A 'refunded' result with status PENDING means Square accepted the
  // request but hasn't settled it yet; the refund webhook (see
  // server/square-webhook.ts) updates refundEvents as it progresses to
  // COMPLETED, same as a refund issued directly from Square's dashboard.
  refundStatus?: string
  error?: string
}

// Admin-facing (called from adminCancelAndRefundOrder, never from customer
// checkout), so unlike chargeSquarePayment's decline-message mapping, the
// error here is Square's own raw detail — admin wants the technical reason,
// not a softened one. Deliberately does NOT write to refundEvents itself:
// the webhook is the single source of truth for refund status (PENDING ->
// COMPLETED, and whatever Square considers this refund's final state), so
// writing here too would just be a second, possibly-stale copy to keep in
// sync. The order page's "Refunded $X" simply lags a few seconds behind
// this call succeeding, same lag a dashboard-initiated refund already has.
export async function refundSquarePayment(opts: {
  squarePaymentId: string
  amount: number
  orderNo: number
  reason?: string
  // Optional per-attempt key from the caller. The partial refund form makes
  // one each time the admin confirms, so a double-submitted or retried
  // request for that same confirmation is the same refund to Square, not a
  // second one. Omitted, every call gets a fresh key as before.
  idempotencyKey?: string
}): Promise<RefundResult> {
  const { accessToken, baseUrl } = squareConfig()
  if (!accessToken) throw new Error('Square is not configured (SQUARE_ACCESS_TOKEN missing).')

  const idempotencyKey = opts.idempotencyKey ?? freshIdempotencyKey('rfnd', opts.orderNo)
  const body = JSON.stringify({
    idempotency_key: idempotencyKey,
    amount_money: { amount: Math.round(opts.amount * 100), currency: 'USD' },
    payment_id: opts.squarePaymentId,
    ...(opts.reason ? { reason: opts.reason } : {}),
  })

  // Same retry shape as chargeSquarePayment — only a transient failure
  // (network, 429, 5xx) is worth retrying with the same idempotency key;
  // a real rejection (payment already refunded, invalid amount, etc.)
  // would just fail again identically.
  let lastError = 'Refund request failed — please try again or refund directly in Square.'
  for (let attempt = 1; attempt <= 3; attempt++) {
    let res: Response
    try {
      res = await fetch(`${baseUrl}/v2/refunds`, { method: 'POST', headers: squareHeaders(accessToken), body })
    } catch (err) {
      lastError = err instanceof Error ? err.message : 'Could not reach Square — please try again.'
      if (attempt < 3) {
        await new Promise((r) => setTimeout(r, attempt * 400))
        continue
      }
      return { status: 'failed', error: lastError }
    }

    const json = await res.json().catch(() => null)

    if (res.ok) {
      return { status: 'refunded', squareRefundId: json?.refund?.id, refundStatus: json?.refund?.status }
    }

    lastError = json?.errors?.[0]?.detail || `Square API error (${res.status})`
    const transient = res.status === 429 || res.status >= 500
    if (!transient || attempt === 3) {
      return { status: 'failed', error: lastError }
    }
    await new Promise((r) => setTimeout(r, attempt * 400))
  }

  return { status: 'failed', error: lastError }
}

export interface SquareCatalogOption {
  variationId: string
  label: string
  sku?: string
}

// Lists item variations from the seller's Square catalog, for the admin
// picker that links one of our products to a Square-tracked item — this is
// how stock ends up shared with whatever other app/POS also sells against
// this same Square account.
export async function searchSquareCatalogItems(query?: string): Promise<SquareCatalogOption[]> {
  const { accessToken, baseUrl } = squareConfig()
  if (!accessToken) throw new Error('Square is not configured (SQUARE_ACCESS_TOKEN missing).')

  const body: Record<string, unknown> = { limit: 100 }
  if (query) body.text_filter = query

  const res = await fetch(`${baseUrl}/v2/catalog/search-catalog-items`, {
    method: 'POST',
    headers: squareHeaders(accessToken),
    body: JSON.stringify(body),
  })
  const json = await res.json().catch(() => null)
  if (!res.ok) throw new Error(json?.errors?.[0]?.detail || `Square API error (${res.status})`)

  const options: SquareCatalogOption[] = []
  for (const item of json?.items ?? []) {
    const itemName = item.item_data?.name ?? 'Unnamed item'
    for (const variation of item.item_data?.variations ?? []) {
      const variationName = variation.item_variation_data?.name
      const label = variationName && variationName !== 'Regular' ? `${itemName} — ${variationName}` : itemName
      options.push({ variationId: variation.id, label, sku: variation.item_variation_data?.sku || undefined })
    }
  }
  return options
}

// Live stock counts for the given Square item-variation ids, keyed by
// variation id. A variation with no inventory data yet (never adjusted, or
// tracking not enabled in Square) is simply absent from the response — the
// caller should treat that as 0, not throw.
export async function getSquareInventoryCounts(variationIds: string[]): Promise<Record<string, number>> {
  const { accessToken, locationId, baseUrl } = squareConfig()
  if (!accessToken || !locationId) throw new Error('Square is not configured (SQUARE_ACCESS_TOKEN / SQUARE_LOCATION_ID missing).')
  if (variationIds.length === 0) return {}

  const res = await fetch(`${baseUrl}/v2/inventory/counts/batch-retrieve`, {
    method: 'POST',
    headers: squareHeaders(accessToken),
    body: JSON.stringify({ catalog_object_ids: variationIds, location_ids: [locationId] }),
  })
  const json = await res.json().catch(() => null)
  if (!res.ok) throw new Error(json?.errors?.[0]?.detail || `Square API error (${res.status})`)

  const counts: Record<string, number> = {}
  for (const count of json?.counts ?? []) {
    if (count.state !== 'IN_STOCK') continue
    counts[count.catalog_object_id] = (counts[count.catalog_object_id] ?? 0) + Number(count.quantity ?? 0)
  }
  return counts
}

// Records a sale against Square's inventory (IN_STOCK -> SOLD) so a purchase
// made here shows up as reduced stock everywhere else selling against the
// same Square account. Best-effort from the caller's side — this runs after
// the order is already placed and paid for, so a failure here shouldn't
// undo the order, just get logged.
export async function recordSquareInventorySale(variationId: string, quantity: number, orderNo: number): Promise<void> {
  const { accessToken, locationId, baseUrl } = squareConfig()
  if (!accessToken || !locationId) return

  const res = await fetch(`${baseUrl}/v2/inventory/changes/batch-create`, {
    method: 'POST',
    headers: squareHeaders(accessToken),
    body: JSON.stringify({
      // Same 45-char-cap fix as the other idempotency keys in this file —
      // variationId alone can run ~26 chars, which was already pushing the
      // old `ebi-order-<orderNo>-sale-<variationId>` format toward the
      // limit for larger order numbers.
      idempotency_key: freshIdempotencyKey('sal', `${orderNo}-${variationId}`),
      changes: [
        {
          type: 'ADJUSTMENT',
          adjustment: {
            catalog_object_id: variationId,
            location_id: locationId,
            from_state: 'IN_STOCK',
            to_state: 'SOLD',
            quantity: String(quantity),
            occurred_at: new Date().toISOString(),
          },
        },
      ],
      ignore_unchanged_counts: true,
    }),
  })

  if (!res.ok) {
    const json = await res.json().catch(() => null)
    console.error(`Square inventory sale adjustment failed for order ${orderNo}, variation ${variationId}:`, json?.errors?.[0]?.detail || res.status)
  }
}

// Current catalog price for the given Square item-variation ids, keyed by
// variation id, in dollars. A variation using Square's "variable pricing"
// (no fixed price_money set) is simply absent from the response — the
// caller should fall back to the stored price, not treat it as free.
export async function getSquareCatalogPrices(variationIds: string[]): Promise<Record<string, number>> {
  const { accessToken, baseUrl } = squareConfig()
  if (!accessToken) throw new Error('Square is not configured (SQUARE_ACCESS_TOKEN missing).')
  if (variationIds.length === 0) return {}

  const res = await fetch(`${baseUrl}/v2/catalog/batch-retrieve`, {
    method: 'POST',
    headers: squareHeaders(accessToken),
    body: JSON.stringify({ object_ids: variationIds }),
  })
  const json = await res.json().catch(() => null)
  if (!res.ok) throw new Error(json?.errors?.[0]?.detail || `Square API error (${res.status})`)

  const prices: Record<string, number> = {}
  for (const obj of json?.objects ?? []) {
    const amount = obj?.item_variation_data?.price_money?.amount
    if (amount != null) prices[obj.id] = amount / 100
  }
  return prices
}

// Photo Square itself has on file for each item variation, keyed by
// variation id — for marketplace-order emails (see marketplace_orders),
// where the item may not be linked to (or may not even correspond to) one
// of our own products, so this is checked before falling back to a match
// against our products table. The image lives on the *parent* item, not
// the variation, and images are a separate catalog object type — one
// batch-retrieve call with include_related_objects pulls both relations in
// alongside the variations actually requested rather than needing three
// separate round trips (variation -> item -> image).
export async function getSquareCatalogImages(variationIds: string[]): Promise<Record<string, string>> {
  const { accessToken, baseUrl } = squareConfig()
  if (!accessToken) throw new Error('Square is not configured (SQUARE_ACCESS_TOKEN missing).')
  if (variationIds.length === 0) return {}

  const res = await fetch(`${baseUrl}/v2/catalog/batch-retrieve`, {
    method: 'POST',
    headers: squareHeaders(accessToken),
    body: JSON.stringify({ object_ids: variationIds, include_related_objects: true }),
  })
  const json = await res.json().catch(() => null)
  if (!res.ok) throw new Error(json?.errors?.[0]?.detail || `Square API error (${res.status})`)

  const related = json?.related_objects ?? []
  const imageUrlById = new Map<string, string>()
  const itemImageId = new Map<string, string>()
  for (const obj of related) {
    if (obj.type === 'IMAGE' && obj.image_data?.url) imageUrlById.set(obj.id, obj.image_data.url)
    if (obj.type === 'ITEM' && obj.item_data?.image_ids?.[0]) itemImageId.set(obj.id, obj.item_data.image_ids[0])
  }

  const images: Record<string, string> = {}
  for (const obj of json?.objects ?? []) {
    const itemId = obj?.item_variation_data?.item_id
    const imageId = itemId ? itemImageId.get(itemId) : undefined
    const url = imageId ? imageUrlById.get(imageId) : undefined
    if (url) images[obj.id] = url
  }
  return images
}

// Item name + photo Square has on file for each variation, keyed by
// variation id — lets admin's product list show what a squareVariationId
// actually points to (name + a thumbnail) next to the product it's linked
// on, so a wrong/stale link is obvious at a glance instead of only
// surfacing as a price/stock mismatch after a customer's already bought
// it (see the comment on orders.ts's live-price lookup for why a bad link
// is a real-money problem, not just cosmetic). Same batch-retrieve shape
// as getSquareCatalogImages, just also pulling the name out of the same
// response instead of a second round trip — and the same variation/item
// naming convention searchSquareCatalogItems uses, so the label here
// matches what admin picked from that same dropdown when linking it.
export async function getSquareCatalogDetails(variationIds: string[]): Promise<Record<string, { name: string; imageUrl?: string }>> {
  const { accessToken, baseUrl } = squareConfig()
  if (!accessToken) throw new Error('Square is not configured (SQUARE_ACCESS_TOKEN missing).')
  if (variationIds.length === 0) return {}

  const res = await fetch(`${baseUrl}/v2/catalog/batch-retrieve`, {
    method: 'POST',
    headers: squareHeaders(accessToken),
    body: JSON.stringify({ object_ids: variationIds, include_related_objects: true }),
  })
  const json = await res.json().catch(() => null)
  if (!res.ok) throw new Error(json?.errors?.[0]?.detail || `Square API error (${res.status})`)

  const related = json?.related_objects ?? []
  const imageUrlById = new Map<string, string>()
  const itemImageId = new Map<string, string>()
  const itemNameById = new Map<string, string>()
  for (const obj of related) {
    if (obj.type === 'IMAGE' && obj.image_data?.url) imageUrlById.set(obj.id, obj.image_data.url)
    if (obj.type === 'ITEM') {
      if (obj.item_data?.image_ids?.[0]) itemImageId.set(obj.id, obj.item_data.image_ids[0])
      itemNameById.set(obj.id, obj.item_data?.name ?? 'Unnamed item')
    }
  }

  const details: Record<string, { name: string; imageUrl?: string }> = {}
  for (const obj of json?.objects ?? []) {
    const itemId = obj?.item_variation_data?.item_id
    const itemName = (itemId && itemNameById.get(itemId)) || 'Unnamed item'
    const variationName = obj?.item_variation_data?.name
    const name = variationName && variationName !== 'Regular' ? `${itemName} — ${variationName}` : itemName
    const imageId = itemId ? itemImageId.get(itemId) : undefined
    const imageUrl = imageId ? imageUrlById.get(imageId) : undefined
    details[obj.id] = { name, imageUrl }
  }
  return details
}

// Replaces `stock` and `price` with live Square values for any item linked
// via squareVariationId, leaving unmapped items untouched. Falls back to
// whatever was already stored if Square can't be reached — a Square outage
// shouldn't take the storefront down, it should just show slightly stale
// numbers for the (opt-in) mapped products. Stock defaults to 0 when Square
// has no count for a variation (no inventory record = none in stock), but
// price never silently defaults to 0 — an untracked/variable price just
// falls back to whatever was already stored, since a wrong price is a much
// costlier mistake than a wrong stock count.
// Storefront display data (stock badges, prices on cards) is cached for a
// short time so every page view doesn't wait on two Square API calls. This
// only affects what pages *show*: checkout (orders.ts) reads Square live and
// re-validates stock and price before charging, and admin passes
// { fresh: true } so its numbers are always live.
const SQUARE_DISPLAY_TTL_MS = 60_000
type SquareDisplayData = { counts: Record<string, number>; prices: Record<string, number> }
const squareDisplayMemo = new Map<string, { at: number; data: SquareDisplayData }>()

async function getSquareDisplayData(variationIds: string[], fresh: boolean): Promise<SquareDisplayData> {
  const key = [...variationIds].sort().join(',')
  const now = Date.now()
  if (!fresh) {
    const hit = squareDisplayMemo.get(key)
    if (hit && now - hit.at < SQUARE_DISPLAY_TTL_MS) return hit.data
    // Shared across Worker isolates through the Cache API when available.
    const cache = (globalThis as { caches?: { default?: Cache } }).caches?.default
    const cacheReq = new Request(`https://square-display.internal/${encodeURIComponent(key).slice(0, 1800)}`)
    if (cache) {
      try {
        const res = await cache.match(cacheReq)
        if (res) {
          const data = (await res.json()) as SquareDisplayData
          squareDisplayMemo.set(key, { at: now, data })
          return data
        }
      } catch {
        /* cache miss or unavailable: fall through to Square */
      }
    }
    const [counts, prices] = await Promise.all([getSquareInventoryCounts(variationIds), getSquareCatalogPrices(variationIds)])
    const data = { counts, prices }
    squareDisplayMemo.set(key, { at: now, data })
    if (cache) {
      try {
        await cache.put(
          cacheReq,
          new Response(JSON.stringify(data), {
            headers: { 'content-type': 'application/json', 'cache-control': `max-age=${SQUARE_DISPLAY_TTL_MS / 1000}` },
          }),
        )
      } catch {
        /* best effort */
      }
    }
    return data
  }
  const [counts, prices] = await Promise.all([getSquareInventoryCounts(variationIds), getSquareCatalogPrices(variationIds)])
  return { counts, prices }
}

export async function overlaySquareData<T extends { squareVariationId?: string | null; stock: number; price: number }>(
  items: T[],
  opts: { fresh?: boolean } = {},
): Promise<T[]> {
  const mapped = items.filter((i): i is T & { squareVariationId: string } => !!i.squareVariationId)
  if (mapped.length === 0) return items

  try {
    const variationIds = mapped.map((i) => i.squareVariationId)
    const { counts, prices } = await getSquareDisplayData(variationIds, opts.fresh === true)
    return items.map((i) =>
      i.squareVariationId
        ? { ...i, stock: counts[i.squareVariationId] ?? 0, price: prices[i.squareVariationId] ?? i.price }
        : i,
    )
  } catch (err) {
    console.error('Failed to fetch live Square data, falling back to stored stock/price:', err)
    return items
  }
}

export interface SquareMarketplaceOrderItem {
  productName: string
  qty: number
  unitPrice: number | null
  squareCatalogObjectId: string | null
}

export interface SquareMarketplaceOrder {
  squareOrderId: string
  sourceName: string
  referenceId: string | null
  placedAt: string
  email: string | null
  firstName: string | null
  lastName: string | null
  phone: string | null
  street: string | null
  apartment: string | null
  city: string | null
  state: string | null
  zip: string | null
  // Set when Square's own fulfillment record already carries a carrier/
  // tracking number (the other storefront handled shipping itself) — null
  // when the fulfillment is still unshipped and admin needs to fill these
  // in by hand. Either way we still need to send our own email: Square
  // marking a fulfillment "shipped" never actually notifies the customer.
  carrier: string | null
  trackingNumber: string | null
  items: SquareMarketplaceOrderItem[]
}

function splitDisplayName(displayName?: string): [string | null, string | null] {
  if (!displayName) return [null, null]
  const parts = displayName.trim().split(/\s+/)
  if (parts.length === 1) return [parts[0], null]
  return [parts.slice(0, -1).join(' '), parts[parts.length - 1]]
}

// Finds orders from other storefronts selling against this same Square
// location/inventory (e.g. DropNotify) that are paid and haven't been
// imported here yet — regardless of whether Square's own fulfillment
// record already shows a carrier/tracking number. That's deliberate:
// whether or not the other storefront marks a shipment "complete" inside
// Square, it may never actually email the customer — sending that email is
// this feature's whole job, so a Square-side "shipped" fulfillment still
// needs picking up here, just pre-filled with the carrier/tracking it
// already recorded instead of asking admin to retype it. Only a CANCELED
// or FAILED fulfillment is skipped (nothing shipped, nothing to email).
//
// Square's own order.state is unreliable for filtering by payment: it only
// reaches "COMPLETED" once a fulfillment is *also* terminal, so a
// paid-but-unshipped order usually sits in "OPEN" (same state an unpaid
// order can be in too). The one reliable "is this actually paid" signal is
// net_amount_due_money being zero, so that's checked here instead.
export async function searchMarketplaceOrders(sourceNames: string[]): Promise<SquareMarketplaceOrder[]> {
  const { accessToken, locationId, baseUrl } = squareConfig()
  if (!accessToken || !locationId) throw new Error('Square is not configured (SQUARE_ACCESS_TOKEN / SQUARE_LOCATION_ID missing).')
  if (sourceNames.length === 0) return []

  const res = await fetch(`${baseUrl}/v2/orders/search`, {
    method: 'POST',
    headers: squareHeaders(accessToken),
    body: JSON.stringify({
      location_ids: [locationId],
      query: {
        filter: {
          source_filter: { source_names: sourceNames },
          fulfillment_filter: { fulfillment_types: ['SHIPMENT'], fulfillment_states: ['PROPOSED', 'RESERVED', 'PREPARED', 'COMPLETED'] },
        },
      },
      limit: 100,
      return_entries: false,
    }),
  })
  const json = await res.json().catch(() => null)
  if (!res.ok) throw new Error(json?.errors?.[0]?.detail || `Square API error (${res.status})`)

  const orders: SquareMarketplaceOrder[] = []
  for (const order of json?.orders ?? []) {
    // Belt-and-suspenders: the API already filtered out canceled/failed
    // shipment fulfillments, but don't trust that blindly, and skip unpaid
    // orders (a draft, or a still-open order with a failed/pending charge)
    // rather than surface something with nothing collected yet.
    if ((order.net_amount_due_money?.amount ?? -1) !== 0) continue
    const fulfillment = (order.fulfillments ?? []).find(
      (f: any) => f.type === 'SHIPMENT' && !['CANCELED', 'FAILED'].includes(f.state),
    )
    if (!fulfillment) continue

    const recipient = fulfillment.shipment_details?.recipient ?? {}
    const address = recipient.address ?? {}
    const [nameFirst, nameLast] = splitDisplayName(recipient.display_name)

    orders.push({
      squareOrderId: order.id,
      sourceName: order.source?.name ?? 'Unknown',
      referenceId: order.reference_id ?? null,
      placedAt: order.created_at,
      email: recipient.email_address ?? null,
      firstName: address.first_name ?? nameFirst,
      lastName: address.last_name ?? nameLast,
      phone: recipient.phone_number ?? null,
      street: address.address_line_1 ?? null,
      apartment: address.address_line_2 ?? null,
      city: address.locality ?? null,
      state: address.administrative_district_level_1 ?? null,
      zip: address.postal_code ?? null,
      carrier: fulfillment.shipment_details?.carrier ?? null,
      trackingNumber: fulfillment.shipment_details?.tracking_number ?? null,
      items: (order.line_items ?? []).map((li: any) => {
        const qty = Number(li.quantity ?? '1')
        return {
          productName: li.name ?? 'Item',
          qty,
          unitPrice: li.total_money && qty > 0 ? li.total_money.amount / 100 / qty : null,
          squareCatalogObjectId: li.catalog_object_id ?? null,
        }
      }),
    })
  }
  return orders
}
