import * as React from 'react'
import { hasPendingOrder } from '~/server/customers'

export interface CombineCandidate {
  id: string
  orderNo: number
}

export interface EnvelopeOrder {
  orderNo: number
  shippingCost: number
}

// Shared between checkout.tsx (full form) and the cart page's Express Apple
// Pay button — both need the exact same "does this account have a pending
// order that waives/offers to combine shipping" lookup and the same
// shopper-choice state for the mismatched (pre-order-vs-regular) case, and
// they'd otherwise have drifted into two separately-maintained copies.
//
// `accountKey` is an optional extra dependency so a caller that tracks
// sign-in state mid-flow (checkout.tsx, where a guest can log in partway
// through) can force a re-check on login; the cart page has no such
// mid-flow sign-in and can omit it — hasPendingOrder itself already
// no-ops safely for a signed-out session either way.
//
// cartProductIds decides what an add-on order pays: nothing, or the
// envelope-to-box top-up (see addOnShippingFor in lib/products.ts).
// addOnShipping is that amount, only meaningful while
// pendingOrderWaivesShipping is true; envelopeOrder is the earlier order to
// name when it is the top-up, null otherwise.
export function useCombineShippingChoice(cartHasPreorder: boolean, cartProductIds: string[], accountKey?: string | null) {
  const [pendingOrderWaivesShipping, setPendingOrderWaivesShipping] = React.useState(false)
  const [addOnShipping, setAddOnShipping] = React.useState(0)
  const [envelopeOrder, setEnvelopeOrder] = React.useState<EnvelopeOrder | null>(null)
  const [mismatchedPendingOrder, setMismatchedPendingOrder] = React.useState(false)
  const [combineCandidate, setCombineCandidate] = React.useState<CombineCandidate | null>(null)
  // null = hasn't picked yet — see shipChoiceMissing's callers for what
  // happens if an order is attempted before this is set.
  const [shipTogetherChoice, setShipTogetherChoice] = React.useState<boolean | null>(null)
  const [shipChoiceMissing, setShipChoiceMissing] = React.useState(false)

  // Order and quantity don't matter to the shipping rule, so the lookup only
  // reruns when the set of products in the cart changes.
  const cartKey = [...new Set(cartProductIds)].sort().join('|')
  // A rerun for a cart change alone keeps the shopper's ship-together choice;
  // it is only cleared when the pre-order flag or the account changed.
  const choiceScope = `${cartHasPreorder}:${accountKey ?? ''}`
  const lastChoiceScope = React.useRef<string | null>(null)
  React.useEffect(() => {
    let cancelled = false
    hasPendingOrder({ data: { hasPreorder: cartHasPreorder, cartProductIds: cartKey ? cartKey.split('|') : [] } })
      .then((result) => {
        if (cancelled) return
        setPendingOrderWaivesShipping(result.waived)
        setAddOnShipping(result.addOnShipping ?? 0)
        setEnvelopeOrder(result.envelopeOrder)
        setMismatchedPendingOrder(result.mismatchedPending)
        // Never a choice to make when the add-on rule applies (see
        // shipTogetherChoiceOffered in lib/products.ts).
        setCombineCandidate(result.waived ? null : result.combineCandidate)
        if (lastChoiceScope.current !== choiceScope) {
          lastChoiceScope.current = choiceScope
          setShipTogetherChoice(null)
          setShipChoiceMissing(false)
        }
      })
      .catch(() => {
        if (cancelled) return
        setPendingOrderWaivesShipping(false)
        setAddOnShipping(0)
        setEnvelopeOrder(null)
        setMismatchedPendingOrder(false)
        setCombineCandidate(null)
        setShipTogetherChoice(null)
      })
    return () => {
      cancelled = true
    }
  }, [cartHasPreorder, cartKey, accountKey])

  return {
    pendingOrderWaivesShipping,
    addOnShipping,
    envelopeOrder,
    mismatchedPendingOrder,
    combineCandidate,
    shipTogetherChoice,
    setShipTogetherChoice,
    shipChoiceMissing,
    setShipChoiceMissing,
  }
}
