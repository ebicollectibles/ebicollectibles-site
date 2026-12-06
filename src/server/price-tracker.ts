import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { and, asc, desc, eq, gte, inArray, ne, sql } from 'drizzle-orm'
import { getDb } from '~/lib/db/client'
import { marketplaceOrderItems, marketplaceOrders, orderItems, orders, priceLatestChecks, priceListingsSeen, priceSnapshots, priceWatchItems, products } from '~/lib/db/schema'
import { assertAdmin } from './admin-auth'
import { overlaySquareData } from './square'
import { ALGO_VERSION, ebayItemNumber, getEbayRateLimits, leaveOutReason, missingReason, isEbayConfigured, searchEbayActive, type EbayRateLimit, type EbaySnapshot, type GoneListing } from './ebay'

// Internal price tracker (/admin/price-tracker), phase 1.
// Our own numbers come from Neon (site + marketplace orders) and Square
// (live price/stock). eBay asking prices are looked up live per click and
// never stored (see ebay.ts for the license note).

export const TRACKER_CATEGORY = 'Chinese Pokémon Products'

export interface TrackerSales {
  qty30: number
  qty90: number
  qtyAll: number
  avgPrice90: number | null
  lastSoldAt: string | null
}

export interface TrackerRow {
  id: string
  name: string
  subcategory: string
  img: string | null
  price: number
  stock: number
  published: boolean
  sales: TrackerSales
}

const emptySales = (): TrackerSales => ({ qty30: 0, qty90: 0, qtyAll: 0, avgPrice90: null, lastSoldAt: null })

export const adminPriceTrackerData = createServerFn({ method: 'GET' }).handler(async () => {
  await assertAdmin()
  const db = getDb()

  const rows = await db
    .select({
      id: products.id,
      name: products.name,
      subcategory: products.subcategory,
      img: products.img,
      price: products.price,
      stock: products.stock,
      published: products.published,
      squareVariationId: products.squareVariationId,
    })
    .from(products)
    .where(eq(products.category, TRACKER_CATEGORY))
    .orderBy(asc(products.subcategory), asc(products.name))

  const now = Date.now()
  const d30 = new Date(now - 30 * 864e5)
  const d90 = new Date(now - 90 * 864e5)

  // Site orders: paid and not cancelled.
  const siteSales = await db
    .select({
      productId: orderItems.productId,
      qty30: sql<number>`coalesce(sum(case when ${orders.createdAt} >= ${d30} then ${orderItems.qty} end), 0)::int`,
      qty90: sql<number>`coalesce(sum(case when ${orders.createdAt} >= ${d90} then ${orderItems.qty} end), 0)::int`,
      qtyAll: sql<number>`coalesce(sum(${orderItems.qty}), 0)::int`,
      rev90: sql<number>`coalesce(sum(case when ${orders.createdAt} >= ${d90} and ${orderItems.unitPrice} > 0 then ${orderItems.unitPrice} * ${orderItems.qty} end), 0)::float`,
      paidQty90: sql<number>`coalesce(sum(case when ${orders.createdAt} >= ${d90} and ${orderItems.unitPrice} > 0 then ${orderItems.qty} end), 0)::int`,
      lastSoldAt: sql<string | null>`max(${orders.createdAt})::text`,
    })
    .from(orderItems)
    .innerJoin(orders, eq(orders.id, orderItems.orderId))
    .where(and(eq(orders.paymentStatus, 'paid'), ne(orders.fulfillmentStatus, 'cancelled')))
    .groupBy(orderItems.productId)

  // Marketplace orders (DropNotify etc.), matched by Square variation id.
  const marketSales = await db
    .select({
      variationId: marketplaceOrderItems.squareCatalogObjectId,
      qty30: sql<number>`coalesce(sum(case when ${marketplaceOrders.placedAt} >= ${d30} then ${marketplaceOrderItems.qty} end), 0)::int`,
      qty90: sql<number>`coalesce(sum(case when ${marketplaceOrders.placedAt} >= ${d90} then ${marketplaceOrderItems.qty} end), 0)::int`,
      qtyAll: sql<number>`coalesce(sum(${marketplaceOrderItems.qty}), 0)::int`,
      rev90: sql<number>`coalesce(sum(case when ${marketplaceOrders.placedAt} >= ${d90} and ${marketplaceOrderItems.unitPrice} > 0 then ${marketplaceOrderItems.unitPrice} * ${marketplaceOrderItems.qty} end), 0)::float`,
      paidQty90: sql<number>`coalesce(sum(case when ${marketplaceOrders.placedAt} >= ${d90} and ${marketplaceOrderItems.unitPrice} > 0 then ${marketplaceOrderItems.qty} end), 0)::int`,
      lastSoldAt: sql<string | null>`max(${marketplaceOrders.placedAt})::text`,
    })
    .from(marketplaceOrderItems)
    .innerJoin(marketplaceOrders, eq(marketplaceOrders.id, marketplaceOrderItems.marketplaceOrderId))
    .where(gte(marketplaceOrders.placedAt, new Date('2000-01-01')))
    .groupBy(marketplaceOrderItems.squareCatalogObjectId)

  type Agg = { qty30: number; qty90: number; qtyAll: number; rev90: number; paidQty90: number; lastSoldAt: string | null }
  const siteById = new Map<string, Agg>(siteSales.map((s) => [s.productId, s]))
  const marketByVar = new Map<string, Agg>(marketSales.filter((m) => m.variationId).map((m) => [m.variationId as string, m]))

  const withSquare = await overlaySquareData(rows.map((r) => ({ ...r, price: Number(r.price), stock: r.stock })))

  const result: TrackerRow[] = withSquare.map((r) => {
    const parts = [siteById.get(r.id), r.squareVariationId ? marketByVar.get(r.squareVariationId) : undefined].filter(
      (x): x is Agg => !!x,
    )
    const sales = emptySales()
    let rev90 = 0
    let paidQty90 = 0
    for (const p of parts) {
      sales.qty30 += p.qty30
      sales.qty90 += p.qty90
      sales.qtyAll += p.qtyAll
      rev90 += p.rev90
      paidQty90 += p.paidQty90
      if (p.lastSoldAt && (!sales.lastSoldAt || p.lastSoldAt > sales.lastSoldAt)) sales.lastSoldAt = p.lastSoldAt
    }
    sales.avgPrice90 = paidQty90 > 0 ? Math.round((rev90 / paidQty90) * 100) / 100 : null
    return {
      id: r.id,
      name: r.name,
      subcategory: r.subcategory,
      img: r.img,
      price: r.price,
      stock: r.stock,
      published: r.published,
      sales,
    }
  })

  return { rows: result, ebayConfigured: isEbayConfigured() }
})

