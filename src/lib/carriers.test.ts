import { describe, expect, it } from 'vitest'
import { shipmentTrackingError, UNTRACKED_LETTER } from './carriers'

describe('shipmentTrackingError', () => {
  it('needs a shipping method', () => {
    expect(shipmentTrackingError(null, '123')).toBeTruthy()
    expect(shipmentTrackingError('', '')).toBeTruthy()
  })
  it('needs a tracking number for tracked carriers', () => {
    expect(shipmentTrackingError('USPS', '')).toBeTruthy()
    expect(shipmentTrackingError('UPS', '   ')).toBeTruthy()
    expect(shipmentTrackingError('UPS', '1Z999')).toBeNull()
  })
  it('allows no tracking only for the explicit letter option', () => {
    expect(shipmentTrackingError(UNTRACKED_LETTER, '')).toBeNull()
    expect(shipmentTrackingError(UNTRACKED_LETTER, null)).toBeNull()
  })
})
