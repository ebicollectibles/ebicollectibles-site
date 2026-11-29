import { describe, expect, it } from 'vitest'
import { ordersWithStagedLabels, shipmentLinesError, stagedQtyForOrder } from './shipments'

const items = [
  { id: 'a', qty: 3, productName: 'Booster Box' },
  { id: 'b', qty: 1, productName: 'Elite Trainer Box' },
]

describe('stagedQtyForOrder', () => {
  const staged = [
    { stagedShipmentId: 's1', orderId: 'o1', orderItemId: 'a', qty: 2 },
    { stagedShipmentId: 's1', orderId: 'o2', orderItemId: 'x', qty: 1 },
    { stagedShipmentId: 's2', orderId: 'o1', orderItemId: 'b', qty: 1 },
  ]

  it('returns only that order’s staged lines', () => {
    expect(stagedQtyForOrder(staged, 'o1')).toEqual([
      { orderItemId: 'a', qty: 2 },
      { orderItemId: 'b', qty: 1 },
    ])
    expect(stagedQtyForOrder(staged, 'o2')).toEqual([{ orderItemId: 'x', qty: 1 }])
  })

  it('leaves out the label being edited', () => {
    expect(stagedQtyForOrder(staged, 'o1', 's1')).toEqual([{ orderItemId: 'b', qty: 1 }])
  })
})

describe('shipmentLinesError', () => {
  it('accepts lines within what is left', () => {
    expect(shipmentLinesError(items, [], [{ orderItemId: 'a', qty: 3 }])).toBeNull()
    expect(shipmentLinesError(items, [{ orderItemId: 'a', qty: 1 }], [{ orderItemId: 'a', qty: 2 }])).toBeNull()
  })

  it('rejects an empty label', () => {
    expect(shipmentLinesError(items, [], [])).toMatch(/at least one item/)
  })

  it('rejects items from another order', () => {
    expect(shipmentLinesError(items, [], [{ orderItemId: 'zzz', qty: 1 }])).toMatch(/does not belong/)
  })

  it('counts shipped and staged quantities as taken', () => {
    expect(shipmentLinesError(items, [{ orderItemId: 'a', qty: 2 }], [{ orderItemId: 'a', qty: 2 }])).toBe('Only 1 of "Booster Box" remain to be shipped.')
    expect(shipmentLinesError(items, [{ orderItemId: 'b', qty: 1 }], [{ orderItemId: 'b', qty: 1 }])).toBe('Only 0 of "Elite Trainer Box" remain to be shipped.')
  })

  it('adds up duplicate lines for the same item', () => {
    expect(shipmentLinesError(items, [], [{ orderItemId: 'a', qty: 2 }, { orderItemId: 'a', qty: 2 }])).toMatch(/Only 3/)
  })
})

describe('ordersWithStagedLabels', () => {
  it('includes the order a label was saved on and every order it covers', () => {
    const set = ordersWithStagedLabels([{ orderId: 'o1' }], [{ orderId: 'o1' }, { orderId: 'o2' }])
    expect([...set].sort()).toEqual(['o1', 'o2'])
  })

  it('is empty with no staged labels', () => {
    expect(ordersWithStagedLabels([], []).size).toBe(0)
  })
})
