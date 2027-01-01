import { describe, expect, it } from 'vitest'
import { commissionAfterRefunds, isShippingOnlyRefund } from './refunds'

describe('isShippingOnlyRefund', () => {
  it('recognises shipping refunds by their reason', () => {
    expect(isShippingOnlyRefund('Shipping refund: ordered while an earlier order was unshipped')).toBe(true)
    expect(isShippingOnlyRefund('Shipping refund, shipped together with order EBI-293.')).toBe(true)
    expect(isShippingOnlyRefund('Combined shipping')).toBe(true)
  })
  it('does not treat goods refunds or cancellations as shipping', () => {
    expect(isShippingOnlyRefund('Returned goods')).toBe(false)
    expect(isShippingOnlyRefund('Order #EBI-78 cancelled by admin')).toBe(false)
    expect(isShippingOnlyRefund('Order cancelled, shipping included')).toBe(false)
    expect(isShippingOnlyRefund(null)).toBe(false)
  })
  it('leaves commission whole when only shipping came back', () => {
    // EBI-256: $439.98 subtotal, $11.30 commission, $10 shipping refunded.
    expect(commissionAfterRefunds(11.3, 439.98, 0)).toBe(11.3)
  })
})
