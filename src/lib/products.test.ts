import { describe, expect, it } from 'vitest'
import { shipTogetherChoiceOffered, ENVELOPE_TO_BOX_SHIPPING_TOP_UP, addOnShippingFor, envelopeTopUpNote, flatShippingRateFor as _flatShip, formatMoney, getHubDisplayRange, hasStarbucksRange, isOnSale, isValidGtin13, rankProducts, splitNewAndUpcoming, starbucksRelatedProducts, type Product } from './products'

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

describe('starbucksRelatedProducts', () => {
  const range = [
    product({ id: 'pokemon-chinese-starbucks-lenticular-cards' }),
    product({ id: 'pokemon-chinese-starbucks-lenticular-cards-eevee', hideFromShopGrid: true }),
    product({ id: 'pokemon-chinese-starbucks-tote-bags', newAndUpcomingRank: 0 }),
    product({ id: 'pokemon-chinese-starbucks-snorlax-travel-tumbler', newAndUpcomingRank: 1 }),
    product({ id: 'pokemon-chinese-starbucks-eevee-straw-tumbler', newAndUpcomingRank: 2 }),
    product({ id: 'pokemon-chinese-starbucks-psyduck-slowpoke-tumbler', newAndUpcomingRank: 3 }),
    product({ id: 'pokemon-chinese-starbucks-perpetual-calendar', newAndUpcomingRank: 4 }),
    product({ id: 'some-booster-box' }),
  ]

  it('suggests lenticular cards, tote bags, then the next cups for a cup', () => {
    const cup = range[4]
    expect(starbucksRelatedProducts(cup, range)!.map((p) => p.id)).toEqual([
      'pokemon-chinese-starbucks-lenticular-cards',
      'pokemon-chinese-starbucks-tote-bags',
      'pokemon-chinese-starbucks-psyduck-slowpoke-tumbler',
      'pokemon-chinese-starbucks-snorlax-travel-tumbler',
    ])
  })

  it('leaves the tote bags out of their own page and fills with cups', () => {
    const ids = starbucksRelatedProducts(range[2], range)!.map((p) => p.id)
    expect(ids[0]).toBe('pokemon-chinese-starbucks-lenticular-cards')
    expect(ids).not.toContain('pokemon-chinese-starbucks-tote-bags')
    expect(ids).toHaveLength(4)
  })

  it('returns null for products outside the range', () => {
    expect(starbucksRelatedProducts(range[7], range)).toBeNull()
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

describe('getHubDisplayRange', () => {
  const options = [
    product({ id: 'a', price: 6.99 }),
    product({ id: 'b', price: 34.99 }),
    // Variable price in Square: no price of its own, and hidden.
    product({ id: 'c', price: 0, hidePrice: true }),
    product({ id: 'sold-out', price: 12.99, stock: 0 }),
  ]

  it('shows a live hub its options range even when the hub has hidePrice ticked', () => {
    expect(getHubDisplayRange({ comingSoon: false, hidePrice: true }, options)).toEqual({ min: 6.99, max: 34.99 })
    expect(getHubDisplayRange({ comingSoon: false, hidePrice: false }, options)).toEqual({ min: 6.99, max: 34.99 })
  })

  it('keeps the price hidden for a coming-soon hub with hidePrice ticked', () => {
    expect(getHubDisplayRange({ comingSoon: true, hidePrice: true }, options)).toBeNull()
    expect(getHubDisplayRange({ comingSoon: true, hidePrice: false }, options)).toEqual({ min: 6.99, max: 34.99 })
  })

  it('is null when no option has a visible price', () => {
    expect(getHubDisplayRange({ comingSoon: false, hidePrice: false }, [options[2]])).toBeNull()
    expect(getHubDisplayRange({ comingSoon: false, hidePrice: false }, [])).toBeNull()
  })
})

describe('isOnSale for a live hub', () => {
  it('counts a marked-down option whether or not the hub has hidePrice ticked', () => {
    const hub = product({ id: 'hub', price: 0, stock: 0, notSellable: true, hidePrice: true, variantGroupId: 'g' })
    const option = product({ id: 'opt', price: 8, compareAtPrice: 10, variantGroupId: 'g', variantLabel: 'One' })
    expect(isOnSale(hub, [hub, option])).toBe(true)
    expect(isOnSale({ ...hub, comingSoon: true }, [hub, option])).toBe(false)
  })
})

describe('hasStarbucksRange', () => {
  it('is true when a Starbucks listing has its own shop tile', () => {
    expect(hasStarbucksRange([product({ id: 'x' }), product({ id: 'pokemon-chinese-starbucks-tote-bags' })])).toBe(true)
  })

  it('is false with no Starbucks listing, or only hidden option rows', () => {
    expect(hasStarbucksRange([product({ id: 'x' })])).toBe(false)
    expect(hasStarbucksRange([product({ id: 'pokemon-chinese-starbucks-tote-bag-gengar', hideFromShopGrid: true })])).toBe(false)
  })
})

describe('addOnShippingFor', () => {
  const card = 'pokemon-chinese-starbucks-lenticular-cards-gengar'
  const cardSet = 'pokemon-chinese-starbucks-lenticular-cards-sealed-delivery-pack'
  const tumbler = 'pokemon-chinese-starbucks-tumbler'
  const cardOrder = { shippingCost: 1.99, productIds: [card, cardSet] }
  const boxedOrder = { shippingCost: 10, productIds: [tumbler] }

  it('charges the top-up for a boxed cart added onto a card-only order', () => {
    expect(ENVELOPE_TO_BOX_SHIPPING_TOP_UP).toBe(8)
    expect(addOnShippingFor([tumbler], [cardOrder])).toBe(8)
    expect(addOnShippingFor([card, tumbler], [cardOrder])).toBe(8)
  })

  it('keeps a card-only cart added onto a card-only order free', () => {
    expect(addOnShippingFor([card], [cardOrder])).toBe(0)
  })

  it('keeps a boxed cart added onto a boxed order free', () => {
    expect(addOnShippingFor([tumbler], [boxedOrder])).toBe(0)
    expect(addOnShippingFor([card], [boxedOrder])).toBe(0)
  })

  it('stays free when one of two pending orders is boxed', () => {
    expect(addOnShippingFor([tumbler], [cardOrder, boxedOrder])).toBe(0)
    expect(addOnShippingFor([tumbler], [boxedOrder, cardOrder])).toBe(0)
  })

  it('stays free when a pending order holds a boxed item, whatever it paid', () => {
    expect(addOnShippingFor([tumbler], [{ shippingCost: 0, productIds: [card, tumbler] }])).toBe(0)
  })

  it('stays free when a pending order already paid the top-up or more', () => {
    expect(addOnShippingFor([tumbler], [{ shippingCost: 8, productIds: [card] }])).toBe(0)
    expect(addOnShippingFor([tumbler], [{ shippingCost: 10, productIds: [card] }])).toBe(0)
    // The earlier card order, then the add-on that paid the top-up.
    expect(addOnShippingFor([tumbler], [cardOrder, { shippingCost: 8, productIds: [tumbler] }])).toBe(0)
  })

  it('charges the top-up once when every pending order is card-only', () => {
    expect(addOnShippingFor([tumbler], [cardOrder, { shippingCost: 0, productIds: [card] }])).toBe(8)
  })

  it('treats a pending order with no items on record as boxed', () => {
    expect(addOnShippingFor([tumbler], [{ shippingCost: 1.99, productIds: [] }])).toBe(0)
  })

  it('gives no override without a pending order, so the normal rate applies', () => {
    expect(addOnShippingFor([tumbler], [])).toBeUndefined()
    expect(addOnShippingFor([card], [])).toBeUndefined()
  })

  it('leaves a pre-order cart unchanged', () => {
    expect(addOnShippingFor([tumbler], [cardOrder], true)).toBeUndefined()
    expect(addOnShippingFor([tumbler], [boxedOrder], true)).toBeUndefined()
  })
})

describe('envelopeTopUpNote', () => {
  it('names the order and both amounts', () => {
    expect(envelopeTopUpNote(123, 1.99)).toBe(
      'Your order #EBI-123 was set to ship in an envelope for $1.99. These items need a box, so shipping on this order is $8.00 and both orders ship together.',
    )
  })

  it('leaves the envelope amount out when that order paid no shipping', () => {
    expect(envelopeTopUpNote(124, 0)).toBe(
      'Your order #EBI-124 was set to ship in an envelope. These items need a box, so shipping on this order is $8.00 and both orders ship together.',
    )
  })
})

describe('shipTogetherChoiceOffered', () => {
  it('asks an in-stock cart with only an unshipped pre-order', () => {
    expect(shipTogetherChoiceOffered({ cartHasPreorder: false, hasPendingPreorder: true, addOnRuleApplies: false })).toBe(true)
  })

  it('does not ask when an unshipped in-stock order already sets the shipping', () => {
    expect(shipTogetherChoiceOffered({ cartHasPreorder: false, hasPendingPreorder: true, addOnRuleApplies: true })).toBe(false)
  })

  it('does not ask without an unshipped pre-order', () => {
    expect(shipTogetherChoiceOffered({ cartHasPreorder: false, hasPendingPreorder: false, addOnRuleApplies: false })).toBe(false)
    expect(shipTogetherChoiceOffered({ cartHasPreorder: false, hasPendingPreorder: false, addOnRuleApplies: true })).toBe(false)
  })

  it('never asks a pre-order cart', () => {
    expect(shipTogetherChoiceOffered({ cartHasPreorder: true, hasPendingPreorder: true, addOnRuleApplies: false })).toBe(false)
  })
})

describe('singles shipping', () => {
  const single = 'single-applin-1907-07-0021'
  const single2 = 'single-mistys-psyduck-0307-07-0023'
  const card = 'pokemon-chinese-starbucks-lenticular-cards-pikachu'
  const box = 'gem-pack-vol-7-booster-box'

  it('charges the envelope rate for singles only', () => {
    expect(_flatShip([single])).toBe(1.99)
    expect(_flatShip([single, single2])).toBe(1.99)
  })
  it('charges the envelope rate for singles with Starbucks cards', () => {
    expect(_flatShip([single, card])).toBe(1.99)
  })
  it('charges the normal rate when a boxed product is in the cart', () => {
    expect(_flatShip([single, box])).toBe(10)
  })
  it('charges the top-up for a boxed add-on after a singles order', () => {
    expect(addOnShippingFor([box], [{ shippingCost: 1.99, productIds: [single] }])).toBe(8)
    expect(addOnShippingFor([single2], [{ shippingCost: 1.99, productIds: [single] }])).toBe(0)
    expect(addOnShippingFor([single], [{ shippingCost: 10, productIds: [box] }])).toBe(0)
  })
})

describe('visibleSingles order', () => {
  it('shows chase cards before gym promos, newest first within each', async () => {
    const { visibleSingles } = await import('./products')
    const single = (id: string) => product({ id, category: 'Singles', stock: 1 })
    const list = [single('single-applin-0021'), single('single-gym-promo-spinda'), single('single-hilda-0026'), single('single-gym-promo-onix')]
    expect(visibleSingles(list).map((p) => p.id)).toEqual(['single-hilda-0026', 'single-applin-0021', 'single-gym-promo-onix', 'single-gym-promo-spinda'])
  })
})

describe('gym promo listings', () => {
  it('reads the promo number from the listing id and finds the listing for a gym', async () => {
    const { gymPromoNumber, gymPromoListing } = await import('./products')
    const spinda = product({ id: 'single-gym-promo-spinda-243-sv-p', category: 'Singles', stock: 4 })
    const sold = product({ id: 'single-gym-promo-onix-086-sv-p', category: 'Singles', stock: 0 })
    expect(gymPromoNumber(spinda)).toBe('243/SV-P')
    expect(gymPromoNumber(product({ id: 'single-applin-1907-07-0021', category: 'Singles' }))).toBeNull()
    expect(gymPromoListing([spinda, sold], '243/SV-P')?.id).toBe(spinda.id)
    expect(gymPromoListing([spinda, sold], '086/SV-P')).toBeUndefined()
    expect(gymPromoListing([spinda, sold], undefined)).toBeUndefined()
  })
})

describe('sealedBoxesForSingle', () => {
  it('offers in-stock booster boxes of the set the single comes from', async () => {
    const { sealedBoxesForSingle } = await import('./products')
    const box = (id: string, name: string, stock = 5) => product({ id, name, stock, subcategory: 'Booster Box' })
    const list = [
      box('g6', 'Pokemon TCG: Gem Volume 6 Booster Box (Simplified Chinese)'),
      box('g1', 'Pokemon TCG: Gem Volume 1 Booster Box (Simplified Chinese)'),
      box('g10', 'Pokemon TCG: Gem Volume 10 Booster Box (Simplified Chinese)'),
      box('bbj', 'Pokemon TCG: Black Bolt Booster Box - Jumbo (Simplified Chinese)'),
      box('bbs', 'Pokemon TCG: Black Bolt Booster Box - Slim (Simplified Chinese)', 0),
      product({ id: 'single-x', name: 'Black Bolt single', category: 'Singles', stock: 1 }),
    ]
    const single = (setName: string) => ({ description: `Card ID: 1\nSet name: ${setName}\nNumber: 1/1` })
    expect(sealedBoxesForSingle(list, single('Gem Pack Vol. 6')).map((p) => p.id)).toEqual(['g6'])
    expect(sealedBoxesForSingle(list, single('Gem Pack Vol. 1')).map((p) => p.id)).toEqual(['g1'])
    expect(sealedBoxesForSingle(list, single('Black Bolt')).map((p) => p.id)).toEqual(['bbj'])
    expect(sealedBoxesForSingle(list, single('SV-P Promo'))).toEqual([])
    expect(sealedBoxesForSingle(list, { description: 'No set here' })).toEqual([])
  })
})
