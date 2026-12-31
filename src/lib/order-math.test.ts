import { describe, expect, it } from 'vitest'
import {
  normalizeReferralCode,
  referralDiscountFor,
  computeOrderTotals,
  findUnorderableLine,
  hasDelayedShipment,
  hasMixedDelayedShipment,
  hasMixedPreorderCart,
  isHiOrAk,
} from './order-math'

describe('computeOrderTotals', () => {
  it('computes subtotal, flat shipping, tax, and total', () => {
    const result = computeOrderTotals([{ unitPrice: 10, qty: 2 }, { unitPrice: 5, qty: 1 }], 0.1)
    expect(result.subtotal).toBe(25)
    expect(result.shippingCost).toBe(10)
    expect(result.tax).toBe(2.5)
    expect(result.total).toBe(37.5)
  })

  it('charges no shipping when the cart is somehow empty', () => {
    const result = computeOrderTotals([], 0.1)
    expect(result.subtotal).toBe(0)
    expect(result.shippingCost).toBe(0)
    expect(result.total).toBe(0)
  })

  it('rounds tax to the nearest cent', () => {
    const result = computeOrderTotals([{ unitPrice: 19.99, qty: 3 }], 0.092)
    // subtotal 59.97 * 0.092 = 5.51724 -> rounds to 5.52
    expect(result.subtotal).toBe(59.97)
    expect(result.tax).toBe(5.52)
  })

  it('charges zero tax outside of taxed states', () => {
    const result = computeOrderTotals([{ unitPrice: 40, qty: 1 }], 0)
    expect(result.tax).toBe(0)
    expect(result.total).toBe(50) // subtotal + flat shipping, no tax
  })

  it('uses the override shipping cost when given (e.g. a Shippo AK/HI quote)', () => {
    const result = computeOrderTotals([{ unitPrice: 40, qty: 1 }], 0, 27.5)
    expect(result.shippingCost).toBe(27.5)
    expect(result.total).toBe(67.5)
  })

  it('still charges no shipping for an empty cart even with an override', () => {
    const result = computeOrderTotals([], 0, 27.5)
    expect(result.shippingCost).toBe(0)
  })

  // A shippingCostOverride of exactly 0 (the free-shipping case — see
  // resolveFreeShippingOverride and resolveMismatchedTypeShippingWaiver in
  // server/orders.ts) must NOT be treated the same as "no override given".
  // Both are falsy, but only `undefined` should fall back to the flat
  // rate — `??` (not `||`) is what makes that distinction, and this test
  // exists specifically to catch a regression if that ever changed to `||`.
  it('treats an override of exactly 0 as free shipping, not "no override"', () => {
    const result = computeOrderTotals([{ unitPrice: 40, qty: 1 }], 0, 0)
    expect(result.shippingCost).toBe(0)
    expect(result.total).toBe(40)
  })

  it('defaults amountDue to the full total when no credit is applied', () => {
    const result = computeOrderTotals([{ unitPrice: 40, qty: 1 }], 0)
    expect(result.creditApplied).toBe(0)
    expect(result.amountDue).toBe(result.total)
  })

  it('subtracts applied store credit from amountDue but not from total', () => {
    const result = computeOrderTotals([{ unitPrice: 40, qty: 1 }], 0, undefined, 10)
    expect(result.total).toBe(50)
    expect(result.creditApplied).toBe(10)
    expect(result.amountDue).toBe(40)
  })

  it('takes a referral discount off the subtotal before tax, not off shipping', () => {
    const result = computeOrderTotals([{ unitPrice: 100, qty: 1 }], 0.1, undefined, 0, 5)
    expect(result.subtotal).toBe(100)
    expect(result.discountAmount).toBe(5)
    expect(result.shippingCost).toBe(10)
    expect(result.tax).toBe(9.5)
    expect(result.total).toBe(114.5)
    expect(result.amountDue).toBe(114.5)
  })

  it('never discounts more than the subtotal', () => {
    const result = computeOrderTotals([{ unitPrice: 4, qty: 1 }], 0, undefined, 0, 50)
    expect(result.discountAmount).toBe(4)
    expect(result.total).toBe(result.shippingCost)
  })

  it('clamps amountDue to zero when credit covers or exceeds the total', () => {
    const result = computeOrderTotals([{ unitPrice: 40, qty: 1 }], 0, undefined, 999)
    expect(result.amountDue).toBe(0)
  })
})

