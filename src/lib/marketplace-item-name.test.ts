import { describe, expect, it } from 'vitest'
import { marketplaceItemBaseName } from './marketplace-item-name'

describe('marketplaceItemBaseName', () => {
  it('treats the same bundle with different ship-by notes as one item', () => {
    const a = marketplaceItemBaseName('30th Celebration Ultra-Premium Collections Acrylic Cases - Day/Night - Bundle of 2 (preorder, ships by 31 Jan 2027)')
    const b = marketplaceItemBaseName('30th Celebration Ultra-Premium Collections Acrylic Cases - Day/Night - Bundle of 2 (preorder, ships by 1 Dec 2026)')
    expect(a).toBe(b)
    expect(a).toBe('30th celebration ultra-premium collections acrylic cases - day/night - bundle of 2')
  })

  it('leaves a name with no trailing note alone, apart from case', () => {
    expect(marketplaceItemBaseName('ETB Acrylic Case')).toBe('etb acrylic case')
  })

  it('keeps different items apart', () => {
    expect(marketplaceItemBaseName('30th Celebration Ultra-Premium Collection Acrylic Case')).not.toBe(
      marketplaceItemBaseName('30th Celebration Ultra-Premium Collections Acrylic Cases - Day/Night - Bundle of 2 (preorder)'),
    )
  })
})