export const adminEbayLookup = createServerFn({ method: 'POST' })
  .validator(z.object({ query: z.string().trim().min(3).max(200), excludeWords: z.array(z.string().max(40)).max(20).default([]), newOnly: z.boolean().default(true) }))
  .handler(async ({ data }): Promise<{ ok: true; snapshot: EbaySnapshot } | { ok: false; error: string }> => {
    await assertAdmin()
    if (!isEbayConfigured()) return { ok: false, error: 'eBay API keys are not set yet (EBAY_CLIENT_ID / EBAY_CLIENT_SECRET).' }
    try {
      return { ok: true, snapshot: await searchEbayActive(data.query, { excludeWords: data.excludeWords, newOnly: data.newOnly }) }
    } catch (err) {
      console.error('eBay lookup failed:', err)
      return { ok: false, error: err instanceof Error ? err.message : 'eBay lookup failed.' }
    }
  })

// --- Watchlist (price_watch_items) ---

// Market price for a watch item is worked out from the first this-many
// qualifying listings in eBay's Best Match order (see summarizeShopperView).
const WATCH_TOP_N = 20

const splitWords = (s: string) => s.split(',').map((w) => w.trim()).filter(Boolean)

export const adminListWatchItems = createServerFn({ method: 'GET' }).handler(async () => {
  await assertAdmin()
  const [items, prices, feed] = await Promise.all([
    getDb().select().from(priceWatchItems).orderBy(asc(priceWatchItems.createdAt)),
    latestPrices(),
    marketFeed(false),
  ])
  return { items, prices, feed }
})

const watchItemInput = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1).max(120),
  setName: z.string().trim().max(120).default(''),
  kind: z.enum(['card', 'sealed']).default('card'),
  query: z.string().trim().min(3).max(200),
  requiredWords: z.string().max(400).default(''),
  excludeWords: z.string().max(600).default(''),
  active: z.boolean().default(true),
})

