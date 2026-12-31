import { describe, expect, it } from 'vitest'
import { isSingle, parseSingleDetails, SHOP_CATEGORIES, SHOP_SUBCATEGORIES, visibleSingles, type Product } from './products'

const single = (over: Partial<Product>): Product => ({ id: 'x', name: 'X', category: 'Singles', subcategory: 'Single Card', price: 10, stock: 1, ...over })

describe('singles', () => {
  it('knows a single by its category', () => {
    expect(isSingle(single({}))).toBe(true)
    expect(isSingle({ category: 'Chinese Pokémon Products' })).toBe(false)
  })

  it('keeps singles out of the shop filters', () => {
    expect(SHOP_CATEGORIES).not.toContain('Singles')
    expect(SHOP_SUBCATEGORIES).not.toContain('Single Card')
  })

  it('shows only cards that can be bought or are coming soon, newest first', () => {
    const products = [
      single({ id: 'first' }),
      single({ id: 'sold', stock: 0 }),
      single({ id: 'soon', stock: 0, comingSoon: true }),
      single({ id: 'off', unavailable: true }),
      single({ id: 'box', category: 'Chinese Pokémon Products', subcategory: 'Booster Box' }),
      single({ id: 'last' }),
    ]
    expect(visibleSingles(products).map((p) => p.id)).toEqual(['last', 'soon', 'first'])
    // The catalog itself is left in its own order.
    expect(products[0].id).toBe('first')
  })

  it('splits a description into facts and notes', () => {
    const { facts, notes } = parseSingleDetails('Set: Gem Pack Vol. 6\nNumber: 1907/07\nCondition: Near mint\n\nShips in a sleeve and top loader.')
    expect(facts).toEqual([
      { label: 'Set', value: 'Gem Pack Vol. 6' },
      { label: 'Number', value: '1907/07' },
      { label: 'Condition', value: 'Near mint' },
    ])
    expect(notes).toBe('Ships in a sleeve and top loader.')
  })

  it('copes with no description', () => {
    expect(parseSingleDetails(undefined)).toEqual({ facts: [], notes: '' })
  })
})
