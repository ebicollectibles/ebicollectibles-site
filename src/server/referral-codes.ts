import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { and, desc, eq, inArray, isNotNull, sql } from 'drizzle-orm'
import { getDb } from '~/lib/db/client'
import { orders, referralCodes, users } from '~/lib/db/schema'
import { normalizeReferralCode } from '~/lib/order-math'
import { codeRuleError, shopperEmail, welcomeCodeFrom } from '~/lib/code-rules'
import { assertAdmin } from './admin-auth'
import { getCurrentUserId } from './customer-auth'
import { sendWelcomeCodeEmail } from './email'
import { REFERRAL_CODES_ENABLED } from '~/lib/feature-flags'

// Referral codes (see referralCodes in schema.ts): the owner makes one for a
// customer, who passes it to a friend for a percentage off the friend's
// merchandise subtotal. The cart and checkout pages only preview the
// discount; placeOrder looks the code up again here and works out the real
// amount, so nothing the browser sends is trusted.
//
// Welcome codes live in the same table (kind = 'welcome'): the owner issues
// one to a single email, good once, on a first order, until it expires.
// Those limits are checked by codeRuleError (lib/code-rules.ts).
//
// The audit trail is the orders table: every order keeps the code it used
// and the amount taken off (discountCode, discountAmount) for good, and
// codes are only ever switched off, never deleted.

export type ReferralLookup = { ok: true; code: string; percentOff: number; kind: string } | { ok: false; error: string }

const COUNTED = ['paid', 'test']

export async function lookupReferralCode(rawCode: string, email?: string | null, opts: { placing?: boolean } = {}): Promise<ReferralLookup> {
  if (!REFERRAL_CODES_ENABLED) return { ok: false, error: "Codes aren't available right now." }
  const code = normalizeReferralCode(rawCode)
  if (!code) return { ok: false, error: 'Enter a code.' }
  const db = getDb()
  const [row] = await db.select().from(referralCodes).where(eq(referralCodes.code, code)).limit(1)
  if (!row || !row.active) return { ok: false, error: "That code isn't valid." }
  const cleanEmail = email && email.trim() ? email.trim().toLowerCase() : null
  // The signed-in account's email, only looked up for a code that needs one.
  let accountEmail: string | null = null
  if (row.requireAccount) {
    const userId = await getCurrentUserId()
    if (userId) {
      const [user] = await db.select({ email: users.email }).from(users).where(eq(users.id, userId)).limit(1)
      accountEmail = user?.email?.trim().toLowerCase() || null
    }
  }
  const shopper = shopperEmail(row, { email: cleanEmail, accountEmail })
  let uses = 0
  if (row.maxUses != null) {
    const [used] = await db
      .select({ n: sql<number>`count(*)::int` })
      .from(orders)
      .where(and(eq(orders.discountCode, row.code), inArray(orders.paymentStatus, COUNTED)))
    uses = used?.n ?? 0
  }
  let hasPaidOrder = false
  if (row.firstOrderOnly && shopper) {
    const [prior] = await db
      .select({ id: orders.id })
      .from(orders)
      .where(and(sql`lower(${orders.email}) = ${shopper}`, eq(orders.paymentStatus, 'paid')))
      .limit(1)
    hasPaidOrder = !!prior
  }
  const error = codeRuleError(row, { email: cleanEmail, accountEmail, placing: !!opts.placing, uses, hasPaidOrder, now: new Date() })
  if (error) return { ok: false, error }
  return { ok: true, code: row.code, percentOff: row.percentOff, kind: row.kind }
}

// Cart/checkout "Apply" button. Email is optional: the cart page doesn't
// know it yet, and placeOrder re-checks with the real email either way.
export const checkReferralCode = createServerFn({ method: 'POST' })
  .validator(z.object({ code: z.string().max(40), email: z.string().max(320).optional() }))
  .handler(async ({ data }) => lookupReferralCode(data.code, data.email || null))

// ---------- Admin ----------

export const adminListReferralCodes = createServerFn({ method: 'GET' }).handler(async () => {
  await assertAdmin()
  const db = getDb()
  const rows = await db
    .select({
      id: referralCodes.id,
      code: referralCodes.code,
      ownerName: referralCodes.ownerName,
      ownerEmail: referralCodes.ownerEmail,
      percentOff: referralCodes.percentOff,
      active: referralCodes.active,
      note: referralCodes.note,
      createdAt: referralCodes.createdAt,
      kind: referralCodes.kind,
      restrictedEmail: referralCodes.restrictedEmail,
      maxUses: referralCodes.maxUses,
      firstOrderOnly: referralCodes.firstOrderOnly,
      expiresAt: referralCodes.expiresAt,
      requireAccount: referralCodes.requireAccount,
      uses: sql<number>`(select count(*)::int from ${orders} where ${orders.discountCode} = ${referralCodes.code} and ${orders.paymentStatus} in ('paid','test'))`,
      discountGiven: sql<number>`(select coalesce(sum(${orders.discountAmount}), 0)::float from ${orders} where ${orders.discountCode} = ${referralCodes.code} and ${orders.paymentStatus} in ('paid','test'))`,
    })
    .from(referralCodes)
    .orderBy(desc(referralCodes.createdAt))
  return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString(), expiresAt: r.expiresAt ? r.expiresAt.toISOString() : null }))
})

