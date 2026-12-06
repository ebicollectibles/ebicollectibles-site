import { describe, expect, it } from 'vitest'
import { confidenceFor, gradedInText, multipleInDescription, multipleInTitle, percentile, summarizeEbaySearch, summarizeShopperView, weightedMedian } from './ebay'

let n = 0
const item = (title: string, price: string, opts: { ship?: string; currency?: string; seller?: string; feedback?: string } = {}) => {
  n += 1
  return {
    itemId: `i${n}`,
    title,
    price: { value: price, currency: opts.currency ?? 'USD' },
    shippingOptions: opts.ship === undefined ? undefined : [{ shippingCost: { value: opts.ship } }],
    itemWebUrl: `https://www.ebay.com/itm/i${n}`,
    image: { imageUrl: `https://i.ebayimg.com/i${n}.jpg` },
    seller: { username: opts.seller ?? `seller${n}`, feedbackPercentage: opts.feedback ?? '99.8' },
    itemLocation: { country: 'US' },
  }
}

describe('percentile', () => {
  it('interpolates', () => {
    expect(percentile([10, 20, 30, 40], 0.5)).toBe(25)
    expect(percentile([10, 20, 30, 40, 50], 0.25)).toBe(20)
    expect(percentile([], 0.5)).toBeNull()
    expect(percentile([7], 0.9)).toBe(7)
  })
})

describe('confidenceFor', () => {
  it('buckets by count', () => {
    expect(confidenceFor(8)).toBe('high')
    expect(confidenceFor(4)).toBe('medium')
    expect(confidenceFor(3)).toBe('low')
  })
})

describe('summarizeEbaySearch (algorithm v1)', () => {
  it('uses price plus shipping and computes floor and market', () => {
    const snap = summarizeEbaySearch('q', {
      total: 12,
      itemSummaries: [item('Box A', '50.00', { ship: '5.00' }), item('Box B', '45.00', { ship: '0.00' }), item('Box C', '60.00')],
    })
    expect(snap.listings.map((l) => l.total)).toEqual([45, 55, 60])
    expect(snap.market).toBe(55)
    expect(snap.floor).toBe(50)
    expect(snap.lowest).toBe(45)
    expect(snap.totalResults).toBe(12)
    expect(snap.nRaw).toBe(3)
    expect(snap.nClean).toBe(3)
    expect(snap.confidence).toBe('low')
    expect(snap.algoVersion).toBe('v3')
  })

  it('keeps only the cheapest listing per seller', () => {
    const snap = summarizeEbaySearch('q', {
      itemSummaries: [item('A', '40', { seller: 'big' }), item('B', '42', { seller: 'big' }), item('C', '44', { seller: 'other' })],
    })
    expect(snap.listings.map((l) => l.total)).toEqual([40, 44])
  })

  it('needs every required word and drops excluded words, low feedback and non-USD', () => {
    const snap = summarizeEbaySearch(
      'q',
      {
        itemSummaries: [
          item('Ponyta 0107 Chinese Gem Pack 4', '20'),
          item('Ponyta Japanese', '18'),
          item('Ponyta Chinese PSA 10', '90'),
          item('Rapidash Chinese', '15'),
          item('Ponyta Chinese', '21', { feedback: '95.0' }),
          item('Ponyta Chinese GBP', '19', { currency: 'GBP' }),
        ],
      },
      { requiredWords: ['ponyta', ' CHINESE '], excludeWords: ['psa', 'japanese'] },
    )
    expect(snap.listings.map((l) => l.title)).toEqual(['Ponyta 0107 Chinese Gem Pack 4'])
  })

  it('removes outliers around the median', () => {
    const prices = ['20', '21', '22', '22', '23', '24', '25', '5', '200']
    const snap = summarizeEbaySearch('q', { itemSummaries: prices.map((p) => item('Card', p)) })
    expect(snap.listings.map((l) => l.total)).toEqual([20, 21, 22, 22, 23, 24, 25])
    expect(snap.nRaw).toBe(9)
    expect(snap.nClean).toBe(7)
    expect(snap.market).toBe(22)
    expect(snap.confidence).toBe('medium')
  })

  it('handles no results', () => {
    const snap = summarizeEbaySearch('q', {})
    expect(snap.floor).toBeNull()
    expect(snap.market).toBeNull()
    expect(snap.listings).toEqual([])
    expect(snap.confidence).toBe('low')
  })
})

