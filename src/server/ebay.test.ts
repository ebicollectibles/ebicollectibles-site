import { describe, expect, it } from 'vitest'
import { confidenceFor, percentile, summarizeEbaySearch } from './ebay'

let n = 0
const item = (title: string, price: string, opts: { ship?: string; currency?: string; seller?: string; feedback?: string } = {}) => {
  n += 1
  return {
    itemId: `i${n}`,
    title,
    price: { value: price, currency: opts.currency ?? 'USD' },
    shippingOptions: opts.ship === undefined ? undefined : [{ shippingCost: { value: opts.ship } }],
    itemWebUrl: `https://www.ebay.com/itm/i${n}`,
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
    expect(snap.algoVersion).toBe('v1')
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

describe('summarizeEbaySearch topN (shopper view)', () => {
  it('keeps eBay order, takes the first N that pass, and uses their median', () => {
    const prices = ['30', '22', '500', '25', '21', '24', '26', '23', '27', '28', '5', '6']
    const items = prices.map((p, i) => item(i === 2 ? 'Ponyta PSA 10' : 'Ponyta raw', p, { seller: 'same' }))
    const snap = summarizeEbaySearch('q', { itemSummaries: items }, { excludeWords: ['psa'], topN: 10 })
    expect(snap.listings.map((l) => l.total)).toEqual([30, 22, 25, 21, 24, 26, 23, 27, 28, 5])
    expect(snap.nClean).toBe(10)
    expect(snap.market).toBe(24.5)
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
    const snap = summarizeEbaySearch(
      'q',
      { itemSummaries: [...pass, ...fail].map((t) => item(t, '100')) },
      { requiredWords: required, excludeWords: exclude, topN: 10 },
    )
    expect(snap.listings.map((l) => l.title)).toEqual(pass)
  })
})
