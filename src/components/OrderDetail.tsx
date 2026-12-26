import * as React from 'react'
import { Link } from '@tanstack/react-router'
import { formatMoney } from '~/lib/products'
import { carrierTrackingUrl } from '~/lib/carriers'

// One order's details, shared by the signed-in account page
// (/account/orders/$id) and the emailed order link (/orders/$id, view
// "link"). The link view hides payment, phone and billing address, since
// order emails get forwarded.

type Money = number
export interface OrderDetailView {
  orderNo: number
  createdAt: string | Date
  fulfillmentStatus: string
  hasPreorder: boolean
  combineWithOrderId?: string | null
  combineWithOrderNo: number | null
  combineWithOrderStatus: string | null
  subtotal: Money
  discountAmount?: Money
  discountCode?: string | null
  shippingCost: Money
  tax: Money
  creditApplied: Money
  total: Money
  totalRefunded: Money
  // Completed refunds only: date, amount, and the reason given (null for a
  // refund made in Square's dashboard without one). See customerRefundList.
  refunds?: { createdAt: string | Date; amount: Money; reason: string | null }[]
  paymentMethodSummary?: string | null
  firstName: string | null
  lastName: string | null
  street: string | null
  apartment: string | null
  city: string | null
  state: string | null
  zip: string | null
  phone?: string | null
  billingFirstName?: string | null
  billingLastName?: string | null
  billingStreet?: string | null
  billingApartment?: string | null
  billingCity?: string | null
  billingState?: string | null
  billingZip?: string | null
  items: { id: string; productName: string; img: string | null; qty: number; unitPrice: Money }[]
  shipments: { id: string; carrier: string | null; trackingNumber: string | null; createdAt: string | Date; items: { qty: number; productName: string }[] }[]
}

const fulfillmentColor: Record<string, string> = {
  pending: '#5a6875',
  partially_shipped: '#3a6ea5',
  shipped: '#3f7a63',
  cancelled: '#a85b2c',
}

const fulfillmentLabel: Record<string, string> = {
  pending: 'Pending',
  partially_shipped: 'Partially shipped',
  shipped: 'Shipped',
  cancelled: 'Cancelled',
}

