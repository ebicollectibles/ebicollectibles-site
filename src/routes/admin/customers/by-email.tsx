import * as React from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { AdminNav } from '~/components/AdminNav'
import { requireAdmin } from '~/server/admin-auth'
import { adminGetCustomerByEmail } from '~/server/admin'
import { formatMoney } from '~/lib/products'
import { isFreeLine } from '~/lib/customer-profile'

// Customer profile keyed by email, so guest checkouts (no account) get one
// too. Reached by clicking a customer on the orders list or an order's
// detail page. The account profile (/admin/customers/$id) is linked from
// here when one exists, and still owns store credit and sign-in activity.

const ORDERS_PER_PAGE = 20

export const Route = createFileRoute('/admin/customers/by-email')({
  validateSearch: (search: Record<string, unknown>): { email: string } => ({
    email: typeof search.email === 'string' ? search.email : '',
  }),
  beforeLoad: () => requireAdmin(),
  loaderDeps: ({ search }) => ({ email: search.email }),
  loader: async ({ deps }) => (deps.email.trim() ? adminGetCustomerByEmail({ data: { email: deps.email } }) : null),
  component: AdminCustomerByEmailPage,
})

const paymentColor: Record<string, string> = {
  paid: '#3f7a63',
  test: '#a85b2c',
  failed: '#a85b2c',
  unpaid: '#5a6875',
}

const fulfillmentColor: Record<string, string> = {
  pending: '#5a6875',
  partially_shipped: '#3a6ea5',
  shipped: '#3f7a63',
  cancelled: '#a85b2c',
}

const fulfillmentLabel: Record<string, string> = {
  pending: 'pending',
  partially_shipped: 'partially shipped',
  shipped: 'shipped',
  cancelled: 'cancelled',
}

const th: React.CSSProperties = {
  textAlign: 'left',
  fontFamily: "'IBM Plex Mono', monospace",
  fontSize: 10.5,
  letterSpacing: '0.1em',
  textTransform: 'uppercase',
  color: '#131b28',
  padding: '10px 12px',
  borderBottom: '1px solid #131b28',
}
const td: React.CSSProperties = {
  padding: '10px 12px',
  borderBottom: '1px solid #e3e6ea',
  fontSize: 13,
  verticalAlign: 'top',
}
const label: React.CSSProperties = {
  fontFamily: "'IBM Plex Mono', monospace",
  fontSize: 10.5,
  letterSpacing: '0.1em',
  textTransform: 'uppercase',
  color: '#5a6875',
}
const panel: React.CSSProperties = { border: '1px solid #e3e6ea', borderRadius: 4, padding: '18px 20px' }

function Stat({ name, value, note }: { name: string; value: React.ReactNode; note?: React.ReactNode }) {
  return (
    <div style={{ ...panel, padding: '14px 16px' }}>
      <div style={label}>{name}</div>
      <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 18, fontWeight: 600, marginTop: 4 }}>{value}</div>
      {note && <div style={{ fontSize: 11.5, color: '#5a6875', marginTop: 2 }}>{note}</div>}
    </div>
  )
}

