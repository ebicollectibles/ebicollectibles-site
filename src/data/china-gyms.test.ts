import { describe, expect, it } from 'vitest'
import { CHINA_GYMS, gymLabel, gymsByCity, gymsOpenBy } from './china-gyms'
import { GYM_MAP_BOUNDS } from './china-gym-map'

describe('CHINA_GYMS', () => {
  it('lists every gym once, numbered in opening order', () => {
    expect(new Set(CHINA_GYMS.map((g) => g.id)).size).toBe(CHINA_GYMS.length)
    CHINA_GYMS.forEach((g, i) => {
      expect(g.order).toBe(i + 1)
      if (i > 0) expect(g.opened >= CHINA_GYMS[i - 1].opened).toBe(true)
      expect(g.opened).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    })
  })

  it('places every gym inside the map', () => {
    for (const g of CHINA_GYMS) {
      expect(g.lon).toBeGreaterThan(GYM_MAP_BOUNDS.lon0)
      expect(g.lon).toBeLessThan(GYM_MAP_BOUNDS.lon1)
      expect(g.lat).toBeGreaterThan(GYM_MAP_BOUNDS.lat0)
      expect(g.lat).toBeLessThan(GYM_MAP_BOUNDS.lat1)
    }
  })

  it('gives each gym a promo card or a gift, and no promo number twice', () => {
    const numbers = CHINA_GYMS.flatMap((g) => (g.promoNumber ? [g.promoNumber] : []))
    expect(new Set(numbers).size).toBe(numbers.length)
    for (const n of numbers) expect(n).toMatch(/^\d{3}\/SV-P$/)
    for (const g of CHINA_GYMS) expect(Boolean(g.promoNumber) || g.otherGifts.length > 0).toBe(true)
  })

  it('names a district only for cities with more than one gym', () => {
    for (const { gyms } of gymsByCity()) {
      for (const g of gyms) expect(Boolean(g.area)).toBe(gyms.length > 1)
    }
  })
})

describe('gym helpers', () => {
  it('labels a gym by city and district', () => {
    expect(gymLabel(CHINA_GYMS.find((g) => g.id === 'beijing-xihongmen')!)).toBe('Beijing · Xihongmen')
    expect(gymLabel(CHINA_GYMS.find((g) => g.id === 'shenyang')!)).toBe('Shenyang')
  })

  it('counts the gyms open by a date', () => {
    expect(gymsOpenBy('2023-12-05')).toHaveLength(0)
    expect(gymsOpenBy('2023-12-06')).toHaveLength(1)
    expect(gymsOpenBy('2026-09-12')).toHaveLength(30)
    expect(gymsOpenBy('2026-12-31')).toHaveLength(CHINA_GYMS.length)
  })
})