export const adminSaveWatchItem = createServerFn({ method: 'POST' })
  .validator(watchItemInput)
  .handler(async ({ data }) => {
    await assertAdmin()
    const db = getDb()
    const values = {
      name: data.name,
      setName: data.setName || null,
      kind: data.kind,
      query: data.query,
      requiredWords: data.requiredWords,
      excludeWords: data.excludeWords,
      active: data.active,
    }
    if (data.id) {
      await db.update(priceWatchItems).set({ ...values, updatedAt: new Date() }).where(eq(priceWatchItems.id, data.id))
      return { id: data.id }
    }
    const [row] = await db.insert(priceWatchItems).values(values).returning({ id: priceWatchItems.id })
    return { id: row.id }
  })

export const adminDeleteWatchItem = createServerFn({ method: 'POST' })
  .validator(z.object({ id: z.string().uuid() }))
  .handler(async ({ data }) => {
    await assertAdmin()
    await getDb().delete(priceWatchItems).where(eq(priceWatchItems.id, data.id))
    return { ok: true }
  })

// --- eBay checks for watch items ---
// The home page reads prices we have already worked out and saved
// (price_snapshots), so opening it does not call eBay. A card is re-checked
// on eBay only when its saved price is older than STORE_EVERY_MS, or when
// someone opens that card to see the listings behind it. What is saved is
// our own summary numbers only (market, range, counts): never listings,
// titles, photos or sellers. Full results are held in memory for a few
// minutes for the card page and are not written anywhere.

const CACHE_MS = 15 * 60 * 1000
export const STORE_EVERY_MS = 12 * 60 * 60 * 1000
const checkCache = new Map<string, { at: number; snapshot: EbaySnapshot }>()

export interface StoredPrice {
  market: number | null
  // The market price at the check before this one, for the up/down arrow.
  prevMarket: number | null
  lowest: number | null
  p25: number | null
  p75: number | null
  nClean: number
  level: 'high' | 'medium' | 'low'
  takenAt: string
}

// Same read-out the page shows: enough listings, and do they agree.
const levelOf = (s: EbaySnapshot): StoredPrice['level'] => (s.nClean < 5 ? 'low' : s.nClean >= 10 && s.spread !== 'wide' ? 'high' : 'medium')

// The newest saved price for every item, with the one before it.
async function latestPrices(): Promise<Record<string, StoredPrice>> {
  const rows = await getDb()
    .select()
    .from(priceSnapshots)
    .where(and(eq(priceSnapshots.source, 'asking'), gte(priceSnapshots.takenAt, new Date(Date.now() - 30 * 864e5))))
    .orderBy(desc(priceSnapshots.takenAt))
  const out: Record<string, StoredPrice> = {}
  const gotPrev = new Set<string>()
  for (const r of rows) {
    const have = out[r.watchItemId]
    if (have) {
      if (!gotPrev.has(r.watchItemId)) {
        have.prevMarket = r.market
        gotPrev.add(r.watchItemId)
      }
      continue
    }
    out[r.watchItemId] = {
      market: r.market,
      prevMarket: null,
      lowest: r.floor,
      p25: r.p25,
      p75: r.p75,
      nClean: r.nClean,
      level: r.confidence === 'high' || r.confidence === 'medium' ? r.confidence : 'low',
      takenAt: r.takenAt.toISOString(),
    }
  }
  // A stored check newer than the last saved price point wins, so a re-check
  // (a rule change, an admin refresh) shows on the home page straight away.
  try {
    const num = (v: string | null) => (v === null || v === '' ? null : Number(v))
    const checks = await getDb()
      .select({
        id: priceLatestChecks.watchItemId,
        at: priceLatestChecks.checkedAt,
        market: sql<string | null>`${priceLatestChecks.snapshot}->>'market'`,
        lowest: sql<string | null>`${priceLatestChecks.snapshot}->>'lowest'`,
        p25: sql<string | null>`${priceLatestChecks.snapshot}->>'p25'`,
        p75: sql<string | null>`${priceLatestChecks.snapshot}->>'p75'`,
        nClean: sql<string | null>`${priceLatestChecks.snapshot}->>'nClean'`,
        spread: sql<string | null>`${priceLatestChecks.snapshot}->>'spread'`,
      })
      .from(priceLatestChecks)
    for (const c of checks) {
      const have = out[c.id]
      if (have && new Date(have.takenAt).getTime() >= c.at.getTime()) continue
      const n = num(c.nClean) ?? 0
      const market = num(c.market)
      out[c.id] = {
        market,
        // Keep the comparison point: the saved price if it differs, else the one before it.
        prevMarket: have ? (have.market !== market ? have.market : have.prevMarket) : null,
        lowest: num(c.lowest),
        p25: num(c.p25),
        p75: num(c.p75),
        nClean: n,
        level: n < 5 ? 'low' : n >= 10 && c.spread !== 'wide' ? 'high' : 'medium',
        takenAt: c.at.toISOString(),
      }
    }
  } catch (err) {
    console.error('Reading stored checks for prices failed:', err)
  }
  return out
}

