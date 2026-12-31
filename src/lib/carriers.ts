// A single card in an envelope with a stamp: no tracking number exists, so
// it's its own explicit choice. Every other carrier needs a tracking number.
export const UNTRACKED_LETTER = 'USPS Letter' as const

export const CARRIERS = ['USPS', 'UPS', 'FedEx', 'DHL', 'Other', UNTRACKED_LETTER] as const
export type Carrier = (typeof CARRIERS)[number]

export const CARRIER_LABELS: Record<Carrier, string> = {
  USPS: 'USPS',
  UPS: 'UPS',
  FedEx: 'FedEx',
  DHL: 'DHL',
  Other: 'Other',
  [UNTRACKED_LETTER]: 'USPS First-Class Mail envelope (no tracking)',
}

const CARRIER_TRACKING_URL: Partial<Record<Carrier, (trackingNumber: string) => string>> = {
  USPS: (n) => `https://tools.usps.com/go/TrackConfirmAction?tLabels=${encodeURIComponent(n)}`,
  UPS: (n) => `https://www.ups.com/track?tracknum=${encodeURIComponent(n)}`,
  FedEx: (n) => `https://www.fedex.com/fedextrack/?trknbr=${encodeURIComponent(n)}`,
  DHL: (n) => `https://www.dhl.com/us-en/home/tracking.html?tracking-id=${encodeURIComponent(n)}`,
}

export function carrierTrackingUrl(carrier: string | null | undefined, trackingNumber: string | null | undefined): string | null {
  if (!carrier || !trackingNumber) return null
  return CARRIER_TRACKING_URL[carrier as Carrier]?.(trackingNumber) ?? null
}

// What's wrong with a shipment's carrier + tracking pair, or null if it's
// fine. Used by the admin ship forms (to disable the button) and the server
// (to refuse it), so a shipment can't go out with a blank tracking number
// unless "USPS First-Class Mail envelope (no tracking)" was chosen on purpose.
export function shipmentTrackingError(carrier: string | null | undefined, trackingNumber: string | null | undefined): string | null {
  if (!carrier) return 'Choose a shipping method.'
  if (carrier === UNTRACKED_LETTER) return null
  if (!trackingNumber || !trackingNumber.trim()) return 'Enter a tracking number, or choose USPS First-Class Mail envelope (no tracking).'
  return null
}
