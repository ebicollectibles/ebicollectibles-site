import { describe, expect, it } from 'vitest'
import { computeFreeGifts, FREE_GIFT_PROMOS, type FreeGiftPromo } from './promotions'

const GEM7 = 'pokemon-chinese-gem-volume-7-booster-box'
const BINDER = 'pokemon-chinese-gem-volume-7-psyduck-collector-binder'
// The deal's own config, switched on, so the maths is tested whether or not the live deal is running.
const ON: FreeGiftPromo[] = FREE_GIFT_PROMOS.filter((p) => p.id === 'gem7-psyduck-binder').map((p) => ({ ...p, active: true }))

describe('computeFreeGifts', () => {
  it('gives nothing under 5 boxes', () => {
    expect(computeFreeGifts([{ productId: GEM7, qty: 4 }], { [BINDER]: 18 }, ON)).toEqual([])
  })
  it('gives one binder per 5 boxes', () => {
    expect(computeFreeGifts([{ productId: GEM7, qty: 5 }], { [BINDER]: 18 }, ON)[0].qty).toBe(1)
    expect(computeFreeGifts([{ productId: GEM7, qty: 14 }], { [BINDER]: 18 }, ON)[0].qty).toBe(2)
  })
  it('gives nothing while the deal is switched off', () => {
    expect(computeFreeGifts([{ productId: GEM7, qty: 5 }], { [BINDER]: 18 }, ON.map((p) => ({ ...p, active: false })))).toEqual([])
  })
  it('stops when binders run out, counting binders bought at full price', () => {
    expect(computeFreeGifts([{ productId: GEM7, qty: 15 }], { [BINDER]: 2 }, ON)[0].qty).toBe(2)
    expect(computeFreeGifts([{ productId: GEM7, qty: 5 }, { productId: BINDER, qty: 2 }], { [BINDER]: 2 }, ON)).toEqual([])
  })
})
