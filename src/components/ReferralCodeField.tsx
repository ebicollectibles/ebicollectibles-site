import * as React from 'react'
import { useCart } from '~/lib/cart-context'
import { formatMoney } from '~/lib/products'
import { checkReferralCode } from '~/server/referral-codes'
import { CODE_BOX_VISIBLE, REFERRAL_CODES_ENABLED } from '~/lib/feature-flags'

// "Have a code?" box on the cart and checkout pages, for referral and
// welcome codes. Applying a code
// stores it on the cart (cart-context), so it carries from the cart page to
// checkout and into both Apple Pay buttons. The server checks it again when
// the order is placed.
export function ReferralCodeField({ email }: { email?: string }) {
  const cart = useCart()
  if (!REFERRAL_CODES_ENABLED) return null
  if (!CODE_BOX_VISIBLE && !cart.referral) return null
  return <ReferralCodeFieldInner email={email} />
}

function ReferralCodeFieldInner({ email }: { email?: string }) {
  const cart = useCart()
  const [open, setOpen] = React.useState(false)
  const [input, setInput] = React.useState('')
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  // Re-check an applied code once a real email is known (checkout), so the
  // customer it was made for finds out here rather than at "Place order".
  const appliedCode = cart.referral?.code
  React.useEffect(() => {
    if (!appliedCode || !email || !/@.+\./.test(email)) return
    let cancelled = false
    const timer = setTimeout(() => {
      checkReferralCode({ data: { code: appliedCode, email } })
        .then((result) => {
          if (cancelled || result.ok) return
          cart.setReferral(null)
          setOpen(true)
          setError(result.error)
        })
        .catch(() => {})
    }, 600)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appliedCode, email])

  async function apply(e: React.FormEvent) {
    e.preventDefault()
    if (!input.trim() || busy) return
    setBusy(true)
    setError(null)
    try {
      const result = await checkReferralCode({ data: { code: input, email: email || undefined } })
      if (result.ok) {
        cart.setReferral({ code: result.code, percentOff: result.percentOff })
        setInput('')
        setOpen(false)
      } else {
        setError(result.error)
      }
    } catch {
      setError('Something went wrong checking that code. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  if (cart.referral) {
    return (
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10, fontSize: 12.5, marginTop: 10 }}>
        <span style={{ color: '#3f7a63' }}>
          Code <strong>{cart.referral.code}</strong>: {cart.referral.percentOff}% off your subtotal
          {cart.referralDiscount > 0 && <> (-{formatMoney(cart.referralDiscount)})</>}
        </span>
        <button
          type="button"
          onClick={() => cart.setReferral(null)}
          style={{ background: 'none', border: 'none', padding: 0, fontSize: 12, color: '#5a6875', textDecoration: 'underline', cursor: 'pointer' }}
        >
          Remove
        </button>
      </div>
    )
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        style={{ background: 'none', border: 'none', padding: 0, marginTop: 10, fontSize: 12.5, color: '#131b28', textDecoration: 'underline', cursor: 'pointer' }}
      >
        Have a code?
      </button>
    )
  }

  return (
    <form onSubmit={apply} style={{ marginTop: 10 }}>
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Code"
          aria-label="Discount code"
          autoCapitalize="characters"
          autoComplete="off"
          style={{ flex: 1, minWidth: 0, padding: '9px 10px', border: '1px solid #c9ced4', borderRadius: 2, fontSize: 13, textTransform: 'uppercase' }}
        />
        <button type="submit" className="ebi-btn-outline" disabled={busy || !input.trim()} style={{ padding: '9px 14px', fontSize: 12.5 }}>
          {busy ? 'Checking…' : 'Apply'}
        </button>
      </div>
      {error && <p style={{ fontSize: 12, color: '#a85b2c', margin: '6px 0 0' }}>{error}</p>}
    </form>
  )
}