describe('ebayKeyHints', () => {
  it('spots sandbox, swapped and malformed keys', async () => {
    const { ebayKeyHints } = await import('./ebay')
    expect(ebayKeyHints('Ebi-Track-SBX-1234-5678', 'SBX-abcd').join(' ')).toMatch(/Sandbox/)
    expect(ebayKeyHints('PRD-abcd', 'Ebi-Track-PRD-1234').join(' ')).toMatch(/swapped/)
    expect(ebayKeyHints('Ebi-Track-PRD-1234-5678', 'PRD-abcd-1234').join(' ')).toMatch(/switched the keyset on/)
  })
})

describe('weightedMedian', () => {
  it('finds the price where half the weight sits', () => {
    expect(weightedMedian([])).toBeNull()
    expect(weightedMedian([{ value: 10, weight: 1 }, { value: 20, weight: 1 }, { value: 30, weight: 1 }])).toBe(20)
    expect(weightedMedian([{ value: 10, weight: 1 }, { value: 20, weight: 1 }])).toBe(15)
    // The heavy listing pulls the answer to itself.
    expect(weightedMedian([{ value: 10, weight: 2 }, { value: 20, weight: 1 }, { value: 30, weight: 1 }])).toBe(15)
    expect(weightedMedian([{ value: 10, weight: 3 }, { value: 20, weight: 1 }, { value: 30, weight: 1 }])).toBe(10)
  })
})

describe('summarizeShopperView (algorithm v2)', () => {
  it('keeps eBay order, counts the first 10 double and the next 10 once', () => {
    // 25 good listings priced 100..124 in eBay order.
    const items = Array.from({ length: 25 }, (_, i) => item('Ponyta raw', String(100 + i)))
    const snap = summarizeShopperView('q', { itemSummaries: items }, { topN: 20 })
    expect(snap.listings.map((l) => l.rank)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1))
    expect(snap.listings.slice(0, 10).every((l) => l.weight === 2)).toBe(true)
    expect(snap.listings.slice(10).every((l) => l.weight === 1)).toBe(true)
    // Weights: 100..109 x2 (20), 110..119 x1 (10). Half of 30 = 15, reached inside 107.
    expect(snap.market).toBe(107)
    expect(snap.nClean).toBe(20)
    expect(snap.confidence).toBe('high')
    expect(snap.algoVersion).toBe('v3')
  })

  it('skips with a reason: wrong title, multi-option, auction, graded, no photo, weak seller', () => {
    const good = item('Ponyta 0107/07 Gem Pack 4', '100')
    const excluded = item('Ponyta 0107/07 Gem Pack 4 PSA 10', '300')
    const missing = item('Ponyta 0106/07 Gem Pack 4', '5')
    const multi = { ...item('Ponyta 0107/07 Gem Pack 4 choose', '3'), itemGroupType: 'SELLER_DEFINED_VARIATIONS' }
    const auction = { ...item('Ponyta 0107/07 Gem Pack 4', '50'), buyingOptions: ['AUCTION', 'FIXED_PRICE'] }
    const graded = { ...item('Ponyta 0107/07 Gem Pack 4', '250'), condition: 'Graded' }
    const ungraded = { ...item('Ponyta 0107/07 Gem Pack 4', '104'), condition: 'Ungraded' }
    const noPhoto = { ...item('Ponyta 0107/07 Gem Pack 4', '90'), image: undefined }
    const lowFb = item('Ponyta 0107/07 Gem Pack 4', '80', { feedback: '91.0' })
    const newSeller = { ...item('Ponyta 0107/07 Gem Pack 4', '70'), seller: { username: 'newbie', feedbackPercentage: '100.0', feedbackScore: 0 } }
    const smallSeller = { ...item('Ponyta 0107/07 Gem Pack 4', '106'), seller: { username: 'small', feedbackPercentage: '100.0', feedbackScore: 3 } }
    const snap = summarizeShopperView(
      'q',
      { itemSummaries: [good, excluded, missing, multi, auction, graded, ungraded, noPhoto, lowFb, newSeller, smallSeller] },
      { requiredWords: ['ponyta', '0107|07/07|01 07'], excludeWords: ['psa'], rejectGraded: true },
    )
    expect(snap.listings.map((l) => l.total)).toEqual([100, 104, 106])
    expect(snap.skipped.map((x) => x.reason)).toEqual([
      'Graded card (title says "psa")',
      'A different card number (title lacks "0107" or "07/07" or "01 07")',
      'Multi-option listing (price is for an unknown option)',
      'Auction',
      'Graded card',
      'No photo',
      'Seller feedback under 98%',
      'Brand new seller (no feedback yet)',
    ])
    expect(snap.skipped.map((x) => x.rank)).toEqual([2, 3, 4, 5, 6, 8, 9, 10])
  })

  it('counts every listing from a seller with several copies', () => {
    const snap = summarizeShopperView('q', {
      itemSummaries: [item('A', '100', { seller: 'big' }), item('B', '90', { seller: 'big' }), item('C', '110', { seller: 'other' })],
    })
    expect(snap.listings.map((l) => l.total)).toEqual([100, 90, 110])
    expect(snap.skipped).toEqual([])
  })

  it('drops prices far from the rest and backfills from lower down', () => {
    const prices = ['100', '105', '20', '110', '400', '95', '102']
    const snap = summarizeShopperView('q', { itemSummaries: prices.map((p) => item('Card', p)) }, { topN: 5 })
    expect(snap.listings.map((l) => l.total)).toEqual([100, 105, 110, 95, 102])
    expect(snap.skipped.map((x) => [x.rank, x.reason])).toEqual([
      [3, 'Price far from the rest'],
      [5, 'Price far from the rest'],
    ])
    expect(snap.lowest).toBe(95)
    expect(snap.highest).toBe(110)
    expect(snap.spread).toBe('tight')
  })

  it('flags best-offer listings and handles no results', () => {
    const snap = summarizeShopperView('q', { itemSummaries: [{ ...item('A', '50'), buyingOptions: ['FIXED_PRICE', 'BEST_OFFER'] }] })
    expect(snap.listings[0].bestOffer).toBe(true)
    const empty = summarizeShopperView('q', {})
    expect(empty.market).toBeNull()
    expect(empty.listings).toEqual([])
    expect(empty.skipped).toEqual([])
  })
})