// --- Market activity for the landing page ---
// Built only from our own listing memory (price_listings_seen): which
// listings showed up, changed price or went, and when. No eBay call.

export interface MarketEvent {
  itemNumber: string
  watchItemId: string
  // new: first met after the card's first check. listed: on eBay when we
  // started watching. drop / rise: price moved.
  kind: 'new' | 'listed' | 'drop' | 'rise'
  price: number | null
  shipping: number | null
  total: number
  prevTotal: number | null
  at: string
  // From the stored latest check, when the listing was among the counted ones.
  imageUrl?: string | null
  title?: string
  country?: string | null
  bestOffer?: boolean
}
export interface MarketFeed {
  events: MarketEvent[]
  // Listings counted at each card's latest check.
  live: number
  // When this feed was built, so the page words times the same on the server and in the browser.
  generatedAt: string
  // When the most recent card check happened.
  lastCheckedAt: string | null
  newToday: number
  changedThisWeek: number
  goneThisWeek: number
}

const hashOf = (s: string) => {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0
  return h
}

export function buildMarketFeed(
  rows: Array<typeof priceListingsSeen.$inferSelect>,
  nowMs: number,
  limit = 150,
): MarketFeed {
  const firstCheck = new Map<string, number>()
  const latestCheck = new Map<string, number>()
  for (const r of rows) {
    const f = r.firstSeenAt.getTime()
    const l = r.lastSeenAt.getTime()
    if (f < (firstCheck.get(r.watchItemId) ?? Infinity)) firstCheck.set(r.watchItemId, f)
    if (l > (latestCheck.get(r.watchItemId) ?? 0)) latestCheck.set(r.watchItemId, l)
  }
  const WEEK = 7 * 864e5
  const events: MarketEvent[] = []
  let live = 0
  let newToday = 0
  let changedThisWeek = 0
  let goneThisWeek = 0
  for (const r of rows) {
    const first = r.firstSeenAt.getTime()
    const last = r.lastSeenAt.getTime()
    const isGone = last < (latestCheck.get(r.watchItemId) ?? 0) - 5 * 60000
    // Listings met within a few minutes of the card's very first check were already there.
    const wasThere = first <= (firstCheck.get(r.watchItemId) ?? 0) + 10 * 60000
    const changed = r.priceChangedAt && r.prevTotal !== null && r.prevTotal !== r.lastTotal && nowMs - r.priceChangedAt.getTime() < WEEK
    if (!isGone) live++
    if (!isGone && !wasThere && nowMs - first < 864e5) newToday++
    if (changed) changedThisWeek++
    if (isGone && nowMs - last < WEEK) goneThisWeek++
    if (nowMs - last > 2 * WEEK) continue
    const base = { itemNumber: r.ebayItemId, watchItemId: r.watchItemId, price: r.lastPrice, shipping: r.lastShipping, total: r.lastTotal }
    // Gone listings stay in our records as a background data point; they are not shown.
    if (isGone) continue
    if (changed && r.priceChangedAt)
      events.push({ ...base, kind: r.lastTotal < (r.prevTotal as number) ? 'drop' : 'rise', prevTotal: r.prevTotal, at: r.priceChangedAt.toISOString() })
    else events.push({ ...base, kind: wasThere ? 'listed' : 'new', prevTotal: null, at: r.firstSeenAt.toISOString() })
  }
  // Newest first. Within the same hour the cards are mixed, so one card's
  // batch of listings does not fill the board.
  const HOUR = 3600e3
  events.sort((a, b) => {
    const ha = Math.floor(new Date(a.at).getTime() / HOUR)
    const hb = Math.floor(new Date(b.at).getTime() / HOUR)
    if (ha !== hb) return hb - ha
    const news = (e: MarketEvent) => (e.kind === 'listed' ? 1 : 0)
    return news(a) - news(b) || hashOf(a.itemNumber) - hashOf(b.itemNumber)
  })
  const latest = Math.max(0, ...latestCheck.values())
  return { events: events.slice(0, limit), live, generatedAt: new Date(nowMs).toISOString(), lastCheckedAt: latest ? new Date(latest).toISOString() : null, newToday, changedThisWeek, goneThisWeek }
}

