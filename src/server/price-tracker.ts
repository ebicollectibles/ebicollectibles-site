import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { and, asc, eq, gte, ne, sql } from 'drizzle-orm'
import { getDb } from '~/lib/db/client'
import { marketplaceOrderItems, marketplaceOrders, orderItems, orders, products } from '~/lib/db/schema'
import { assertAdmin } from './admin-auth'
import { overlaySquareData } from './square'
import { isEbayConfigured, searchEbayActive, type EbaySnapshot } from './ebay'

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
