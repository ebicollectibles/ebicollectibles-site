import * as React from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { ExpressApplePayButton } from '~/components/ExpressApplePayButton'
import { ReferralCodeField } from '~/components/ReferralCodeField'
import { OrderConfirmation } from '~/components/OrderConfirmation'
import { ShipTogetherChoice } from '~/components/ShipTogetherChoice'
import { useCombineShippingChoice } from '~/lib/use-combine-shipping'
import { SHOW_WHILE_YOU_WAIT, WhileYouWait } from '~/components/WhileYouWait'
import { useCart } from '~/lib/cart-context'
import {
  ALL_DELAYED_SHIPMENT_WARNING,
  DELAYED_SHIPMENT_WARNING,
  hasDelayedShipment,
  hasMixedDelayedShipment,
  hasMixedPreorderCart,
} from '~/lib/order-math'
import { STARBUCKS_PROMO_SHIPPING_RATE, envelopeTopUpNote, formatMoney, isStarbucksPromo } from '~/lib/products'
import { thumbSrcSet } from '~/components/ResponsiveImage'
import { FreeGiftRows } from '~/components/FreeGiftRows'
import { ContestCartNote } from '~/components/ContestCartNote'
import { InvoiceRequestForm } from '~/components/InvoiceRequestForm'
import { HolidayShippingNote } from '~/components/HolidayShippingNote'

export const Route = createFileRoute('/cart')({
  // Utility page: its own title instead of inheriting the home page's, and
  // kept out of search results.
  head: () => ({
    meta: [
      { title: 'Your cart | EBI Collectibles' },
      { name: 'description', content: 'Review the items in your EBI Collectibles cart before checkout.' },
      { name: 'robots', content: 'noindex, follow' },
    ],
  }),
  component: CartPage,
})

const STRIPES = 'repeating-linear-gradient(45deg, #eef0f2 0px, #eef0f2 7px, #f6f7f8 7px, #f6f7f8 14px)'

const monoLabel: React.CSSProperties = {
  fontFamily: "'IBM Plex Mono', monospace",
  fontSize: 10.5,
  letterSpacing: '0.14em',
  textTransform: 'uppercase',
  color: '#131b28',
}

