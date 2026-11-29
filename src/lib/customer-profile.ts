// Pure helpers behind the admin "customer by email" profile
// (routes/admin/customers/by-email.tsx, adminGetCustomerByEmail in
// server/admin.ts). Kept free of db/server imports so they can be unit
// tested on their own.

/** Lower-cased, trimmed email: the key the profile is looked up by. */
export function normalizeEmail(email: string | null | undefined): string {
  return (email ?? '').trim().toLowerCase()
}

export interface ProfileOrderItem {
  productId: string
  productName: string
  unitPrice: number
  qty: number
}

export interface ProfileOrder {
  id: string
  createdAt: Date | string
  paymentStatus: string
  fulfillmentStatus: string
  hasPreorder: boolean
  subtotal: number
  total: number
  firstName: string | null
  lastName: string | null
  phone: string | null
  street: string | null
  apartment: string | null
  city: string | null
  state: string | null
  zip: string | null
  items: ProfileOrderItem[]
}

function clean(v: string | null | undefined): string {
  return (v ?? '').trim().replace(/\s+/g, ' ')
}

function time(d: Date | string): number {
  return new Date(d).getTime()
}

/** Only orders that actually took money count toward spend and stats. */
export function isPaidOrder(o: { paymentStatus: string }): boolean {
  return o.paymentStatus === 'paid'
}

export interface UsedValue {
  value: string
  count: number
  lastUsed: Date
}

// Shared shape for names / phones / addresses: dedupe case-insensitively on
// `key`, keep the spelling from the most recent order, most recent first.
function dedupe<T extends { createdAt: Date | string }>(rows: T[], toValue: (r: T) => string, toKey: (value: string) => string): UsedValue[] {
  const byKey = new Map<string, UsedValue>()
  const newestFirst = [...rows].sort((a, b) => time(b.createdAt) - time(a.createdAt))
  for (const r of newestFirst) {
    const value = toValue(r)
    if (!value) continue
    const key = toKey(value)
    if (!key) continue
    const existing = byKey.get(key)
    if (existing) existing.count += 1
    else byKey.set(key, { value, count: 1, lastUsed: new Date(r.createdAt) })
  }
  return [...byKey.values()]
}

export function namesUsed(orders: ProfileOrder[]): UsedValue[] {
  return dedupe(orders, (o) => clean(`${clean(o.firstName)} ${clean(o.lastName)}`), (v) => v.toLowerCase())
}

export function phonesUsed(orders: ProfileOrder[]): UsedValue[] {
  // Same digits = same phone, however it was typed (dashes, spaces, +1).
  return dedupe(
    orders,
    (o) => clean(o.phone),
    (v) => {
      const digits = v.replace(/\D/g, '')
      return digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits
    },
  )
}

export function formatAddress(o: Pick<ProfileOrder, 'street' | 'apartment' | 'city' | 'state' | 'zip'>): string {
  const street = [clean(o.street), clean(o.apartment)].filter(Boolean).join(', ')
  const cityState = [clean(o.city), clean(o.state)].filter(Boolean).join(', ')
  const last = [cityState, clean(o.zip)].filter(Boolean).join(' ')
  return [street, last].filter(Boolean).join(', ')
}

/** Addresses dedupe on a loose key: case, punctuation and spacing ignored, ZIP+4 cut to 5 digits. */
export function addressKey(o: Pick<ProfileOrder, 'street' | 'apartment' | 'city' | 'state' | 'zip'>): string {
  const norm = (v: string | null | undefined) => clean(v).toLowerCase().replace(/[^a-z0-9]/g, '')
  const zip = clean(o.zip).replace(/\D/g, '').slice(0, 5)
  const parts = [norm(o.street), norm(o.apartment), norm(o.city), norm(o.state), zip]
  return parts.some(Boolean) ? parts.join('|') : ''
}

export function addressesUsed(orders: ProfileOrder[]): UsedValue[] {
  const keyByValue = new Map<string, string>()
  for (const o of orders) keyByValue.set(formatAddress(o), addressKey(o))
  return dedupe(orders, formatAddress, (v) => keyByValue.get(v) ?? '')
}

/** $0 lines (free-gift promos and the like) are shown muted and left out of "most bought". */
export function isFreeLine(item: { unitPrice: number }): boolean {
  return item.unitPrice <= 0
}

export interface ProfileStats {
  paidOrders: number
  totalOrders: number
  subtotalSpent: number
  totalSpent: number
  averageOrder: number
  firstOrderAt: Date | null
  lastOrderAt: Date | null
  refunded: number
  netSpent: number
  openOrders: number
  preorders: number
}

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

/**
 * Stats over paid orders only (unpaid / failed / test orders are listed in
 * the table but don't count as spend). refundedByOrder is completed
 * refunds per order id.
 */
export function computeProfileStats(orders: ProfileOrder[], refundedByOrder: Map<string, number> = new Map()): ProfileStats {
  const paid = orders.filter(isPaidOrder)
  const subtotalSpent = round2(paid.reduce((n, o) => n + o.subtotal, 0))
  const totalSpent = round2(paid.reduce((n, o) => n + o.total, 0))
  const refunded = round2(paid.reduce((n, o) => n + (refundedByOrder.get(o.id) ?? 0), 0))
  const times = paid.map((o) => time(o.createdAt))
  return {
    paidOrders: paid.length,
    totalOrders: orders.length,
    subtotalSpent,
    totalSpent,
    averageOrder: paid.length ? round2(totalSpent / paid.length) : 0,
    firstOrderAt: times.length ? new Date(Math.min(...times)) : null,
    lastOrderAt: times.length ? new Date(Math.max(...times)) : null,
    refunded,
    netSpent: round2(totalSpent - refunded),
    openOrders: paid.filter((o) => o.fulfillmentStatus === 'pending' || o.fulfillmentStatus === 'partially_shipped').length,
    preorders: paid.filter((o) => o.hasPreorder).length,
  }
}

export interface TopProduct {
  productId: string
  productName: string
  qty: number
  orders: number
  spent: number
}

/** Most-bought products across paid orders, by quantity (then spend), free lines excluded. */
export function topProducts(orders: ProfileOrder[], limit = 5): TopProduct[] {
  const byProduct = new Map<string, TopProduct & { orderIds: Set<string>; lastAt: number }>()
  for (const o of orders.filter(isPaidOrder)) {
    for (const item of o.items) {
      if (isFreeLine(item)) continue
      const t = time(o.createdAt)
      let row = byProduct.get(item.productId)
      if (!row) {
        row = { productId: item.productId, productName: item.productName, qty: 0, orders: 0, spent: 0, orderIds: new Set(), lastAt: t }
        byProduct.set(item.productId, row)
      }
      row.qty += item.qty
      row.spent += item.unitPrice * item.qty
      row.orderIds.add(o.id)
      if (t >= row.lastAt) {
        row.lastAt = t
        row.productName = item.productName
      }
    }
  }
  return [...byProduct.values()]
    .map(({ orderIds, lastAt: _lastAt, ...row }) => ({ ...row, orders: orderIds.size, spent: round2(row.spent) }))
    .sort((a, b) => b.qty - a.qty || b.spent - a.spent || a.productName.localeCompare(b.productName))
    .slice(0, limit)
}

/** Count how often each label appears, most common first (sources, affiliate codes). */
export function countLabels(labels: Array<string | null | undefined>): Array<{ label: string; count: number }> {
  const counts = new Map<string, number>()
  for (const l of labels) {
    const v = clean(l)
    if (!v) continue
    counts.set(v, (counts.get(v) ?? 0) + 1)
  }
  return [...counts.entries()].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
}
