import * as React from 'react'
import { createFileRoute, Link, useNavigate, useRouter } from '@tanstack/react-router'
import { AdminNav } from '~/components/AdminNav'
import { requireAdmin } from '~/server/admin-auth'
import {
  adminCancelAndRefundOrder,
  adminCreateShipment,
  adminDeleteStagedShipment,
  adminGetOrder,
  adminLinkCombineOrder,
  adminPartialRefundOrder,
  adminSendCancellationEmailTest,
  adminSendPartialRefundEmail,
  adminSendPartialRefundEmailTest,
  adminSaveStagedShipment,
  adminSendShipmentTest,
  adminSendStagedShipment,
  adminUnlinkCombineOrder,
  adminUpdateOrderStatus,
} from '~/server/admin'
import { adminIssueStoreCreditByEmail, adminSendStoreCreditEmailTest } from '~/server/store-credit'
import { formatMoney } from '~/lib/products'
import { CARRIERS, carrierTrackingUrl } from '~/lib/carriers'
import { remainingQtyByItem } from '~/lib/shipments'
import { STORE_CREDIT_REASONS } from '~/lib/store-credit'
import { centsToDollarString, commissionAfterRefunds, computeRefundable, customerRefundReason, isCancellationRefund, parseRefundAmount, REFUND_REASON_MAX_LENGTH, validatePartialRefund } from '~/lib/refunds'

export const Route = createFileRoute('/admin/orders/$id')({
  beforeLoad: () => requireAdmin(),
  loader: ({ params }) => adminGetOrder({ data: { id: params.id } }),
  component: AdminOrderDetailPage,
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

function IssueCreditPanel({ email, orderId, hasAccount }: { email: string; orderId: string; hasAccount: boolean }) {
  const [open, setOpen] = React.useState(false)
  const [amount, setAmount] = React.useState('')
  const [reason, setReason] = React.useState('')
  const [otherDetail, setOtherDetail] = React.useState('')
  const [note, setNote] = React.useState('')
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [result, setResult] = React.useState<{ claimed: boolean; emailStatus: string } | null>(null)
  const [testEmail, setTestEmail] = React.useState('eastblueinternational@gmail.com')
  const [testing, setTesting] = React.useState(false)
  const [testMessage, setTestMessage] = React.useState<string | null>(null)

  const sendTest = async () => {
    const parsed = Number(amount)
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setTestMessage('Enter a dollar amount greater than 0 first.')
      return
    }
    setTesting(true)
    setTestMessage(null)
    try {
      await adminSendStoreCreditEmailTest({ data: { testEmail, amount: parsed, kind: hasAccount ? 'issued' : 'pending' } })
      setTestMessage(`Sent to ${testEmail} — previewing the "${hasAccount ? 'credit added' : 'sign up to claim'}" email.`)
    } catch (err) {
      setTestMessage(err instanceof Error ? err.message : 'Test send failed.')
    } finally {
      setTesting(false)
    }
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const parsed = Number(amount)
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setError('Enter a dollar amount greater than 0.')
      return
    }
    if (!reason) {
      setError('Select a reason.')
      return
    }
    if (reason === 'Other' && !otherDetail.trim()) {
      setError('Describe the reason for "Other".')
      return
    }
    const finalReason = reason === 'Other' ? `Other — ${otherDetail.trim()}` : reason
    setBusy(true)
    setError(null)
    try {
      const res = await adminIssueStoreCreditByEmail({ data: { email, amount: parsed, reason: finalReason, note: note.trim() || undefined, orderId } })
      setResult(res)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not issue credit.')
    } finally {
      setBusy(false)
    }
  }

  if (result) {
    return (
      <p style={{ marginTop: 10, fontSize: 12.5, color: '#3f7a63' }}>
        {result.claimed
          ? `${formatMoney(Number(amount))} added to ${email}'s account.`
          : `${formatMoney(Number(amount))} set aside for ${email} — they'll get it the moment they sign up with that email.`}
        {result.emailStatus === 'sent' && ' An email went out just now.'}
        {result.emailStatus === 'failed' && ' (The notification email failed to send — you may want to tell them directly.)'}
        {result.emailStatus === 'skipped' && ' (No notification email configured — you may want to tell them directly.)'}
      </p>
    )
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        style={{ marginTop: 10, background: 'none', border: '1px solid #cfd4da', borderRadius: 2, padding: '7px 12px', fontSize: 12, cursor: 'pointer', color: '#131b28' }}
      >
        Issue store credit to {email}
      </button>
    )
  }

  return (
    <form onSubmit={submit} style={{ marginTop: 10, border: '1px solid #e3e6ea', borderRadius: 4, padding: 14, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'flex-start' }}>
      {!hasAccount && (
        <p style={{ flex: '1 1 100%', fontSize: 12, color: '#5a6875', margin: 0 }}>
          {email} has no account yet — this will be held for them and claimed automatically the moment they sign up with this email. They'll also get an
          email now inviting them to.
        </p>
      )}
      <input
        type="number"
        step="0.01"
        placeholder="Amount, e.g. 10"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        style={{ flex: '1 1 160px', padding: '8px 10px', border: '1px solid #cfd4da', borderRadius: 2, fontSize: 13 }}
      />
      <select
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        style={{ flex: '2 1 200px', padding: '8px 10px', border: '1px solid #cfd4da', borderRadius: 2, fontSize: 13, color: reason ? '#131b28' : '#5a6875' }}
      >
        <option value="">Select a reason…</option>
        {STORE_CREDIT_REASONS.map((r) => (
          <option key={r} value={r}>
            {r}
          </option>
        ))}
      </select>
      {reason === 'Other' && (
        <input
          type="text"
          placeholder="Describe the reason"
          value={otherDetail}
          onChange={(e) => setOtherDetail(e.target.value)}
          style={{ flex: '2 1 200px', padding: '8px 10px', border: '1px solid #cfd4da', borderRadius: 2, fontSize: 13 }}
        />
      )}
      <textarea
        placeholder="Internal note (optional) — never shown to the customer"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        rows={2}
        style={{ flex: '1 1 100%', padding: '8px 10px', border: '1px solid #cfd4da', borderRadius: 2, fontSize: 13, fontFamily: 'inherit', resize: 'vertical' }}
      />
      <button
        type="submit"
        disabled={busy}
        style={{ background: '#131b28', color: '#fff', border: 0, borderRadius: 2, padding: '8px 16px', fontSize: 13, fontWeight: 600, cursor: busy ? 'default' : 'pointer', opacity: busy ? 0.6 : 1 }}
      >
        {busy ? 'Saving…' : 'Issue credit'}
      </button>
      <button type="button" onClick={() => setOpen(false)} style={{ background: 'none', border: 'none', color: '#5a6875', fontSize: 12.5, cursor: 'pointer', padding: '8px 10px' }}>
        Cancel
      </button>
      {error && <p style={{ flex: '1 1 100%', fontSize: 12.5, color: '#a85b2c', margin: 0 }}>{error}</p>}

      <div style={{ flex: '1 1 100%', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginTop: 4, paddingTop: 10, borderTop: '1px solid #f0f2f4' }}>
        <input
          value={testEmail}
          onChange={(e) => setTestEmail(e.target.value)}
          placeholder="Test email address"
          style={{ flex: 1, minWidth: 160, border: '1px solid #cfd4da', borderRadius: 2, padding: '8px 10px', fontSize: 12 }}
        />
        <button
          type="button"
          disabled={testing}
          onClick={sendTest}
          style={{
            background: 'none',
            color: '#131b28',
            border: '1px solid #cfd4da',
            borderRadius: 2,
            padding: '8px 14px',
            fontSize: 11.5,
            cursor: testing ? 'default' : 'pointer',
            opacity: testing ? 0.5 : 1,
          }}
        >
          {testing ? 'Sending test…' : 'Send test to me'}
        </button>
      </div>
      {testMessage && (
        <p style={{ flex: '1 1 100%', color: testMessage.startsWith('Sent') ? '#3f7a63' : '#a85b2c', fontSize: 11, margin: 0 }}>{testMessage}</p>
      )}
    </form>
  )
}

