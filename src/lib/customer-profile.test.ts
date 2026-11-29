import { describe, expect, it } from 'vitest'
import { addressesUsed, computeProfileStats, countLabels, namesUsed, normalizeEmail, phonesUsed, topProducts, type ProfileOrder } from './customer-profile'

function order(over: Partial<ProfileOrder> & { id: string }): ProfileOrder {
  return {
    createdAt: '2026-01-01T00:00:00Z',
    paymentStatus: 'paid',
    fulfillmentStatus: 'shipped',
    hasPreorder: false,
    subtotal: 0,
    total: 0,
    firstName: 'Ash',
    lastName: 'Ketchum',
    phone: null,
    street: '1 Main St',
    apartment: null,
    city: 'Pallet',
    state: 'CA',
    zip: '90001',
    items: [],
    ...over,
  }
}

describe('normalizeEmail', () => {
  it('trims and lower-cases', () => {
    expect(normalizeEmail('  Ash@Example.COM ')).toBe('ash@example.com')
    expect(normalizeEmail(null)).toBe('')
  })
})

describe('dedupe helpers', () => {
  const orders = [
    order({ id: 'a', createdAt: '2026-01-01T00:00:00Z', firstName: 'ash', lastName: 'ketchum', phone: '(555) 123-4567', street: '1 main st.', zip: '90001-1234' }),
    order({ id: 'b', createdAt: '2026-03-01T00:00:00Z', firstName: 'Ash', lastName: 'Ketchum', phone: '+1 555 123 4567' }),
    order({ id: 'c', createdAt: '2026-02-01T00:00:00Z', firstName: 'Misty', lastName: null, phone: '', street: '9 Gym Rd', city: 'Cerulean' }),
  ]

  it('dedupes names case-insensitively, newest spelling first', () => {
    const names = namesUsed(orders)
    expect(names.map((n) => [n.value, n.count])).toEqual([
      ['Ash Ketchum', 2],
      ['Misty', 1],
    ])
  })

  it('dedupes phones by digits and skips blanks', () => {
    const phones = phonesUsed(orders)
    expect(phones).toHaveLength(1)
    expect(phones[0].value).toBe('+1 555 123 4567')
    expect(phones[0].count).toBe(2)
  })

  it('dedupes addresses ignoring case, punctuation and ZIP+4', () => {
    const addresses = addressesUsed(orders)
    expect(addresses.map((a) => [a.value, a.count])).toEqual([
      ['1 Main St, Pallet, CA 90001', 2],
      ['9 Gym Rd, Cerulean, CA 90001', 1],
    ])
  })
})

describe('computeProfileStats', () => {
  it('counts only paid orders toward spend, and nets out refunds', () => {
    const orders = [
      order({ id: 'a', createdAt: '2026-01-05T00:00:00Z', subtotal: 50, total: 60, fulfillmentStatus: 'pending', hasPreorder: true }),
      order({ id: 'b', createdAt: '2026-02-05T00:00:00Z', subtotal: 20, total: 25.5, fulfillmentStatus: 'partially_shipped' }),
      order({ id: 'c', createdAt: '2026-03-05T00:00:00Z', subtotal: 999, total: 999, paymentStatus: 'test' }),
      order({ id: 'd', createdAt: '2025-12-05T00:00:00Z', subtotal: 10, total: 10, paymentStatus: 'failed' }),
    ]
    const stats = computeProfileStats(orders, new Map([['b', 5.5], ['c', 100]]))
    expect(stats).toMatchObject({
      paidOrders: 2,
      totalOrders: 4,
      subtotalSpent: 70,
      totalSpent: 85.5,
      averageOrder: 42.75,
      refunded: 5.5,
      netSpent: 80,
      openOrders: 2,
      preorders: 1,
    })
    expect(stats.firstOrderAt?.toISOString()).toBe('2026-01-05T00:00:00.000Z')
    expect(stats.lastOrderAt?.toISOString()).toBe('2026-02-05T00:00:00.000Z')
  })

  it('handles a customer with no paid orders', () => {
    const stats = computeProfileStats([order({ id: 'x', paymentStatus: 'unpaid', total: 5 })])
    expect(stats.paidOrders).toBe(0)
    expect(stats.averageOrder).toBe(0)
    expect(stats.firstOrderAt).toBeNull()
  })
})

describe('topProducts', () => {
  it('ranks by qty across paid orders and skips $0 promo lines', () => {
    const orders = [
      order({ id: 'a', items: [{ productId: 'p1', productName: 'Booster', unitPrice: 5, qty: 3 }, { productId: 'gift', productName: 'Free promo', unitPrice: 0, qty: 9 }] }),
      order({ id: 'b', items: [{ productId: 'p2', productName: 'ETB', unitPrice: 50, qty: 1 }, { productId: 'p1', productName: 'Booster', unitPrice: 5, qty: 2 }] }),
      order({ id: 'c', paymentStatus: 'test', items: [{ productId: 'p2', productName: 'ETB', unitPrice: 50, qty: 10 }] }),
    ]
    expect(topProducts(orders)).toEqual([
      { productId: 'p1', productName: 'Booster', qty: 5, orders: 2, spent: 25 },
      { productId: 'p2', productName: 'ETB', qty: 1, orders: 1, spent: 50 },
    ])
  })
})

describe('countLabels', () => {
  it('counts non-empty labels, most common first', () => {
    expect(countLabels(['reddit', null, 'discord', 'reddit', ' '])).toEqual([
      { label: 'reddit', count: 2 },
      { label: 'discord', count: 1 },
    ])
  })
})