async function marketFeed(activeOnly: boolean): Promise<MarketFeed> {
  try {
    const db = getDb()
    const since = new Date(Date.now() - 21 * 864e5)
    const rows = activeOnly
      ? (
          await db
            .select({ s: priceListingsSeen })
            .from(priceListingsSeen)
            .innerJoin(priceWatchItems, eq(priceWatchItems.id, priceListingsSeen.watchItemId))
            .where(and(eq(priceWatchItems.active, true), gte(priceListingsSeen.lastSeenAt, since)))
        ).map((r) => r.s)
      : await db.select().from(priceListingsSeen).where(gte(priceListingsSeen.lastSeenAt, since))
    const feed = buildMarketFeed(rows, Date.now())
    // Dress each listing with its photo, title and seller country from the stored checks.
    try {
      const checks = await db.select().from(priceLatestChecks)
      const byNumber = new Map<string, EbaySnapshot['listings'][number]>()
      for (const c of checks) {
        for (const l of (c.snapshot as EbaySnapshot).listings ?? []) {
          const n = ebayItemNumber(l.itemId) ?? ebayItemNumber(l.url)
          if (n) byNumber.set(`${c.watchItemId}:${n}`, l)
        }
      }
      for (const e of feed.events) {
        const l = byNumber.get(`${e.watchItemId}:${e.itemNumber}`)
        if (l) Object.assign(e, { imageUrl: l.imageUrl, title: l.title, country: l.country, bestOffer: l.bestOffer })
      }
    } catch (err) {
      console.error('Feed photos failed:', err)
    }
    return feed
  } catch (err) {
    console.error('Market feed failed:', err)
    return { events: [], live: 0, generatedAt: new Date().toISOString(), lastCheckedAt: null, newToday: 0, changedThisWeek: 0, goneThisWeek: 0 }
  }
}

// Saves a price point unless one was saved for this item recently, so the
// history gets about two points a day however often the card is opened.
async function savePricePoint(id: string, s: EbaySnapshot): Promise<void> {
  const db = getDb()
  const since = new Date(Date.now() - STORE_EVERY_MS)
  const [recent] = await db
    .select({ id: priceSnapshots.id })
    .from(priceSnapshots)
    .where(and(eq(priceSnapshots.watchItemId, id), gte(priceSnapshots.takenAt, since)))
    .limit(1)
  if (recent) return
  await db.insert(priceSnapshots).values({
    watchItemId: id,
    source: 'asking',
    algoVersion: s.algoVersion,
    nRaw: s.nRaw,
    nClean: s.nClean,
    floor: s.lowest,
    market: s.market,
    p25: s.p25,
    p75: s.p75,
    confidence: levelOf(s),
  })
}

// --- Listing memory: context for a live check ---
// Each counted listing's eBay item number is remembered with when we first
// and last saw it and at what total. A later check uses that to say which
// listings are new, which changed price, and which have gone.

const GONE_WINDOW_MS = 14 * 864e5
const round2 = (n: number) => Math.round(n * 100) / 100

