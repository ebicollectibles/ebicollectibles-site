import * as React from 'react'
import { createFileRoute, Link, useRouter } from '@tanstack/react-router'
import { SquareCardField, squareConfigured, type SquareCardFieldHandle } from '~/components/SquareCardField'
import { ReferralCodeField } from '~/components/ReferralCodeField'
import { ApplePayButton } from '~/components/ApplePayButton'
import { CardBrandLogos } from '~/components/CardBrandLogos'
import { OrderConfirmation } from '~/components/OrderConfirmation'
import { FreeGiftRows } from '~/components/FreeGiftRows'
import { ContestCartNote } from '~/components/ContestCartNote'
import { PasswordInput } from '~/components/PasswordInput'
import { DiscordIcon } from '~/components/DiscordIcon'
import { GoogleIcon } from '~/components/GoogleIcon'
import { trackEvent } from '~/lib/analytics'
import { useCart, type BillingAddress, type CheckoutContact } from '~/lib/cart-context'
import {
  ALL_DELAYED_SHIPMENT_WARNING,
  DELAYED_SHIPMENT_WARNING,
  hasDelayedShipment,
  hasMixedDelayedShipment,
  hasMixedPreorderCart,
  isHiOrAk,
  MIXED_PREORDER_ERROR,
} from '~/lib/order-math'
import { BLOCK_HI_AK_CHECKOUT } from '~/lib/feature-flags'
import { STARBUCKS_PROMO_SHIPPING_RATE, envelopeTopUpNote, formatMoney, isStarbucksPromo } from '~/lib/products'
import { US_STATES } from '~/lib/us-states'
import { useAuth } from '@clerk/tanstack-react-start'
import { useSignIn } from '@clerk/tanstack-react-start/legacy'
import { getCurrentCustomer, syncClerkUser } from '~/server/customer-auth'
import { clerkErrorMessage } from '~/lib/clerk-error'
import { attemptClientTrustCode, challengeClientTrustIfNeeded } from '~/lib/clerk-client-trust'
import { getSalesTaxRate } from '~/server/tax'
import { getHiAkShippingEstimate } from '~/server/shippo'
import { getMyStoreCredit } from '~/server/store-credit'
import { hasPendingOrderForEmail } from '~/server/customers'
import { useCombineShippingChoice } from '~/lib/use-combine-shipping'
import { ShipTogetherChoice } from '~/components/ShipTogetherChoice'
import { InvoiceRequestForm } from '~/components/InvoiceRequestForm'
import { reportHiAkBlocked } from '~/server/invoice-requests'
import { HolidayShippingNote } from '~/components/HolidayShippingNote'

export const Route = createFileRoute('/checkout')({
  loader: () => getCurrentCustomer(),
  component: CheckoutPage,
})

type Account = { id: string; email: string; name: string | null }

const STRIPES = 'repeating-linear-gradient(45deg, #eef0f2 0px, #eef0f2 7px, #f6f7f8 7px, #f6f7f8 14px)'

const monoLabel: React.CSSProperties = {
  fontFamily: "'IBM Plex Mono', monospace",
  fontSize: 10.5,
  letterSpacing: '0.14em',
  textTransform: 'uppercase',
  color: '#131b28',
}

const fieldStyle: React.CSSProperties = {
  border: '1px solid #cfd4da',
  borderRadius: 2,
  padding: '13px 14px',
  // iOS Safari auto-zooms the page in when a focused input's font-size is
  // under 16px, to keep the text legible — and doesn't always zoom back
  // out cleanly on blur, leaving the page stuck zoomed in. 16px is the
  // smallest size that avoids triggering it at all.
  fontSize: 16,
  outline: 'none',
  color: '#131b28',
}

const label: React.CSSProperties = { fontSize: 12.5, fontWeight: 600, marginBottom: 6, display: 'block' }