function UsedList({ title, rows, empty }: { title: string; rows: Array<{ value: string; count: number; lastUsed: Date | string }>; empty: string }) {
  return (
    <div>
      <div style={label}>{title}</div>
      {rows.length === 0 ? (
        <div style={{ marginTop: 6, fontSize: 13, color: '#5a6875' }}>{empty}</div>
      ) : (
        <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 4 }}>
          {rows.map((r) => (
            <div key={r.value} style={{ fontSize: 13, color: '#131b28', lineHeight: 1.5 }}>
              {r.value}
              <span style={{ fontSize: 11.5, color: '#5a6875' }}>
                {' '}
                · {r.count} order{r.count === 1 ? '' : 's'}, last {new Date(r.lastUsed).toLocaleDateString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function AdminCustomerByEmailPage() {
  const data = Route.useLoaderData()
  const [page, setPage] = React.useState(1)

  const shell = (children: React.ReactNode) => (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 28px 80px', fontFamily: 'Archivo, Helvetica, sans-serif' }}>
      <AdminNav />
      <Link to="/admin/orders" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11.5, color: '#5a6875' }}>
        ← All orders
      </Link>
      {children}
    </div>
  )

  if (!data) return shell(<p style={{ marginTop: 14, fontSize: 13.5 }}>No email given.</p>)

  const { email, accounts, subscriber, orders, stats, names, phones, addresses, otherEmails, sources, affiliateCodes, topProducts } = data
  const totalPages = Math.max(1, Math.ceil(orders.length / ORDERS_PER_PAGE))
  const currentPage = Math.min(page, totalPages)
  const pageOrders = orders.slice((currentPage - 1) * ORDERS_PER_PAGE, currentPage * ORDERS_PER_PAGE)
  const displayName = names[0]?.value

  const subscriberText = !subscriber
    ? 'Not on the email list'
    : subscriber.unsubscribedAt
      ? `Unsubscribed ${new Date(subscriber.unsubscribedAt).toLocaleDateString()}`
      : `Subscribed ${new Date(subscriber.subscribedAt).toLocaleDateString()} (${subscriber.source})`

  return shell(
    <>
      <div style={{ marginTop: 14, display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0 }}>{displayName || email}</h1>
        {displayName && <span style={{ fontSize: 13.5, color: '#131b28' }}>{email}</span>}
      </div>
      <div style={{ marginTop: 8, display: 'flex', gap: 16, fontSize: 12.5, color: '#5a6875', flexWrap: 'wrap', rowGap: 4 }}>
        {accounts.length === 0 ? (
          <span>Guest — no account</span>
        ) : (
          accounts.map((a) => (
            <span key={a.id}>
              <Link to="/admin/customers/$id" params={{ id: a.id }} style={{ color: '#3f7a63', fontWeight: 600 }}>
                Account{a.emailMatches ? '' : ` (${a.email})`} ›
              </Link>{' '}
              joined {new Date(a.createdAt).toLocaleDateString()}
              {a.creditBalance > 0 ? ` · ${formatMoney(a.creditBalance)} store credit` : ''}
            </span>
          ))
        )}
        <span>·</span>
        <span style={{ color: subscriber && !subscriber.unsubscribedAt ? '#3f7a63' : '#5a6875' }}>{subscriberText}</span>
      </div>

      {orders.length === 0 ? (
        <p style={{ marginTop: 24, fontSize: 13.5, color: '#131b28' }}>No orders found for this email.</p>
      ) : (
        <>
          <div style={{ marginTop: 24, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 10 }}>
            <Stat name="Paid orders" value={stats.paidOrders} note={stats.totalOrders > stats.paidOrders ? `${stats.totalOrders} incl. unpaid/test` : undefined} />
            <Stat name="Total spent" value={formatMoney(stats.totalSpent)} note={`${formatMoney(stats.subtotalSpent)} subtotal`} />
            <Stat name="Average order" value={formatMoney(stats.averageOrder)} />
            <Stat
              name="Refunded"
              value={<span style={{ color: stats.refunded > 0 ? '#a85b2c' : undefined }}>{formatMoney(stats.refunded)}</span>}
              note={stats.refunded > 0 ? `${formatMoney(stats.netSpent)} net` : undefined}
            />
            <Stat name="Not yet shipped" value={stats.openOrders} note={stats.preorders > 0 ? `${stats.preorders} pre-order${stats.preorders === 1 ? '' : 's'} total` : 'no pre-orders'} />
            <Stat
              name="First / last order"
              value={<span style={{ fontSize: 13 }}>{stats.firstOrderAt ? new Date(stats.firstOrderAt).toLocaleDateString() : '—'}</span>}
              note={stats.lastOrderAt ? `last ${new Date(stats.lastOrderAt).toLocaleDateString()}` : undefined}
            />
          </div>

          <div style={{ ...panel, marginTop: 16, display: 'flex', flexWrap: 'wrap', gap: 32 }}>
            <UsedList title="Names used" rows={names} empty="None on file" />
            <UsedList title="Phones" rows={phones} empty="None on file" />
            <UsedList title="Shipping addresses" rows={addresses} empty="None on file" />
            {otherEmails.length > 0 && (
              <div>
                <div style={label}>Other emails on account orders</div>
                <div style={{ marginTop: 6, fontSize: 13, color: '#131b28', lineHeight: 1.5 }}>
                  {otherEmails.map((e) => (
                    <div key={e.label}>
                      <Link to="/admin/customers/by-email" search={{ email: e.label }} style={{ color: '#3f7a63' }}>
                        {e.label}
                      </Link>
                      <span style={{ fontSize: 11.5, color: '#5a6875' }}> · {e.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {(sources.length > 0 || affiliateCodes.length > 0) && (
              <div>
                <div style={label}>Came from</div>
                <div style={{ marginTop: 6, fontSize: 13, color: '#131b28', lineHeight: 1.5 }}>
                  {affiliateCodes.map((a) => (
                    <div key={`aff-${a.label}`}>
                      Affiliate {a.label}
                      <span style={{ fontSize: 11.5, color: '#5a6875' }}> · {a.count}</span>
                    </div>
                  ))}
                  {sources.map((s) => (
                    <div key={`src-${s.label}`}>
                      {s.label}
                      <span style={{ fontSize: 11.5, color: '#5a6875' }}> · {s.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {topProducts.length > 0 && (
            <>
              <h2 style={{ fontSize: 15, fontWeight: 700, marginTop: 36, marginBottom: 12 }}>Most bought</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {topProducts.map((p) => (
                  <div key={p.productId} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '8px 0', borderBottom: '1px solid #f0f2f4', fontSize: 13 }}>
                    <span>{p.productName}</span>
                    <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, color: '#5a6875', whiteSpace: 'nowrap' }}>
                      ×{p.qty} · {p.orders} order{p.orders === 1 ? '' : 's'} · {formatMoney(p.spent)}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}

          <h2 style={{ fontSize: 15, fontWeight: 700, marginTop: 36, marginBottom: 0 }}>Orders</h2>
          <div className="ebi-admin-scroll-hint" style={{ fontSize: 11.5, color: '#5a6875', marginTop: 14 }}>
            Swipe to see more →
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 12, minWidth: 900 }}>
              <thead>
                <tr>
                  <th style={th}>Order</th>
                  <th style={th}>Date</th>
                  <th style={th}>Items</th>
                  <th style={th}>Subtotal</th>
                  <th style={th}>Total</th>
                  <th style={th}>Payment</th>
                  <th style={th}>Fulfillment</th>
                </tr>
              </thead>
              <tbody>
                {pageOrders.map((order) => (
                  <tr key={order.id}>
                    <td style={{ ...td, fontFamily: "'IBM Plex Mono', monospace", fontWeight: 600, whiteSpace: 'nowrap' }}>
                      <Link to="/admin/orders/$id" params={{ id: order.id }} style={{ color: '#3f7a63', textDecoration: 'none' }}>
                        #EBI-{order.orderNo}
                      </Link>
                      {order.hasPreorder && (
                        <span
                          title="Pre-order — charged in full, 5% cancellation fee before shipment"
                          style={{ marginLeft: 6, fontFamily: 'Archivo, Helvetica, sans-serif', fontSize: 9.5, fontWeight: 700, color: '#8a4a26', border: '1px solid #e3c7b4', borderRadius: 2, padding: '1px 4px', textTransform: 'uppercase' }}
                        >
                          Pre
                        </span>
                      )}
                    </td>
                    <td style={{ ...td, fontSize: 12, color: '#5a6875', whiteSpace: 'nowrap' }}>{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td style={{ ...td, fontSize: 12, maxWidth: 320 }}>
                      {order.items.map((item, i) => (
                        <div key={i} style={{ color: isFreeLine(item) ? '#9aa4ae' : '#131b28' }}>
                          {item.productName} ×{item.qty}
                          {isFreeLine(item) ? ' (free)' : ''}
                        </div>
                      ))}
                    </td>
                    <td style={{ ...td, fontFamily: "'IBM Plex Mono', monospace" }}>{formatMoney(order.subtotal)}</td>
                    <td style={{ ...td, fontFamily: "'IBM Plex Mono', monospace", fontWeight: 500 }}>{formatMoney(order.total)}</td>
                    <td style={{ ...td, fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, textTransform: 'uppercase', color: paymentColor[order.paymentStatus] ?? '#5a6875' }}>
                      {order.paymentStatus}
                      {order.refunded > 0 && <div style={{ color: '#8a4a26', fontSize: 10.5, marginTop: 2 }}>Refunded {formatMoney(order.refunded)}</div>}
                    </td>
                    <td style={{ ...td, fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, textTransform: 'uppercase', color: fulfillmentColor[order.fulfillmentStatus] ?? '#5a6875' }}>
                      {fulfillmentLabel[order.fulfillmentStatus] ?? order.fulfillmentStatus}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
              <button
                disabled={currentPage === 1}
                onClick={() => setPage((p) => p - 1)}
                style={{
                  background: 'none',
                  border: '1px solid #cfd4da',
                  borderRadius: 2,
                  padding: '8px 14px',
                  fontSize: 12,
                  color: '#131b28',
                  cursor: currentPage === 1 ? 'default' : 'pointer',
                  opacity: currentPage === 1 ? 0.4 : 1,
                }}
              >
                ← Prev
              </button>
              <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11.5, color: '#5a6875' }}>
                Page {currentPage} of {totalPages}
              </span>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setPage((p) => p + 1)}
                style={{
                  background: 'none',
                  border: '1px solid #cfd4da',
                  borderRadius: 2,
                  padding: '8px 14px',
                  fontSize: 12,
                  color: '#131b28',
                  cursor: currentPage === totalPages ? 'default' : 'pointer',
                  opacity: currentPage === totalPages ? 0.4 : 1,
                }}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </>,
  )
}
