// Shared by the admin UI (to pre-fill the "ship items" picker) and the
// server (to validate a shipment request and recompute the order's
// fulfillment status) — kept here rather than in src/server so both sides
// import the exact same logic instead of two copies drifting apart.

export interface OrderItemLike {
  id: string
  qty: number
}

export interface ShippedItem {
  orderItemId: string
  qty: number
}

export function shippedQtyByItem(shippedItems: ShippedItem[]): Map<string, number> {
  const shipped = new Map<string, number>()
  for (const item of shippedItems) {
    shipped.set(item.orderItemId, (shipped.get(item.orderItemId) ?? 0) + item.qty)
  }
  return shipped
}

// Remaining-to-ship quantity for each order item, floored at 0 so an
// over-recorded shipment (shouldn't happen given server-side validation,
// but defensive) never shows as a negative "remaining" in the UI.
export function remainingQtyByItem(items: OrderItemLike[], shippedItems: ShippedItem[]): Map<string, number> {
  const shipped = shippedQtyByItem(shippedItems)
  const remaining = new Map<string, number>()
  for (const item of items) {
    remaining.set(item.id, Math.max(0, item.qty - (shipped.get(item.id) ?? 0)))
  }
  return remaining
}

export function computeFulfillmentStatus(items: OrderItemLike[], shippedItems: ShippedItem[]): 'pending' | 'partially_shipped' | 'shipped' {
  const remaining = remainingQtyByItem(items, shippedItems)
  const totalRemaining = [...remaining.values()].reduce((a, b) => a + b, 0)
  const totalOrdered = items.reduce((a, b) => a + b.qty, 0)
  if (totalRemaining <= 0) return 'shipped'
  if (totalRemaining === totalOrdered) return 'pending'
  return 'partially_shipped'
}

export function groupBy<T, K>(rows: T[], key: (row: T) => K): Map<K, T[]> {
  const map = new Map<K, T[]>()
  for (const row of rows) {
    const k = key(row)
    const list = map.get(k) ?? []
    list.push(row)
    map.set(k, list)
  }
  return map
}

// Attaches each shipment's line items (with product names, for display) and
// groups the resulting shipments by order id — shared by the admin order
// views and the customer-facing tracking view so they never drift.
export function buildShipmentsByOrder(
  shipmentRows: Array<{ id: string; orderId: string; carrier: string | null; trackingNumber: string | null; createdAt: Date }>,
  shipmentItemRows: Array<{ shipmentId: string; orderItemId: string; qty: number }>,
  itemById: Map<string, { productName: string }>,
) {
  const itemsByShipment = groupBy(shipmentItemRows, (si) => si.shipmentId)
  const shipmentsWithItems = shipmentRows.map((s) => ({
    ...s,
    items: (itemsByShipment.get(s.id) ?? []).map((si) => ({
      orderItemId: si.orderItemId,
      qty: si.qty,
      productName: itemById.get(si.orderItemId)?.productName ?? 'Unknown item',
    })),
  }))
  return groupBy(shipmentsWithItems, (s) => s.orderId)
}

// Staged ("label ready, not sent") shipments — see stagedShipments in
// schema.ts. Each staged item row carries its own orderId, since one staged
// label can also cover held "ship together" orders.
export interface StagedItemLike {
  stagedShipmentId: string
  orderId: string
  orderItemId: string
  qty: number
}

// Quantities of one order already set aside in staged labels, optionally
// ignoring one staged label (the one being edited), so a new or edited
// label can't claim items another staged label already covers.
export function stagedQtyForOrder(stagedItems: StagedItemLike[], orderId: string, excludeStagedShipmentId?: string | null): ShippedItem[] {
  return stagedItems
    .filter((s) => s.orderId === orderId && s.stagedShipmentId !== excludeStagedShipmentId)
    .map((s) => ({ orderItemId: s.orderItemId, qty: s.qty }))
}

// Same checks shipOneOrder makes before recording a real shipment (every
// line belongs to the order, no more than what's left), with whatever is
// already shipped or staged counted as taken. Returns the first problem
// as a message, or null when the lines are fine.
export function shipmentLinesError(
  items: Array<OrderItemLike & { productName: string }>,
  taken: ShippedItem[],
  lines: ShippedItem[],
): string | null {
  if (lines.length === 0) return 'Pick at least one item for this label.'
  const itemById = new Map(items.map((i) => [i.id, i]))
  const remaining = remainingQtyByItem(items, taken)
  const requested = shippedQtyByItem(lines)
  for (const [orderItemId, qty] of requested) {
    const item = itemById.get(orderItemId)
    if (!item) return 'One of the selected items does not belong to this order.'
    if (qty <= 0) return `Quantity for "${item.productName}" must be at least 1.`
    const available = remaining.get(orderItemId) ?? 0
    if (qty > available) return `Only ${available} of "${item.productName}" remain to be shipped.`
  }
  return null
}

// Every order with something sitting in a staged label — the orders list
// badge. Includes the order the label was saved on even if (somehow) all
// its own lines were removed, since that's where the label is shown.
export function ordersWithStagedLabels(stagedShipmentRows: Array<{ orderId: string }>, stagedItems: Array<{ orderId: string }>): Set<string> {
  return new Set([...stagedShipmentRows.map((s) => s.orderId), ...stagedItems.map((s) => s.orderId)])
}