const darkBtn: React.CSSProperties = {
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

const outlineBtn: React.CSSProperties = {
  width: '100%',
  background: '#ffffff',
  color: '#131b28',
  border: '1px solid #cfd4da',
  borderRadius: 2,
  padding: '12px 22px',
  fontSize: 13.5,
  fontWeight: 600,
  cursor: 'pointer',
}
// Discord's brand purple ("blurple") — see discord.com/branding.
const discordBtn: React.CSSProperties = {
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
  background: '#5865F2',
  color: '#ffffff',
  border: 0,
  borderRadius: 2,
  padding: '12px 22px',
  fontSize: 13.5,
  fontWeight: 600,
  cursor: 'pointer',
}

const emptyContact: CheckoutContact = {
  email: '',
  phone: '',
  firstName: '',
  lastName: '',
  street: '',
  apartment: '',
  city: '',
  state: '',
  zip: '',
}

const emptyBilling: BillingAddress = {
  firstName: '',
  lastName: '',
  street: '',
  apartment: '',
  city: '',
  state: '',
  zip: '',
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// A stored account name is one free-text field; the checkout form wants it
// split into first/last — best-effort on the first space, never blocking.
function splitName(name: string | null): { firstName: string; lastName: string } {
  if (!name) return { firstName: '', lastName: '' }
  const trimmed = name.trim()
  const spaceIndex = trimmed.indexOf(' ')
  if (spaceIndex === -1) return { firstName: trimmed, lastName: '' }
  return { firstName: trimmed.slice(0, spaceIndex), lastName: trimmed.slice(spaceIndex + 1).trim() }
}

// Small "?" that shows a tooltip on hover (desktop) or tap (mobile — a tap
// both focuses and clicks the button, and a tap elsewhere blurs it closed).
function InfoTooltip({ text }: { text: string }) {
  const [open, setOpen] = React.useState(false)
  return (
    <span style={{ position: 'relative', display: 'inline-flex' }}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onBlur={() => setOpen(false)}
        aria-label="More info"
        style={{
          width: 16,
          height: 16,
          borderRadius: '50%',
          border: '1px solid #5a6875',
          background: 'none',
          color: '#5a6875',
          fontSize: 10.5,
          fontWeight: 700,
          lineHeight: '14px',
          padding: 0,
          cursor: 'pointer',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        ?
      </button>
      {open && (
        <span
          role="tooltip"
          style={{
            position: 'absolute',
            bottom: '130%',
            left: '50%',
            transform: 'translateX(-50%)',
            background: '#131b28',
            color: '#ffffff',
            fontSize: 11.5,
            lineHeight: 1.4,
            padding: '7px 10px',
            borderRadius: 3,
            whiteSpace: 'nowrap',
            zIndex: 10,
            pointerEvents: 'none',
          }}
        >
          {text}
        </span>
      )}
    </span>
  )
}

function CheckoutPage() {
  const cart = useCart()
  const mixedPreorder = hasMixedPreorderCart(cart.lines.map((l) => ({ preorder: !!l.product.preorder })))
  const cartHasPreorder = cart.lines.some((l) => !!l.product.preorder)
  const delayedShipment = hasDelayedShipment(cart.lines.map((l) => ({ shipsWithDelay: !!l.product.shipsWithDelay })))
  const mixedDelayedShipment = hasMixedDelayedShipment(cart.lines.map((l) => ({ shipsWithDelay: !!l.product.shipsWithDelay })))
  // Explicit, timestamped consent (see preorderAcknowledgedAt in schema.ts)
  // rather than relying on the passive "by placing this order you agree to
  // our policies" fine print below the button — that's weak evidence of
  // informed consent to an unusual restriction like "no refunds, ever."
  // No checkbox any more (owner's call, Nov 2026): a cart with a pre-order,
  // mixed or not, checks out straight away. The notice above the button
  // says up front that everything ships together once the pre-order item
  // arrives, with the pre-order terms, and placing the order agrees to them
  // (the order still records preorderAcknowledgedAt).
  const preorderAgreed = true
  const initialAccount = Route.useLoaderData()
  const router = useRouter()
  const { signOut } = useAuth()
  const { isLoaded: signInLoaded, signIn, setActive } = useSignIn()
  const cardRef = React.useRef<SquareCardFieldHandle>(null)

  // Fires once the cart has actually hydrated from localStorage (it starts
  // empty for a beat on mount) — not on every later cart edit, just the
  // moment someone lands on checkout with items in it.
  const firedBeginCheckout = React.useRef(false)
  React.useEffect(() => {
    if (cart.cartEmpty || firedBeginCheckout.current) return
    firedBeginCheckout.current = true
    trackEvent('begin_checkout', {
      currency: 'USD',
      value: cart.subtotal,
      items: cart.lines.map((l) => ({ item_id: l.product.id, item_name: l.product.name, price: l.product.price, quantity: l.qty })),
    })
  }, [cart.cartEmpty, cart.lines, cart.subtotal])

  // Logged-in visitors skip straight to the real form; logged-out visitors
  // see the guest-or-sign-in choice first — but only here, not on /cart.
  const [checkoutAs, setCheckoutAs] = React.useState<'guest' | 'account' | null>(initialAccount ? 'account' : null)
  const [account, setAccount] = React.useState<Account | null>(initialAccount)
  const [contact, setContact] = React.useState<CheckoutContact>(() =>
    initialAccount ? { ...emptyContact, email: initialAccount.email, ...splitName(initialAccount.name) } : emptyContact,
  )

  // initialAccount comes from the route loader, which reruns (and returns
  // the fresh signed-in-or-not state) whenever the router is invalidated —
  // e.g. logging in or out elsewhere and coming back to /checkout without
  // this component unmounting. But the useState initializers above only run
  // on the very first mount, so without this effect the page would keep
  // showing whichever auth state was true the first time it was visited.
  // Guarded by account id so it doesn't clobber in-progress form edits on
  // every unrelated re-render.
  const initialAccountId = initialAccount?.id ?? null
  const syncedAccountId = React.useRef(initialAccountId)
  React.useEffect(() => {
    if (initialAccountId === syncedAccountId.current) return
    syncedAccountId.current = initialAccountId
    setAccount(initialAccount)
    setCheckoutAs(initialAccount ? 'account' : null)
    setContact(initialAccount ? { ...emptyContact, email: initialAccount.email, ...splitName(initialAccount.name) } : emptyContact)
  }, [initialAccountId, initialAccount])
  // See BLOCK_HI_AK_CHECKOUT in feature-flags.ts — Shippo isn't live yet, so
  // rather than charge the flat mainland rate on a package that can genuinely
  // cost more, checkout is blocked outright for these two states for now.
  const hiAkBlocked = BLOCK_HI_AK_CHECKOUT && isHiOrAk(contact.state)
  // Tell the owner about every Alaska/Hawaii shopper stopped here, so one
  // who leaves without sending the invoice request isn't missed: once when
  // the block shows, and again once their email is filled in. The server
  // drops repeats.
  const hiAkReported = React.useRef<Set<string>>(new Set())
  const hiAkEmail = EMAIL_RE.test(contact.email.trim()) ? contact.email.trim() : ''
  React.useEffect(() => {
    if (!hiAkBlocked || cart.cartEmpty) return
    const key = hiAkEmail ? `email:${hiAkEmail.toLowerCase()}` : 'no-email'
    if (hiAkReported.current.has(key) || (!hiAkEmail && hiAkReported.current.size > 0)) return
    const t = window.setTimeout(() => {
      hiAkReported.current.add(key)
      reportHiAkBlocked({
        data: {
          state: contact.state.trim().toUpperCase() as 'AK' | 'HI',
          source: 'checkout',
          email: hiAkEmail || undefined,
          name: [contact.firstName, contact.lastName].map((x) => x.trim()).filter(Boolean).join(' ') || undefined,
          city: contact.city.trim() || undefined,
          zip: contact.zip.trim() || undefined,
          lines: cart.lines.map((l) => ({ productId: l.product.id, qty: l.qty })),
        },
      }).catch(() => {})
    }, hiAkEmail ? 1500 : 4000)
    return () => window.clearTimeout(t)
  }, [hiAkBlocked, hiAkEmail, contact.state, contact.firstName, contact.lastName, contact.city, contact.zip, cart.cartEmpty, cart.lines])
  const contactComplete =
    !hiAkBlocked &&
    EMAIL_RE.test(contact.email.trim()) &&
    contact.firstName.trim() !== '' &&
    contact.lastName.trim() !== '' &&
    contact.street.trim() !== '' &&
    contact.city.trim() !== '' &&
    contact.state.trim() !== '' &&
    contact.zip.trim() !== ''
  const [emailOptIn, setEmailOptIn] = React.useState(false)
  const [sameAsShipping, setSameAsShipping] = React.useState(false)
  const [billing, setBilling] = React.useState<BillingAddress>(emptyBilling)
  const billingComplete =
    sameAsShipping ||
    (billing.firstName.trim() !== '' &&
      billing.lastName.trim() !== '' &&
      billing.street.trim() !== '' &&
      billing.city.trim() !== '' &&
      billing.state.trim() !== '' &&
      billing.zip.trim() !== '')
  const [confirmed, setConfirmed] = React.useState<{
    orderNo: number
    paymentStatus: string
    hasPreorder: boolean
    hasDelayedShipment: boolean
    mixedDelayedShipment: boolean
    combineWithOrderNo?: number
    giftNote?: string
  } | null>(null)
  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [applePayAvailable, setApplePayAvailable] = React.useState(false)
  const [paymentMethod, setPaymentMethod] = React.useState<'card' | 'applePay'>('card')

  // Only WA is taxed right now, and the rate is destination-based (varies by
  // address, not just state) — so there's nothing meaningful to show until
  // they've picked WA and typed a ZIP. Re-resolved live (debounced) as the
  // shipping address changes; the actual charge is always recomputed
  // authoritatively server-side in placeOrder regardless of this estimate.
  const [taxRate, setTaxRate] = React.useState(0)
  React.useEffect(() => {
    if (contact.state !== 'WA' || contact.zip.trim() === '') {
      setTaxRate(0)
      return
    }
    let cancelled = false
    const timer = setTimeout(() => {
      getSalesTaxRate({ data: { state: contact.state, street: contact.street, city: contact.city, zip: contact.zip } })
        .then((result) => {
          if (!cancelled) setTaxRate(result.rate)
        })
        .catch(() => {
          if (!cancelled) setTaxRate(0)
        })
    }, 500)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [contact.state, contact.street, contact.city, contact.zip])
  // Referral code (cart-context): off the merchandise subtotal only, with tax
  // on what's left, same as computeOrderTotals in placeOrder.
  const referralDiscount = cart.referralDiscount
  const tax = Math.round((cart.subtotal - referralDiscount) * taxRate * 100) / 100

  // Alaska/Hawaii only — everywhere else keeps the flat cart.shippingCost.
  // Same debounced-preview/authoritative-server-recompute split as tax
  // above; falls back to the flat rate on any failure so a Shippo hiccup
  // never blocks checkout.
  const [hiAkShippingCost, setHiAkShippingCost] = React.useState<number | null>(null)
  React.useEffect(() => {
    if (hiAkBlocked || (contact.state !== 'HI' && contact.state !== 'AK')) {
      setHiAkShippingCost(null)
      return
    }
    if (contact.street.trim() === '' || contact.city.trim() === '' || contact.zip.trim() === '') {
      setHiAkShippingCost(null)
      return
    }
    let cancelled = false
    const timer = setTimeout(() => {
      getHiAkShippingEstimate({
        data: {
          items: cart.lines.map((l) => ({ weightLb: l.product.weightLb, qty: l.qty })),
          name: `${contact.firstName} ${contact.lastName}`.trim(),
          state: contact.state,
          street: contact.street,
          apartment: contact.apartment,
          city: contact.city,
          zip: contact.zip,
        },
      })
        .then((result) => {
          if (!cancelled) setHiAkShippingCost(result.rate)
        })
        .catch(() => {
          if (!cancelled) setHiAkShippingCost(null)
        })
    }, 500)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [hiAkBlocked, contact.state, contact.street, contact.apartment, contact.city, contact.zip, contact.firstName, contact.lastName, cart.lines])
  // Waives the flat rate when this signed-in account already has an order
  // nothing has shipped on yet (see hasPendingOrder in server/customers.ts)
  // — it can go in the same box as this one, so a second flat rate would
  // just double-charge for one shipment. Re-checked whenever the signed-in
  // account changes (initial load, or logging in partway through checkout),
  // not just once — a guest who signs in mid-checkout should still see it.
  // Account-scoped only, same as the server-side recompute in placeOrder
  // that actually enforces this (never trust this client value for pricing).
  // Shared with the cart page's Express Apple Pay button — see
  // useCombineShippingChoice.
  const {
    pendingOrderWaivesShipping,
    addOnShipping,
    envelopeOrder,
    mismatchedPendingOrder,
    combineCandidate,
    shipTogetherChoice,
    setShipTogetherChoice,
    shipChoiceMissing,
    setShipChoiceMissing,
  } = useCombineShippingChoice(cartHasPreorder, cart.lines.map((l) => l.id), account?.id)

  // Only offered against the flat rate — never in the AK/HI live-rate
  // branch, same reasoning as the server-side guard in orders.ts.
  const combineOfferable = !hiAkShippingCost && combineCandidate !== null
  const shipTogether = combineOfferable && shipTogetherChoice === true
  const shipChoicePending = combineOfferable && shipTogetherChoice === null
  // addOnShipping is 0 except when the earlier order ships in an envelope and
  // this cart needs a box (see addOnShippingFor in lib/products.ts).
  const shippingCost = hiAkShippingCost ?? (pendingOrderWaivesShipping ? addOnShipping : shipTogether ? 0 : cart.shippingCost)
  const shippingLabel = cart.cartEmpty ? '—' : formatMoney(shippingCost)
  const total = Math.round((cart.subtotal - referralDiscount + shippingCost + tax) * 100) / 100

  // Soft nudge for guest checkout: the typed email matches an account with
  // a compatible pending order, so logging in (rather than continuing as
  // guest) would waive shipping via pendingOrderWaivesShipping above. This
  // never waives anything itself — just tells the shopper logging in would.
  // A guest typing the SAME email they already have an account under isn't
  // learning anything new about someone else's order; see the comment on
  // hasPendingOrderForEmail for why this doesn't expose more than the app
  // already implicitly does by silently linking guest orders to accounts.
  const [guestPendingOrderMatch, setGuestPendingOrderMatch] = React.useState(false)
  React.useEffect(() => {
    if (checkoutAs !== 'guest' || !/^\S+@\S+\.\S+$/.test(contact.email)) {
      setGuestPendingOrderMatch(false)
      return
    }
    let cancelled = false
    const timer = setTimeout(() => {
      hasPendingOrderForEmail({ data: { email: contact.email, hasPreorder: cartHasPreorder } })
        .then((result) => {
          if (!cancelled) setGuestPendingOrderMatch(result)
        })
        .catch(() => {
          if (!cancelled) setGuestPendingOrderMatch(false)
        })
    }, 500)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [checkoutAs, contact.email, cartHasPreorder])

  // Store credit only exists for signed-in accounts (see
  // server/store-credit.ts) — fetched once on sign-in, not re-fetched as
  // the form changes. Defaults to applying automatically when available,
  // same as how a gift card balance behaves at Amazon checkout; the
  // checkbox lets someone opt out (e.g. saving it for a future order).
  // placeOrder always re-derives and clamps this from the real DB balance —
  // this is purely a preview.
  const [creditBalance, setCreditBalance] = React.useState(0)
  const [applyCredit, setApplyCredit] = React.useState(true)
  React.useEffect(() => {
    if (checkoutAs !== 'account') {
      setCreditBalance(0)
      return
    }
    let cancelled = false
    getMyStoreCredit()
      .then((result) => {
        if (!cancelled) setCreditBalance(result.balance)
      })
      .catch(() => {
        if (!cancelled) setCreditBalance(0)
      })
    return () => {
      cancelled = true
    }
  }, [checkoutAs])
  const creditApplied = applyCredit ? Math.min(creditBalance, total) : 0
  const amountDue = Math.max(0, Math.round((total - creditApplied) * 100) / 100)

  const [signinEmail, setSigninEmail] = React.useState('')
  const [signinPassword, setSigninPassword] = React.useState('')
  const [signinCode, setSigninCode] = React.useState('')
  const [signinNeedsCode, setSigninNeedsCode] = React.useState(false)
  const [signinError, setSigninError] = React.useState<string | null>(null)
  const [signinSubmitting, setSigninSubmitting] = React.useState(false)
  const [googleBusy, setGoogleBusy] = React.useState(false)
  const [discordBusy, setDiscordBusy] = React.useState(false)

  // authenticateWithRedirect navigates away without unmounting this
  // component first — browsers often restore the page from the
  // back-forward cache on a later Back press instead of reloading it, so
  // without this the button stays stuck on "Redirecting…" forever.
  // event.persisted is true specifically for that bfcache-restore case.
  React.useEffect(() => {
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) {
        setGoogleBusy(false)
        setDiscordBusy(false)
      }
    }
    window.addEventListener('pageshow', onPageShow)
    return () => window.removeEventListener('pageshow', onPageShow)
  }, [])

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

  const field = (
    key: keyof CheckoutContact,
    invalidMessages?: Partial<Record<'valueMissing' | 'typeMismatch', string>>,
  ) => ({
    value: contact[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      e.target.setCustomValidity('')
      setContact((c) => ({ ...c, [key]: e.target.value }))
    },
    onInvalid: invalidMessages
      ? (e: React.InvalidEvent<HTMLInputElement>) => {
          const target = e.target as HTMLInputElement
          const message = target.validity.valueMissing
            ? invalidMessages.valueMissing
            : target.validity.typeMismatch
              ? invalidMessages.typeMismatch
              : undefined
          target.setCustomValidity(message ?? '')
        }
      : undefined,
  })

  const billingField = (
    key: keyof BillingAddress,
    invalidMessages?: Partial<Record<'valueMissing' | 'typeMismatch', string>>,
  ) => ({
    value: billing[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      e.target.setCustomValidity('')
      setBilling((b) => ({ ...b, [key]: e.target.value }))
    },
    onInvalid: invalidMessages
      ? (e: React.InvalidEvent<HTMLInputElement>) => {
          const target = e.target as HTMLInputElement
          target.setCustomValidity(target.validity.valueMissing ? (invalidMessages.valueMissing ?? '') : '')
        }
      : undefined,
  })

  const finishOrder = async (sourceId: string | null) => {
    setError(null)
    if (mixedPreorder && !preorderAgreed) {
      setError(MIXED_PREORDER_ERROR)
      return
    }
    if (cartHasPreorder && !preorderAgreed) {
      setError('Please check the box confirming you understand the pre-order terms before placing this order.')
      return
    }
    if (shipChoicePending) {
      setShipChoiceMissing(true)
      setError('Please choose whether to ship now or wait and ship with your pending pre-order, above.')
      return
    }
    setSubmitting(true)
    try {
      const effectiveBilling: BillingAddress = sameAsShipping
        ? {
            firstName: contact.firstName,
            lastName: contact.lastName,
            street: contact.street,
            apartment: contact.apartment,
            city: contact.city,
            state: contact.state,
            zip: contact.zip,
          }
        : billing
      const result = await cart.placeOrder({
        contact,
        billing: effectiveBilling,
        sourceId,
        emailOptIn,
        creditApplied,
        preorderAcknowledged: preorderAgreed,
        combineWithOrderId: shipTogether ? (combineCandidate?.id ?? undefined) : undefined,
      })
      trackEvent('purchase', {
        transaction_id: String(result.orderNo),
        currency: 'USD',
        value: total,
        tax,
        shipping: shippingCost,
        items: cart.lines.map((l) => ({ item_id: l.product.id, item_name: l.product.name, price: l.product.price, quantity: l.qty })),
      })
      setConfirmed({
        orderNo: result.orderNo,
        paymentStatus: result.paymentStatus,
        hasPreorder: cart.lines.some((l) => l.product.preorder),
        hasDelayedShipment: cart.lines.some((l) => l.product.shipsWithDelay),
        mixedDelayedShipment,
        combineWithOrderNo: shipTogether ? combineCandidate?.orderNo : undefined,
        giftNote: result.giftNote,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong placing your order.')
    } finally {
      setSubmitting(false)
    }
  }

  const submit = async () => {
    if (hiAkBlocked) return
    let sourceId: string | null = null
    // Fully covered by store credit — nothing to tokenize, no card was
    // ever asked for. placeOrder skips Square entirely in this case too
    // (see server/orders.ts).
    if (squareConfigured && amountDue > 0) {
      try {
        sourceId = (await cardRef.current?.tokenize()) ?? null
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Card details could not be verified.')
        return
      }
    }
    await finishOrder(sourceId)
  }

  const continueAsGuest = () => setCheckoutAs('guest')

  const switchToSignin = () => setCheckoutAs(null)

  const switchAccount = async () => {
    await signOut()
    await router.invalidate()
    setAccount(null)
    setCheckoutAs(null)
    setContact(emptyContact)
  }

  const afterSignedIn = async (sessionId: string) => {
    // Only ever called from submitSignin/submitSigninCode after their own
    // `if (!signInLoaded) return` guard already passed.
    await setActive!({ session: sessionId })
    await syncClerkUser()
    await router.invalidate()
    const acct = await getCurrentCustomer()
    setAccount(acct)
    setContact((c) => ({
      ...c,
      email: acct?.email ?? signinEmail,
      ...(acct ? splitName(acct.name) : {}),
    }))
    setCheckoutAs('account')
  }

  const submitSignin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!signInLoaded) return
    setSigninError(null)
    setSigninSubmitting(true)
    try {
      const result = await signIn.create({ strategy: 'password', identifier: signinEmail, password: signinPassword })
      if (await challengeClientTrustIfNeeded(signIn, result)) {
        setSigninNeedsCode(true)
        return
      }
      if (result.status !== 'complete') {
        throw new Error("Couldn't finish signing in — try again.")
      }
      await afterSignedIn(result.createdSessionId!)
    } catch (err) {
      setSigninError(clerkErrorMessage(err, 'Sign in failed.'))
    } finally {
      setSigninSubmitting(false)
    }
  }

  const submitSigninCode = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!signInLoaded) return
    setSigninError(null)
    setSigninSubmitting(true)
    try {
      const result = await attemptClientTrustCode(signIn, signinCode)
      await afterSignedIn(result.createdSessionId!)
    } catch (err) {
      setSigninError(clerkErrorMessage(err, 'Sign in failed.'))
    } finally {
      setSigninSubmitting(false)
    }
  }

  const continueWithGoogle = async () => {
    if (!signInLoaded) return
    setSigninError(null)
    setGoogleBusy(true)
    try {
      await signIn.authenticateWithRedirect({
        strategy: 'oauth_google',
        redirectUrl: '/sso-callback',
        redirectUrlComplete: '/checkout',
      })
    } catch (err) {
      setSigninError(clerkErrorMessage(err, 'Google sign-in is not available right now.'))
      setGoogleBusy(false)
    }
  }

  const continueWithDiscord = async () => {
    if (!signInLoaded) return
    setSigninError(null)
    setDiscordBusy(true)
    try {
      await signIn.authenticateWithRedirect({
        strategy: 'oauth_discord',
        redirectUrl: '/sso-callback',
        redirectUrlComplete: '/checkout',
      })
    } catch (err) {
      setSigninError(clerkErrorMessage(err, 'Discord sign-in is not available right now.'))
      setDiscordBusy(false)
    }
  }

  return (
    <section style={{ maxWidth: 1120, margin: '0 auto', padding: '40px 20px 90px' }}>
      <Link to="/shop" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11.5, color: '#5a6875' }}>
        ← Continue shopping
      </Link>
      <h1 style={{ fontSize: 34, letterSpacing: '-0.025em', fontWeight: 700, margin: '14px 0 0' }}>Checkout</h1>

      <div className="ebi-checkout-layout" style={{ marginTop: 34, alignItems: 'start' }}>
        <div>
          {checkoutAs === null ? (
            <ChoicePanel
              signinEmail={signinEmail}
              setSigninEmail={setSigninEmail}
              signinPassword={signinPassword}
              setSigninPassword={setSigninPassword}
              signinCode={signinCode}
              setSigninCode={setSigninCode}
              signinNeedsCode={signinNeedsCode}
              signinError={signinError}
              signinSubmitting={signinSubmitting}
              googleBusy={googleBusy}
              discordBusy={discordBusy}
              onSubmitSignin={submitSignin}
              onSubmitSigninCode={submitSigninCode}
              onContinueWithGoogle={continueWithGoogle}
              onContinueWithDiscord={continueWithDiscord}
              onContinueAsGuest={continueAsGuest}
            />
          ) : (
            <form
              id="checkout-form"
              onSubmit={(e) => {
                e.preventDefault()
                submit()
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 12,
                  fontWeight: 600,
                  color: '#3f7a63',
                  background: '#eaf2ee',
                  borderRadius: 2,
                  padding: '7px 12px',
                  marginBottom: 20,
                }}
              >
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#3f7a63', flexShrink: 0 }} />
                {checkoutAs === 'account' ? `Signed in as ${account?.email}` : 'Checking out as guest'}
                <button
                  type="button"
                  onClick={checkoutAs === 'account' ? switchAccount : switchToSignin}
                  style={{ marginLeft: 4, background: 'none', border: 0, padding: 0, color: '#5a6875', fontWeight: 500, textDecoration: 'underline', cursor: 'pointer', fontSize: 12 }}
                >
                  {checkoutAs === 'account' ? 'not you?' : 'sign in instead'}
                </button>
              </div>

              <div style={{ borderTop: '1px solid #131b28', paddingTop: 22 }}>
                <div style={monoLabel}>01 / Contact</div>
                <input
                  placeholder="Email address"
                  aria-label="Email address"
                  type="email"
                  required
                  className="ebi-field"
                  style={{ ...fieldStyle, marginTop: 14, width: '100%' }}
                  {...field('email', {
                    valueMissing: 'Enter your email address so we can send your order confirmation.',
                    typeMismatch: 'That email address doesn’t look right — double-check it.',
                  })}
                />
                {guestPendingOrderMatch && (
                  <div style={{ fontSize: 12, color: '#3f7a63', marginTop: 8, lineHeight: 1.5 }}>
                    You have an order on this email that hasn't shipped yet.{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setSigninEmail(contact.email)
                        switchToSignin()
                      }}
                      style={{ background: 'none', border: 0, padding: 0, color: '#3f7a63', fontWeight: 600, textDecoration: 'underline', cursor: 'pointer', font: 'inherit' }}
                    >
                      Sign in
                    </button>{' '}
                    to combine shipping and skip the $10 charge.
                  </div>
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 14, marginBottom: 6 }}>
                  <label htmlFor="checkout-phone" style={{ ...label, marginBottom: 0 }}>
                    Phone (optional)
                  </label>
                  <InfoTooltip text="In case we need to contact you about your order" />
                </div>
                <input
                  id="checkout-phone"
                  placeholder="(555) 555-5555"
                  type="tel"
                  className="ebi-field"
                  style={{ ...fieldStyle, width: '100%' }}
                  {...field('phone')}
                />
              </div>

              <div style={{ borderTop: '1px solid #e3e6ea', marginTop: 30, paddingTop: 22 }}>
                <div style={monoLabel}>02 / Shipping address</div>
                <div className="ebi-checkout-2col" style={{ marginTop: 14 }}>
                  <input
                    placeholder="First name"
                    aria-label="Shipping first name"
                    required
                    className="ebi-field"
                    style={fieldStyle}
                    {...field('firstName', { valueMissing: 'Enter your first name.' })}
                  />
                  <input
                    placeholder="Last name"
                    aria-label="Shipping last name"
                    required
                    className="ebi-field"
                    style={fieldStyle}
                    {...field('lastName', { valueMissing: 'Enter your last name.' })}
                  />
                  <input
                    placeholder="Street address"
                    aria-label="Shipping street address"
                    required
                    className="ebi-field ebi-field-full"
                    style={fieldStyle}
                    {...field('street', { valueMissing: 'Enter the street address to ship to.' })}
                  />
                  <input
                    placeholder="Apartment, suite (optional)"
                    aria-label="Shipping apartment or suite (optional)"
                    className="ebi-field ebi-field-full"
                    style={fieldStyle}
                    {...field('apartment')}
                  />
                  <input
                    placeholder="City"
                    aria-label="Shipping city"
                    required
                    className="ebi-field ebi-field-full"
                    style={fieldStyle}
                    {...field('city', { valueMissing: 'Enter the city to ship to.' })}
                  />
                  <select
                    required
                    aria-label="Shipping state"
                    className="ebi-field"
                    style={{ ...fieldStyle, color: contact.state ? fieldStyle.color : '#5a6875' }}
                    value={contact.state}
                    onChange={(e) => {
                      e.target.setCustomValidity('')
                      setContact((c) => ({ ...c, state: e.target.value }))
                    }}
                    onInvalid={(e) => e.currentTarget.setCustomValidity('Select the state to ship to.')}
                  >
                    <option value="">State</option>
                    {US_STATES.map((s) => (
                      <option key={s.code} value={s.code}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                  <input
                    placeholder="ZIP code"
                    aria-label="Shipping ZIP code"
                    required
                    className="ebi-field"
                    style={fieldStyle}
                    {...field('zip', { valueMissing: 'Enter the ZIP code to ship to.' })}
                  />
                </div>
                {hiAkBlocked && (
                  <div
                    style={{
                      marginTop: 14,
                      padding: '12px 16px',
                      background: '#fdf3ec',
                      border: '1px solid #e6c4a8',
                      borderRadius: 2,
                    }}
                  >
                    <p style={{ fontSize: 13, lineHeight: 1.6, color: '#131b28', margin: 0 }}>
                      We can't ship to Alaska or Hawaii through checkout just yet, but you can still order: send this cart as an
                      invoice request (in the order summary) and we'll email you an invoice with shipping included.
                    </p>
                  </div>
                )}
              </div>

              <div style={{ borderTop: '1px solid #e3e6ea', marginTop: 30, paddingTop: 22 }}>
                <div style={monoLabel}>03 / Billing address</div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, marginTop: 14, cursor: 'pointer' }}>
                  <input type="checkbox" checked={sameAsShipping} onChange={(e) => setSameAsShipping(e.target.checked)} />
                  Use shipping address as billing address
                </label>
                {!sameAsShipping && (
                  <div className="ebi-checkout-2col" style={{ marginTop: 14 }}>
                    <input
                      placeholder="First name"
                      aria-label="Billing first name"
                      required
                      className="ebi-field"
                      style={fieldStyle}
                      {...billingField('firstName', { valueMissing: 'Enter the billing first name.' })}
                    />
                    <input
                      placeholder="Last name"
                      aria-label="Billing last name"
                      required
                      className="ebi-field"
                      style={fieldStyle}
                      {...billingField('lastName', { valueMissing: 'Enter the billing last name.' })}
                    />
                    <input
                      placeholder="Street address"
                      aria-label="Billing street address"
                      required
                      className="ebi-field ebi-field-full"
                      style={fieldStyle}
                      {...billingField('street', { valueMissing: 'Enter the billing street address.' })}
                    />
                    <input
                      placeholder="Apartment, suite (optional)"
                      aria-label="Billing apartment or suite (optional)"
                      className="ebi-field ebi-field-full"
                      style={fieldStyle}
                      {...billingField('apartment')}
                    />
                    <input
                      placeholder="City"
                      aria-label="Billing city"
                      required
                      className="ebi-field ebi-field-full"
                      style={fieldStyle}
                      {...billingField('city', { valueMissing: 'Enter the billing city.' })}
                    />
                    <select
                      required
                      aria-label="Billing state"
                      className="ebi-field"
                      style={{ ...fieldStyle, color: billing.state ? fieldStyle.color : '#5a6875' }}
                      value={billing.state}
                      onChange={(e) => {
                        e.target.setCustomValidity('')
                        setBilling((b) => ({ ...b, state: e.target.value }))
                      }}
                      onInvalid={(e) => e.currentTarget.setCustomValidity('Select the billing state.')}
                    >
                      <option value="">State</option>
                      {US_STATES.map((s) => (
                        <option key={s.code} value={s.code}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                    <input
                      placeholder="ZIP code"
                      aria-label="Billing ZIP code"
                      required
                      className="ebi-field"
                      style={fieldStyle}
                      {...billingField('zip', { valueMissing: 'Enter the billing ZIP code.' })}
                    />
                  </div>
                )}
              </div>

              <div style={{ borderTop: '1px solid #e3e6ea', marginTop: 30, paddingTop: 22 }}>
                <div style={monoLabel}>04 / Payment</div>
                <div style={{ marginTop: 14 }}>
                  {squareConfigured ? (
                    <>
                      <div style={{ marginBottom: 16 }}>
                        <div
                          style={{
                            border: applePayAvailable ? '1px solid ' + (paymentMethod === 'card' ? '#131b28' : '#cfd4da') : 'none',
                            borderRadius: 2,
                            marginBottom: applePayAvailable ? 10 : 0,
                          }}
                        >
                          {applePayAvailable && (
                            <label
                              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', cursor: 'pointer' }}
                            >
                              <input
                                type="radio"
                                name="payment-method"
                                checked={paymentMethod === 'card'}
                                onChange={() => setPaymentMethod('card')}
                                style={{ width: 16, height: 16, accentColor: '#131b28', flexShrink: 0 }}
                              />
                              <span style={{ fontSize: 13.5, fontWeight: 600 }}>Credit Card</span>
                              <span style={{ marginLeft: 'auto' }}>
                                <CardBrandLogos />
                              </span>
                            </label>
                          )}
                          <div
                            style={{
                              display: !applePayAvailable || paymentMethod === 'card' ? 'block' : 'none',
                              padding: applePayAvailable ? '0 14px 14px' : 0,
                            }}
                          >
                            <SquareCardField ref={cardRef} />
                          </div>
                        </div>

                        {/* Always mounted (never conditionally removed) even while hidden — its
                            own onAvailabilityChange call below is what sets applePayAvailable in
                            the first place, so it has to exist before that's known to be true. */}
                        <div
                          style={{
                            display: applePayAvailable ? 'block' : 'none',
                            border: '1px solid ' + (paymentMethod === 'applePay' ? '#131b28' : '#cfd4da'),
                            borderRadius: 2,
                          }}
                        >
                          <label style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', cursor: 'pointer' }}>
                            <input
                              type="radio"
                              name="payment-method"
                              checked={paymentMethod === 'applePay'}
                              onChange={() => setPaymentMethod('applePay')}
                              style={{ width: 16, height: 16, accentColor: '#131b28', flexShrink: 0 }}
                            />
                            <span style={{ fontSize: 13.5, fontWeight: 600 }}>Apple Pay</span>
                            {/* U+F8FF is Apple's own logo glyph in SF Pro — renders correctly only
                                on Apple devices, which is exactly who ever sees this option (Apple
                                Pay is only ever available in Safari on a Mac/iPhone/iPad). */}
                            <span style={{ marginLeft: 'auto', fontSize: 15 }} aria-hidden="true">
                              {'\uF8FF'} Pay
                            </span>
                          </label>
                          <div style={{ display: paymentMethod === 'applePay' ? 'block' : 'none', padding: '0 14px 14px' }}>
                            <ApplePayButton
                              amount={amountDue}
                              lineItems={[
                                { label: 'Subtotal', amount: cart.subtotal },
                                ...(referralDiscount > 0 ? [{ label: `Code ${cart.referral?.code ?? ''}`.trim(), amount: -referralDiscount }] : []),
                                { label: 'Shipping', amount: shippingCost },
                                ...(contact.state === 'WA' ? [{ label: 'Tax', amount: tax }] : []),
                                ...(creditApplied > 0 ? [{ label: 'Store credit', amount: -creditApplied }] : []),
                              ]}
                              // amountDue <= 0 means credit alone covers the order — nothing
                              // for Apple Pay to charge, so it's disabled; "Place order"
                              // handles that case directly (see submit()).
                              disabled={submitting || !contactComplete || !billingComplete || amountDue <= 0}
                              blockedMessage={
                                cartHasPreorder && !preorderAgreed
                                  ? 'Please check the box confirming you understand the pre-order terms before placing this order.'
                                  : shipChoicePending
                                    ? 'Please choose whether to ship now or wait and ship with your pending pre-order, above.'
                                    : undefined
                              }
                              onTokenize={(sourceId) => finishOrder(sourceId)}
                              onError={(msg) => {
                                setError(msg)
                                if (shipChoicePending) setShipChoiceMissing(true)
                              }}
                              onAvailabilityChange={setApplePayAvailable}
                            />
                          </div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="ebi-checkout-2col">
                        <input
                          placeholder="Card number"
                          disabled
                          className="ebi-field ebi-field-full"
                          style={{ ...fieldStyle, fontFamily: "'IBM Plex Mono', monospace", background: '#f6f7f8' }}
                        />
                        <input
                          placeholder="MM / YY"
                          disabled
                          className="ebi-field"
                          style={{ ...fieldStyle, fontFamily: "'IBM Plex Mono', monospace", background: '#f6f7f8' }}
                        />
                        <input
                          placeholder="CVC"
                          disabled
                          className="ebi-field"
                          style={{ ...fieldStyle, fontFamily: "'IBM Plex Mono', monospace", background: '#f6f7f8' }}
                        />
                      </div>
                      <p style={{ fontSize: 11.5, color: '#5a6875', marginTop: 8 }}>
                        Payments aren't configured yet — orders will be recorded without charging a card. Set
                        SQUARE_ACCESS_TOKEN / VITE_SQUARE_APPLICATION_ID to go live.
                      </p>
                    </>
                  )}
                </div>
              </div>

              {/* Order summary + place-order action lives in the aside for desktop layout parity with the design */}
            </form>
          )}
        </div>

        <aside className="ebi-sticky-aside" style={{ border: '1px solid #e3e6ea', padding: 24 }}>
          {hiAkBlocked && !cart.cartEmpty && (
            <div style={{ marginBottom: 20 }}>
              <InvoiceRequestForm
                compact
                prefill={{
                  name: `${contact.firstName} ${contact.lastName}`.trim(),
                  email: contact.email,
                  phone: contact.phone,
                  street: contact.street,
                  apartment: contact.apartment,
                  city: contact.city,
                  state: contact.state,
                  zip: contact.zip,
                }}
              />
            </div>
          )}
          <div style={monoLabel}>Order summary</div>
          <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 16 }}>
            {cart.lines.map((line) => (
              <div key={line.id} style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                <div style={{ width: 54, height: 54, flexShrink: 0, background: '#f6f7f8', overflow: 'hidden' }}>
                  {line.product.img ? (
                    <img
                      src={line.product.img}
                      alt={line.product.imgAlt || line.product.name}
                      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    />
                  ) : (
                    <div style={{ width: '100%', height: '100%', backgroundImage: STRIPES }} />
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.35 }}>{line.product.name}</div>
                  <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: '#5a6875', marginTop: 3 }}>
                    Qty {line.qty}
                  </div>
                </div>
                <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 13 }}>{formatMoney(line.lineTotal)}</div>
              </div>
            ))}
            <FreeGiftRows compact />
          </div>
          <ContestCartNote />
          <HolidayShippingNote />
          {cart.cartEmpty && (
            <p style={{ fontSize: 13.5, color: '#131b28', margin: '4px 0 0' }}>Your cart is empty — add a box to check out.</p>
          )}
          {!mixedPreorder && !cartHasPreorder && delayedShipment && (
            <p style={{ fontSize: 12.5, color: '#a85b2c', margin: '12px 0 0', lineHeight: 1.5 }}>
              {mixedDelayedShipment ? DELAYED_SHIPMENT_WARNING : ALL_DELAYED_SHIPMENT_WARNING}
            </p>
          )}
          <div style={{ marginTop: 22, paddingTop: 18, borderTop: '1px solid #e3e6ea', display: 'flex', flexDirection: 'column', gap: 9, fontSize: 13.5 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#131b28' }}>Subtotal</span>
              <span style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{formatMoney(cart.subtotal)}</span>
            </div>
            {referralDiscount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#3f7a63' }}>Code {cart.referral?.code}</span>
                <span style={{ fontFamily: "'IBM Plex Mono', monospace", color: '#3f7a63' }}>-{formatMoney(referralDiscount)}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#131b28' }}>Shipping</span>
              {shipChoicePending ? (
                <span style={{ color: '#5a6875', fontStyle: 'italic' }}>Choose below ↓</span>
              ) : (
                <span style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{shippingLabel}</span>
              )}
            </div>
            {!shipChoicePending && !cart.cartEmpty && shippingCost === STARBUCKS_PROMO_SHIPPING_RATE && cart.lines.every((l) => isStarbucksPromo(l.id)) && (
              <div style={{ fontSize: 11.5, color: '#a85b2c', marginTop: -4 }}>
                May ship in a plain envelope without tracking.
              </div>
            )}
            {pendingOrderWaivesShipping && !hiAkShippingCost && addOnShipping === 0 && (
              <div style={{ fontSize: 11.5, color: '#3f7a63', marginTop: -4 }}>
                Free. You have an order that hasn't shipped yet, so this one ships together with it.
              </div>
            )}
            {pendingOrderWaivesShipping && !hiAkShippingCost && !cart.cartEmpty && addOnShipping > 0 && envelopeOrder && (
              <div style={{ fontSize: 11.5, color: '#a85b2c', marginTop: -4, lineHeight: 1.5 }}>
                {envelopeTopUpNote(envelopeOrder.orderNo, envelopeOrder.shippingCost)}
              </div>
            )}
            {!pendingOrderWaivesShipping && combineOfferable && combineCandidate && (
              <ShipTogetherChoice
                combineCandidate={combineCandidate}
                shipTogetherChoice={shipTogetherChoice}
                missing={shipChoiceMissing}
                standardShippingCost={cart.shippingCost}
                onChange={(value) => {
                  setShipTogetherChoice(value)
                  if (shipChoiceMissing) {
                    setShipChoiceMissing(false)
                    setError(null)
                  }
                }}
              />
            )}
            {!pendingOrderWaivesShipping && !combineOfferable && mismatchedPendingOrder && !hiAkShippingCost && (
              <div style={{ fontSize: 11.5, color: '#5a6875', marginTop: -4 }}>
                {cartHasPreorder
                  ? "You have a pending in-stock order, but this is a pre-order — they ship separately, so standard shipping applies."
                  : 'You have a pending pre-order, but this is an in-stock item — they ship separately, so standard shipping applies.'}
              </div>
            )}
            {contact.state === 'WA' && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#131b28' }}>Estimated tax</span>
                <span style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{formatMoney(tax)}</span>
              </div>
            )}
            {creditApplied > 0 && !shipChoicePending && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#3f7a63' }}>Store credit</span>
                <span style={{ fontFamily: "'IBM Plex Mono', monospace", color: '#3f7a63' }}>-{formatMoney(creditApplied)}</span>
              </div>
            )}
          </div>
          {!cart.cartEmpty && <ReferralCodeField email={contact.email} />}
          {checkoutAs === 'account' && creditBalance > 0 && (
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginTop: 14,
                padding: '10px 12px',
                background: '#f6f7f8',
                borderRadius: 2,
                fontSize: 12.5,
                color: '#131b28',
                cursor: 'pointer',
              }}
            >
              <input type="checkbox" checked={applyCredit} onChange={(e) => setApplyCredit(e.target.checked)} />
              <span>
                Store credit available: <strong>{formatMoney(creditBalance)}</strong> — apply to this order
              </span>
            </label>
          )}
          <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #131b28', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span style={{ fontSize: 15, fontWeight: 700 }}>Total</span>
            <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 21, fontWeight: 500 }}>
              {shipChoicePending ? '—' : formatMoney(amountDue)}
            </span>
          </div>
          {checkoutAs !== null && (
            <>
              {error && <p style={{ fontSize: 12.5, color: '#a85b2c', marginTop: 14 }}>{error}</p>}
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 16, fontSize: 12.5, color: '#131b28', cursor: 'pointer' }}>
                <input type="checkbox" checked={emailOptIn} onChange={(e) => setEmailOptIn(e.target.checked)} />
                Email me about restocks and new drops
              </label>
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
              <button
                type="submit"
                form="checkout-form"
                // Deliberately NOT disabled for (cartHasPreorder && !preorderAgreed)
                // or a mixed cart awaiting that same consent — a disabled
                // button fires no click/submit event at all, so tapping it
                // would give zero feedback and look like a dead page (an
                // actual customer confusion this caused). Still styled as
                // disabled below (cursor/opacity) so it reads as "not ready
                // yet"; finishOrder's own guard shows the real message when
                // this fires instead.
                disabled={cart.cartEmpty || submitting || hiAkBlocked}
                className="ebi-btn-dark"
                style={{
                  marginTop: 14,
                  width: '100%',
                  background: '#131b28',
                  color: '#ffffff',
                  border: 0,
                  borderRadius: 2,
                  padding: 15,
                  fontSize: 14,
                  fontWeight: 600,
                  // mixedPreorder is intentionally NOT its own term here — it
                  // implies cartHasPreorder, so (cartHasPreorder &&
                  // !preorderAgreed) already covers it. A bare `mixedPreorder`
                  // term would keep this looking disabled forever on a mixed
                  // cart even after the customer checks the consent box below,
                  // since mixedPreorder itself never becomes false.
                  // shipChoicePending (an account with a pending pre-order,
                  // buying something else, hasn't picked ship-now-vs-wait yet)
                  // was missing here entirely — the button looked fully ready
                  // right up until a click surfaced finishOrder's error, which
                  // reads as the button lying about being ready. Dims the same
                  // as the other two gates, same not-ready signal, consistent.
                  cursor: cart.cartEmpty || submitting || hiAkBlocked || (cartHasPreorder && !preorderAgreed) || shipChoicePending ? 'not-allowed' : 'pointer',
                  opacity: cart.cartEmpty || submitting || hiAkBlocked || (cartHasPreorder && !preorderAgreed) || shipChoicePending ? 0.45 : 1,
                }}
              >
                {submitting ? 'Placing order…' : 'Place order'}
              </button>
              <p style={{ fontSize: 11.5, lineHeight: 1.5, color: '#5a6875', margin: '12px 0 0' }}>
                Carrier is chosen by us for the safest delivery. By placing this order, you agree to our{' '}
                <Link to="/shipping-policy" style={{ color: '#131b28', fontWeight: 600 }}>
                  Shipping Policy
                </Link>{' '}
                and{' '}
                <Link to="/refund-policy" style={{ color: '#131b28', fontWeight: 600 }}>
                  Refund Policy
                </Link>
                .
              </p>
            </>
          )}
        </aside>
      </div>
    </section>
  )
}