describe('title matching for the Gem 4 Ponyta chase', () => {
  const required = ['ponyta', 'gem|cbb4c', '0107|07/07|01 07']
  const exclude = ['psa', 'cgc', 'ace', 'graded', 'lot', 'sealed', 'packs', 'japanese']
  const pass = [
    'Ponyta 0107/07 SAR Chinese Exclusive Gem Pack Vol. 4 Full Art Holo NM [US Ship]',
    'Pokemon Chinese Gem Pack Vol.4 Ponyta Exclusive CBB4C-01 07/07 Extended Art Case',
    '2026 Pokemon S-Chinese exclusive Card Gem Pack Vol.4 ponyta CBB4C-0107/07 NM',
    '2026 Pokémon TCG Exclusive Chinese Gem Vol.4 Ponyta CBB4C 01 07 Holo Card',
    'Ponyta 01 07/07 - Pokémon TCG Gem Pack Vol 4 NM Chinese Exclusive Full Art Ungraded',
  ]
  const fail = [
    'Ponyta 0106/07 Chinese Gem Pack Vol 4 Double Rare',
    'Ponyta 0101/07 Gem Pack Vol.4 Common',
    'Ponyta 0107/07 Gem Pack Vol 4 PSA 10',
    'Ponyta 0107/07 Gem Pack Vol 4 CGC 10 Graded',
    '3 Sealed Gem Pack Vol 4 Packs Ponyta 0107/07 not included',
    'Eevee 0407/07 Chinese Gem Pack Vol 4 Full Art',
  ]
  it('keeps only the raw 0107/07 Ponyta', () => {
    const snap = summarizeShopperView(
      'q',
      { itemSummaries: [...pass, ...fail].map((t) => item(t, '100')) },
      { requiredWords: required, excludeWords: exclude, rejectGraded: true },
    )
    expect(snap.listings.map((l) => l.title)).toEqual(pass)
    expect(snap.skipped).toHaveLength(fail.length)
  })
})

