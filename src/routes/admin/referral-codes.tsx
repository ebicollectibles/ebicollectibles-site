import * as React from 'react'
import { createFileRoute, useRouter } from '@tanstack/react-router'
import { AdminNav } from '~/components/AdminNav'
import { requireAdmin } from '~/server/admin-auth'
import { formatMoney } from '~/lib/products'
import { normalizeReferralCode } from '~/lib/order-math'
import { adminCreateReferralCode, adminCreateWelcomeCode, adminListCodeUses, adminListReferralCodes, adminSetReferralCodeActive } from '~/server/referral-codes'

export const Route = createFileRoute('/admin/referral-codes')({
  beforeLoad: () => requireAdmin(),
  loader: async () => {
    const [codes, uses] = await Promise.all([adminListReferralCodes(), adminListCodeUses()])
    return { codes, uses }
  },
  component: AdminReferralCodesPage,
})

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
const td: React.CSSProperties = { padding: '10px 12px', borderBottom: '1px solid #e3e6ea', fontSize: 13, verticalAlign: 'top' }
const label: React.CSSProperties = {
  display: 'block',
  fontFamily: "'IBM Plex Mono', monospace",
  fontSize: 10.5,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: '#5a6875',
  marginBottom: 6,
}
const input: React.CSSProperties = { width: '100%', padding: '9px 10px', fontSize: 13, border: '1px solid #cfd4da', borderRadius: 2, fontFamily: 'inherit' }

const h2: React.CSSProperties = { fontSize: 16, fontWeight: 700, margin: '34px 0 0' }
const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'America/Los_Angeles' })

// A suggested code from the customer's first name: EBI + name, e.g. EBIJENNA.
function suggestCode(name: string) {
  const first = normalizeReferralCode(name.trim().split(/\s+/)[0] ?? '').slice(0, 10)
  return first ? `EBI${first}` : ''
}