function ChoicePanel({
  signinEmail,
  setSigninEmail,
  signinPassword,
  setSigninPassword,
  signinCode,
  setSigninCode,
  signinNeedsCode,
  signinError,
  signinSubmitting,
  googleBusy,
  discordBusy,
  onSubmitSignin,
  onSubmitSigninCode,
  onContinueWithGoogle,
  onContinueWithDiscord,
  onContinueAsGuest,
}: {
  signinEmail: string
  setSigninEmail: (v: string) => void
  signinPassword: string
  setSigninPassword: (v: string) => void
  signinCode: string
  setSigninCode: (v: string) => void
  signinNeedsCode: boolean
  signinError: string | null
  signinSubmitting: boolean
  googleBusy: boolean
  discordBusy: boolean
  onSubmitSignin: (e: React.FormEvent) => void
  onSubmitSigninCode: (e: React.FormEvent) => void
  onContinueWithGoogle: () => void
  onContinueWithDiscord: () => void
  onContinueAsGuest: () => void
}) {
  const cardStyle: React.CSSProperties = { border: '1px solid #e3e6ea', borderRadius: 2, padding: '20px 22px', marginBottom: 14 }

  return (
    <div style={{ borderTop: '1px solid #131b28', paddingTop: 22 }}>
      <p style={{ fontSize: 13.5, color: '#3d4753', margin: '0 0 20px' }}>How would you like to check out?</p>

      <div style={{ ...cardStyle, borderColor: '#131b28' }}>
        <h2 style={{ fontSize: 15.5, fontWeight: 700, margin: 0 }}>Sign in</h2>

        {signinNeedsCode ? (
          <form onSubmit={onSubmitSigninCode}>
            <p style={{ fontSize: 12.5, color: '#5a6875', margin: '6px 0 16px', lineHeight: 1.5, maxWidth: '46ch' }}>
              For your security, we emailed a code to {signinEmail}. Enter it below.
            </p>
            <label htmlFor="checkout-signin-code" style={label}>
              Code
            </label>
            <input
              id="checkout-signin-code"
              type="text"
              inputMode="numeric"
              required
              autoFocus
              value={signinCode}
              onChange={(e) => setSigninCode(e.target.value)}
              className="ebi-field"
              style={{ ...fieldStyle, width: '100%' }}
            />
            {signinError && <p style={{ fontSize: 12.5, color: '#a85b2c', marginTop: 14 }}>{signinError}</p>}
            <button
              type="submit"
              disabled={signinSubmitting}
              style={{ ...darkBtn, marginTop: 16, cursor: signinSubmitting ? 'not-allowed' : 'pointer', opacity: signinSubmitting ? 0.6 : 1 }}
            >
              {signinSubmitting ? 'Verifying…' : 'Verify code →'}
            </button>
          </form>
        ) : (
          <>
            <p style={{ fontSize: 12.5, color: '#5a6875', margin: '6px 0 16px', lineHeight: 1.5, maxWidth: '46ch' }}>
              Skip retyping your address, and track this order from your account. New here?{' '}
              <Link to="/account/signup" style={{ color: '#131b28', fontWeight: 600 }}>
                Create an account
              </Link>{' '}
              instead.
            </p>

            <button
              type="button"
              onClick={onContinueWithGoogle}
              disabled={googleBusy || discordBusy}
              style={{
                ...outlineBtn,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                cursor: googleBusy || discordBusy ? 'not-allowed' : 'pointer',
                opacity: googleBusy || discordBusy ? 0.6 : 1,
              }}
            >
              <GoogleIcon />
              {googleBusy ? 'Redirecting…' : 'Continue with Google'}
            </button>

            <button
              type="button"
              onClick={onContinueWithDiscord}
              disabled={googleBusy || discordBusy}
              style={{ ...discordBtn, marginTop: 10, cursor: googleBusy || discordBusy ? 'not-allowed' : 'pointer', opacity: discordBusy ? 0.85 : googleBusy ? 0.6 : 1 }}
            >
              <DiscordIcon />
              {discordBusy ? 'Redirecting…' : 'Continue with Discord'}
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '16px 0', fontSize: 11.5, color: '#5a6875' }}>
              <div style={{ flex: 1, height: 1, background: '#e3e6ea' }} />
              or
              <div style={{ flex: 1, height: 1, background: '#e3e6ea' }} />
            </div>

            <form onSubmit={onSubmitSignin}>
              <label htmlFor="checkout-signin-email" style={label}>
                Email
              </label>
              <input
                id="checkout-signin-email"
                type="email"
                required
                value={signinEmail}
                onChange={(e) => setSigninEmail(e.target.value)}
                className="ebi-field"
                style={{ ...fieldStyle, width: '100%' }}
              />
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 14 }}>
                <label htmlFor="checkout-signin-password" style={{ ...label, marginTop: 0, marginBottom: 0 }}>
                  Password
                </label>
                <Link to="/account/forgot-password" style={{ fontSize: 12, color: '#5a6875' }}>
                  Forgot password?
                </Link>
              </div>
              <PasswordInput
                id="checkout-signin-password"
                required
                value={signinPassword}
                onChange={(e) => setSigninPassword(e.target.value)}
                className="ebi-field"
                style={{ ...fieldStyle, width: '100%', marginTop: 6 }}
              />
              {signinError && <p style={{ fontSize: 12.5, color: '#a85b2c', marginTop: 14 }}>{signinError}</p>}
              <button
                type="submit"
                disabled={signinSubmitting}
                style={{ ...darkBtn, marginTop: 16, cursor: signinSubmitting ? 'not-allowed' : 'pointer', opacity: signinSubmitting ? 0.6 : 1 }}
              >
                {signinSubmitting ? 'Signing in…' : 'Sign in →'}
              </button>
            </form>
          </>
        )}
      </div>

      <div style={cardStyle}>
        <h2 style={{ fontSize: 15.5, fontWeight: 700, margin: 0 }}>Continue as guest</h2>
        <p style={{ fontSize: 12.5, color: '#5a6875', margin: '6px 0 16px', lineHeight: 1.5, maxWidth: '46ch' }}>
          Enter your shipping details and pay — we'll email your receipt. No account required.
        </p>
        <button type="button" onClick={onContinueAsGuest} style={outlineBtn}>
          Continue as guest →
        </button>
      </div>
    </div>
  )
}

