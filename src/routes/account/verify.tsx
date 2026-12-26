import * as React from 'react'
import { createFileRoute, Link, useNavigate, useRouter } from '@tanstack/react-router'
import { useSignUp } from '@clerk/tanstack-react-start/legacy'
import { syncClerkUser } from '~/server/customer-auth'
import { finishSignup } from '~/lib/signup-followup'
import { clerkErrorMessage } from '~/lib/clerk-error'

export const Route = createFileRoute('/account/verify')({
  component: VerifyPage,
})

const field: React.CSSProperties = {
  border: '1px solid #858e9a',
  borderRadius: 2,
  padding: '11px 13px',
  fontSize: 22,
  outline: 'none',
  width: '100%',
  textAlign: 'center',
  letterSpacing: '0.3em',
  fontFamily: "'IBM Plex Mono', monospace",
}
const label: React.CSSProperties = { fontSize: 12.5, fontWeight: 600, marginBottom: 6, display: 'block' }
const submitBtn: React.CSSProperties = {
  width: '100%',
  background: '#131b28',
  color: '#ffffff',
  border: 0,
  borderRadius: 2,
  padding: '12px 22px',
  fontSize: 13.5,
  fontWeight: 600,
  cursor: 'pointer',
}

function VerifyPage() {
  const navigate = useNavigate()
  const router = useRouter()
  const { isLoaded, signUp, setActive } = useSignUp()
  const [code, setCode] = React.useState('')
  const [error, setError] = React.useState<string | null>(null)
  const [submitting, setSubmitting] = React.useState(false)
  const [resendState, setResendState] = React.useState<'idle' | 'sending' | 'sent'>('idle')
  const [cooldown, setCooldown] = React.useState(0)

  React.useEffect(() => {
    if (cooldown <= 0) return
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [cooldown])

  // No pending sign-up (fresh tab, expired attempt, etc.) — nothing to
  // verify here, so send them back to start one instead of showing a dead
  // form.
  if (isLoaded && !signUp?.emailAddress) {
    return (
      <section style={{ maxWidth: 400, margin: '0 auto', padding: '70px 24px 100px', fontFamily: 'Archivo, Helvetica, sans-serif', textAlign: 'center' }}>
        <p style={{ fontSize: 13.5, color: '#131b28' }}>
          Nothing to verify right now.{' '}
          <Link to="/account/signup" style={{ color: '#131b28', fontWeight: 600 }}>
            Start signing up
          </Link>
        </p>
      </section>
    )
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isLoaded) return
    setError(null)
    setSubmitting(true)
    try {
      const result = await signUp.attemptEmailAddressVerification({ code })
      if (result.status !== 'complete') {
        throw new Error('Incorrect code.')
      }
      await setActive({ session: result.createdSessionId })
      await syncClerkUser()
      const next = await finishSignup()
      await router.invalidate()
      navigate({ to: next })
    } catch (err) {
      setError(clerkErrorMessage(err, 'Verification failed.'))
    } finally {
      setSubmitting(false)
    }
  }

  const resend = async () => {
    if (!isLoaded) return
    setError(null)
    setResendState('sending')
    try {
      await signUp.prepareEmailAddressVerification({ strategy: 'email_code' })
      setResendState('sent')
      setCooldown(30)
    } catch (err) {
      setError(clerkErrorMessage(err, 'Failed to resend code.'))
      setResendState('idle')
    }
  }

  return (
    <section style={{ maxWidth: 400, margin: '0 auto', padding: '70px 24px 100px', fontFamily: 'Archivo, Helvetica, sans-serif' }}>
      <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 6 }}>Verify your email</h1>
      <p style={{ fontSize: 13.5, color: '#131b28', marginBottom: 28 }}>
        We sent a 6-digit code to <strong>{signUp?.emailAddress}</strong>. Enter it below to finish setting up your account.
      </p>

      <form onSubmit={submit}>
        <label htmlFor="verify-code" style={label}>
          Verification code
        </label>
        <input
          id="verify-code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          required
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
          className="ebi-field"
          style={field}
          autoFocus
        />
        {error && <p style={{ fontSize: 12.5, color: '#a85b2c', marginTop: 12 }}>{error}</p>}
        <button type="submit" disabled={submitting || code.length !== 6} style={{ ...submitBtn, marginTop: 16, opacity: submitting || code.length !== 6 ? 0.6 : 1 }}>
          {submitting ? 'Verifying…' : 'Verify'}
        </button>
      </form>

      <p style={{ fontSize: 12.5, color: '#5a6875', marginTop: 20, textAlign: 'center' }}>
        Didn't get it?{' '}
        <button
          type="button"
          onClick={resend}
          disabled={resendState === 'sending' || cooldown > 0}
          style={{ background: 'none', border: 0, padding: 0, color: '#131b28', fontWeight: 600, cursor: cooldown > 0 ? 'default' : 'pointer', fontSize: 12.5 }}
        >
          {cooldown > 0 ? `Resend code (${cooldown}s)` : resendState === 'sending' ? 'Sending…' : 'Resend code'}
        </button>
      </p>
    </section>
  )
}