export function OrderDetail({ order, view, banner }: { order: OrderDetailView | null; view: 'account' | 'link'; banner?: React.ReactNode }) {
  if (!order) {
    return (
      <section style={{ maxWidth: 760, margin: '0 auto', padding: '48px 24px 100px', fontFamily: 'Archivo, Helvetica, sans-serif' }}>
        <p>Order not found.</p>
        <Link to="/account/orders" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11.5, color: '#5a6875' }}>
          ← Order history
        </Link>
      </section>
    )
  }

  const sameBilling =
    !order.billingStreet ||
    (order.billingFirstName === order.firstName &&
      order.billingLastName === order.lastName &&
      order.billingStreet === order.street &&
      order.billingApartment === order.apartment &&
      order.billingCity === order.city &&
      order.billingState === order.state &&
      order.billingZip === order.zip)

  return (
    <section style={{ maxWidth: 760, margin: '0 auto', padding: '48px 24px 100px', fontFamily: 'Archivo, Helvetica, sans-serif' }}>
      {view === 'account' ? (
        <Link to="/account/orders" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11.5, color: '#5a6875' }}>
          ← Order history
        </Link>
      ) : (
        banner
      )}

      <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0, fontFamily: "'IBM Plex Mono', monospace" }}>#EBI-{order.orderNo}</h1>
        <span
          style={{
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: 10.5,
            textTransform: 'uppercase',
            color: fulfillmentColor[order.fulfillmentStatus] ?? '#5a6875',
          }}
        >
          {fulfillmentLabel[order.fulfillmentStatus] ?? order.fulfillmentStatus}
        </span>
      </div>
      <div style={{ marginTop: 4, fontSize: 12, color: '#5a6875' }}>{new Date(order.createdAt).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}</div>

      {order.hasPreorder && (
        <div
          style={{
            marginTop: 16,
            padding: '12px 16px',
            background: '#fdf3ec',
            border: '1px solid #e6c4a8',
            borderRadius: 2,
          }}
        >
          <p style={{ fontSize: 13, lineHeight: 1.6, color: '#131b28', margin: 0 }}>
            This order included a pre-order item, charged in full today. Cancellations before shipment are
            subject to a 5% fee. See our{' '}
            <Link to="/refund-policy" style={{ color: '#131b28', fontWeight: 600 }}>
              Refund Policy
            </Link>{' '}
            for details.
          </p>
        </div>
      )}

      {order.combineWithOrderNo &&
        order.fulfillmentStatus !== 'shipped' &&
        order.fulfillmentStatus !== 'cancelled' &&
        order.combineWithOrderStatus !== 'cancelled' && (
        <div
          style={{
            marginTop: 16,
            padding: '12px 16px',
            background: '#eaf2ee',
            border: '1px solid #c7ddd1',
            borderRadius: 2,
          }}
        >
          <p style={{ fontSize: 13, lineHeight: 1.6, color: '#131b28', margin: 0 }}>
            {order.shippingCost > 0
              ? 'This order is set to ship together with order'
              : 'You chose free shipping on this order by waiting for it to ship together with order'}{' '}
            {order.combineWithOrderId ? (
              <Link to="/account/orders/$id" params={{ id: order.combineWithOrderId }} style={{ color: '#131b28', fontWeight: 600 }}>
                #EBI-{order.combineWithOrderNo}
              </Link>
            ) : (
              <b>#EBI-{order.combineWithOrderNo}</b>
            )}
            {order.shippingCost > 0 ? '.' : ". It'll ship once that one does."}
          </p>
        </div>
      )}

      {order.shipments.length > 0 && (
        <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid #e3e6ea' }}>
          <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#5a6875' }}>
            Tracking
          </div>
          <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 14 }}>
            {order.shipments.map((s) => {
              const url = carrierTrackingUrl(s.carrier, s.trackingNumber)
              return (
                <div key={s.id}>
                  <div style={{ fontSize: 13.5, color: '#131b28' }}>
                    <span style={{ fontWeight: 700 }}>{s.carrier === 'USPS Letter' ? 'USPS' : s.carrier || 'Package'}</span>
                    {!s.trackingNumber && (s.carrier === 'USPS Letter' || s.carrier === 'USPS' ? ' First-Class Mail, no tracking' : ' — no tracking')}
                    {s.trackingNumber &&
                      (url ? (
                        <>
                          {' — '}
                          <a href={url} target="_blank" rel="noreferrer" style={{ color: '#3f7a63', fontWeight: 600 }}>
                            {s.trackingNumber}
                          </a>
                        </>
                      ) : (
                        ` — ${s.trackingNumber}`
                      ))}
                  </div>
                  <div style={{ marginTop: 2, fontSize: 12, color: '#5a6875' }}>
                    {s.items.map((i) => `${i.qty} × ${i.productName}`).join(', ')} · shipped{' '}
                    {new Date(s.createdAt).toLocaleDateString()}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {order.items.map((item) => (
          <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 56,
                height: 56,
                flexShrink: 0,
                background: '#f6f7f8',
                border: '1px solid #e3e6ea',
                borderRadius: 3,
                overflow: 'hidden',
              }}
            >
              {item.img && <img src={item.img} alt={item.productName} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13.5, color: '#131b28' }}>{item.productName}</div>
              <div style={{ fontSize: 12, color: '#5a6875' }}>
                {item.qty} × {formatMoney(item.unitPrice)}
              </div>
            </div>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: '#131b28' }}>{formatMoney(item.qty * item.unitPrice)}</div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid #e3e6ea' }}>
      <div style={{ maxWidth: 300, marginLeft: 'auto', display: 'flex', flexDirection: 'column', gap: 4 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: '#131b28' }}>
          <span>Subtotal</span>
          <span>{formatMoney(order.subtotal)}</span>
        </div>
        {order.discountAmount != null && order.discountAmount > 0 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: '#3f7a63' }}>
            <span>Discount code{order.discountCode ? ` ${order.discountCode}` : ''}</span>
            <span>-{formatMoney(order.discountAmount)}</span>
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: '#131b28' }}>
          <span>Shipping</span>
          <span>{formatMoney(order.shippingCost)}</span>
        </div>
        {order.tax > 0 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: '#131b28' }}>
            <span>Tax</span>
            <span>{formatMoney(order.tax)}</span>
          </div>
        )}
        {order.creditApplied > 0 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: '#3f7a63' }}>
            <span>Store credit</span>
            <span>-{formatMoney(order.creditApplied)}</span>
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, fontWeight: 700, marginTop: 4 }}>
          <span>{order.creditApplied > 0 ? 'Amount charged' : 'Total'}</span>
          <span style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{formatMoney(order.total - order.creditApplied)}</span>
        </div>
        {order.totalRefunded > 0 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: '#8a4a26', fontWeight: 600 }}>
            <span>Refunded</span>
            <span style={{ fontFamily: "'IBM Plex Mono', monospace" }}>-{formatMoney(order.totalRefunded)}</span>
          </div>
        )}
      </div>
      </div>

      {order.refunds && order.refunds.length > 0 && (
        <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #e3e6ea' }}>
          <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#5a6875' }}>
            Refunds
          </div>
          <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {order.refunds.map((r, i) => (
              <div key={i}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 13.5, color: '#131b28' }}>
                  <span>{new Date(r.createdAt).toLocaleDateString('en-US', { dateStyle: 'medium' })}</span>
                  <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontWeight: 600, color: '#8a4a26' }}>{formatMoney(r.amount)}</span>
                </div>
                {r.reason && <div style={{ marginTop: 2, fontSize: 12.5, color: '#5a6875', lineHeight: 1.5, overflowWrap: 'anywhere' }}>{r.reason}</div>}
              </div>
            ))}
          </div>
        </div>
      )}

      {view === 'account' && order.paymentMethodSummary && (
        <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #e3e6ea' }}>
          <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#5a6875' }}>
            Payment
          </div>
          <div style={{ marginTop: 6, fontSize: 13, color: '#131b28' }}>{order.paymentMethodSummary}</div>
        </div>
      )}

      <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #e3e6ea', display: 'flex', flexWrap: 'wrap', gap: 32 }}>
        <div>
          <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#5a6875' }}>
            Shipping address
          </div>
          <div style={{ marginTop: 6, fontSize: 13, color: '#131b28', lineHeight: 1.5 }}>
            {order.firstName} {order.lastName}
            <br />
            {order.street}
            {order.apartment ? `, ${order.apartment}` : ''}
            <br />
            {order.city}, {order.state} {order.zip}
            {view === 'account' && order.phone && (
              <>
                <br />
                {order.phone}
              </>
            )}
          </div>
        </div>

        {view === 'account' && <div>
          <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#5a6875' }}>
            Billing address
          </div>
          <div style={{ marginTop: 6, fontSize: 13, color: '#131b28', lineHeight: 1.5 }}>
            {sameBilling ? (
              'Same as shipping'
            ) : (
              <>
                {order.billingFirstName} {order.billingLastName}
                <br />
                {order.billingStreet}
                {order.billingApartment ? `, ${order.billingApartment}` : ''}
                <br />
                {order.billingCity}, {order.billingState} {order.billingZip}
              </>
            )}
          </div>
        </div>}
      </div>

      <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #e3e6ea', fontSize: 12.5, color: '#5a6875' }}>
        Questions about this order? Email us at{' '}
        <a href="mailto:eastblueinternational@gmail.com" style={{ color: '#5a6875' }}>
          eastblueinternational@gmail.com
        </a>
        .
      </div>
    </section>
  )
}