async function addListingContext(watchItemId: string, snapshot: EbaySnapshot): Promise<EbaySnapshot> {
  const db = getDb()
  const now = new Date()
  const prior = await db.select().from(priceListingsSeen).where(eq(priceListingsSeen.watchItemId, watchItemId))
  const byId = new Map(prior.map((r) => [r.ebayItemId, r]))
  const hasHistory = prior.length > 0

  const listings = snapshot.listings.map((l) => {
    const num = ebayItemNumber(l.itemId) ?? ebayItemNumber(l.url)
    const was = num ? byId.get(num) : undefined
    if (!was) return { ...l, isNew: hasHistory, firstSeenAt: now.toISOString(), prevTotal: null, priceChangedAt: null }
    const changedNow = round2(was.lastTotal) !== round2(l.total)
    return {
      ...l,
      isNew: false,
      firstSeenAt: was.firstSeenAt.toISOString(),
      prevTotal: changedNow ? was.lastTotal : was.prevTotal,
      priceChangedAt: changedNow ? now.toISOString() : (was.priceChangedAt?.toISOString() ?? null),
    }
  })

  // Everything eBay returned this time, counted or skipped.
  const present = new Set<string>()
  for (const l of snapshot.listings) {
    const n = ebayItemNumber(l.itemId) ?? ebayItemNumber(l.url)
    if (n) present.add(n)
  }
  for (const sk of snapshot.skipped) {
    const n = ebayItemNumber(sk.url)
    if (n) present.add(n)
  }
  const gone: GoneListing[] = prior
    .filter((r) => !present.has(r.ebayItemId) && now.getTime() - r.lastSeenAt.getTime() < GONE_WINDOW_MS)
    .sort((a, b) => b.lastSeenAt.getTime() - a.lastSeenAt.getTime())
    .slice(0, 15)
    .map((r) => ({
      itemId: r.ebayItemId,
      url: `https://www.ebay.com/itm/${r.ebayItemId}`,
      lastTotal: r.lastTotal,
      firstSeenAt: r.firstSeenAt.toISOString(),
      lastSeenAt: r.lastSeenAt.toISOString(),
    }))

  const rows = snapshot.listings
    .map((l) => ({ num: ebayItemNumber(l.itemId) ?? ebayItemNumber(l.url), total: l.total, price: l.price, shipping: l.shipping }))
    .filter((r): r is { num: string; total: number; price: number; shipping: number | null } => !!r.num)
  if (rows.length > 0) {
    await db
      .insert(priceListingsSeen)
      .values(rows.map((r) => ({ watchItemId, ebayItemId: r.num, firstSeenAt: now, lastSeenAt: now, firstTotal: r.total, lastTotal: r.total, firstPrice: r.price, firstShipping: r.shipping, lastPrice: r.price, lastShipping: r.shipping })))
      .onConflictDoUpdate({
        target: [priceListingsSeen.watchItemId, priceListingsSeen.ebayItemId],
        set: {
          lastSeenAt: now,
          // SET expressions read the row as it was before this update.
          prevTotal: sql`case when price_listings_seen.last_total <> excluded.last_total then price_listings_seen.last_total else price_listings_seen.prev_total end`,
          priceChangedAt: sql`case when price_listings_seen.last_total <> excluded.last_total then excluded.last_seen_at else price_listings_seen.price_changed_at end`,
          lastTotal: sql`excluded.last_total`,
          lastPrice: sql`excluded.last_price`,
          lastShipping: sql`excluded.last_shipping`,
          // Rows saved before these columns existed pick up their first values now.
          firstPrice: sql`coalesce(price_listings_seen.first_price, excluded.first_price)`,
          firstShipping: sql`coalesce(price_listings_seen.first_shipping, excluded.first_shipping)`,
          timesSeen: sql`price_listings_seen.times_seen + 1`,
        },
      })
  }
  // A remembered listing that eBay still returns, but that is not among the
  // counted ones this time, is still on eBay: keep it from reading as gone.
  const counted = new Set(rows.map((r) => r.num))
  const stillThere = prior.filter((r) => present.has(r.ebayItemId) && !counted.has(r.ebayItemId)).map((r) => r.ebayItemId)
  if (stillThere.length > 0) {
    await db
      .update(priceListingsSeen)
      .set({ lastSeenAt: now })
      .where(and(eq(priceListingsSeen.watchItemId, watchItemId), inArray(priceListingsSeen.ebayItemId, stillThere)))
  }
  // `gone` is worked out and kept in the table's history, but not sent to the page for now.
  void gone
  return { ...snapshot, listings }
}

type CheckResult = { ok: true; snapshot: EbaySnapshot } | { ok: false; error: string }
const checkInput = z.object({ id: z.string().uuid(), summary: z.boolean().default(false), fresh: z.boolean().default(false) })