describe('listings that admit to being more than one card, or graded', () => {
  const singles = [
    '2026 Pokemon TCG S-Chinese Gem Pack Vol.4 CBB4C-01 07/07 Exclusive Ponyta NM',
    'IN STOCK Pokemon TCG Chinese Gem Pack Vol.4 Exclusive Ponyta CBB4C-01 07/07 NM',
    'Pokémon TCG S-Chinese Gem Pack Vol.4 CBB4C 01 07/07 Exclusive Ponyta Holo NM',
    '2026 Pokémon TCG Exclusive Chinese Gem Vol.4 Ponyta 0107 PACK FRESH',
    'Ponyta "Gem Pack Exclusive" 0107/07 Gem Pack Vol. 4 CCB4C Chinese Pokémon TCG',
    '2026 Pokemon TCG S-Chinese Gem Pack Vol. 4 CBB4C 01 07/07 Ponyta ZE62',
    'Ponyta - 01 07/07 Chinese Gem Pack Volume 4 Pokemon - NM',
    'Ponyta 0107/07 CBB4C Gem Pack 4 Chinese NEAR MINT NM',
    'Ponyta 0107/07 SAR Chinese Exclusive Gem Pack Vol. 4 Full Art Holo NM [US Ship]',
  ]
  it('leaves ordinary single-card titles alone', () => {
    for (const t of singles) expect([t, multipleInTitle(t)]).toEqual([t, null])
  })
  it('catches titles that say more than one card', () => {
    expect(multipleInTitle('Ponyta 0107/07 x2 Gem Pack Vol 4 Chinese')).toBe('x2')
    expect(multipleInTitle('2x Ponyta 0107/07 Gem Pack Vol 4')).toBe('2x')
    expect(multipleInTitle('Ponyta 0107/07 Gem Pack 4 - 2 cards')).toBe('2 cards')
    expect(multipleInTitle('Both Ponyta 0107/07 Gem Pack 4 Chinese')).toBe('both')
    expect(multipleInTitle('Ponyta 0107/07 + Rapidash Gem Pack 4')).toBe('+')
    expect(multipleInTitle('Ponyta 0107/07 and 0106/07 Gem Pack Vol 4')).toBe('0107/07 and 0106/07')
    expect(multipleInTitle('Ponyta Set of 3 Gem Pack Vol 4 0107/07')).toBe('set of 3')
  })
  it('reads the description for the same thing, without tripping on "both sides"', () => {
    expect(multipleInDescription('You will receive both cards shown.')).toBe('both cards')
    expect(multipleInDescription('Listing is for 2 cards, see photos.')).toBe('2 cards')
    expect(multipleInDescription('Photos show both sides. Two photos of the exact card.')).toBeNull()
  })
  it('spots a graded card in the description but not a raw one talked up', () => {
    expect(gradedInText('PSA 10 gem mint, slab is clean')).toBe('psa 10')
    expect(gradedInText('Graded by CGC')).toBe('graded')
    expect(gradedInText('Raw, ungraded card. Not graded. PSA 10 candidate!')).toBeNull()
    expect(gradedInText('Near mint, PSA 10 candidate')).toBeNull()
  })
  it('spots a graded card in the title, any grading company', () => {
    expect(gradedInText('Pokemon Chinese Gem Pack Vol.4 Exclusive Ponyta CBB4C 01 07/07 CCIC 10 Gem Mint')).toBe('ccic 10')
    expect(gradedInText('Ponyta 0107/07 Gem Pack Vol 4 TAG 10 Pristine')).toBe('tag 10')
    expect(gradedInText('Ponyta 0107/07 Gem Pack 4 BGS 9.5')).toBe('bgs 9.5')
    expect(gradedInText('Ponyta 0107/07 Gem Pack 4 GEM MINT 10 POP 3')).toBe('gem mint 10')
    expect(gradedInText('Ponyta 0107/07 Gem Pack 4 Slabbed')).toBe('slabbed')
    for (const t of singles) expect([t, gradedInText(t)]).toEqual([t, null])
  })
  it('skips them with the phrase in the reason', () => {
    const snap = summarizeShopperView(
      'q',
      {
        itemSummaries: [
          item('Ponyta 0107/07 Gem Pack 4', '100'),
          item('Ponyta 0107/07 Gem Pack 4 x2', '190'),
          { ...item('Ponyta 0107/07 Gem Pack 4', '185'), shortDescription: 'You will receive both cards.' },
          { ...item('Ponyta 0107/07 Gem Pack 4', '260'), shortDescription: 'PSA 10 slab' },
          item('Ponyta 0107/07 Gem Pack 4 CCIC 10', '240'),
        ],
      },
      { rejectGraded: true },
    )
    expect(snap.listings.map((l) => l.total)).toEqual([100])
    expect(snap.skipped.map((x) => x.reason)).toEqual([
      'Title says more than one item ("x2")',
      'Description says more than one item ("both cards")',
      'Description says graded ("psa 10")',
      'Title says graded ("ccic 10")',
    ])
  })
})

