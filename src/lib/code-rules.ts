// The limits a discount code can carry (see referralCodes in db/schema.ts),
// as one pure check so the rules can be tested without a database. The
// caller looks up the facts (how often the code was used, whether this
// email has ordered before) and passes them in.

export interface CodeLimits {
  kind: string
  ownerEmail: string | null
  restrictedEmail: string | null
  maxUses: number | null
  firstOrderOnly: boolean
  expiresAt: Date | null
  requireAccount: boolean
}

export interface CodeFacts {
  /** The shopper's email, when known. The cart page doesn't know it yet. */
  email: string | null
  /** The email of the account the shopper is signed in to, or null for a guest. */
  accountEmail: string | null
  /** True when the order is being placed: a missing sign-in is then an error, not a preview. */
  placing: boolean
  /** Paid orders that already used this code. */
  uses: number
  /** Whether the shopper (see shopperEmail) already has a paid order. */
  hasPaidOrder: boolean
  now: Date
}

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()

const clean = (email: string | null) => (email && email.trim() ? email.trim() : null)

// Whose order this is, for the email and first-order limits: the signed-in
// account for a code that needs one, otherwise the email typed at checkout.
export function shopperEmail(code: Pick<CodeLimits, 'requireAccount'>, facts: Pick<CodeFacts, 'email' | 'accountEmail'>): string | null {
  return (code.requireAccount ? clean(facts.accountEmail) : null) ?? clean(facts.email)
}

/** Returns the reason the code can't be used, or null when it can. */
export function codeRuleError(code: CodeLimits, facts: CodeFacts): string | null {
  if (code.expiresAt && code.expiresAt.getTime() <= facts.now.getTime()) return 'That code has expired.'
  if (code.maxUses != null && facts.uses >= code.maxUses) return 'That code has already been used.'
  const account = clean(facts.accountEmail)
  if (code.requireAccount) {
    // On the cart page nobody has been asked to sign in yet, so the code
    // previews there. Once a guest email is typed, or the order is being
    // placed, a sign-in is required.
    if (!account && (facts.placing || clean(facts.email))) {
      return 'This code needs an account. Sign in or create an account with the email the code was sent to, then enter the code again.'
    }
    if (account && code.restrictedEmail && !same(code.restrictedEmail, account)) {
      return 'This code was issued to a different email address. Sign in with the account for the email it was sent to.'
    }
  }
  const email = shopperEmail(code, facts)
  if (email) {
    // A referral code is for passing on, not for the customer it was made for.
    if (code.kind === 'referral' && code.ownerEmail && same(code.ownerEmail, email)) {
      return 'This code is for sharing with a friend, so it can’t be used on your own order.'
    }
    if (code.restrictedEmail && !same(code.restrictedEmail, email)) {
      return 'This code was issued to a different email address. Check out with the email it was sent to.'
    }
    if (code.firstOrderOnly && facts.hasPaidOrder) return 'This code is for a first order, and this email has ordered before.'
  }
  return null
}

// Welcome codes are WELCOME plus 5 characters, leaving out the ones that are
// easy to misread (0/O, 1/I/L).
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
export function welcomeCodeFrom(randomBytes: Uint8Array): string {
  let suffix = ''
  for (let i = 0; i < 5; i++) suffix += CODE_ALPHABET[randomBytes[i] % CODE_ALPHABET.length]
  return `WELCOME${suffix}`
}