// The home grid only needs the numbers, not every listing.
const numbersOnly = (s: EbaySnapshot): EbaySnapshot => ({ ...s, listings: [], skipped: [], gone: [] })

// Checks stored before the reasons were reworded still say `Title has "x"`;
// reword them on the way out so the page reads the same for every card.
function withPlainReasons(s: EbaySnapshot): EbaySnapshot {
  return {
    ...s,
    skipped: (s.skipped ?? []).map((k) => {
      const has = k.reason.match(/^Title has "(.+)"$/)
      if (has) return { ...k, reason: leaveOutReason(has[1]) }
      const miss = k.reason.match(/^Title is missing "(.+)"$/)
      if (miss) {
        const alts = miss[1].split('" or "')
        return { ...k, reason: missingReason(alts.join('|'), alts.some((a) => /^(gem|cbb)/i.test(a)) ? 1 : 0) }
      }
      return k
    }),
  }
}

// The stored copy of an item's latest check, or null. Never calls eBay.
async function readLatest(id: string): Promise<{ at: number; snapshot: EbaySnapshot } | null> {
  try {
    const [row] = await getDb().select().from(priceLatestChecks).where(eq(priceLatestChecks.watchItemId, id)).limit(1)
    return row ? { at: row.checkedAt.getTime(), snapshot: withPlainReasons(row.snapshot as EbaySnapshot) } : null
  } catch (err) {
    console.error('Reading latest check failed:', err)
    return null
  }
}

async function saveLatest(id: string, snapshot: EbaySnapshot): Promise<void> {
  const now = new Date()
  await getDb()
    .insert(priceLatestChecks)
    .values({ watchItemId: id, checkedAt: now, snapshot })
    .onConflictDoUpdate({ target: priceLatestChecks.watchItemId, set: { checkedAt: now, snapshot } })
}

// Runs one eBay check for an item and stores the result. Only the schedule
// (handlePriceTrackerTick) and the admin Refresh button reach this.
async function pullItem(id: string, activeOnly: boolean): Promise<EbaySnapshot | null> {
  const [item] = await getDb()
    .select()
    .from(priceWatchItems)
    .where(activeOnly ? and(eq(priceWatchItems.id, id), eq(priceWatchItems.active, true)) : eq(priceWatchItems.id, id))
    .limit(1)
  if (!item) return null
  const pulled = await searchEbayActive(item.query, {
    excludeWords: splitWords(item.excludeWords),
    requiredWords: splitWords(item.requiredWords),
    newOnly: item.kind === 'sealed',
    topN: WATCH_TOP_N,
  })
  // The price never depends on the listing memory: if it fails, carry on without context.
  const snapshot = await addListingContext(id, pulled).catch((err) => {
    console.error('Listing context failed:', err)
    return pulled
  })
  checkCache.set(id, { at: Date.now(), snapshot })
  await saveLatest(id, snapshot).catch((err) => console.error('Saving latest check failed:', err))
  await savePricePoint(id, snapshot).catch((err) => console.error('Saving price point failed:', err))
  return snapshot
}

// Admin view: the stored check when it is recent enough, else a live one.
async function checkItem(id: string, opts: { fresh: boolean; activeOnly: boolean }): Promise<EbaySnapshot | null> {
  if (!opts.fresh) {
    const hit = checkCache.get(id)
    if (hit && Date.now() - hit.at < CACHE_MS) return hit.snapshot
    const latest = await readLatest(id)
    if (latest && Date.now() - latest.at < STORE_EVERY_MS) return latest.snapshot
  }
  return pullItem(id, opts.activeOnly)
}

export const adminCheckWatchItem = createServerFn({ method: 'POST' })
  .validator(checkInput)
  .handler(async ({ data }): Promise<CheckResult> => {
    await assertAdmin()
    if (!isEbayConfigured()) return { ok: false, error: 'eBay API keys are not set yet (EBAY_CLIENT_ID / EBAY_CLIENT_SECRET).' }
    try {
      const snapshot = await checkItem(data.id, { fresh: data.fresh, activeOnly: false })
      if (!snapshot) return { ok: false, error: 'Watch item not found.' }
      return { ok: true, snapshot: data.summary ? numbersOnly(snapshot) : snapshot }
    } catch (err) {
      console.error('eBay watch item check failed:', err)
      return { ok: false, error: err instanceof Error ? err.message : 'eBay lookup failed.' }
    }
  })

