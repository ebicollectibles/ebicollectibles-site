import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { desc, eq, sql } from 'drizzle-orm'
import { getDb } from '~/lib/db/client'
import { orders, referralCodes } from '~/lib/db/schema'
import { normalizeReferralCode } from '~/lib/order-math'
import { assertAdmin } from './admin-auth'
import { REFERRAL_CODES_ENABLED } from '~/lib/feature-flags'

// Referral codes (see referralCodes in schema.ts): the owner makes one for a
// customer, who passes it to a friend for a percentage off the friend's
// merchandise subtotal. The cart and checkout pages only preview the
// discount; placeOrder looks the code up again here and works out the real
// amount, so nothing the browser sends is trusted.

export type ReferralLookup = { ok: true; code: string; percentOff: number } | { ok: false; error: string }

export async function lookupReferralCode(rawCode: string, email?: string | null): Promise<ReferralLookup> {
  if (!REFERRAL_CODES_ENABLED) return { ok: false, error: "Referral codes aren't available right now." }
  const code = normalizeReferralCode(rawCode)
  if (!code) return { ok: false, error: 'Enter a code.' }
  const db = getDb()
  const [row] = await db.select().from(referralCodes).where(eq(referralCodes.code, code)).limit(1)
  if (!row || !row.active) return { ok: false, error: "That code isn't valid." }
  // The customer a code was made for passes it on; it isn't for their own orders.
  if (email && row.ownerEmail && row.ownerEmail.trim().toLowerCase() === email.trim().toLowerCase()) {
    return { ok: false, error: 'This code is for sharing with a friend, so it can’t be used on your own order.' }
  }
  return { ok: true, code: row.code, percentOff: row.percentOff }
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
      uses: sql<number>`(select count(*)::int from ${orders} where ${orders.discountCode} = ${referralCodes.code} and ${orders.paymentStatus} in ('paid','test'))`,
      discountGiven: sql<number>`(select coalesce(sum(${orders.discountAmount}), 0)::float from ${orders} where ${orders.discountCode} = ${referralCodes.code} and ${orders.paymentStatus} in ('paid','test'))`,
    })
    .from(referralCodes)
    .orderBy(desc(referralCodes.createdAt))
  return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }))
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