function AdminReferralCodesPage() {
  const router = useRouter()
  const { codes, uses } = Route.useLoaderData()
  const [wEmail, setWEmail] = React.useState('')
  const [wName, setWName] = React.useState('')
  const [wDays, setWDays] = React.useState('30')
  const [wNote, setWNote] = React.useState('')
  const [wSend, setWSend] = React.useState(true)
  const [wSaving, setWSaving] = React.useState(false)
  const [wError, setWError] = React.useState<string | null>(null)
  const [wDone, setWDone] = React.useState<string | null>(null)

  const createWelcome = async (e: React.FormEvent) => {
    e.preventDefault()
    setWSaving(true)
    setWError(null)
    setWDone(null)
    try {
      const result = await adminCreateWelcomeCode({
        data: { email: wEmail, name: wName || undefined, validDays: Number(wDays) || 30, note: wNote || undefined, sendEmail: wSend },
      })
      const emailed =
        result.emailStatus === 'sent'
          ? ` Emailed to ${wEmail}.`
          : result.emailStatus === 'not_requested'
            ? ' Not emailed: send them the code yourself.'
            : ` The email did not send (${result.emailError || result.emailStatus}): send them the code yourself.`
      setWDone(`Created ${result.code}, good until ${fmtDate(result.expiresAt)}.${emailed}`)
      setWEmail('')
      setWName('')
      setWNote('')
      await router.invalidate()
    } catch (err) {
      setWError(err instanceof Error ? err.message : 'Could not create the code.')
    } finally {
      setWSaving(false)
    }
  }
  const [ownerName, setOwnerName] = React.useState('')
  const [ownerEmail, setOwnerEmail] = React.useState('')
  const [code, setCode] = React.useState('')
  const [codeTouched, setCodeTouched] = React.useState(false)
  const [note, setNote] = React.useState('')
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [created, setCreated] = React.useState<string | null>(null)

  const shownCode = codeTouched ? code : suggestCode(ownerName)

  const create = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    setCreated(null)
    try {
      const result = await adminCreateReferralCode({ data: { code: shownCode, ownerName, ownerEmail: ownerEmail || undefined, note: note || undefined } })
      setCreated(result.code)
      setOwnerName('')
      setOwnerEmail('')
      setCode('')
      setCodeTouched(false)
      setNote('')
      await router.invalidate()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create the code.')
    } finally {
      setSaving(false)
    }
  }

  const toggle = async (id: string, active: boolean) => {
    await adminSetReferralCodeActive({ data: { id, active } })
    await router.invalidate()
  }

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: '32px 28px 80px', fontFamily: 'Archivo, Helvetica, sans-serif' }}>
      <AdminNav />
      <h1 style={{ fontSize: 24, fontWeight: 700, margin: '24px 0 0' }}>Discount codes</h1>

      <h2 style={h2}>Welcome code</h2>
      <p style={{ fontSize: 13, color: '#5a6875', margin: '6px 0 0', lineHeight: 1.5 }}>
        A code for one new customer: 5% off their subtotal, not shipping. It only works when they are signed in to an account under the email you enter
        (guest checkout can't use it), on a first order, once, and it expires.
      </p>
      <form onSubmit={createWelcome} style={{ marginTop: 14, padding: 18, border: '1px solid #e3e6ea', borderRadius: 2, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14 }}>
        <div>
          <label style={label}>Customer email</label>
          <input style={input} type="email" value={wEmail} onChange={(e) => setWEmail(e.target.value)} placeholder="new@customer.com" required />
        </div>
        <div>
          <label style={label}>First name (optional)</label>
          <input style={input} value={wName} onChange={(e) => setWName(e.target.value)} placeholder="Used in the email greeting" />
        </div>
        <div>
          <label style={label}>Good for (days)</label>
          <input style={input} type="number" min={1} max={365} value={wDays} onChange={(e) => setWDays(e.target.value)} required />
        </div>
        <div>
          <label style={label}>Note (optional)</label>
          <input style={input} value={wNote} onChange={(e) => setWNote(e.target.value)} placeholder="Only you see this" />
        </div>
        <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <label style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
            <input type="checkbox" checked={wSend} onChange={(e) => setWSend(e.target.checked)} /> Email the code to them
          </label>
          <button
            type="submit"
            disabled={wSaving || !wEmail.trim()}
            style={{ background: '#131b28', color: '#fff', border: 0, borderRadius: 2, padding: '9px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
          >
            {wSaving ? 'Creating…' : wSend ? 'Create and email 5% code' : 'Create 5% code'}
          </button>
          {wError && <span style={{ fontSize: 12.5, color: '#a85b2c' }}>{wError}</span>}
          {wDone && <span style={{ fontSize: 12.5, color: '#3f7a63' }}>{wDone}</span>}
        </div>
      </form>

      <h2 style={h2}>Referral code</h2>
      <p style={{ fontSize: 13, color: '#5a6875', margin: '6px 0 0', lineHeight: 1.5 }}>
        Make a code for a customer to pass to a friend. The friend enters it on the cart or checkout page (Apple Pay included) and gets 5% off their
        subtotal, not shipping. The customer the code is for can't use it on their own orders when their email is filled in. Codes can be used any number of
        times until you turn them off.
      </p>

      <form onSubmit={create} style={{ marginTop: 22, padding: 18, border: '1px solid #e3e6ea', borderRadius: 2, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14 }}>
        <div>
          <label style={label}>Customer name</label>
          <input style={input} value={ownerName} onChange={(e) => setOwnerName(e.target.value)} placeholder="Jenna Smith" required />
        </div>
        <div>
          <label style={label}>Customer email (optional)</label>
          <input style={input} type="email" value={ownerEmail} onChange={(e) => setOwnerEmail(e.target.value)} placeholder="So they can't use it themselves" />
        </div>
        <div>
          <label style={label}>Code</label>
          <input
            style={{ ...input, textTransform: 'uppercase', fontFamily: "'IBM Plex Mono', monospace" }}
            value={shownCode}
            onChange={(e) => {
              setCodeTouched(true)
              setCode(e.target.value)
            }}
            placeholder="EBIJENNA"
            required
          />
        </div>
        <div>
          <label style={label}>Note (optional)</label>
          <input style={input} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Only you see this" />
        </div>
        <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: 14 }}>
          <button
            type="submit"
            disabled={saving || !ownerName.trim() || !shownCode.trim()}
            style={{ background: '#131b28', color: '#fff', border: 0, borderRadius: 2, padding: '9px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
          >
            {saving ? 'Creating…' : 'Create 5% code'}
          </button>
          {error && <span style={{ fontSize: 12.5, color: '#a85b2c' }}>{error}</span>}
          {created && (
            <span style={{ fontSize: 12.5, color: '#3f7a63' }}>
              Created <strong style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{created}</strong>. Give this code to the customer.
            </span>
          )}
        </div>
      </form>

      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 26 }}>
        <thead>
          <tr>
            <th style={th}>Code</th>
            <th style={th}>Type</th>
            <th style={th}>Customer</th>
            <th style={th}>Off</th>
            <th style={th}>Uses</th>
            <th style={th}>Discount given</th>
            <th style={th}>Status</th>
          </tr>
        </thead>
        <tbody>
          {codes.length === 0 && (
            <tr>
              <td style={{ ...td, color: '#5a6875' }} colSpan={7}>
                No codes yet.
              </td>
            </tr>
          )}
          {codes.map((c) => (
            <tr key={c.id} style={{ opacity: c.active ? 1 : 0.55 }}>
              <td style={{ ...td, fontFamily: "'IBM Plex Mono', monospace", fontWeight: 600 }}>{c.code}</td>
              <td style={td}>
                {c.kind === 'welcome' ? 'Welcome' : 'Referral'}
                {c.expiresAt && <div style={{ fontSize: 12, color: '#5a6875' }}>{new Date(c.expiresAt) < new Date() ? 'Expired' : 'Until'} {fmtDate(c.expiresAt)}</div>}
              </td>
              <td style={td}>
                {c.restrictedEmail && c.ownerName === c.restrictedEmail ? null : c.ownerName}
                {c.restrictedEmail && <div style={{ fontSize: 12, color: '#5a6875' }}>{c.restrictedEmail}</div>}
                {c.ownerEmail && <div style={{ fontSize: 12, color: '#5a6875' }}>{c.ownerEmail}</div>}
                {c.note && <div style={{ fontSize: 12, color: '#5a6875' }}>{c.note}</div>}
              </td>
              <td style={td}>{c.percentOff}%</td>
              <td style={td}>
                {c.uses}
                {c.maxUses != null && ` of ${c.maxUses}`}
              </td>
              <td style={td}>{formatMoney(c.discountGiven)}</td>
              <td style={td}>
                <button
                  onClick={() => toggle(c.id, !c.active)}
                  style={{ background: 'none', border: '1px solid #cfd4da', borderRadius: 2, padding: '4px 10px', fontSize: 12, cursor: 'pointer' }}
                >
                  {c.active ? 'Active · turn off' : 'Off · turn on'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2 style={h2}>Orders that used a code</h2>
      <p style={{ fontSize: 13, color: '#5a6875', margin: '6px 0 0', lineHeight: 1.5 }}>
        Every order keeps the code it used and the amount taken off, including codes you have since turned off.
      </p>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 14 }}>
        <thead>
          <tr>
            <th style={th}>Date</th>
            <th style={th}>Order</th>
            <th style={th}>Customer</th>
            <th style={th}>Code</th>
            <th style={th}>Discount</th>
            <th style={th}>Order total</th>
            <th style={th}>Payment</th>
          </tr>
        </thead>
        <tbody>
          {uses.length === 0 && (
            <tr>
              <td style={{ ...td, color: '#5a6875' }} colSpan={7}>
                No order has used a code yet.
              </td>
            </tr>
          )}
          {uses.map((u) => (
            <tr key={u.id}>
              <td style={td}>{fmtDate(u.createdAt)}</td>
              <td style={td}>
                <a href={`/admin/orders/${u.id}`} style={{ color: '#131b28' }}>
                  EBI-{u.orderNo}
                </a>
              </td>
              <td style={td}>
                {[u.firstName, u.lastName].filter(Boolean).join(' ')}
                <div style={{ fontSize: 12, color: '#5a6875' }}>{u.email}</div>
              </td>
              <td style={{ ...td, fontFamily: "'IBM Plex Mono', monospace", fontWeight: 600 }}>{u.code}</td>
              <td style={td}>-{formatMoney(u.discountAmount)}</td>
              <td style={td}>{formatMoney(u.total)}</td>
              <td style={td}>{u.paymentStatus}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
