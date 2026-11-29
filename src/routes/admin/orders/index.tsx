import * as React from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { AdminNav } from '~/components/AdminNav'
import { requireAdmin } from '~/server/admin-auth'
import {
  adminListCheckoutIssueFollowups,
  adminListOrders,
  adminListPaymentFailures,
  adminSendCheckoutIssueNotice,
  adminSendCheckoutIssueNoticeTest,
  adminSendDelayNotice,
  adminSendDelayNoticeTest,
} from '~/server/admin'
import { formatMoney } from '~/lib/products'

const ORDERS_PER_PAGE = 20
const LIST_STATE_KEY = 'admin-orders-list-state'

export const Route = createFileRoute('/admin/orders/')({
  beforeLoad: () => requireAdmin(),
  loader: async () => ({
    orders: await adminListOrders(),
    paymentFailures: await adminListPaymentFailures(),
    checkoutIssueFollowups: await adminListCheckoutIssueFollowups(),
  }),
  component: AdminOrdersPage,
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

const riskColor: Record<string, string> = {
  NORMAL: '#3f7a63',
  MODERATE: '#a85b2c',
  HIGH: '#a13a3a',
}
const riskLabel: Record<string, string> = {
  NORMAL: 'Normal',
  MODERATE: 'Moderate',
  HIGH: 'High',
}

const fulfillmentLabel: Record<string, string> = {
  pending: 'pending',
  partially_shipped: 'partially shipped',
  shipped: 'shipped',
  cancelled: 'cancelled',
}

// "Hasn't arrived yet" — anything not fully shipped and not cancelled. Not
// exposed as its own status value in the schema, just a filter shortcut.
const NOT_SHIPPED_STATUSES = new Set(['pending', 'partially_shipped'])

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
}

const DEFAULT_MESSAGE =
  "I wanted to reach out personally — your order hasn't arrived yet, and I wanted to give you a real update rather than let you wonder. [Explain what's going on and the new estimate here.]\n\nI'm sorry for the wait, and happy to answer any questions in the meantime."

const DEFAULT_CHECKOUT_ISSUE_MESSAGE =
  "Last night there was a technical issue on our end that could prevent some checkouts from completing. It's been fixed now — I'm sorry for the trouble, and I'd love for you to give your order another try."

type AdminOrder = Awaited<ReturnType<typeof adminListOrders>>[number]

function NotifyFailureRow({ email }: { email: string }) {
  const [open, setOpen] = React.useState(false)
  const [message, setMessage] = React.useState(DEFAULT_CHECKOUT_ISSUE_MESSAGE)
  const [sending, setSending] = React.useState(false)
  const [sent, setSent] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [testEmail, setTestEmail] = React.useState('eastblueinternational@gmail.com')
  const [testing, setTesting] = React.useState(false)
  const [testMessage, setTestMessage] = React.useState<string | null>(null)

  const send = async () => {
    if (!message.trim()) return
    setSending(true)
    setError(null)
    try {
      const { result } = await adminSendCheckoutIssueNotice({ data: { email, message: message.trim() } })
      if (result.status === 'failed') throw new Error(result.error || 'Send failed.')
      setSent(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send.')
    } finally {
      setSending(false)
    }
  }

  const sendTest = async () => {
    if (!message.trim() || !testEmail.trim()) return
    setTesting(true)
    setTestMessage(null)
    try {
      const { result } = await adminSendCheckoutIssueNoticeTest({ data: { testEmail: testEmail.trim(), message: message.trim() } })
      setTestMessage(result.status === 'sent' ? `Sent to ${testEmail.trim()}.` : `Test ${result.status}${result.error ? `: ${result.error}` : '.'}`)
    } catch (err) {
      setTestMessage(err instanceof Error ? err.message : 'Failed to send test.')
    } finally {
      setTesting(false)
    }
  }

  if (sent) return <span style={{ color: '#3f7a63', fontSize: 11.5, fontWeight: 600, whiteSpace: 'nowrap' }}>Sent ✓</span>

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        style={{ background: 'none', border: '1px solid #cfd4da', borderRadius: 2, padding: '4px 10px', fontSize: 11, cursor: 'pointer', color: '#131b28', whiteSpace: 'nowrap' }}
      >
        Notify
      </button>
    )
  }

  return (
    <div style={{ width: '100%', marginTop: 8, border: '1px solid #e3c7b4', borderRadius: 4, padding: 12, background: '#fff' }}>
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        rows={4}
        style={{ width: '100%', padding: '8px 10px', border: '1px solid #cfd4da', borderRadius: 2, fontSize: 12.5, fontFamily: 'inherit', resize: 'vertical' }}
      />
      <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <button
          onClick={send}
          disabled={sending}
          style={{ background: '#131b28', color: '#fff', border: 0, borderRadius: 2, padding: '7px 14px', fontSize: 12, fontWeight: 600, cursor: sending ? 'default' : 'pointer', opacity: sending ? 0.6 : 1 }}
        >
          {sending ? 'Sending…' : `Send to ${email}`}
        </button>
        <button onClick={() => setOpen(false)} style={{ background: 'none', border: 'none', color: '#5a6875', fontSize: 12, cursor: 'pointer', padding: '7px 10px' }}>
          Cancel
        </button>
      </div>
      {error && <p style={{ fontSize: 12, color: '#a85b2c', margin: '6px 0 0' }}>{error}</p>}

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginTop: 8, paddingTop: 8, borderTop: '1px solid #f0f2f4' }}>
        <input
          value={testEmail}
          onChange={(e) => setTestEmail(e.target.value)}
          placeholder="Test email address"
          style={{ flex: 1, minWidth: 160, border: '1px solid #cfd4da', borderRadius: 2, padding: '7px 9px', fontSize: 12 }}
        />
        <button
          disabled={testing}
          onClick={sendTest}
          style={{ background: 'none', color: '#131b28', border: '1px solid #cfd4da', borderRadius: 2, padding: '7px 12px', fontSize: 11.5, cursor: testing ? 'default' : 'pointer', opacity: testing ? 0.5 : 1 }}
        >
          {testing ? 'Sending test…' : 'Send test to me'}
        </button>
      </div>
      {testMessage && <p style={{ color: testMessage.startsWith('Sent') ? '#3f7a63' : '#a85b2c', fontSize: 11, margin: '6px 0 0' }}>{testMessage}</p>}
    </div>
  )
}