describe('findUnorderableLine', () => {
  const productById = new Map([
    ['normal', { name: 'Normal Item', comingSoon: false, published: true, notSellable: false }],
    ['soon', { name: 'Coming Soon Item', comingSoon: true, published: true, notSellable: false }],
    ['hidden', { name: 'Hidden Item', comingSoon: false, published: false, notSellable: false }],
    ['hub', { name: 'Collage Hub Item', comingSoon: false, published: true, notSellable: true }],
  ])

  it('allows an ordinary published, available product', () => {
    expect(findUnorderableLine([{ productId: 'normal' }], productById)).toBeNull()
  })

  it('rejects a coming-soon product', () => {
    expect(findUnorderableLine([{ productId: 'soon' }], productById)).toMatch(/Coming Soon Item.*isn't available to order yet/)
  })

  it('rejects an unpublished product', () => {
    expect(findUnorderableLine([{ productId: 'hidden' }], productById)).toMatch(/Hidden Item.*no longer available/)
  })

  it('rejects a not-sellable hub product', () => {
    expect(findUnorderableLine([{ productId: 'hub' }], productById)).toMatch(/Collage Hub Item.*isn't available to order directly/)
  })

  it('ignores a line whose product was not found (checked elsewhere)', () => {
    expect(findUnorderableLine([{ productId: 'missing' }], productById)).toBeNull()
  })

  it('reports the first unorderable line when several are unorderable', () => {
    expect(findUnorderableLine([{ productId: 'normal' }, { productId: 'soon' }, { productId: 'hidden' }], productById)).toMatch(
      /Coming Soon Item/,
    )
  })
})

describe('hasMixedPreorderCart', () => {
  it('allows an all-regular cart', () => {
    expect(hasMixedPreorderCart([{ preorder: false }, { preorder: false }])).toBe(false)
  })

  it('allows an all-preorder cart', () => {
    expect(hasMixedPreorderCart([{ preorder: true }, { preorder: true }])).toBe(false)
  })

  it('flags a cart mixing preorder and regular items', () => {
    expect(hasMixedPreorderCart([{ preorder: false }, { preorder: true }])).toBe(true)
  })

  it('allows a single-item cart of either kind', () => {
    expect(hasMixedPreorderCart([{ preorder: true }])).toBe(false)
    expect(hasMixedPreorderCart([{ preorder: false }])).toBe(false)
  })

  it('allows an empty cart', () => {
    expect(hasMixedPreorderCart([])).toBe(false)
  })
})

describe('hasDelayedShipment', () => {
  it('is false when nothing in the cart ships with delay', () => {
    expect(hasDelayedShipment([{ shipsWithDelay: false }, { shipsWithDelay: false }])).toBe(false)
  })

  it('is true when at least one line ships with delay', () => {
    expect(hasDelayedShipment([{ shipsWithDelay: false }, { shipsWithDelay: true }])).toBe(true)
  })

  it('is true for a single delayed item, unlike the preorder mixed-cart check', () => {
    expect(hasDelayedShipment([{ shipsWithDelay: true }])).toBe(true)
  })

  it('allows an empty cart', () => {
    expect(hasDelayedShipment([])).toBe(false)
  })
})

describe('hasMixedDelayedShipment', () => {
  it('is false when every line is the same delayed item, even at qty > 1', () => {
    expect(hasMixedDelayedShipment([{ shipsWithDelay: true }])).toBe(false)
    expect(hasMixedDelayedShipment([{ shipsWithDelay: true }, { shipsWithDelay: true }])).toBe(false)
  })

  it('is false when nothing is delayed', () => {
    expect(hasMixedDelayedShipment([{ shipsWithDelay: false }, { shipsWithDelay: false }])).toBe(false)
  })

  it('is true only when a delayed item shares the cart with a ready-to-ship one', () => {
    expect(hasMixedDelayedShipment([{ shipsWithDelay: true }, { shipsWithDelay: false }])).toBe(true)
  })

  it('allows an empty cart', () => {
    expect(hasMixedDelayedShipment([])).toBe(false)
  })
})

describe('isHiOrAk', () => {
  it('recognizes Hawaii and Alaska', () => {
    expect(isHiOrAk('HI')).toBe(true)
    expect(isHiOrAk('AK')).toBe(true)
  })

  it('is case-insensitive and trims whitespace', () => {
    expect(isHiOrAk('hi')).toBe(true)
    expect(isHiOrAk(' ak ')).toBe(true)
  })

  it('rejects every other state', () => {
    expect(isHiOrAk('WA')).toBe(false)
    expect(isHiOrAk('CA')).toBe(false)
  })

  it('rejects empty/missing input', () => {
    expect(isHiOrAk('')).toBe(false)
    expect(isHiOrAk(null)).toBe(false)
    expect(isHiOrAk(undefined)).toBe(false)
  })
})

describe('referralDiscountFor', () => {
  it('is 5% of the subtotal rounded to the cent', () => {
    expect(referralDiscountFor(100, 5)).toBe(5)
    expect(referralDiscountFor(19.99, 5)).toBe(1)
    expect(referralDiscountFor(37.99, 5)).toBe(1.9)
    expect(referralDiscountFor(26.97, 5)).toBe(1.35)
  })
  it('is 0 for an empty cart or no percent', () => {
    expect(referralDiscountFor(0, 5)).toBe(0)
    expect(referralDiscountFor(50, 0)).toBe(0)
  })
})

describe('normalizeReferralCode', () => {
  it('ignores case, spaces and dashes', () => {
    expect(normalizeReferralCode(' ebi-jen 5 ')).toBe('EBIJEN5')
  })
})