const fulfillmentLabel: Record<string, string> = {
  pending: 'pending',
  partially_shipped: 'partially shipped',
  shipped: 'shipped',
  cancelled: 'cancelled',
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
// AVS/CVV codes Square actually returns — spelled out so the admin never
// has to go look up what "AVS_REJECTED" means mid-review.
const avsLabel: Record<string, string> = {
  AVS_MATCH: 'Address matched',
  AVS_NOT_CHECKED: 'Address not checked',
  AVS_REJECTED: "Address didn't match",
}
const cvvLabel: Record<string, string> = {
  CVV_ACCEPTED: 'CVV matched',
  CVV_NOT_CHECKED: 'CVV not checked',
  CVV_REJECTED: "CVV didn't match",
}

const emailTypeLabel: Record<string, string> = {
  order_confirmation: 'Confirmation',
  shipment_notice: 'Shipped email',
  order_cancellation: 'Cancellation email',
  partial_refund: 'Refund email',
}

const emailStatusColor: Record<string, string> = {
  sent: '#3f7a63',
  failed: '#a85b2c',
  skipped: '#5a6875',
}

const tagStyle: React.CSSProperties = {
  fontFamily: "'IBM Plex Mono', monospace",
  fontSize: 10,
  textTransform: 'uppercase',
  color: '#5a6875',
  border: '1px solid #cfd4da',
  borderRadius: 2,
  padding: '2px 6px',
}

type AdminOrder = NonNullable<Awaited<ReturnType<typeof adminGetOrder>>>

const smallButton = (disabled: boolean, tone: 'plain' | 'danger' = 'plain'): React.CSSProperties => ({
  background: 'none',
  border: `1px solid ${tone === 'danger' ? '#a85b2c' : '#cfd4da'}`,
  borderRadius: 2,
  padding: '7px 12px',
  fontSize: 11,
  color: tone === 'danger' ? '#a85b2c' : '#131b28',
  fontWeight: tone === 'danger' ? 600 : 400,
  cursor: disabled ? 'default' : 'pointer',
  opacity: disabled ? 0.5 : 1,
})

const refundStatusColor: Record<string, string> = {
  COMPLETED: '#3f7a63',
  PENDING: '#3a6ea5',
  FAILED: '#a85b2c',
  REJECTED: '#a85b2c',
}

// Partial refunds (amount + customer-facing reason) and, per completed
// refund, the button-only refund email. The refund itself is recorded by
// the Square webhook, so a refund just requested here is held in
// `requested` (and taken off the refundable amount) until its row shows up
// in order.refunds — otherwise the stale max would invite a second refund
// in the few seconds before the webhook lands.
function RefundsPanel({ order }: { order: AdminOrder }) {
  const router = useRouter()
  const [amount, setAmount] = React.useState('')
  const [reason, setReason] = React.useState('')
  const [busy, setBusy] = React.useState(false)
  const [message, setMessage] = React.useState<{ ok: boolean; text: string } | null>(null)
  const [requested, setRequested] = React.useState<Array<{ squareRefundId: string | null; cents: number; at: Date }>>([])
  const [testEmail, setTestEmail] = React.useState('eastblueinternational@gmail.com')
  const [emailBusy, setEmailBusy] = React.useState<string | null>(null)
  const [emailMessage, setEmailMessage] = React.useState<Record<string, { ok: boolean; text: string }>>({})

  const known = new Set(order.refunds.map((r) => r.squareRefundId))
  const stillWaiting = requested.filter((r) => !r.squareRefundId || !known.has(r.squareRefundId))
  const { chargedCents, refundedCents, remainingCents: recordedRemaining } = computeRefundable(order, order.refunds)
  const remainingCents = Math.max(0, recordedRemaining - stillWaiting.reduce((t, r) => t + r.cents, 0))
  const hasPayment = !!order.squarePaymentId
  const canRefund = hasPayment && remainingCents > 0

  if (!hasPayment && order.refunds.length === 0) return null

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)
    const checked = validatePartialRefund({ amount, reason, remainingCents })
    if ('error' in checked) {
      setMessage({ ok: false, text: checked.error })
      return
    }
    const amountText = centsToDollarString(checked.cents)
    const creditNote =
      order.creditApplied > 0 && refundedCents === 0 && stillWaiting.length === 0 && checked.cents === chargedCents
        ? ` This is the whole card charge, so the webhook will also return the ${formatMoney(order.creditApplied)} store credit used on this order.`
        : ''
    if (!confirm(`Refund ${amountText} to the customer's card via Square? This can't be undone from here. The order is not cancelled.${creditNote}`)) return
    setBusy(true)
    try {
      const res = await adminPartialRefundOrder({ data: { orderId: order.id, amount, reason, attemptId: crypto.randomUUID() } })
      setRequested((prev) => [...prev, { squareRefundId: res.squareRefundId, cents: res.amountCents, at: new Date() }])
      setMessage({
        ok: true,
        text: `Square accepted a refund of ${centsToDollarString(res.amountCents)}${res.refundStatus ? ` (${res.refundStatus.toLowerCase()})` : ''}. It shows in the list below once Square confirms it, usually within a few seconds.`,
      })
      setAmount('')
      setReason('')
      // Webhook usually lands within seconds; one delayed refresh picks it up.
      setTimeout(() => router.invalidate(), 4000)
    } catch (err) {
      setMessage({ ok: false, text: err instanceof Error ? err.message : 'Refund failed.' })
    } finally {
      setBusy(false)
    }
  }

  const sendEmail = async (refundId: string, test: boolean) => {
    const key = `${refundId}:${test ? 'test' : 'real'}`
    if (!test) {
      const prior = order.emails.filter((e) => e.type === 'partial_refund' && e.refundEventId === refundId && e.status === 'sent')
      const last = prior[prior.length - 1]
      const question = last
        ? `A refund email for this refund already went to ${last.email ?? 'the customer'} on ${new Date(last.createdAt).toLocaleString()}. Send it again to ${order.email}?`
        : `Send the refund email to ${order.email}?`
      if (!confirm(question)) return
    } else if (!testEmail.trim()) {
      return
    }
    setEmailBusy(key)
    setEmailMessage((m) => ({ ...m, [refundId]: { ok: true, text: '' } }))
    try {
      if (test) {
        await adminSendPartialRefundEmailTest({ data: { orderId: order.id, refundEventId: refundId, testEmail: testEmail.trim() } })
        setEmailMessage((m) => ({ ...m, [refundId]: { ok: true, text: `Test sent to ${testEmail.trim()}. Nothing was logged.` } }))
      } else {
        await adminSendPartialRefundEmail({ data: { orderId: order.id, refundEventId: refundId } })
        setEmailMessage((m) => ({ ...m, [refundId]: { ok: true, text: `Sent to ${order.email}.` } }))
        await router.invalidate()
      }
    } catch (err) {
      setEmailMessage((m) => ({ ...m, [refundId]: { ok: false, text: err instanceof Error ? err.message : 'Send failed.' } }))
      if (!test) await router.invalidate()
    } finally {
      setEmailBusy(null)
    }
  }

  const parsedPreview = parseRefundAmount(amount)
  const buttonLabel = 'cents' in parsedPreview ? `Refund ${centsToDollarString(parsedPreview.cents)}` : 'Refund'
  const label: React.CSSProperties = { fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#5a6875' }
  const input: React.CSSProperties = { padding: '8px 10px', border: '1px solid #cfd4da', borderRadius: 2, fontSize: 13, fontFamily: 'inherit' }

  return (
    <div style={{ marginTop: 18, border: '1px solid #e3e6ea', borderRadius: 4, padding: 18 }}>
      <div style={label}>Refunds</div>
      <div style={{ marginTop: 8, fontSize: 12.5, color: '#131b28' }}>
        Paid by card {centsToDollarString(chargedCents)}
        {order.creditApplied > 0 && <span style={{ color: '#5a6875' }}> (plus {formatMoney(order.creditApplied)} store credit, not refundable here)</span>}
        {' · '}Refunded or pending {centsToDollarString(refundedCents)}
        {stillWaiting.length > 0 && <span style={{ color: '#3a6ea5' }}> + {centsToDollarString(stillWaiting.reduce((t, r) => t + r.cents, 0))} waiting on Square</span>}
        {' · '}
        <b>Refundable {centsToDollarString(remainingCents)}</b>
      </div>

      {order.refunds.length > 0 && (
        <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {order.refunds.map((r) => {
            const sent = order.emails.filter((e) => e.type === 'partial_refund' && e.refundEventId === r.id)
            const shown = customerRefundReason(r.reason)
            const msg = emailMessage[r.id]
            return (
              <div key={r.id} style={{ padding: '10px 12px', background: '#f6f7f8', borderRadius: 2 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap', fontSize: 12.5 }}>
                  <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontWeight: 600 }}>{r.amount != null ? formatMoney(r.amount) : '—'}</span>
                  <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, textTransform: 'uppercase', color: refundStatusColor[r.status ?? ''] ?? '#5a6875' }}>
                    {r.status ?? 'unknown'}
                  </span>
                  <span style={{ color: '#5a6875', fontSize: 11.5 }}>{new Date(r.createdAt).toLocaleString()}</span>
                </div>
                <div style={{ marginTop: 3, fontSize: 12, color: '#5a6875', overflowWrap: 'anywhere' }}>
                  {shown ? (
                    <>
                      Customer sees: <span style={{ color: '#131b28' }}>{shown}</span>
                    </>
                  ) : (
                    'No reason (customer sees the amount and date only)'
                  )}
                </div>
                {sent.length > 0 && (
                  <div style={{ marginTop: 4, fontSize: 11, color: '#5a6875' }}>
                    {sent.map((e, i) => (
                      <div key={i}>
                        <span style={{ color: emailStatusColor[e.status] ?? '#5a6875' }}>Refund email {e.status}</span>
                        {e.email ? ` to ${e.email}` : ''} — {new Date(e.createdAt).toLocaleString()}
                        {e.status === 'failed' && e.errorMessage ? ` (${e.errorMessage})` : ''}
                      </div>
                    ))}
                  </div>
                )}
                {r.status === 'COMPLETED' && isCancellationRefund(r.reason) && (
                  <div style={{ marginTop: 4, fontSize: 11, color: '#5a6875' }}>Made by Cancel &amp; refund, which sends its own cancellation email.</div>
                )}
                {r.status === 'COMPLETED' && !isCancellationRefund(r.reason) && (
                  <div style={{ marginTop: 8, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                    {order.email && (
                      <button type="button" disabled={emailBusy !== null} onClick={() => sendEmail(r.id, false)} style={smallButton(emailBusy !== null)}>
                        {emailBusy === `${r.id}:real` ? 'Sending…' : sent.some((e) => e.status === 'sent') ? 'Send refund email again' : 'Send refund email'}
                      </button>
                    )}
                    <button type="button" disabled={emailBusy !== null} onClick={() => sendEmail(r.id, true)} style={smallButton(emailBusy !== null)}>
                      {emailBusy === `${r.id}:test` ? 'Sending test…' : 'Send test to me'}
                    </button>
                    {msg?.text && <span style={{ fontSize: 11, color: msg.ok ? '#3f7a63' : '#a85b2c' }}>{msg.text}</span>}
                  </div>
                )}
              </div>
            )
          })}
          {order.refunds.some((r) => r.status === 'COMPLETED' && !isCancellationRefund(r.reason)) && (
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11, color: '#5a6875' }}>
              Test emails go to
              <input type="email" value={testEmail} onChange={(e) => setTestEmail(e.target.value)} style={{ ...input, padding: '6px 8px', fontSize: 11.5, width: 220 }} />
            </label>
          )}
        </div>
      )}

      {!hasPayment ? (
        <p style={{ marginTop: 12, fontSize: 12, color: '#5a6875' }}>No Square card payment on this order, so there's nothing to refund here.</p>
      ) : !canRefund ? (
        <p style={{ marginTop: 12, fontSize: 12, color: '#5a6875' }}>Nothing left to refund to the card on this order.</p>
      ) : (
        <form onSubmit={submit} style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid #f0f2f4', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={label}>Partial refund</div>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, color: '#131b28' }}>
            Amount in dollars (up to {centsToDollarString(remainingCents)})
            <input
              inputMode="decimal"
              placeholder="e.g. 12.50"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              style={{ ...input, maxWidth: 200 }}
            />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, color: '#131b28' }}>
            Reason — the customer sees this on their order page and in the refund email
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={REFUND_REASON_MAX_LENGTH}
              rows={2}
              placeholder="e.g. One card arrived with a creased corner."
              style={{ ...input, resize: 'vertical' }}
            />
            <span style={{ fontSize: 10.5, color: '#5a6875' }}>
              {reason.trim().length}/{REFUND_REASON_MAX_LENGTH}. Doesn't cancel the order or change shipping. No email goes out until you send one below.
            </span>
          </label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button type="submit" disabled={busy} style={smallButton(busy, 'danger')}>
              {busy ? 'Refunding…' : buttonLabel}
            </button>
          </div>
        </form>
      )}
      {message && <p style={{ marginTop: 8, fontSize: 11.5, color: message.ok ? '#3f7a63' : '#a85b2c' }}>{message.text}</p>}
    </div>
  )
}