function AdminOrdersPage() {
  const navigate = useNavigate()
  const { orders, paymentFailures, checkoutIssueFollowups } = Route.useLoaderData()
  const [page, setPage] = React.useState(1)
  const [itemFilter, setItemFilter] = React.useState('')
  const [statusFilter, setStatusFilter] = React.useState<'not_shipped' | 'pending' | 'partially_shipped' | 'label_ready' | 'all'>('not_shipped')
  const [orderTypeFilter, setOrderTypeFilter] = React.useState<'all' | 'normal' | 'preorder'>('all')
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(new Set())
  const [composing, setComposing] = React.useState(false)
  const [message, setMessage] = React.useState(DEFAULT_MESSAGE)
  const [sending, setSending] = React.useState(false)
  const [sendResult, setSendResult] = React.useState<{ sent: number; failed: number; skipped: number } | null>(null)
  const [sendError, setSendError] = React.useState<string | null>(null)
  const [testEmail, setTestEmail] = React.useState('eastblueinternational@gmail.com')
  const [testSending, setTestSending] = React.useState(false)
  const [testResult, setTestResult] = React.useState<string | null>(null)

  // Remember the page and filters for this browser tab, so opening an order
  // and coming back lands on the same page instead of page 1.
  const restoredRef = React.useRef(false)
  React.useEffect(() => {
    try {
      const raw = sessionStorage.getItem(LIST_STATE_KEY)
      if (raw) {
        const saved = JSON.parse(raw) as Partial<{ page: number; itemFilter: string; statusFilter: typeof statusFilter; orderTypeFilter: typeof orderTypeFilter }>
        if (typeof saved.itemFilter === 'string') setItemFilter(saved.itemFilter)
        if (saved.statusFilter && ['not_shipped', 'pending', 'partially_shipped', 'label_ready', 'all'].includes(saved.statusFilter)) setStatusFilter(saved.statusFilter)
        if (saved.orderTypeFilter && ['all', 'normal', 'preorder'].includes(saved.orderTypeFilter)) setOrderTypeFilter(saved.orderTypeFilter)
        if (typeof saved.page === 'number' && saved.page >= 1) setPage(saved.page)
      }
    } catch {
      // Storage blocked or bad data: start from the defaults.
    }
    restoredRef.current = true
  }, [])
  React.useEffect(() => {
    if (!restoredRef.current) return
    try {
      sessionStorage.setItem(LIST_STATE_KEY, JSON.stringify({ page, itemFilter, statusFilter, orderTypeFilter }))
    } catch {
      // Ignore: remembering the page is only a convenience.
    }
  }, [page, itemFilter, statusFilter, orderTypeFilter])

  const filteredOrders = React.useMemo(() => {
    const query = itemFilter.trim().toLowerCase()
    return orders.filter((order: AdminOrder) => {
      if (statusFilter === 'not_shipped' && !NOT_SHIPPED_STATUSES.has(order.fulfillmentStatus)) return false
      if (statusFilter === 'pending' && order.fulfillmentStatus !== 'pending') return false
      if (statusFilter === 'partially_shipped' && order.fulfillmentStatus !== 'partially_shipped') return false
      if (statusFilter === 'label_ready' && !order.hasStagedLabel) return false
      if (orderTypeFilter === 'normal' && order.hasPreorder) return false
      if (orderTypeFilter === 'preorder' && !order.hasPreorder) return false
      if (query && !order.itemNames.some((name) => name.toLowerCase().includes(query))) return false
      return true
    })
  }, [orders, itemFilter, statusFilter, orderTypeFilter])

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / ORDERS_PER_PAGE))
  const currentPage = Math.min(page, totalPages)
  const pageOrders = filteredOrders.slice((currentPage - 1) * ORDERS_PER_PAGE, currentPage * ORDERS_PER_PAGE)

  const resetFilters = (next: Partial<{ itemFilter: string; statusFilter: typeof statusFilter; orderTypeFilter: typeof orderTypeFilter }>) => {
    if (next.itemFilter !== undefined) setItemFilter(next.itemFilter)
    if (next.statusFilter !== undefined) setStatusFilter(next.statusFilter)
    if (next.orderTypeFilter !== undefined) setOrderTypeFilter(next.orderTypeFilter)
    setPage(1)
  }

  const toggleSelected = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const selectAllFiltered = () => setSelectedIds(new Set(filteredOrders.map((o: AdminOrder) => o.id)))
  const clearSelection = () => setSelectedIds(new Set())

  const sendNotice = async () => {
    if (!message.trim() || selectedIds.size === 0) return
    setSending(true)
    setSendError(null)
    setSendResult(null)
    try {
      const { results } = await adminSendDelayNotice({ data: { orderIds: [...selectedIds], message: message.trim() } })
      const tally = { sent: 0, failed: 0, skipped: 0 }
      for (const r of results) tally[r.status]++
      setSendResult(tally)
      clearSelection()
      setComposing(false)
    } catch (err) {
      setSendError(err instanceof Error ? err.message : 'Failed to send.')
    } finally {
      setSending(false)
    }
  }

  const sendTest = async () => {
    if (!message.trim() || !testEmail.trim() || selectedIds.size === 0) return
    setTestSending(true)
    setTestResult(null)
    try {
      // Uses whichever selected order comes first as the sample content —
      // real items, real order number — so the preview matches what a
      // customer would actually see.
      const sampleOrderId = [...selectedIds][0]
      const { result } = await adminSendDelayNoticeTest({ data: { orderId: sampleOrderId, message: message.trim(), testEmail: testEmail.trim() } })
      setTestResult(result.status === 'sent' ? `Test sent to ${testEmail.trim()}.` : `Test ${result.status}${result.error ? `: ${result.error}` : '.'}`)
    } catch (err) {
      setTestResult(err instanceof Error ? err.message : 'Failed to send test.')
    } finally {
      setTestSending(false)
    }
  }

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 28px 80px', fontFamily: 'Archivo, Helvetica, sans-serif' }}>
      <AdminNav />
      <h1 style={{ fontSize: 24, fontWeight: 700, marginTop: 24 }}>Orders</h1>

      {paymentFailures.length > 0 && (
        <div style={{ marginTop: 20, border: '1px solid #e3c7b4', background: '#fbf3ec', borderRadius: 4, padding: 16 }}>
          <h2 style={{ fontSize: 13, fontWeight: 700, margin: 0, color: '#8a4a26' }}>Recent payment failures</h2>
          <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
            {paymentFailures.map((f) => (
              <div key={f.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 8, fontSize: 12.5, color: '#131b28' }}>
                  <span style={{ flex: '1 1 auto' }}>
                    {f.email || 'unknown email'} — {formatMoney(f.amount ?? 0)} — {f.errorMessage}
                  </span>
                  <span style={{ color: '#5a6875', fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, whiteSpace: 'nowrap' }}>
                    {new Date(f.createdAt).toLocaleString()}
                  </span>
                </div>
                {f.email && (
                  <div style={{ marginTop: 6 }}>
                    <NotifyFailureRow email={f.email} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {checkoutIssueFollowups.length > 0 && (
        <div style={{ marginTop: 20, border: '1px solid #cfd4da', background: '#f6f7f8', borderRadius: 4, padding: 16 }}>
          <h2 style={{ fontSize: 13, fontWeight: 700, margin: 0, color: '#131b28' }}>Notified — did they come back?</h2>
          <p style={{ fontSize: 11.5, color: '#5a6875', margin: '4px 0 0' }}>
            Everyone who got the "checkout issue resolved" email, and whether they've shown up again since.
          </p>
          <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {checkoutIssueFollowups.map((c, i) => (
              <div key={i} style={{ fontSize: 12.5, color: '#131b28' }}>
                <div>
                  <span style={{ fontWeight: 600 }}>{c.email}</span>
                  <span style={{ color: '#5a6875' }}> — notified {new Date(c.notifiedAt).toLocaleString()}</span>
                </div>
                {c.laterFailure ? (
                  <div style={{ color: '#a85b2c', marginTop: 2 }}>
                    ⚠ Tried again and failed — {formatMoney(c.laterFailure.amount ?? 0)}, {c.laterFailure.errorMessage}, at{' '}
                    {new Date(c.laterFailure.createdAt).toLocaleString()}
                  </div>
                ) : (
                  <div style={{ color: '#5a6875', marginTop: 2 }}>No attempt since.</div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {orders.length === 0 && <p style={{ fontSize: 13.5, color: '#131b28', marginTop: 16 }}>No orders yet.</p>}

      {orders.length > 0 && (
        <>
          <div style={{ display: 'flex', gap: 12, marginTop: 24, flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div>
              <label style={{ display: 'block', fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#5a6875', marginBottom: 6 }}>
                Item contains
              </label>
              <input
                value={itemFilter}
                onChange={(e) => resetFilters({ itemFilter: e.target.value })}
                placeholder="e.g. Chinese 30th"
                style={{ padding: '8px 10px', fontSize: 13, border: '1px solid #cfd4da', borderRadius: 2, width: 220 }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#5a6875', marginBottom: 6 }}>
                Fulfillment
              </label>
              <select
                value={statusFilter}
                onChange={(e) => resetFilters({ statusFilter: e.target.value as typeof statusFilter })}
                style={{ padding: '8px 10px', fontSize: 13, border: '1px solid #cfd4da', borderRadius: 2, background: '#fff' }}
              >
                <option value="not_shipped">Hasn't arrived (pending + partially shipped)</option>
                <option value="pending">Pending only</option>
                <option value="partially_shipped">Partially shipped only</option>
                <option value="label_ready">Label ready, not sent</option>
                <option value="all">All</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#5a6875', marginBottom: 6 }}>
                Order type
              </label>
              <select
                value={orderTypeFilter}
                onChange={(e) => resetFilters({ orderTypeFilter: e.target.value as typeof orderTypeFilter })}
                style={{ padding: '8px 10px', fontSize: 13, border: '1px solid #cfd4da', borderRadius: 2, background: '#fff' }}
              >
                <option value="all">All</option>
                <option value="normal">Normal orders only</option>
                <option value="preorder">Pre-orders only</option>
              </select>
            </div>
            <div style={{ fontSize: 12.5, color: '#5a6875', paddingBottom: 9 }}>
              {filteredOrders.length} order{filteredOrders.length === 1 ? '' : 's'} match
            </div>
          </div>

          {selectedIds.size > 0 && (
            <div style={{ marginTop: 16, border: '1px solid #cfd4da', borderRadius: 4, padding: 16, background: '#f6f7f8' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <span style={{ fontSize: 13, fontWeight: 600 }}>{selectedIds.size} customer{selectedIds.size === 1 ? '' : 's'} selected</span>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button onClick={clearSelection} style={{ background: 'none', border: 'none', color: '#5a6875', fontSize: 12.5, cursor: 'pointer' }}>
                    Clear selection
                  </button>
                  {!composing && (
                    <button
                      onClick={() => setComposing(true)}
                      style={{ background: '#131b28', color: '#fff', border: 0, borderRadius: 2, padding: '8px 16px', fontSize: 12.5, fontWeight: 600, cursor: 'pointer' }}
                    >
                      Notify about a delay
                    </button>
                  )}
                </div>
              </div>

              {composing && (
                <div style={{ marginTop: 14 }}>
                  <label style={{ display: 'block', fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#5a6875', marginBottom: 6 }}>
                    Message — sent as-is, same to every selected customer
                  </label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={6}
                    style={{ width: '100%', padding: 10, fontSize: 13.5, lineHeight: 1.5, border: '1px solid #cfd4da', borderRadius: 2, fontFamily: 'inherit', resize: 'vertical' }}
                  />
                  <div style={{ display: 'flex', gap: 8, marginTop: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                    <input
                      value={testEmail}
                      onChange={(e) => setTestEmail(e.target.value)}
                      placeholder="your email"
                      type="email"
                      style={{ padding: '8px 10px', fontSize: 12.5, border: '1px solid #cfd4da', borderRadius: 2, width: 220 }}
                    />
                    <button
                      onClick={sendTest}
                      disabled={testSending || !message.trim() || !testEmail.trim()}
                      style={{
                        background: '#fff',
                        color: '#131b28',
                        border: '1px solid #cfd4da',
                        borderRadius: 2,
                        padding: '8px 14px',
                        fontSize: 12.5,
                        fontWeight: 600,
                        cursor: testSending ? 'default' : 'pointer',
                        opacity: testSending ? 0.6 : 1,
                      }}
                    >
                      {testSending ? 'Sending test…' : 'Send test to this address'}
                    </button>
                    {testResult && <span style={{ fontSize: 12, color: '#5a6875' }}>{testResult}</span>}
                  </div>
                  <div style={{ display: 'flex', gap: 10, marginTop: 12, alignItems: 'center' }}>
                    <button
                      onClick={sendNotice}
                      disabled={sending || !message.trim()}
                      style={{
                        background: '#131b28',
                        color: '#fff',
                        border: 0,
                        borderRadius: 2,
                        padding: '9px 18px',
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: sending ? 'default' : 'pointer',
                        opacity: sending ? 0.6 : 1,
                      }}
                    >
                      {sending ? 'Sending…' : `Send to ${selectedIds.size}`}
                    </button>
                    <button onClick={() => setComposing(false)} style={{ background: 'none', border: 'none', color: '#5a6875', fontSize: 12.5, cursor: 'pointer' }}>
                      Cancel
                    </button>
                  </div>
                  {sendError && <p style={{ fontSize: 12.5, color: '#a85b2c', marginTop: 8 }}>{sendError}</p>}
                </div>
              )}
            </div>
          )}

          {sendResult && (
            <div style={{ marginTop: 16, border: '1px solid #cfe3d8', background: '#f1f7f4', borderRadius: 4, padding: 14, fontSize: 12.5, color: '#3f7a63' }}>
              Sent {sendResult.sent}
              {sendResult.skipped > 0 ? `, skipped ${sendResult.skipped} (no email on file)` : ''}
              {sendResult.failed > 0 ? `, failed ${sendResult.failed}` : ''}.
            </div>
          )}

          <div className="ebi-admin-scroll-hint" style={{ fontSize: 11.5, color: '#5a6875', marginTop: 14 }}>
            Swipe to see more →
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 20, minWidth: 900 }}>
            <thead>
              <tr>
                <th style={{ ...th, width: 30 }}>
                  <input
                    type="checkbox"
                    checked={filteredOrders.length > 0 && filteredOrders.every((o: AdminOrder) => selectedIds.has(o.id))}
                    onChange={(e) => (e.target.checked ? selectAllFiltered() : clearSelection())}
                    aria-label="Select all matching orders"
                  />
                </th>
                <th style={th}>Order</th>
                <th style={th}>Customer</th>
                <th style={th}>Items</th>
                <th style={th}>Payment</th>
                <th style={th}>Risk</th>
                <th style={th}>Fulfillment</th>
                <th style={th}>Total</th>
                <th style={th}>Date</th>
                <th style={th}></th>
              </tr>
            </thead>
            <tbody>
              {pageOrders.map((order: AdminOrder) => (
                <tr key={order.id}>
                  <td style={td}>
                    <input type="checkbox" checked={selectedIds.has(order.id)} onChange={() => toggleSelected(order.id)} aria-label={`Select order #EBI-${order.orderNo}`} />
                  </td>
                  <td style={{ ...td, fontFamily: "'IBM Plex Mono', monospace", fontWeight: 600 }}>
                    #EBI-{order.orderNo}
                    {order.hasPreorder && (
                      <span
                        title="Pre-order — charged in full, 5% cancellation fee before shipment"
                        style={{ marginLeft: 6, fontFamily: 'Archivo, Helvetica, sans-serif', fontSize: 9.5, fontWeight: 700, color: '#8a4a26', border: '1px solid #e3c7b4', borderRadius: 2, padding: '1px 4px', textTransform: 'uppercase' }}
                      >
                        Pre
                      </span>
                    )}
                  </td>
                  <td style={td}>
                    {order.email ? (
                      <Link to="/admin/customers/by-email" search={{ email: order.email }} title="View customer" style={{ color: 'inherit', textDecoration: 'none' }}>
                        <div>
                          {order.firstName} {order.lastName}
                        </div>
                        <div style={{ fontSize: 11.5, color: '#3f7a63' }}>{order.email}</div>
                      </Link>
                    ) : (
                      <div>
                        {order.firstName} {order.lastName}
                      </div>
                    )}
                  </td>
                  <td style={{ ...td, fontSize: 12, color: '#5a6875', maxWidth: 180 }}>{order.itemNames.join(', ')}</td>
                  <td style={{ ...td, fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, textTransform: 'uppercase', color: paymentColor[order.paymentStatus] ?? '#5a6875' }}>
                    {order.paymentStatus}
                    {order.totalRefunded > 0 && (
                      <div style={{ color: '#8a4a26', fontSize: 10.5, marginTop: 2 }}>Refunded {formatMoney(order.totalRefunded)}</div>
                    )}
                  </td>
                  <td style={{ ...td, fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, textTransform: 'uppercase' }}>
                    {order.riskLevel ? (
                      <span
                        style={{
                          color: riskColor[order.riskLevel] ?? '#5a6875',
                          border: `1px solid ${riskColor[order.riskLevel] ?? '#5a6875'}`,
                          borderRadius: 2,
                          padding: '2px 6px',
                        }}
                      >
                        {riskLabel[order.riskLevel] ?? order.riskLevel}
                      </span>
                    ) : (
                      <span style={{ color: '#cfd4da' }}>—</span>
                    )}
                  </td>
                  <td style={{ ...td, fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, textTransform: 'uppercase', color: fulfillmentColor[order.fulfillmentStatus] ?? '#5a6875' }}>
                    {fulfillmentLabel[order.fulfillmentStatus] ?? order.fulfillmentStatus}
                    {order.hasStagedLabel && (
                      <div
                        title="Packed with a label saved, but not marked shipped and the customer hasn't been emailed yet"
                        style={{ marginTop: 3 }}
                      >
                        <span style={{ fontSize: 9.5, fontWeight: 700, color: '#8a6a1f', border: '1px solid #d9c48f', background: '#fbf7ea', borderRadius: 2, padding: '1px 4px', whiteSpace: 'nowrap' }}>
                          Label ready
                        </span>
                      </div>
                    )}
                  </td>
                  <td style={{ ...td, fontFamily: "'IBM Plex Mono', monospace", fontWeight: 500 }}>{formatMoney(order.total)}</td>
                  <td style={{ ...td, fontSize: 12, color: '#5a6875' }}>{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td style={{ ...td, textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <Link to="/admin/orders/$id" params={{ id: order.id }} style={{ fontSize: 12.5, color: '#3f7a63' }}>
                      View
                    </Link>
                  </td>
                </tr>
              ))}
              {pageOrders.length === 0 && (
                <tr>
                  <td colSpan={10} style={{ ...td, textAlign: 'center', color: '#5a6875' }}>
                    No orders match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          </div>
        </>
      )}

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
    </div>
  )
}
