import { subscribeCurrentCustomer } from '~/server/subscribers'

// What happens right after a new account is created and signed in (the
// create-account form, or its email verification step):
// - subscribes them if they left "Email me about new products and offers"
//   ticked on the form. The choice is remembered in this browser only until
//   the account exists, because verification happens on a second page.
// - sends them back to the cart when a discount code is waiting there, since
//   a welcome code only works once they are signed in.
const SUBSCRIBE_KEY = 'ebi-signup-subscribe'
const REFERRAL_STORAGE_KEY = 'ebi-referral'

export function rememberSignupSubscribe(wanted: boolean) {
  try {
    if (wanted) localStorage.setItem(SUBSCRIBE_KEY, '1')
    else localStorage.removeItem(SUBSCRIBE_KEY)
  } catch {
    // Storage blocked: they just aren't subscribed.
  }
}

/** Returns where to send the new customer: '/cart' when a code is waiting, else '/account/orders'. */
export async function finishSignup(): Promise<'/cart' | '/account/orders'> {
  let subscribe = false
  let hasCode = false
  try {
    subscribe = localStorage.getItem(SUBSCRIBE_KEY) === '1'
    localStorage.removeItem(SUBSCRIBE_KEY)
    hasCode = !!localStorage.getItem(REFERRAL_STORAGE_KEY)
  } catch {
    // Storage blocked.
  }
  if (subscribe) await subscribeCurrentCustomer().catch(() => {})
  return hasCode ? '/cart' : '/account/orders'
}