// Keyed by order id so moving from one order to another (order-to-order
// links reuse this route) starts with fresh form state. Without the key,
// a ship form staged on the previous order kept its line items, and the
// test email / shipment then sent items from the wrong order.
function AdminOrderDetailPage() {
  const order = Route.useLoaderData()
  return <AdminOrderDetail key={order?.id ?? 'none'} />
}

function AdminOrderDetail() {
  const navigate = useNavigate()
  const router = useRouter()
  const order = Route.useLoaderData()
  const [updating, setUpdating] = React.useState(false)
  const [refundMessage, setRefundMessage] = React.useState<string | null>(null)
  const [waiveFee, setWaiveFee] = React.useState(false)
  const [cancelTestEmail, setCancelTestEmail] = React.useState('eastblueinternational@gmail.com')
  const [cancelTesting, setCancelTesting] = React.useState(false)
  const [cancelTestMessage, setCancelTestMessage] = React.useState<string | null>(null)
  const [shipFormOpen, setShipFormOpen] = React.useState(false)
  const [carrierInput, setCarrierInput] = React.useState('')
  const [trackingInput, setTrackingInput] = React.useState('')
  const [shipQtyByItem, setShipQtyByItem] = React.useState<Record<string, number>>({})
  // Set while the ship form is editing a saved "label ready, not sent"
  // label (see stagedShipments in schema.ts) instead of starting a new one.
  const [editingStagedId, setEditingStagedId] = React.useState<string | null>(null)
  const [stagedBusyId, setStagedBusyId] = React.useState<string | null>(null)
  const [stagedMessage, setStagedMessage] = React.useState<string | null>(null)
  // Orders waiting on this one (see combineWithOrderId in schema.ts) that
  // admin has chosen to also ship in this same action — keyed by that
  // order's id, each value its own itemId -> qty map (same shape as
  // shipQtyByItem, just per combined order). Presence of a key means that
  // order is staged; any number of an anchor's waiting orders can be staged
  // at once, each with its own partial/full item selection.
  const [combinedQtyByOrder, setCombinedQtyByOrder] = React.useState<Record<string, Record<string, number>>>({})
  const [testEmail, setTestEmail] = React.useState('eastblueinternational@gmail.com')
  const [testing, setTesting] = React.useState(false)
  const [testMessage, setTestMessage] = React.useState<string | null>(null)
  const [linkOrderNoInput, setLinkOrderNoInput] = React.useState('')
  const [linkBusy, setLinkBusy] = React.useState(false)
  const [linkError, setLinkError] = React.useState<string | null>(null)

  if (!order) {
    return (
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '32px 28px' }}>
        <p>Order not found.</p>
      </div>
    )
  }

  const totalRefunded = order.refunds.reduce((t, r) => t + (r.status === 'COMPLETED' ? r.amount ?? 0 : 0), 0)
  const sameBilling =
    !order.billingStreet ||
    (order.billingFirstName === order.firstName &&
      order.billingLastName === order.lastName &&
      order.billingStreet === order.street &&
      order.billingApartment === order.apartment &&
      order.billingCity === order.city &&
      order.billingState === order.state &&
      order.billingZip === order.zip)
  // Lines of a given order already set aside in saved labels (both ones
  // saved here and ones saved on another order's page that cover this
  // order), optionally leaving out the label being edited — so the ship
  // form only offers what isn't already packed under another label.
  const stagedLinesFor = (orderId: string, excludeStagedId: string | null) => [
    ...order.stagedShipments.filter((s) => s.id !== excludeStagedId).flatMap((s) => s.items.filter((i) => i.orderId === orderId)),
    ...(orderId === order.id ? order.stagedElsewhere.filter((s) => s.id !== excludeStagedId).flatMap((s) => s.items) : []),
  ]
  const remainingFor = (excludeStagedId: string | null) =>
    remainingQtyByItem(order.items, [...order.shipments.flatMap((s) => s.items), ...stagedLinesFor(order.id, excludeStagedId)])
  const waitingRemainingFor = (waiting: (typeof order.waitingOnThis)[number], excludeStagedId: string | null) =>
    remainingQtyByItem(waiting.items, [...waiting.shipments.flatMap((s) => s.items), ...stagedLinesFor(waiting.id, excludeStagedId)])
  const remaining = remainingFor(editingStagedId)
  const hasRemaining = [...remainingFor(null).values()].some((qty) => qty > 0)
  const totalToShip = Object.values(shipQtyByItem).reduce((t, qty) => t + qty, 0)

  const changeStatus = async (status: 'pending' | 'cancelled') => {
    const message =
      status === 'cancelled'
        ? `Cancel order #EBI-${order.orderNo}? This won't automatically refund the payment or notify the customer — you'd need to do that separately.`
        : `Revert order #EBI-${order.orderNo} back to pending?`
    if (!confirm(message)) return
    setUpdating(true)
    try {
      await adminUpdateOrderStatus({ data: { orderId: order.id, status } })
      await router.invalidate()
    } finally {
      setUpdating(false)
    }
  }

  const amountCharged = Math.round((order.total - order.creditApplied) * 100) / 100
  const canRefund = !!order.squarePaymentId && amountCharged > 0 && order.fulfillmentStatus !== 'cancelled'
  // Matches CANCELLATION_FEE_RATE in server/admin.ts — just for display here;
  // the server recomputes this itself rather than trusting a client-sent number.
  const cancellationFee = waiveFee ? 0 : Math.round(amountCharged * 0.05 * 100) / 100
  const refundAmount = Math.round((amountCharged - cancellationFee) * 100) / 100

  const cancelAndRefund = async () => {
    const message = waiveFee
      ? `Cancel order #EBI-${order.orderNo} AND refund ${formatMoney(refundAmount)} to the customer's card via Square? This charges a real refund immediately — it can't be undone from here.`
      : `Cancel order #EBI-${order.orderNo} AND refund ${formatMoney(refundAmount)} to the customer's card via Square, withholding a ${formatMoney(cancellationFee)} (5%) cancellation fee? This charges a real refund immediately — it can't be undone from here.`
    if (!confirm(message)) return
    setUpdating(true)
    setRefundMessage(null)
    try {
      const result = await adminCancelAndRefundOrder({ data: { orderId: order.id, waiveFee } })
      const base =
        result.cancellationFee > 0
          ? `Cancelled and refunded ${formatMoney(result.amount)} (after a ${formatMoney(result.cancellationFee)} cancellation fee).`
          : `Cancelled and refunded ${formatMoney(result.amount)}.`
      setRefundMessage(
        `${base}${result.creditRestored > 0 ? ` ${formatMoney(result.creditRestored)} store credit was restored to the customer's account.` : ''} It may take a moment to show as "Refunded" below.`,
      )
      await router.invalidate()
    } catch (err) {
      setRefundMessage(err instanceof Error ? err.message : 'Failed to cancel and refund.')
    } finally {
      setUpdating(false)
    }
  }

  const sendCancellationTest = async () => {
    if (!cancelTestEmail.trim()) return
    setCancelTesting(true)
    setCancelTestMessage(null)
    try {
      await adminSendCancellationEmailTest({ data: { orderId: order.id, waiveFee, testEmail: cancelTestEmail.trim() } })
      setCancelTestMessage(`Sent to ${cancelTestEmail.trim()} — previewing the ${waiveFee ? 'full refund' : 'fee-charged'} version. Nothing was cancelled or refunded.`)
    } catch (err) {
      setCancelTestMessage(err instanceof Error ? err.message : 'Failed to send test.')
    } finally {
      setCancelTesting(false)
    }
  }

  const openShipForm = () => {
    setShipFormOpen(true)
    setEditingStagedId(null)
    setStagedMessage(null)
    setCarrierInput('')
    setTrackingInput('')
    setTestMessage(null)
    setCombinedQtyByOrder({})
    const initial: Record<string, number> = {}
    const left = remainingFor(null)
    for (const item of order.items) {
      const n = left.get(item.id) ?? 0
      if (n > 0) initial[item.id] = n
    }
    setShipQtyByItem(initial)
  }

  // Opens the same ship form pre-filled with a saved label, so its
  // carrier/tracking/items can be changed before it's sent.
  const editStaged = (staged: (typeof order.stagedShipments)[number]) => {
    setShipFormOpen(true)
    setEditingStagedId(staged.id)
    setStagedMessage(null)
    setCarrierInput(staged.carrier ?? '')
    setTrackingInput(staged.trackingNumber ?? '')
    setTestMessage(null)
    const own: Record<string, number> = {}
    const combined: Record<string, Record<string, number>> = {}
    for (const line of staged.items) {
      if (line.orderId === order.id) own[line.orderItemId] = (own[line.orderItemId] ?? 0) + line.qty
      else combined[line.orderId] = { ...combined[line.orderId], [line.orderItemId]: (combined[line.orderId]?.[line.orderItemId] ?? 0) + line.qty }
    }
    setShipQtyByItem(own)
    setCombinedQtyByOrder(combined)
  }

  const closeShipForm = () => {
    setShipFormOpen(false)
    setEditingStagedId(null)
  }

  const toggleCombined = (waiting: (typeof order.waitingOnThis)[number]) => {
    setCombinedQtyByOrder((prev) => {
      if (waiting.id in prev) {
        const next = { ...prev }
        delete next[waiting.id]
        return next
      }
      const waitingRemaining = waitingRemainingFor(waiting, editingStagedId)
      const initial: Record<string, number> = {}
      for (const item of waiting.items) {
        const left = waitingRemaining.get(item.id) ?? 0
        if (left > 0) initial[item.id] = left
      }
      return { ...prev, [waiting.id]: initial }
    })
  }

  const setCombinedItemQty = (orderId: string, itemId: string, qty: number) => {
    setCombinedQtyByOrder((prev) => ({ ...prev, [orderId]: { ...prev[orderId], [itemId]: qty } }))
  }

  // Shared by confirmShipment and sendTest — any staged combined orders,
  // each only including the line items actually given a qty > 0 (so a
  // checked-but-not-yet-touched order, or one left at 0 for every item,
  // drops out rather than being sent as an empty shipment).
  const stagedCombined = () =>
    Object.entries(combinedQtyByOrder)
      .map(([orderId, qtyByItem]) => ({
        orderId,
        items: Object.entries(qtyByItem)
          .filter(([, qty]) => qty > 0)
          .map(([orderItemId, qty]) => ({ orderItemId, qty })),
      }))
      .filter((c) => c.items.length > 0)

  const confirmShipment = async () => {
    const thisOrderItemIds = new Set(order.items.map((i) => i.id))
    const items = Object.entries(shipQtyByItem)
      .filter(([orderItemId, qty]) => qty > 0 && thisOrderItemIds.has(orderItemId))
      .map(([orderItemId, qty]) => ({ orderItemId, qty }))
    if (items.length === 0) return
    const combined = stagedCombined()
    setUpdating(true)
    try {
      await adminCreateShipment({
        data: {
          orderId: order.id,
          carrier: (carrierInput || null) as (typeof CARRIERS)[number] | null,
          trackingNumber: trackingInput.trim() || null,
          items,
          combined: combined.length > 0 ? combined : undefined,
        },
      })
      closeShipForm()
      await router.invalidate()
    } finally {
      setUpdating(false)
    }
  }

  // Saves what's in the ship form as a "label ready, not sent" label —
  // no status change, no shipment record, no email. The customer only
  // hears about it once sendStaged below is pressed.
  const saveStaged = async () => {
    const thisOrderItemIds = new Set(order.items.map((i) => i.id))
    const items = Object.entries(shipQtyByItem)
      .filter(([orderItemId, qty]) => qty > 0 && thisOrderItemIds.has(orderItemId))
      .map(([orderItemId, qty]) => ({ orderItemId, qty }))
    if (items.length === 0) return
    const combined = stagedCombined()
    setUpdating(true)
    setStagedMessage(null)
    try {
      await adminSaveStagedShipment({
        data: {
          stagedShipmentId: editingStagedId,
          orderId: order.id,
          carrier: (carrierInput || null) as (typeof CARRIERS)[number] | null,
          trackingNumber: trackingInput.trim() || null,
          items,
          combined: combined.length > 0 ? combined : undefined,
        },
      })
      closeShipForm()
      setStagedMessage(editingStagedId ? 'Label updated. Nothing was sent.' : 'Label saved. The customer has not been told — press "Mark shipped & send email" once it is dropped off.')
      await router.invalidate()
    } catch (err) {
      setStagedMessage(err instanceof Error ? err.message : 'Could not save the label.')
    } finally {
      setUpdating(false)
    }
  }

  const describeStaged = (staged: (typeof order.stagedShipments)[number]) => {
    const orderNos = [...new Set(staged.items.map((i) => i.orderNo))].filter((n) => n !== null)
    const tracking = staged.trackingNumber ? `${staged.carrier ?? ''} ${staged.trackingNumber}`.trim() : 'no tracking number'
    return orderNos.length > 1 ? `orders ${orderNos.map((n) => `#EBI-${n}`).join(', ')} (${tracking})` : `order #EBI-${order.orderNo} (${tracking})`
  }

  const sendStaged = async (staged: (typeof order.stagedShipments)[number]) => {
    if (!confirm(`Mark ${describeStaged(staged)} as shipped and email the customer now? This sends the real "your order has shipped" email and can't be undone.`)) return
    setStagedBusyId(staged.id)
    setStagedMessage(null)
    try {
      await adminSendStagedShipment({ data: { id: staged.id } })
      setStagedMessage('Marked shipped and the shipped email was sent (see the email log below).')
      await router.invalidate()
    } catch (err) {
      setStagedMessage(err instanceof Error ? err.message : 'Could not send.')
    } finally {
      setStagedBusyId(null)
    }
  }

  const deleteStaged = async (staged: (typeof order.stagedShipments)[number]) => {
    if (!confirm(`Delete the saved label for ${describeStaged(staged)}? Nothing is sent to the customer, and the label in Shippo is not affected.`)) return
    setStagedBusyId(staged.id)
    setStagedMessage(null)
    try {
      await adminDeleteStagedShipment({ data: { id: staged.id } })
      if (editingStagedId === staged.id) closeShipForm()
      await router.invalidate()
    } catch (err) {
      setStagedMessage(err instanceof Error ? err.message : 'Could not delete.')
    } finally {
      setStagedBusyId(null)
    }
  }

  // Previews whatever items/qty are currently staged in the ship form —
  // doesn't write anything, doesn't require the shipment to exist yet.
  // Mirrors confirmShipment's combined-order handling, so checking "also
  // ship order #EBI-XXX" previews that order's own email too.
  const sendTest = async () => {
    const thisOrderItemIds = new Set(order.items.map((i) => i.id))
    const items = Object.entries(shipQtyByItem)
      .filter(([orderItemId, qty]) => qty > 0 && thisOrderItemIds.has(orderItemId))
      .map(([orderItemId, qty]) => ({ orderItemId, qty }))
    if (items.length === 0) return
    const combined = stagedCombined()
    setTesting(true)
    setTestMessage(null)
    try {
      await adminSendShipmentTest({
        data: {
          orderId: order.id,
          testEmail,
          carrier: (carrierInput || null) as (typeof CARRIERS)[number] | null,
          trackingNumber: trackingInput.trim() || null,
          items,
          combined: combined.length > 0 ? combined : undefined,
        },
      })
      setTestMessage(
        combined.length > 0
          ? `Sent to ${testEmail} — previewing all ${combined.length + 1} orders' shipment emails.`
          : `Sent to ${testEmail}.`,
      )
    } catch (err) {
      setTestMessage(err instanceof Error ? err.message : 'Test send failed.')
    } finally {
      setTesting(false)
    }
  }

  // Manual escape hatch for any "ship these together" case the checkout
  // flow doesn't cover on its own (see adminLinkCombineOrder) — parses
  // whatever digits admin typed (with or without "#EBI-") into an order
  // number.
  const linkCombineOrder = async () => {
    const targetOrderNo = Number.parseInt(linkOrderNoInput.replace(/\D/g, ''), 10)
    if (!Number.isFinite(targetOrderNo) || targetOrderNo <= 0) {
      setLinkError('Enter a valid order number.')
      return
    }
    setLinkBusy(true)
    setLinkError(null)
    try {
      await adminLinkCombineOrder({ data: { id: order.id, targetOrderNo } })
      setLinkOrderNoInput('')
      await router.invalidate()
    } catch (err) {
      setLinkError(err instanceof Error ? err.message : 'Could not link that order.')
    } finally {
      setLinkBusy(false)
    }
  }

  const unlinkCombineOrder = async () => {
    setLinkBusy(true)
    setLinkError(null)
    try {
      await adminUnlinkCombineOrder({ data: { id: order.id } })
      await router.invalidate()
    } catch (err) {
      setLinkError(err instanceof Error ? err.message : 'Could not unlink.')
    } finally {
      setLinkBusy(false)
    }
  }

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', padding: '32px 28px 80px', fontFamily: 'Archivo, Helvetica, sans-serif' }}>
      <AdminNav />

      <Link to="/admin/orders" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11.5, color: '#5a6875' }}>
        ← All orders
      </Link>

      <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0, fontFamily: "'IBM Plex Mono', monospace" }}>#EBI-{order.orderNo}</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={tagStyle}>{order.checkoutMode === 'account' ? 'Account' : 'Guest'}</span>
          {order.hasPreorder && (
            <span style={{ ...tagStyle, color: '#8a4a26', border: '1px solid #e3c7b4' }} title="Charged in full — cancellations before shipment subject to a 5% fee, see refund policy">
              Pre-order
            </span>
          )}
          {totalRefunded > 0 && (
            <span style={{ ...tagStyle, color: '#8a4a26', border: '1px solid #e3c7b4' }}>Refunded {formatMoney(totalRefunded)}</span>
          )}
          <span
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: 10.5,
              textTransform: 'uppercase',
              color: paymentColor[order.paymentStatus] ?? '#5a6875',
            }}
          >
            {order.paymentStatus}
          </span>
          <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 16, fontWeight: 500 }}>{formatMoney(order.total)}</span>
        </div>
      </div>
      <div style={{ marginTop: 6, fontSize: 13.5, color: '#131b28' }}>
        {order.firstName} {order.lastName} · {order.email}
        {order.phone ? ` · ${order.phone}` : ''}
        {order.email && (
          <>
            {' · '}
            <Link to="/admin/customers/by-email" search={{ email: order.email }} style={{ color: '#3f7a63', fontWeight: 600, textDecoration: 'none' }}>
              Customer profile ›
            </Link>
          </>
        )}
      </div>
      {order.email && <IssueCreditPanel email={order.email} orderId={order.id} hasAccount={!!order.userId} />}

      <div style={{ marginTop: 18, border: '1px solid #e3e6ea', borderRadius: 4, padding: 18 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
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
                {item.img && (
                  <img src={item.img} alt={item.productName} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                )}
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

        <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid #f0f2f4', display: 'flex', flexDirection: 'column', gap: 4 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: '#131b28' }}>
            <span>Subtotal</span>
            <span>{formatMoney(order.subtotal)}</span>
          </div>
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
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, fontWeight: 700, marginTop: 4 }}>
            <span>Total</span>
            <span style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{formatMoney(order.total)}</span>
          </div>
          {order.creditApplied > 0 && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: '#3f7a63' }}>
                <span>Store credit applied</span>
                <span>-{formatMoney(order.creditApplied)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600 }}>
                <span>Charged to card</span>
                <span style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{formatMoney(order.total - order.creditApplied)}</span>
              </div>
            </>
          )}
        </div>

        {(order.paymentMethodSummary || order.riskLevel || order.avsStatus || order.cvvStatus || order.squareOrderId || order.squareOrderLinkError) && (
          <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #f0f2f4' }}>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#5a6875' }}>
              Payment
            </div>
            {order.paymentMethodSummary && <div style={{ marginTop: 6, fontSize: 13, color: '#131b28' }}>{order.paymentMethodSummary}</div>}
            {(order.riskLevel || order.avsStatus || order.cvvStatus) && (
              <div style={{ marginTop: 10, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {order.riskLevel && (
                  <span
                    style={{
                      fontFamily: "'IBM Plex Mono', monospace",
                      fontSize: 10.5,
                      textTransform: 'uppercase',
                      color: riskColor[order.riskLevel] ?? '#5a6875',
                      border: `1px solid ${riskColor[order.riskLevel] ?? '#5a6875'}`,
                      borderRadius: 2,
                      padding: '3px 7px',
                    }}
                  >
                    {riskLabel[order.riskLevel] ?? order.riskLevel} risk
                  </span>
                )}
                {order.avsStatus && (
                  <span style={{ fontSize: 12, color: '#5a6875', border: '1px solid #e3e6ea', borderRadius: 2, padding: '3px 7px' }}>
                    {avsLabel[order.avsStatus] ?? order.avsStatus}
                  </span>
                )}
                {order.cvvStatus && (
                  <span style={{ fontSize: 12, color: '#5a6875', border: '1px solid #e3e6ea', borderRadius: 2, padding: '3px 7px' }}>
                    {cvvLabel[order.cvvStatus] ?? order.cvvStatus}
                  </span>
                )}
              </div>
            )}
            {order.squareOrderId && (
              <div style={{ marginTop: 10, fontSize: 12, color: '#5a6875' }}>
                Square order: <span style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{order.squareOrderId}</span>
              </div>
            )}
            {order.squareOrderLinkError && (
              <div style={{ marginTop: 10, fontSize: 12, color: '#a85b2c', lineHeight: 1.5 }}>
                Didn't show up as an itemized order in Square (the charge itself was unaffected): {order.squareOrderLinkError}
              </div>
            )}
          </div>
        )}

        {order.affiliate && (
          <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #f0f2f4' }}>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#5a6875' }}>
              Affiliate
            </div>
            <div style={{ marginTop: 6, fontSize: 13, color: '#131b28' }}>
              Referred by <strong>{order.affiliate.name}</strong> (?ref={order.affiliate.code})
              {order.affiliateCommission != null && (
                <>
                  {' '}
                  — ${order.affiliateCommission.toFixed(2)} commission
                  {order.affiliateCommissionRate != null && ` (${order.affiliateCommissionRate}%)`}
                  {(() => {
                    const refunded = order.refunds.filter((r) => r.status === 'COMPLETED').reduce((t, r) => t + Number(r.amount ?? 0), 0)
                    if (refunded <= 0) return null
                    const left = commissionAfterRefunds(order.affiliateCommission, order.subtotal, refunded)
                    return <span style={{ color: '#a85b2c' }}>{` · $${left.toFixed(2)} after refunds`}</span>
                  })()}
                </>
              )}
              {order.affiliateCommission != null && (
                <span style={{ marginLeft: 8, fontSize: 11.5, color: order.affiliateCommissionPaidAt ? '#3f7a63' : '#a85b2c' }}>
                  {order.affiliateCommissionPaidAt ? 'Paid' : 'Owed'}
                </span>
              )}
            </div>
          </div>
        )}

        <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #f0f2f4', display: 'flex', flexWrap: 'wrap', gap: 32 }}>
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
              {order.phone && (
                <>
                  <br />
                  {order.phone}
                </>
              )}
            </div>
          </div>

          <div>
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
          </div>
        </div>

        <div style={{ marginTop: 12, fontSize: 11.5, color: '#5a6875' }}>
          {order.shipMethod} · placed {new Date(order.createdAt).toLocaleString()}
        </div>

        {order.combineWithOrder && (
          <div style={{ marginTop: 10, fontSize: 11.5, color: '#8a4a26', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span>
              ⏳ Waiting to ship with{' '}
              <Link to="/admin/orders/$id" params={{ id: order.combineWithOrder.id }} style={{ color: '#8a4a26', fontWeight: 600 }}>
                #EBI-{order.combineWithOrder.orderNo}
              </Link>{' '}
              ({fulfillmentLabel[order.combineWithOrder.fulfillmentStatus] ?? order.combineWithOrder.fulfillmentStatus}) — chose free
              shipping instead of shipping separately now. Ship this independently any time from the button below if needed.
            </span>
            <button
              type="button"
              onClick={unlinkCombineOrder}
              disabled={linkBusy}
              style={{ fontSize: 11, color: '#8a4a26', background: 'none', border: '1px solid currentColor', borderRadius: 2, padding: '2px 8px', cursor: 'pointer' }}
            >
              Unlink
            </button>
          </div>
        )}
        {order.waitingOnThis.length > 0 && (
          <div style={{ marginTop: 10, fontSize: 11.5, color: '#8a4a26' }}>
            ⏳{' '}
            {order.waitingOnThis.map((w, i) => (
              <React.Fragment key={w.id}>
                {i > 0 && ', '}
                <Link to="/admin/orders/$id" params={{ id: w.id }} style={{ color: '#8a4a26', fontWeight: 600 }}>
                  #EBI-{w.orderNo}
                </Link>
              </React.Fragment>
            ))}{' '}
            {order.waitingOnThis.length === 1 ? 'is' : 'are'} waiting to ship together with this order — use "Ship items" below to
            include {order.waitingOnThis.length === 1 ? 'it' : 'them'}.
          </div>
        )}
        {!order.combineWithOrder && (
          <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <input
              type="text"
              inputMode="numeric"
              placeholder="Link to order # for combined shipping"
              value={linkOrderNoInput}
              onChange={(e) => setLinkOrderNoInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && linkCombineOrder()}
              style={{ border: '1px solid #cfd4da', borderRadius: 2, padding: '5px 8px', fontSize: 12, width: 220 }}
            />
            <button
              type="button"
              onClick={linkCombineOrder}
              disabled={linkBusy || !linkOrderNoInput.trim()}
              style={{ fontSize: 12, padding: '5px 10px', border: '1px solid #cfd4da', borderRadius: 2, background: '#fff', cursor: 'pointer' }}
            >
              {linkBusy ? 'Linking…' : 'Link'}
            </button>
            {linkError && <span style={{ fontSize: 11.5, color: '#b4232c' }}>{linkError}</span>}
          </div>
        )}

        <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #f0f2f4', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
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
          {(['pending', 'cancelled'] as const)
            .filter((s) => s !== order.fulfillmentStatus)
            .map((s) => (
              <button
                key={s}
                disabled={updating}
                onClick={() => changeStatus(s)}
                style={{
                  background: 'none',
                  border: '1px solid #cfd4da',
                  borderRadius: 2,
                  padding: '7px 12px',
                  fontSize: 11,
                  color: '#131b28',
                  cursor: updating ? 'default' : 'pointer',
                  opacity: updating ? 0.5 : 1,
                }}
              >
                Mark {s}
              </button>
            ))}
          {canRefund && (
            <>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#5a6875', cursor: 'pointer' }}>
                <input type="checkbox" checked={waiveFee} onChange={(e) => setWaiveFee(e.target.checked)} />
                Waive 5% cancellation fee
              </label>
              <button
                disabled={updating}
                onClick={cancelAndRefund}
                style={{
                  background: 'none',
                  border: '1px solid #a85b2c',
                  borderRadius: 2,
                  padding: '7px 12px',
                  fontSize: 11,
                  color: '#a85b2c',
                  fontWeight: 600,
                  cursor: updating ? 'default' : 'pointer',
                  opacity: updating ? 0.5 : 1,
                }}
              >
                Cancel &amp; refund {formatMoney(refundAmount)}
                {cancellationFee > 0 ? ` (fee: ${formatMoney(cancellationFee)})` : ''}
              </button>
            </>
          )}
          {hasRemaining && (
            <button
              disabled={updating}
              onClick={openShipForm}
              style={{
                background: 'none',
                border: '1px solid #cfd4da',
                borderRadius: 2,
                padding: '7px 12px',
                fontSize: 11,
                color: '#131b28',
                cursor: updating ? 'default' : 'pointer',
                opacity: updating ? 0.5 : 1,
              }}
            >
              {order.fulfillmentStatus === 'partially_shipped' ? 'Ship remaining' : 'Ship items'}
            </button>
          )}
        </div>
        {refundMessage && <p style={{ fontSize: 11.5, color: '#5a6875', marginTop: 8 }}>{refundMessage}</p>}

        {canRefund && (
          <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <input
              type="email"
              value={cancelTestEmail}
              onChange={(e) => setCancelTestEmail(e.target.value)}
              placeholder="Test email address"
              style={{ padding: '7px 9px', fontSize: 11.5, border: '1px solid #cfd4da', borderRadius: 2, width: 220 }}
            />
            <button
              disabled={cancelTesting}
              onClick={sendCancellationTest}
              style={{
                background: 'none',
                color: '#131b28',
                border: '1px solid #cfd4da',
                borderRadius: 2,
                padding: '7px 12px',
                fontSize: 11,
                cursor: cancelTesting ? 'default' : 'pointer',
                opacity: cancelTesting ? 0.5 : 1,
              }}
            >
              {cancelTesting ? 'Sending test…' : 'Send cancellation-email test to me'}
            </button>
          </div>
        )}
        {cancelTestMessage && (
          <p style={{ fontSize: 11, color: cancelTestMessage.startsWith('Sent') ? '#3f7a63' : '#a85b2c', marginTop: 6 }}>{cancelTestMessage}</p>
        )}

        {order.statusHistory.length > 1 && (
          <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 3 }}>
            {order.statusHistory.map((s, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'baseline', gap: 8, fontSize: 11 }}>
                <span
                  style={{
                    fontFamily: "'IBM Plex Mono', monospace",
                    textTransform: 'uppercase',
                    fontWeight: 600,
                    color: fulfillmentColor[s.status] ?? '#5a6875',
                    width: 100,
                    flexShrink: 0,
                  }}
                >
                  {fulfillmentLabel[s.status] ?? s.status}
                </span>
                <span style={{ color: '#5a6875' }}>{new Date(s.createdAt).toLocaleString()}</span>
              </div>
            ))}
          </div>
        )}

        {shipFormOpen && (
          <div style={{ marginTop: 10, padding: 12, background: '#f6f7f8', borderRadius: 2 }}>
            {editingStagedId && (
              <div style={{ fontSize: 11.5, fontWeight: 600, color: '#8a6a1f', marginBottom: 8 }}>Editing a saved label. Saving changes sends nothing.</div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 10 }}>
              {order.items.map((item) => {
                const left = remaining.get(item.id) ?? 0
                if (left <= 0) return null
                return (
                  <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                    <span style={{ flex: 1, color: '#131b28' }}>{item.productName}</span>
                    <input
                      type="number"
                      min={0}
                      max={left}
                      value={shipQtyByItem[item.id] ?? 0}
                      onChange={(e) => {
                        const n = Math.max(0, Math.min(left, Math.floor(Number(e.target.value)) || 0))
                        setShipQtyByItem((q) => ({ ...q, [item.id]: n }))
                      }}
                      style={{ width: 56, border: '1px solid #cfd4da', borderRadius: 2, padding: '4px 6px', fontSize: 12 }}
                    />
                    <span style={{ color: '#5a6875', fontSize: 11, minWidth: 62 }}>of {left} left</span>
                  </div>
                )
              })}
            </div>

            {order.waitingOnThis.length > 0 && (
              <div style={{ marginBottom: 10, paddingTop: 10, borderTop: '1px solid #e3e6ea', display: 'flex', flexDirection: 'column', gap: 8 }}>
                {order.waitingOnThis.map((waiting) => {
                  const isStaged = waiting.id in combinedQtyByOrder
                  return (
                    <div key={waiting.id}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, color: '#131b28', cursor: 'pointer' }}>
                        <input type="checkbox" checked={isStaged} onChange={() => toggleCombined(waiting)} />
                        Also ship order #EBI-{waiting.orderNo} now — it's waiting to ship together with this one
                      </label>
                      {isStaged && (
                        <div style={{ marginTop: 6, marginLeft: 22, display: 'flex', flexDirection: 'column', gap: 6 }}>
                          {waiting.items.map((item) => {
                            const waitingRemaining = waitingRemainingFor(waiting, editingStagedId)
                            const left = waitingRemaining.get(item.id) ?? 0
                            if (left <= 0) return null
                            return (
                              <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                                <span style={{ flex: 1, color: '#131b28' }}>{item.productName}</span>
                                <input
                                  type="number"
                                  min={0}
                                  max={left}
                                  value={combinedQtyByOrder[waiting.id]?.[item.id] ?? 0}
                                  onChange={(e) => {
                                    const n = Math.max(0, Math.min(left, Math.floor(Number(e.target.value)) || 0))
                                    setCombinedItemQty(waiting.id, item.id, n)
                                  }}
                                  style={{ width: 56, border: '1px solid #cfd4da', borderRadius: 2, padding: '4px 6px', fontSize: 12 }}
                                />
                                <span style={{ color: '#5a6875', fontSize: 11, minWidth: 62 }}>of {left} left</span>
                              </div>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <select
                value={carrierInput}
                onChange={(e) => setCarrierInput(e.target.value)}
                style={{ border: '1px solid #cfd4da', borderRadius: 2, padding: '5px 6px', fontSize: 12 }}
              >
                <option value="">Carrier (optional)</option>
                {CARRIERS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                value={trackingInput}
                onChange={(e) => setTrackingInput(e.target.value)}
                placeholder="Tracking number (optional)"
                style={{ flex: 1, minWidth: 160, border: '1px solid #cfd4da', borderRadius: 2, padding: '5px 8px', fontSize: 12 }}
              />
              {!editingStagedId && (
                <button
                  disabled={updating || totalToShip === 0}
                  onClick={confirmShipment}
                  style={{
                    background: '#131b28',
                    color: '#ffffff',
                    border: 0,
                    borderRadius: 2,
                    padding: '6px 12px',
                    fontSize: 11,
                    fontWeight: 600,
                    cursor: updating || totalToShip === 0 ? 'default' : 'pointer',
                    opacity: updating || totalToShip === 0 ? 0.5 : 1,
                  }}
                >
                  Confirm shipment
                </button>
              )}
              <button
                disabled={updating || totalToShip === 0}
                onClick={saveStaged}
                title="Saves the carrier, tracking number and items to this order without marking it shipped or emailing the customer"
                style={{
                  background: editingStagedId ? '#131b28' : 'none',
                  color: editingStagedId ? '#ffffff' : '#8a6a1f',
                  border: editingStagedId ? 0 : '1px solid #d9c48f',
                  borderRadius: 2,
                  padding: '6px 12px',
                  fontSize: 11,
                  fontWeight: 600,
                  cursor: updating || totalToShip === 0 ? 'default' : 'pointer',
                  opacity: updating || totalToShip === 0 ? 0.5 : 1,
                }}
              >
                {editingStagedId ? 'Save changes' : 'Save label, send later'}
              </button>
              <button
                disabled={updating}
                onClick={closeShipForm}
                style={{ background: 'none', border: 0, fontSize: 11, color: '#5a6875', cursor: 'pointer', padding: '6px 10px' }}
              >
                Cancel
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
              <input
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                placeholder="Test email address"
                style={{ flex: 1, minWidth: 160, border: '1px solid #cfd4da', borderRadius: 2, padding: '5px 8px', fontSize: 12 }}
              />
              <button
                disabled={testing || totalToShip === 0}
                onClick={sendTest}
                style={{
                  background: 'none',
                  color: '#131b28',
                  border: '1px solid #cfd4da',
                  borderRadius: 2,
                  padding: '5px 12px',
                  fontSize: 11.5,
                  cursor: testing || totalToShip === 0 ? 'default' : 'pointer',
                  opacity: testing || totalToShip === 0 ? 0.5 : 1,
                }}
              >
                {testing ? 'Sending test…' : 'Send test to me'}
              </button>
            </div>
            {testMessage && (
              <div style={{ color: testMessage.startsWith('Sent') ? '#3f7a63' : '#a85b2c', fontSize: 11, marginTop: 6 }}>{testMessage}</div>
            )}
          </div>
        )}

        {stagedMessage && (
          <p style={{ fontSize: 11.5, color: /^(Label|Marked)/.test(stagedMessage) ? '#3f7a63' : '#a85b2c', marginTop: 8 }}>{stagedMessage}</p>
        )}

        {order.stagedShipments.length > 0 && (
          <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {order.stagedShipments.map((s) => {
              const url = carrierTrackingUrl(s.carrier, s.trackingNumber)
              const busy = stagedBusyId === s.id || updating
              const hasOtherOrders = s.items.some((i) => i.orderId !== order.id)
              return (
                <div key={s.id} style={{ border: '1px solid #d9c48f', background: '#fbf7ea', borderRadius: 2, padding: 10, fontSize: 11.5, color: '#5a6875' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ ...tagStyle, color: '#8a6a1f', border: '1px solid #d9c48f', fontWeight: 600 }}>Label ready, not sent</span>
                    <span style={{ fontWeight: 600, color: '#131b28' }}>{s.carrier || 'No carrier'}</span>
                    {s.trackingNumber ? (
                      url ? (
                        <a href={url} target="_blank" rel="noreferrer" style={{ color: '#3f7a63', fontWeight: 600 }}>
                          {s.trackingNumber}
                        </a>
                      ) : (
                        <span style={{ color: '#131b28' }}>{s.trackingNumber}</span>
                      )
                    ) : (
                      <span>No tracking number</span>
                    )}
                  </div>
                  <div style={{ marginTop: 6 }}>
                    {s.items
                      .map((i) => `${i.qty}× ${i.productName}${hasOtherOrders && i.orderNo !== null ? ` (#EBI-${i.orderNo})` : ''}`)
                      .join(', ')}
                  </div>
                  <div style={{ marginTop: 4 }}>
                    Saved {new Date(s.createdAt).toLocaleString()}
                    {new Date(s.updatedAt).getTime() - new Date(s.createdAt).getTime() > 1000 && ` · edited ${new Date(s.updatedAt).toLocaleString()}`}
                    {' · '}the customer has not been emailed
                  </div>
                  <div style={{ marginTop: 8, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button
                      disabled={busy}
                      onClick={() => sendStaged(s)}
                      style={{
                        background: '#131b28',
                        color: '#ffffff',
                        border: 0,
                        borderRadius: 2,
                        padding: '7px 12px',
                        fontSize: 11,
                        fontWeight: 600,
                        cursor: busy ? 'default' : 'pointer',
                        opacity: busy ? 0.5 : 1,
                      }}
                    >
                      {stagedBusyId === s.id ? 'Working…' : 'Mark shipped & send email'}
                    </button>
                    <button disabled={busy} onClick={() => editStaged(s)} style={smallButton(busy)}>
                      Edit
                    </button>
                    <button disabled={busy} onClick={() => deleteStaged(s)} style={smallButton(busy, 'danger')}>
                      Delete
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {order.stagedElsewhere.length > 0 && (
          <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
            {order.stagedElsewhere.map((s) => (
              <div key={s.id} style={{ fontSize: 11.5, color: '#8a6a1f' }}>
                <span style={{ ...tagStyle, color: '#8a6a1f', border: '1px solid #d9c48f' }}>Label ready, not sent</span>{' '}
                Packed under a label saved on{' '}
                <Link to="/admin/orders/$id" params={{ id: s.orderId }} style={{ color: '#3f7a63', fontWeight: 600 }}>
                  #EBI-{s.orderNo ?? '?'}
                </Link>
                {s.trackingNumber ? ` (${s.carrier ?? ''} ${s.trackingNumber})`.replace('( ', '(') : ''} — send it from that order.
              </div>
            ))}
          </div>
        )}

        {order.shipments.length > 0 && (
          <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
            {order.shipments.map((s) => {
              const url = carrierTrackingUrl(s.carrier, s.trackingNumber)
              return (
                <div key={s.id} style={{ fontSize: 11.5, color: '#5a6875' }}>
                  <span style={{ fontWeight: 600, color: '#131b28' }}>{s.carrier || 'Shipment'}</span>
                  {s.trackingNumber && (
                    <>
                      {' · '}
                      {url ? (
                        <a href={url} target="_blank" rel="noreferrer" style={{ color: '#3f7a63', fontWeight: 600 }}>
                          {s.trackingNumber}
                        </a>
                      ) : (
                        s.trackingNumber
                      )}
                    </>
                  )}
                  {' — '}
                  {s.items.map((i) => `${i.qty}× ${i.productName}`).join(', ')}
                  {' · '}
                  <span style={{ color: '#5a6875' }}>{new Date(s.createdAt).toLocaleString()}</span>
                </div>
              )
            })}
          </div>
        )}

        {order.emails.length > 0 && (
          <div style={{ marginTop: 8, fontSize: 11, color: '#5a6875' }}>
            {order.emails.map((e, i) => (
              <span key={i}>
                {i > 0 && ' · '}
                <span style={{ color: emailStatusColor[e.status] ?? '#5a6875' }}>
                  {emailTypeLabel[e.type] ?? e.type} {e.status}
                </span>
                {e.status === 'failed' && e.errorMessage ? ` (${e.errorMessage})` : ''}
                {' — '}
                {new Date(e.createdAt).toLocaleString()}
              </span>
            ))}
          </div>
        )}
      </div>

      <RefundsPanel order={order} />
    </div>
  )
}
