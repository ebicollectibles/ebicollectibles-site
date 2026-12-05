import { describe, expect, it } from 'vitest'
import { summarizeEbaySearch } from './ebay'

const item = (id: string, title: string, price: string, ship?: string, currency = 'USD') => ({
  itemId: id,
  title,
  price: { value: price, currency },
  shippingOptions: ship === undefined ? undefined : [{ shippingCost: { value: ship } }],
  itemWebUrl: `https://www.ebay.com/itm/${id}`,
  seller: { username: 'seller', feedbackPercentage: '99.8' },
  itemLocation: { country: 'US' },
})

describe('summarizeEbaySearch', () => {
  it('sorts by price plus shipping and computes lowest, median and average', () => {
    const snap = summarizeEbaySearch('q', {
      total: 12,
      itemSummaries: [item('a', 'Box A', '50.00', '5.00'), item('b', 'Box B', '45.00', '0.00'), item('c', 'Box C', '60.00')],
    })
    expect(snap.listings.map((l) => l.itemId)).toEqual(['b', 'a', 'c'])
    expect(snap.lowest).toBe(45)
    expect(snap.median).toBe(55)
    expect(snap.average).toBe(53.33)
    expect(snap.totalResults).toBe(12)
    expect(snap.listings[2].shipping).toBeNull()
  })

  it('uses the middle two for an even count', () => {
    const snap = summarizeEbaySearch('q', {
      itemSummaries: [item('a', 'A', '10'), item('b', 'B', '20'), item('c', 'C', '30'), item('d', 'D', '40')],
    })
    expect(snap.median).toBe(25)
  })

  it('drops excluded titles, non-USD prices and broken rows', () => {
    const snap = summarizeEbaySearch(
      'q',
      {
        itemSummaries: [
          item('a', 'Chinese Gem Pack Box', '40'),
          item('b', 'EMPTY box only', '5'),
          item('c', 'Japanese box', '90'),
          item('d', 'Box in GBP', '30', '0', 'GBP'),
          { itemId: 'e', title: 'No price' },
        ],
      },
      { excludeWords: ['empty', ' JAPANESE '] },
    )
    expect(snap.listings.map((l) => l.itemId)).toEqual(['a'])
    expect(snap.shown).toBe(1)
  })

  it('handles no results', () => {
    const snap = summarizeEbaySearch('q', {})
    expect(snap.lowest).toBeNull()
    expect(snap.median).toBeNull()
    expect(snap.average).toBeNull()
    expect(snap.listings).toEqual([])
  })
})
