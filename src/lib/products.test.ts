import { describe, expect, it } from 'vitest'
import { flatShippingRateFor as _flatShip, formatMoney, isValidGtin13, rankProducts, splitNewAndUpcoming, type Product } from './products'

function product(overrides: Partial<Product> & { id: string }): Product {
  return {
    name: overrides.id,
    category: 'Chinese Pokémon Products',
    subcategory: 'Booster Box',
    price: 10,
    stock: 5,
    ...overrides,
  }
}

describe('formatMoney', () => {
  it('formats with a dollar sign and two decimals', () => {
    expect(formatMoney(9.5)).toBe('$9.50')
    expect(formatMoney(0)).toBe('$0.00')
    expect(formatMoney(19.999)).toBe('$20.00')
  })
})

describe('rankProducts', () => {
  it('puts ranked products first, in rank order', () => {
    const products = [
      product({ id: 'a', bestSellingRank: 2 }),
      product({ id: 'b', bestSellingRank: 1 }),
      product({ id: 'c' }),
    ]
    const result = rankProducts(products, 'bestSellingRank')
    expect(result.map((p) => p.id)).toEqual(['b', 'a', 'c'])
  })

  it('lists unranked products after ranked ones, newest first', () => {
    // products arrive in createdAt-ascending order, per the function's contract
    const products = [product({ id: 'oldest' }), product({ id: 'middle' }), product({ id: 'newest' })]
    const result = rankProducts(products, 'bestSellingRank')
    expect(result.map((p) => p.id)).toEqual(['newest', 'middle', 'oldest'])
  })

  it('excludes a product hidden from this specific section entirely', () => {
    const products = [
      product({ id: 'shown', bestSellingRank: 1 }),
      product({ id: 'hidden', bestSellingRank: 2, hideFromBestSelling: true }),
      product({ id: 'filler-hidden', hideFromBestSelling: true }),
      product({ id: 'filler-shown' }),
    ]
    const result = rankProducts(products, 'bestSellingRank')
    expect(result.map((p) => p.id)).toEqual(['shown', 'filler-shown'])
  })

  it('a product hidden from one section can still appear, ranked, in the other', () => {
    const products = [product({ id: 'p', bestSellingRank: 1, hideFromNewAndUpcoming: true })]
    expect(rankProducts(products, 'bestSellingRank').map((p) => p.id)).toEqual(['p'])
    expect(rankProducts(products, 'newAndUpcomingRank').map((p) => p.id)).toEqual([])
  })
})

describe('splitNewAndUpcoming', () => {
  it('puts pre-orders and price-TBA coming-soon products under upcoming, priced coming-soon products under new', () => {
    const products = [
      product({ id: 'bag', newAndUpcomingRank: 0 }),
      product({ id: 'in-hand-soon', newAndUpcomingRank: 1, comingSoon: true }),
      product({ id: 'preorder', newAndUpcomingRank: 2, preorder: true }),
      product({ id: 'tba', newAndUpcomingRank: 3, comingSoon: true, hidePrice: true }),
      product({ id: 'unranked' }),
    ]
    const { fresh, upcoming } = splitNewAndUpcoming(products)
    expect(fresh.map((p) => p.id)).toEqual(['bag', 'in-hand-soon'])
    expect(upcoming.map((p) => p.id)).toEqual(['preorder', 'tba'])
  })

  it('leaves upcoming empty when nothing ranked is a pre-order or coming soon', () => {
    const { fresh, upcoming } = splitNewAndUpcoming([product({ id: 'a', newAndUpcomingRank: 0 }), product({ id: 'b', newAndUpcomingRank: 1 })])
    expect(fresh.map((p) => p.id)).toEqual(['a', 'b'])
    expect(upcoming).toEqual([])
  })
})

describe('isValidGtin13', () => {
  it('accepts a real, correctly-check-digited GTIN-13', () => {
    expect(isValidGtin13('4006381333931')).toBe(true)
  })

  it('rejects a GTIN-13 with a wrong check digit', () => {
    expect(isValidGtin13('4006381333930')).toBe(false)
  })

  it('rejects anything not exactly 13 digits', () => {
    expect(isValidGtin13('123')).toBe(false)
    expect(isValidGtin13('40063813339312')).toBe(false)
    expect(isValidGtin13('')).toBe(false)
  })

  it('rejects non-numeric input', () => {
    expect(isValidGtin13('400638133393a')).toBe(false)
  })
})

describe('flatShippingRateFor', () => {
  it('charges $1.99 when the cart is only Starbucks promos, any options', () => {
    expect(_flatShip(['pokemon-chinese-starbucks-lenticular-cards-sealed-delivery-set'])).toBe(1.99)
    expect(_flatShip(['pokemon-chinese-starbucks-lenticular-cards-sealed-in-store-pack', 'pokemon-chinese-starbucks-lenticular-cards-charmander'])).toBe(1.99)
  })
  it('charges the normal flat rate when anything else is in the cart', () => {
    expect(_flatShip(['pokemon-chinese-starbucks-lenticular-cards-eevee', 'pokemon-chinese-gem-volume-7-booster-box'])).toBe(10)
    expect(_flatShip(['pokemon-chinese-gem-volume-7-booster-box'])).toBe(10)
    expect(_flatShip([])).toBe(10)
  })
})