// --- Unlisted read-only view (/price-tracker) ---
// Anyone with the link can look, nobody can change anything or force a
// fresh eBay call.

export const publicListWatchItems = createServerFn({ method: 'GET' }).handler(async () => {
  const [items, prices, feed] = await Promise.all([
    getDb().select().from(priceWatchItems).where(eq(priceWatchItems.active, true)).orderBy(asc(priceWatchItems.createdAt)),
    latestPrices(),
    marketFeed(true),
  ])
  return { items, prices, feed, ebayConfigured: isEbayConfigured() }
})

// Reads the stored check for a card. A visitor can never cause an eBay call.
export const publicCheckWatchItem = createServerFn({ method: 'POST' })
  .validator(checkInput)
  .handler(async ({ data }): Promise<CheckResult> => {
    const [item] = await getDb()
      .select({ id: priceWatchItems.id })
      .from(priceWatchItems)
      .where(and(eq(priceWatchItems.id, data.id), eq(priceWatchItems.active, true)))
      .limit(1)
    if (!item) return { ok: false, error: 'Item not found.' }
    const latest = await readLatest(data.id)
    if (!latest) return { ok: false, error: 'The listings behind this price show here after the next scheduled check.' }
    return { ok: true, snapshot: data.summary ? numbersOnly(latest.snapshot) : latest.snapshot }
  })

// --- The schedule ---
// POST /api/price-tracker/tick checks at most one card: the one whose data
// is oldest, and only if it is older than STORE_EVERY_MS. A scheduled job
// calls it until nothing is stale. Calling it more often does nothing, so
// it cannot be used to run up eBay calls.
export async function handlePriceTrackerTick(request: Request): Promise<Response> {
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } })
  if (request.method !== 'POST') return json({ error: 'POST only' }, 405)
  if (!isEbayConfigured()) return json({ done: true, reason: 'eBay keys are not set' })
  try {
    const db = getDb()
    const [items, prices] = await Promise.all([
      db.select({ id: priceWatchItems.id, name: priceWatchItems.name }).from(priceWatchItems).where(eq(priceWatchItems.active, true)),
      latestPrices(),
    ])
    // When the stored-check table is readable, an item with no stored check is stale too.
    let stored: Map<string, number> | null = null
    try {
      const rows = await db
        .select({ id: priceLatestChecks.watchItemId, at: priceLatestChecks.checkedAt, algo: sql<string | null>`${priceLatestChecks.snapshot}->>'algoVersion'` })
        .from(priceLatestChecks)
      // A check made under older pricing rules counts as never made, so a rule change reaches every card on the next run.
      stored = new Map(rows.map((r) => [r.id, r.algo === ALGO_VERSION ? r.at.getTime() : 0]))
    } catch {
      stored = null
    }
    const ageOf = (id: string) => {
      const priceAt = prices[id] ? new Date(prices[id].takenAt).getTime() : 0
      const storedAt = stored ? (stored.get(id) ?? 0) : priceAt
      return Date.now() - Math.min(priceAt, storedAt)
    }
    const stale = items.filter((i) => ageOf(i.id) > STORE_EVERY_MS).sort((a, b) => ageOf(b.id) - ageOf(a.id))
    if (stale.length === 0) return json({ done: true, checked: null, remaining: 0 })
    await pullItem(stale[0].id, true)
    return json({ done: stale.length === 1, checked: stale[0].name, remaining: stale.length - 1 })
  } catch (err) {
    console.error('Price tracker tick failed:', err)
    return json({ done: true, error: err instanceof Error ? err.message.slice(0, 200) : 'failed' }, 500)
  }
}

// How many eBay calls are used today, straight from eBay. Admin only.
export const adminEbayUsage = createServerFn({ method: 'GET' }).handler(
  async (): Promise<{ ok: true; limits: EbayRateLimit[] } | { ok: false; error: string }> => {
    await assertAdmin()
    if (!isEbayConfigured()) return { ok: false, error: 'eBay API keys are not set yet.' }
    try {
      return { ok: true, limits: await getEbayRateLimits() }
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Could not read eBay usage.' }
    }
  },
)
