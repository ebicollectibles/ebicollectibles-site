import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { asc, eq } from 'drizzle-orm'
import { getDb } from '~/lib/db/client'
import { products as productsTable } from '~/lib/db/schema'
import { overlaySquareData } from './square'
import type { Product } from '~/lib/products'

// The published catalog as stored in the database, before live Square prices
// and stock are laid over it. Every page load needs it (routes/__root.tsx),
// and the whole table is about 200 KB, so reading it from the database on
// each request is what used up the database's monthly data transfer in
// Dec 2026. It is kept for PRODUCTS_TTL_MS instead: in this Worker isolate's
// memory, and in the Cache API so other isolates in the same Cloudflare
// location share it. Product edits made in admin clear it (see
// clearProductsCache); an edit made straight in the database shows up
// within the TTL. Prices and stock are not affected: they come from Square
// through overlaySquareData, which has its own short cache.
const PRODUCTS_TTL_MS = 10 * 60 * 1000
const PRODUCTS_CACHE_URL = 'https://products-cache.internal/published-v1'
let productsMemo: { at: number; data: Product[] } | null = null

const edgeCache = () => (globalThis as { caches?: { default?: Cache } }).caches?.default

async function loadPublishedProducts(): Promise<Product[]> {
  const now = Date.now()
  if (productsMemo && now - productsMemo.at < PRODUCTS_TTL_MS) return productsMemo.data
  const cache = edgeCache()
  if (cache) {
    try {
      const res = await cache.match(new Request(PRODUCTS_CACHE_URL))
      if (res) {
        const stored = (await res.json()) as { at: number; data: Product[] }
        if (stored && Array.isArray(stored.data) && now - stored.at < PRODUCTS_TTL_MS) {
          productsMemo = stored
          return stored.data
        }
      }
    } catch {
      /* cache miss or unavailable: fall through to the database */
    }
  }
  const db = getDb()
  const rows = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.published, true))
    .orderBy(asc(productsTable.createdAt))
  const data = rows.map(toProduct)
  productsMemo = { at: now, data }
  if (cache) {
    try {
      await cache.put(
        new Request(PRODUCTS_CACHE_URL),
        new Response(JSON.stringify(productsMemo), {
          headers: { 'content-type': 'application/json', 'cache-control': `max-age=${PRODUCTS_TTL_MS / 1000}` },
        }),
      )
    } catch {
      /* best effort */
    }
  }
  return data
}

/** Call after any change to the products table so the next page load reads it fresh. */
export async function clearProductsCache(): Promise<void> {
  productsMemo = null
  try {
    await edgeCache()?.delete(new Request(PRODUCTS_CACHE_URL))
  } catch {
    /* best effort: the copy expires on its own */
  }
}

export const getProducts = createServerFn({ method: 'GET' }).handler(async (): Promise<Product[]> => {
  return overlaySquareData(await loadPublishedProducts())
})

export const getProduct = createServerFn({ method: 'GET' })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data }): Promise<Product | null> => {
    const db = getDb()
    const [row] = await db.select().from(productsTable).where(eq(productsTable.id, data.id)).limit(1)
    if (!row || !row.published) return null
    const [withLiveStock] = await overlaySquareData([toProduct(row)])
    return withLiveStock
  })

function toProduct(row: typeof productsTable.$inferSelect): Product {
  return {
    id: row.id,
    name: row.name,
    category: row.category as Product['category'],
    subcategory: row.subcategory as Product['subcategory'],
    price: row.price,
    compareAtPrice: row.compareAtPrice ?? undefined,
    stock: row.stock,
    squareVariationId: row.squareVariationId ?? undefined,
    img: row.img ?? undefined,
    imgTablet: row.imgTablet ?? undefined,
    imgMobile: row.imgMobile ?? undefined,
    imgAlt: row.imgAlt ?? undefined,
    images: row.images,
    tags: row.tags,
    bestSellingRank: row.bestSellingRank ?? undefined,
    newAndUpcomingRank: row.newAndUpcomingRank ?? undefined,
    shopSortOrder: row.shopSortOrder ?? undefined,
    hideFromBestSelling: row.hideFromBestSelling,
    hideFromNewAndUpcoming: row.hideFromNewAndUpcoming,
    description: row.description ?? undefined,
    preorder: row.preorder,
    shipsWithDelay: row.shipsWithDelay,
    restockNote: row.restockNote ?? undefined,
    comingSoon: row.comingSoon,
    unavailable: row.unavailable,
    hidePrice: row.hidePrice,
    notSellable: row.notSellable,
    placeholder: row.placeholder ?? undefined,
    gtin: row.gtin ?? undefined,
    brand: row.brand ?? undefined,
    condition: (row.condition as Product['condition']) ?? undefined,
    googleProductCategory: row.googleProductCategory ?? undefined,
    weightLb: row.weightLb ?? undefined,
    variantGroupId: row.variantGroupId ?? undefined,
    variantLabel: row.variantLabel ?? undefined,
    variantSortOrder: row.variantSortOrder ?? undefined,
    hideFromShopGrid: row.hideFromShopGrid,
  }
}
