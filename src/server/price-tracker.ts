import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { and, asc, desc, eq, gte, ne, sql } from 'drizzle-orm'
import { getDb } from '~/lib/db/client'
import { marketplaceOrderItems, marketplaceOrders, orderItems, orders, priceSnapshots, priceWatchItems, products } from '~/lib/db/schema'
import { assertAdmin } from './admin-auth'
import { overlaySquareData } from './square'
import { getEbayRateLimits, isEbayConfigured, searchEbayActive, type EbayRateLimit, type EbaySnapshot } from './ebay'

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
  const [items, prices] = await Promise.all([getDb().select().from(priceWatchItems).orderBy(asc(priceWatchItems.createdAt)), latestPrices()])
  return { items, prices }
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
  lowest: number | null
  p25: number | null
  p75: number | null
  nClean: number
  level: 'high' | 'medium' | 'low'
  takenAt: string
}

// Same read-out the page shows: enough listings, and do they agree.
const levelOf = (s: EbaySnapshot): StoredPrice['level'] => (s.nClean < 5 ? 'low' : s.nClean >= 10 && s.spread !== 'wide' ? 'high' : 'medium')

// The newest saved price for every item.
async function latestPrices(): Promise<Record<string, StoredPrice>> {
  const rows = await getDb()
    .selectDistinctOn([priceSnapshots.watchItemId])
    .from(priceSnapshots)
    .where(eq(priceSnapshots.source, 'asking'))
    .orderBy(priceSnapshots.watchItemId, desc(priceSnapshots.takenAt))
  const out: Record<string, StoredPrice> = {}
  for (const r of rows) {
    out[r.watchItemId] = {
      market: r.market,
      lowest: r.floor,
      p25: r.p25,
      p75: r.p75,
      nClean: r.nClean,
      level: r.confidence === 'high' || r.confidence === 'medium' ? r.confidence : 'low',
      takenAt: r.takenAt.toISOString(),
    }
  }
  return out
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

type CheckResult = { ok: true; snapshot: EbaySnapshot } | { ok: false; error: string }
const checkInput = z.object({ id: z.string().uuid(), summary: z.boolean().default(false), fresh: z.boolean().default(false) })

// The home grid only needs the numbers, not every listing.
const numbersOnly = (s: EbaySnapshot): EbaySnapshot => ({ ...s, listings: [], skipped: [] })

async function checkItem(id: string, opts: { fresh: boolean; activeOnly: boolean }): Promise<EbaySnapshot | null> {
  const hit = checkCache.get(id)
  if (!opts.fresh && hit && Date.now() - hit.at < CACHE_MS) return hit.snapshot
  const [item] = await getDb()
    .select()
    .from(priceWatchItems)
    .where(opts.activeOnly ? and(eq(priceWatchItems.id, id), eq(priceWatchItems.active, true)) : eq(priceWatchItems.id, id))
    .limit(1)
  if (!item) return null
  const snapshot = await searchEbayActive(item.query, {
    excludeWords: splitWords(item.excludeWords),
    requiredWords: splitWords(item.requiredWords),
    newOnly: item.kind === 'sealed',
    topN: WATCH_TOP_N,
  })
  checkCache.set(id, { at: Date.now(), snapshot })
  await savePricePoint(id, snapshot).catch((err) => console.error('Saving price point failed:', err))
  return snapshot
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
  const [items, prices] = await Promise.all([
    getDb().select().from(priceWatchItems).where(eq(priceWatchItems.active, true)).orderBy(asc(priceWatchItems.createdAt)),
    latestPrices(),
  ])
  return { items, prices, ebayConfigured: isEbayConfigured() }
})

export const publicCheckWatchItem = createServerFn({ method: 'POST' })
  .validator(checkInput)
  .handler(async ({ data }): Promise<CheckResult> => {
    if (!isEbayConfigured()) return { ok: false, error: 'Prices are not available right now.' }
    try {
      const snapshot = await checkItem(data.id, { fresh: false, activeOnly: true })
      if (!snapshot) return { ok: false, error: 'Item not found.' }
      return { ok: true, snapshot: data.summary ? numbersOnly(snapshot) : snapshot }
    } catch (err) {
      console.error('Public eBay check failed:', err)
      return { ok: false, error: 'Could not reach eBay. Try again in a few minutes.' }
    }
  })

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