describe('parseRateLimits', () => {
  it('keeps the daily limits and works out what is used', async () => {
    const { parseRateLimits } = await import('./ebay')
    const limits = parseRateLimits({
      rateLimits: [
        {
          apiContext: 'buy',
          apiName: 'Browse',
          resources: [
            { name: 'buy.browse', rates: [{ count: 212, limit: 5000, remaining: 4788, reset: '2026-12-07T08:00:00.000Z', timeWindow: 86400 }] },
            { name: 'buy.browse.item.bulk', rates: [{ limit: 5000, remaining: 5000, reset: '2026-12-07T08:00:00.000Z', timeWindow: 86400 }, { limit: 100, remaining: 100, timeWindow: 60 }] },
          ],
        },
      ],
    })
    expect(limits).toEqual([
      { name: 'buy.browse', used: 212, limit: 5000, remaining: 4788, resetsAt: '2026-12-07T08:00:00.000Z' },
      { name: 'buy.browse.item.bulk', used: 0, limit: 5000, remaining: 5000, resetsAt: '2026-12-07T08:00:00.000Z' },
    ])
    expect(parseRateLimits({})).toEqual([])
  })
})

describe('ebayItemNumber', () => {
  it('reads the item number from an API id or a listing link', async () => {
    const { ebayItemNumber } = await import('./ebay')
    expect(ebayItemNumber('v1|407356767919|0')).toBe('407356767919')
    expect(ebayItemNumber('https://www.ebay.com/itm/407356767919?_skw=ponyta&hash=item5ed85afeaf')).toBe('407356767919')
    expect(ebayItemNumber('https://www.ebay.com/itm/some-title/407356767919')).toBe('407356767919')
    expect(ebayItemNumber('i12')).toBeNull()
  })
})

describe('buildMarketFeed', () => {
  it('labels listings as listed, new or price move, newest first, and keeps gone ones off the board', async () => {
    const { buildMarketFeed } = await import('./price-tracker')
    const now = Date.parse('2026-12-06T12:00:00Z')
    const at = (minsAgo: number) => new Date(now - minsAgo * 60000)
    const row = (ebayItemId: string, o: Record<string, unknown>) => ({
      id: ebayItemId, watchItemId: 'w1', ebayItemId, firstSeenAt: at(600), lastSeenAt: at(5), firstTotal: 100, lastTotal: 100,
      firstPrice: 100, firstShipping: 0, lastPrice: 100, lastShipping: 0, prevTotal: null, priceChangedAt: null, timesSeen: 2, ...o,
    })
    const feed = buildMarketFeed(
      [
        row('1', {}),
        row('2', { firstSeenAt: at(90) }),
        row('3', { lastTotal: 90, prevTotal: 100, priceChangedAt: at(30) }),
        row('4', { lastSeenAt: at(300) }),
      ] as never,
      now,
    )
    const kinds = Object.fromEntries(feed.events.map((e) => [e.itemNumber, e.kind]))
    expect(kinds).toEqual({ '1': 'listed', '2': 'new', '3': 'drop' })
    expect(feed.events[0].itemNumber).toBe('3')
    expect(feed.live).toBe(3)
    expect(feed.newToday).toBe(1)
    expect(feed.goneThisWeek).toBe(1)
  })
})

describe('plain reasons for skipped listings', () => {
  it('says what the listing is, not just the word that gave it away', async () => {
    const { leaveOutReason, missingReason } = await import('./ebay')
    expect(leaveOutReason('sealed')).toBe('Sealed product, not the single card (title says "sealed")')
    expect(leaveOutReason('Booster')).toBe('Sealed product, not the single card (title says "booster")')
    expect(leaveOutReason('japanese')).toBe('Different language version (title says "japanese")')
    expect(leaveOutReason('lot')).toBe('More than one item (title says "lot")')
    expect(leaveOutReason('misprint')).toBe('Title has "misprint"')
    expect(missingReason('leafeon', 0)).toBe('A different card (title does not say "leafeon")')
    expect(missingReason('gem|cbb2c', 1)).toBe('Not from this set (title lacks "gem" or "cbb2c")')
    expect(missingReason('0715|15/15|07 15', 2)).toBe('A different card number (title lacks "0715" or "15/15" or "07 15")')
  })
})

describe('seller location', () => {
  it('counts only listings in the US and China', () => {
    const mk = (country: string, price: string) => ({ ...item('Ponyta 0107/07 Gem Pack 4', price), itemLocation: { country } })
    const snap = summarizeShopperView('q', { itemSummaries: [mk('US', '100'), mk('CN', '90'), mk('HK', '80'), mk('JP', '70')] })
    expect(snap.listings.map((l) => l.total)).toEqual([100, 90])
    expect(snap.skipped.map((x) => x.reason)).toEqual(['Seller is outside the US and China (Hong Kong)', 'Seller is outside the US and China (Japan)'])
  })
})