// Every order that used a code, newest first: the look-back record. Read
// straight from the orders themselves, so it still lists a code that has
// since been switched off.
export const adminListCodeUses = createServerFn({ method: 'GET' }).handler(async () => {
  await assertAdmin()
  const db = getDb()
  const rows = await db
    .select({
      id: orders.id,
      orderNo: orders.orderNo,
      createdAt: orders.createdAt,
      email: orders.email,
      firstName: orders.firstName,
      lastName: orders.lastName,
      code: orders.discountCode,
      discountAmount: orders.discountAmount,
      subtotal: orders.subtotal,
      total: orders.total,
      paymentStatus: orders.paymentStatus,
    })
    .from(orders)
    .where(isNotNull(orders.discountCode))
    .orderBy(desc(orders.createdAt))
  return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }))
})

// A welcome code for one person: only their account (signed in under the
// email it was issued to), one order, a first order, and it expires.
// Optionally emails it to them.
export const adminCreateWelcomeCode = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      email: z.string().trim().email().max(320),
      name: z.string().trim().max(120).optional(),
      percentOff: z.number().min(1).max(50).optional(),
      validDays: z.number().int().min(1).max(365).optional(),
      note: z.string().max(500).optional(),
      sendEmail: z.boolean().optional(),
    }),
  )
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    const email = data.email.trim().toLowerCase()
    const [prior] = await db
      .select({ id: orders.id })
      .from(orders)
      .where(and(sql`lower(${orders.email}) = ${email}`, eq(orders.paymentStatus, 'paid')))
      .limit(1)
    if (prior) throw new Error('That email has already ordered, so a first-order code would not work for them.')
    const [open] = await db
      .select({ code: referralCodes.code })
      .from(referralCodes)
      .where(and(eq(referralCodes.kind, 'welcome'), eq(referralCodes.active, true), sql`lower(${referralCodes.restrictedEmail}) = ${email}`))
      .limit(1)
    if (open) throw new Error(`That email already has welcome code ${open.code}. Turn it off first to issue a new one.`)

    let code = ''
    for (let attempt = 0; attempt < 5 && !code; attempt++) {
      const candidate = welcomeCodeFrom(crypto.getRandomValues(new Uint8Array(5)))
      const [taken] = await db.select({ id: referralCodes.id }).from(referralCodes).where(eq(referralCodes.code, candidate)).limit(1)
      if (!taken) code = candidate
    }
    if (!code) throw new Error('Could not make a code. Try again.')

    const percentOff = data.percentOff ?? 5
    const validDays = data.validDays ?? 30
    const expiresAt = new Date(Date.now() + validDays * 24 * 60 * 60 * 1000)
    const name = data.name?.trim() || null
    await db.insert(referralCodes).values({
      code,
      ownerName: name || email,
      ownerEmail: null,
      percentOff,
      note: data.note?.trim() || null,
      kind: 'welcome',
      restrictedEmail: email,
      maxUses: 1,
      firstOrderOnly: true,
      expiresAt,
      requireAccount: true,
    })

    let emailStatus: 'sent' | 'failed' | 'skipped' | 'not_requested' = 'not_requested'
    let emailError: string | undefined
    if (data.sendEmail) {
      const result = await sendWelcomeCodeEmail({ email, firstName: name ? name.split(/\s+/)[0] : null, code, percentOff, expiresAt })
      emailStatus = result.status
      if (result.status === 'failed') emailError = result.error
    }
    return { ok: true, code, expiresAt: expiresAt.toISOString(), emailStatus, emailError }
  })

export const adminCreateReferralCode = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      code: z.string().max(40),
      ownerName: z.string().trim().min(1).max(120),
      ownerEmail: z.string().trim().max(320).optional(),
      percentOff: z.number().min(1).max(50).optional(),
      note: z.string().max(500).optional(),
    }),
  )
  .handler(async ({ data }) => {
    await assertAdmin()
    const code = normalizeReferralCode(data.code)
    if (code.length < 3) throw new Error('Codes need at least 3 letters or numbers.')
    const email = data.ownerEmail?.trim() || null
    if (email && !z.string().email().safeParse(email).success) throw new Error('That email address doesn’t look right.')
    const db = getDb()
    const [existing] = await db.select({ id: referralCodes.id }).from(referralCodes).where(eq(referralCodes.code, code)).limit(1)
    if (existing) throw new Error(`${code} is already taken. Pick another code.`)
    await db.insert(referralCodes).values({
      code,
      ownerName: data.ownerName,
      ownerEmail: email,
      percentOff: data.percentOff ?? 5,
      note: data.note?.trim() || null,
    })
    return { ok: true, code }
  })

export const adminSetReferralCodeActive = createServerFn({ method: 'POST' })
  .validator(z.object({ id: z.string().uuid(), active: z.boolean() }))
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    await db.update(referralCodes).set({ active: data.active }).where(eq(referralCodes.id, data.id))
    return { ok: true }
  })