function CartPage() {
  const { lines, cartCount, cartEmpty, subtotal, shippingCost, bump, removeFromCart } = useCart()
  const navigate = useNavigate()
  const mixedPreorder = hasMixedPreorderCart(lines.map((l) => ({ preorder: !!l.product.preorder })))
  const delayedShipment = hasDelayedShipment(lines.map((l) => ({ shipsWithDelay: !!l.product.shipsWithDelay })))
  const mixedDelayedShipment = hasMixedDelayedShipment(lines.map((l) => ({ shipsWithDelay: !!l.product.shipsWithDelay })))
  const cartHasPreorder = lines.some((l) => !!l.product.preorder)
  // Same explicit, timestamped consent as checkout.tsx's checkbox — Express
  // Apple Pay skips the full checkout form, so this is its own copy of the
  // same gate rather than relying on the one on that page.
  // No checkbox any more (owner's call, Nov 2026): a cart with a pre-order,
  // mixed or not, checks out straight away. The notice above the button
  // says up front that everything ships together once the pre-order item
  // arrives, with the pre-order terms, and placing the order agrees to them
  // (the order still records preorderAcknowledgedAt).
  const preorderAgreed = true
  // Shared with checkout.tsx — see useCombineShippingChoice. No accountKey
  // here: unlike checkout.tsx, nothing on this page can sign someone in
  // mid-flow, so there's no login event that would need a re-check.
  const {
    pendingOrderWaivesShipping,
    addOnShipping,
    envelopeOrder,
    combineCandidate,
    shipTogetherChoice,
    setShipTogetherChoice,
    shipChoiceMissing,
    setShipChoiceMissing,
  } = useCombineShippingChoice(cartHasPreorder, lines.map((l) => l.id))
  // No AK/HI guard needed here (unlike checkout.tsx's combineOfferable) —
  // Express Apple Pay already refuses AK/HI addresses outright (see
  // BLOCK_HI_AK_CHECKOUT below in ExpressApplePayButton), so there's no
  // live-rate branch this could ever conflict with.
  const combineOfferable = combineCandidate !== null
  const shipTogether = combineOfferable && shipTogetherChoice === true
  const shipChoicePending = combineOfferable && shipTogetherChoice === null
  const [confirmed, setConfirmed] = React.useState<{
    orderNo: number
    paymentStatus: string
    hasPreorder: boolean
    hasDelayedShipment: boolean
    mixedDelayedShipment: boolean
    combineWithOrderNo?: number
    giftNote?: string
  } | null>(null)
  const [expressError, setExpressError] = React.useState<string | null>(null)
  const [showInvoice, setShowInvoice] = React.useState(false)

  if (confirmed) {
    return (
      <OrderConfirmation
        orderNo={confirmed.orderNo}
        paymentStatus={confirmed.paymentStatus}
        hasPreorder={confirmed.hasPreorder}
        hasDelayedShipment={confirmed.hasDelayedShipment}
        mixedDelayedShipment={confirmed.mixedDelayedShipment}
        combineWithOrderNo={confirmed.combineWithOrderNo}
        giftNote={confirmed.giftNote}
      />
    )
  }

  return (
    <section style={{ maxWidth: 900, margin: '0 auto', padding: '40px 20px 90px' }}>
      <div style={monoLabel}>Shop / Cart</div>
      <h1 style={{ fontSize: 38, letterSpacing: '-0.025em', fontWeight: 700, margin: '10px 0 0' }}>Your cart</h1>

      {cartEmpty ? (
        <div style={{ border: '1px solid #e3e6ea', marginTop: 32, padding: '70px 24px', textAlign: 'center' }}>
          <div style={{ fontSize: 16, fontWeight: 600 }}>Your cart is empty.</div>
          <p style={{ fontSize: 13.5, color: '#131b28', margin: '8px 0 20px' }}>
            Nothing here yet — take a look at what's in stock.
          </p>
          <Link
            to="/shop"
            className="ebi-btn-dark"
            style={{
              display: 'inline-block',
              background: '#131b28',
              color: '#ffffff',
              border: 0,
              borderRadius: 2,
              padding: '13px 24px',
              fontSize: 13.5,
              fontWeight: 600,
            }}
          >
            Continue shopping
          </Link>
        </div>
      ) : (
        <>
          <div style={{ borderTop: '1px solid #131b28', marginTop: 24 }}>
            {lines.map((line) => (
              <div key={line.id} style={{ display: 'flex', gap: 20, padding: '24px 4px', borderBottom: '1px solid #e3e6ea' }}>
                <Link
                  to="/products/$id"
                  params={{ id: line.product.id }}
                  className="ebi-cart-line-image"
                  style={{ flexShrink: 0, background: '#f6f7f8', overflow: 'hidden', display: 'block' }}
                >
                  {line.product.img ? (
                    <img
                      src={line.product.img}
                      srcSet={thumbSrcSet(line.product.img)}
                      sizes="120px"
                      alt={line.product.imgAlt || line.product.name}
                      loading="lazy"
                      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    />
                  ) : (
                    <div style={{ width: '100%', height: '100%', backgroundImage: STRIPES }} />
                  )}
                </Link>
                <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                    <Link
                      to="/products/$id"
                      params={{ id: line.product.id }}
                      style={{ fontSize: 16, fontWeight: 600, lineHeight: 1.35, color: 'inherit', textDecoration: 'none' }}
                    >
                      {line.product.name}
                    </Link>
                    <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 16, fontWeight: 600, flexShrink: 0 }}>
                      {formatMoney(line.lineTotal)}
                    </div>
                  </div>
                  <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 13, color: '#131b28', marginTop: 6 }}>
                    {formatMoney(line.product.price)}
                  </div>
                  {line.product.preorder && line.product.restockNote && (
                    <div style={{ fontSize: 12.5, fontWeight: 600, color: '#a85b2c', marginTop: 6 }}>
                      Pre-order · {line.product.restockNote}
                    </div>
                  )}
                  <div style={{ flex: 1, minHeight: 14 }} />
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #cfd4da', borderRadius: 4 }}>
                      <button
                        onClick={() => bump(line.id, -1)}
                        aria-label="Decrease quantity"
                        style={{ width: 44, height: 44, background: 'transparent', border: 0, cursor: 'pointer', color: '#5a6875', fontSize: 17 }}
                      >
                        −
                      </button>
                      <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 15, width: 34, textAlign: 'center' }}>
                        {line.qty}
                      </span>
                      <button
                        onClick={() => bump(line.id, 1)}
                        aria-label="Increase quantity"
                        disabled={line.qty >= line.product.stock}
                        style={{
                          width: 44,
                          height: 44,
                          background: 'transparent',
                          border: 0,
                          cursor: line.qty >= line.product.stock ? 'not-allowed' : 'pointer',
                          color: line.qty >= line.product.stock ? '#cfd4da' : '#5a6875',
                          fontSize: 17,
                        }}
                      >
                        +
                      </button>
                    </div>
                    <button
                      onClick={() => removeFromCart(line.id)}
                      aria-label="Remove from cart"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 40,
                        height: 40,
                        background: 'transparent',
                        border: 0,
                        cursor: 'pointer',
                        color: '#131b28',
                        flexShrink: 0,
                      }}
                    >
                      <svg width="19" height="19" viewBox="0 0 24 24" fill="none">
                        <path d="M4 7h16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                        <path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
            <FreeGiftRows />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 28 }}>
            <div style={{ width: '100%', maxWidth: 320 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={{ fontSize: 14, color: '#131b28' }}>Subtotal ({cartCount} item{cartCount === 1 ? '' : 's'})</span>
                <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 20, fontWeight: 500 }}>{formatMoney(subtotal)}</span>
              </div>
              {!cartEmpty && <ReferralCodeField />}
              <div style={{ fontSize: 11.5, color: '#5a6875', marginTop: 8 }}>Shipping and tax are calculated at checkout.</div>
              {!cartEmpty && shippingCost === STARBUCKS_PROMO_SHIPPING_RATE && (
                <div style={{ fontSize: 12.5, color: '#a85b2c', marginTop: 8, lineHeight: 1.5 }}>
                  {lines.every((l) => isStarbucksPromo(l.id))
                    ? `Shipping is ${formatMoney(STARBUCKS_PROMO_SHIPPING_RATE)} on any order with just Starbucks promos. It may ship in a plain envelope without tracking.`
                    : `Shipping is ${formatMoney(STARBUCKS_PROMO_SHIPPING_RATE)} on any order with only single cards.`}
                </div>
              )}
              {!cartEmpty && pendingOrderWaivesShipping && addOnShipping > 0 && envelopeOrder && (
                <div style={{ fontSize: 12.5, color: '#a85b2c', marginTop: 8, lineHeight: 1.5 }}>
                  {envelopeTopUpNote(envelopeOrder.orderNo, envelopeOrder.shippingCost)}
                </div>
              )}
              <ContestCartNote />
              <HolidayShippingNote />
              {!mixedPreorder && !cartHasPreorder && delayedShipment && (
                <div style={{ fontSize: 12.5, color: '#a85b2c', marginTop: 12, lineHeight: 1.5 }}>
                  {mixedDelayedShipment ? DELAYED_SHIPMENT_WARNING : ALL_DELAYED_SHIPMENT_WARNING}
                </div>
              )}
              <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
                <Link
                  to="/shop"
                  className="ebi-btn-outline"
                  style={{
                    flex: 1,
                    textAlign: 'center',
                    background: '#ffffff',
                    color: '#131b28',
                    border: '1px solid #cfd4da',
                    borderRadius: 2,
                    padding: 13,
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  Continue shopping
                </Link>
                <button
                  onClick={() => navigate({ to: '/checkout' })}
                  className="ebi-btn-dark"
                  style={{
                    flex: 1,
                    background: '#131b28',
                    color: '#ffffff',
                    border: 0,
                    borderRadius: 2,
                    padding: 13,
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Checkout
                </button>
              </div>
              {cartHasPreorder && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 8,
                    marginTop: 14,
                    padding: '10px 12px',
                    background: '#fdf3ec',
                    border: '1px solid #e6c4a8',
                    borderRadius: 2,
                    fontSize: 12.5,
                    color: '#131b28',
                    lineHeight: 1.5,
                  }}
                >
                  <span>
                    <strong>{mixedPreorder ? 'Everything in this order ships together once the pre-order item arrives.' : 'This order includes a pre-order item.'}</strong>{' '}
                    Pre-orders are charged in full today. Cancellations before shipment have a <strong>5% cancellation fee</strong>. By placing
                    this order you agree to the{' '}
                    <Link to="/terms-of-service" style={{ color: '#131b28', fontWeight: 600 }}>
                      Terms of Service
                    </Link>
                    ,{' '}
                    <Link to="/refund-policy" style={{ color: '#131b28', fontWeight: 600 }}>
                      Refund Policy
                    </Link>
                    , and{' '}
                    <Link to="/shipping-policy" style={{ color: '#131b28', fontWeight: 600 }}>
                      Shipping Policy
                    </Link>
                    .
                  </span>
                </div>
              )}
              {!pendingOrderWaivesShipping && combineOfferable && combineCandidate && (
                <div style={{ marginTop: 14 }}>
                  <ShipTogetherChoice
                    combineCandidate={combineCandidate}
                    shipTogetherChoice={shipTogetherChoice}
                    missing={shipChoiceMissing}
                    standardShippingCost={shippingCost}
                    onChange={(value) => {
                      setShipTogetherChoice(value)
                      if (shipChoiceMissing) {
                        setShipChoiceMissing(false)
                        setExpressError(null)
                      }
                    }}
                  />
                </div>
              )}
              <div style={{ marginTop: 10 }}>
                <ExpressApplePayButton
                  // Not disabled: a disabled button gives no feedback on tap.
                  // blockedMessage below explains what to tick instead.
                  blockedMessage={
                    cartHasPreorder && !preorderAgreed
                      ? mixedPreorder
                        ? 'Please tick the box above confirming the in-stock items will wait and ship with the pre-order item, then use Apple Pay.'
                        : 'Please tick the box above confirming the pre-order terms, then use Apple Pay.'
                      : shipChoicePending
                        ? 'Please choose whether to ship now or wait and ship with your pending pre-order, above.'
                        : undefined
                  }
                  preorderAcknowledged={preorderAgreed}
                  pendingOrderWaivesShipping={pendingOrderWaivesShipping}
                  addOnShipping={addOnShipping}
                  combineCandidate={combineCandidate}
                  shipTogether={shipTogether}
                  onOrderPlaced={setConfirmed}
                  onError={(msg) => {
                    setExpressError(msg)
                    if (shipChoicePending) setShipChoiceMissing(true)
                  }}
                />
              </div>
              {expressError && (
                <p style={{ fontSize: 12.5, color: '#a85b2c', marginTop: 10, lineHeight: 1.5 }}>{expressError}</p>
              )}
              {/* Alaska and Hawaii can't check out yet: send the cart as an
                  invoice request instead. Opens by itself when Apple Pay
                  turns down an AK/HI address. */}
              {showInvoice || /Alaska or Hawaii/.test(expressError ?? '') ? (
                <InvoiceRequestForm compact />
              ) : (
                <button
                  type="button"
                  onClick={() => setShowInvoice(true)}
                  style={{ marginTop: 12, background: 'none', border: 0, padding: 0, fontSize: 12.5, fontWeight: 600, color: '#131b28', textDecoration: 'underline', cursor: 'pointer', textAlign: 'left' }}
                >
                  Shipping to Alaska or Hawaii? Request an invoice
                </button>
              )}
            </div>
          </div>
          {SHOW_WHILE_YOU_WAIT && cartHasPreorder && <WhileYouWait mode="cart" />}
        </>
      )}
    </section>
  )
}
