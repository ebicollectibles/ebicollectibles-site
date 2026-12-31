import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import type { TrafficSource } from '~/lib/traffic-source'

// Db/schema import is dynamic (not top-level) — same reasoning as
// customer-auth.ts/admin-auth.ts: keeps the Postgres driver out of the
// client bundle even though this only ever runs inside the handler body.

// Upserts a subscriber and logs a 'subscribed' event, but ONLY when this
// email actually transitions to subscribed — either it's brand new, or it
// was previously unsubscribed (a real resubscribe). If it's already
// currently subscribed, this is a silent no-op: no row change, no event,
// so submitting the form twice never looks like re-subscribing.
//
// Single atomic upsert (setWhere guards the conflict-update), safe even on
// the non-transactional neon-http driver — no separate select-then-branch
// needed, so no race between concurrent submissions either.
export async function upsertSubscriber(
  db: { insert: (table: any) => any },
  email: string,
  source: string,
  firstName?: string | null,
  // Tracked link the person arrived through, if any (lib/traffic-source.ts).
  traffic?: TrafficSource | null,
): Promise<boolean> {
  const { subscribers, subscriberEvents } = await import('~/lib/db/schema')
  const { sql } = await import('drizzle-orm')

  const [row] = await db
    .insert(subscribers)
    .values({ email, source, firstName: firstName || null })
    .onConflictDoUpdate({
      target: subscribers.email,
      // A resubscribe with no name (e.g. the homepage form, which never asks
      // for one) keeps whatever name is already on file instead of blanking
      // it out — only a resubscribe that actually supplies a name overwrites.
      set: { source, subscribedAt: sql`now()`, unsubscribedAt: null, firstName: sql`coalesce(excluded.first_name, ${subscribers.firstName})` },
      setWhere: sql`${subscribers.unsubscribedAt} is not null`,
    })
    .returning({ id: subscribers.id })

  if (row) {
    await db.insert(subscriberEvents).values({
      email,
      type: 'subscribed',
      source,
      utmSource: traffic?.source ?? null,
      utmMedium: traffic?.medium ?? null,
      utmCampaign: traffic?.campaign ?? null,
    })
  }
  // True when this call changed something: a new subscriber or a resubscribe.
  return !!row
}

// The visitor's saved tracked-link source, or null. Never throws: a missing
// or broken cookie just means no source, and the sign-up goes ahead.
async function readTrafficSource(): Promise<TrafficSource | null> {
  try {
    const { getCookie } = await import('@tanstack/react-start/server')
    const { TRAFFIC_SOURCE_COOKIE, decodeTrafficSource } = await import('~/lib/traffic-source')
    return decodeTrafficSource(getCookie(TRAFFIC_SOURCE_COOKIE))
  } catch {
    return null
  }
}

// The "Email me about new products and offers" box on the create-account
// form (routes/account/signup.tsx). Called once the new account is signed
// in, so it subscribes the account's own verified email and nothing else.
export const subscribeCurrentCustomer = createServerFn({ method: 'POST' }).handler(async () => {
  const { getCurrentCustomer } = await import('./customer-auth')
  const customer = await getCurrentCustomer()
  if (!customer) return { ok: false }
  const { getDb } = await import('~/lib/db/client')
  const firstName = customer.name?.trim().split(/\s+/)[0] || null
  await upsertSubscriber(getDb(), customer.email.trim().toLowerCase(), 'signup', firstName, await readTrafficSource())
  return { ok: true }
})

export const subscribeToNewsletter = createServerFn({ method: 'POST' })
  // `source` says which form the signup came from. Only the home page and
  // blog post forms ("blog-<name>") are accepted, so the field can't be
  // used to write arbitrary text into the subscriber list.
  .validator(
    z.object({
      email: z.string().trim().email(),
      source: z.string().regex(/^blog-[a-z0-9-]{1,48}$/).optional(),
      // The query string of the page the form is on. A tracked link lands
      // there with its UTM tags, so this credits the sign-up to that link
      // even when the visitor declined the cookie banner (no ebi_src cookie).
      // Read once at submit time, never stored on the device.
      pageSearch: z.string().max(500).optional(),
    }),
  )
  .handler(async ({ data }) => {
    const { getDb } = await import('~/lib/db/client')
    const db = getDb()
    const email = data.email.trim().toLowerCase()
    const { trafficSourceFromSearch } = await import('~/lib/traffic-source')
    const traffic = (await readTrafficSource()) ?? (data.pageSearch ? trafficSourceFromSearch(data.pageSearch) : null)
    const changed = await upsertSubscriber(db, email, data.source ?? 'homepage', null, traffic)
    // Someone already on the list who signs up on a blog post changes
    // nothing above, so their interest in that post would go unrecorded.
    // Log it once as a 'requested' event, which is what the admin page's
    // "Signups by page" list reads.
    if (!changed && data.source) {
      const { subscriberEvents } = await import('~/lib/db/schema')
      const { and, eq } = await import('drizzle-orm')
      const [seen] = await db
        .select({ id: subscriberEvents.id })
        .from(subscriberEvents)
        .where(and(eq(subscriberEvents.email, email), eq(subscriberEvents.source, data.source)))
        .limit(1)
      if (!seen)
        await db.insert(subscriberEvents).values({
          email,
          type: 'requested',
          source: data.source,
          utmSource: traffic?.source ?? null,
          utmMedium: traffic?.medium ?? null,
          utmCampaign: traffic?.campaign ?? null,
        })
    }
    return { ok: true }
  })

// Derives subscription status from the logged-in session's own account
// email — never from a client-supplied email — so a logged-in visitor can
// be shown "you're already on the list" as a real fact, not a guess. A
// logged-out visitor always gets loggedIn: false; the homepage form is the
// only thing they can go by, and it doesn't try to "remember" them.
export const getMySubscriptionStatus = createServerFn({ method: 'GET' }).handler(async () => {
  const { getCurrentUserId } = await import('./customer-auth')
  const userId = await getCurrentUserId()
  if (!userId) return { loggedIn: false, subscribed: false, email: null as string | null }

  const { getDb } = await import('~/lib/db/client')
  const { users, subscribers } = await import('~/lib/db/schema')
  const { and, eq, isNull } = await import('drizzle-orm')
  const db = getDb()

  const [user] = await db.select({ email: users.email }).from(users).where(eq(users.id, userId)).limit(1)
  if (!user) return { loggedIn: false, subscribed: false, email: null as string | null }

  const [sub] = await db
    .select({ id: subscribers.id })
    .from(subscribers)
    .where(and(eq(subscribers.email, user.email), isNull(subscribers.unsubscribedAt)))
    .limit(1)

  return { loggedIn: true, subscribed: !!sub, email: user.email }
})
