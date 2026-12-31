import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { asc, eq, sql } from 'drizzle-orm'
import { getDb } from '~/lib/db/client'
import { products as productsTable } from '~/lib/db/schema'
import { overlaySquareData } from './square'
import { cached, clearCached } from './edge-cache'
import { isSingle, type Product } from '~/lib/products'

// The published catalog as stored in the database, before live Square prices
// and stock are laid over it. Every page load needs it (routes/__root.tsx)
// and the whole table is about 200 KB, so it is kept (see edge-cache.ts) and
// not read from the database on each request. Every PRODUCTS_CHECK_MS the
// kept copy is checked against a fingerprint of the table, and downloaded
// again only if a product changed. Product edits made in admin clear it
// straight away (clearProductsCache); an edit made straight in the
// database, or seen from another Cloudflare location, shows up within
// PRODUCTS_CHECK_MS. Prices and stock are not affected: they come from
// Square through overlaySquareData, which has its own short cache.
const PRODUCTS_CHECK_MS = 5 * 60 * 1000
const PRODUCTS_CACHE_KEY = 'products-published-v2'

export function loadPublishedProducts(): Promise<Product[]> {
  return cached(PRODUCTS_CACHE_KEY, {
    checkEveryMs: PRODUCTS_CHECK_MS,
    // One short hash over every published row: any edit to any column changes it.
    version: async () => {
      const [row] = await getDb()
        .select({ v: sql<string>`md5(coalesce(string_agg(md5(${productsTable}::text), '' order by ${productsTable.id}), ''))` })
        .from(productsTable)
        .where(eq(productsTable.published, true))
      return row?.v ?? ''
    },
    load: async () => {
      const rows = await getDb()
        .select()
        .from(productsTable)
        .where(eq(productsTable.published, true))
        .orderBy(asc(productsTable.createdAt))
      return rows.map(toProduct)
    },
  })
}

/** Call after any change to the products table so the next page load reads it fresh. */
export function clearProductsCache(): Promise<void> {
  return clearCached(PRODUCTS_CACHE_KEY)
}

export const getProducts = createServerFn({ method: 'GET' }).handler(async (): Promise<Product[]> => {
  return overlaySquareData(await loadPublishedProducts())
})

export const getProduct = createServerFn({ method: 'GET' })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data }): Promise<Product | null> => {
    // The cached catalog covers every published product. Only an id it does
    // not hold goes to the database: a product added in the last few
    // minutes, or one that does not exist.
    let product = (await loadPublishedProducts()).find((p) => p.id === data.id) ?? null
    if (!product) {
      const [row] = await getDb().select().from(productsTable).where(eq(productsTable.id, data.id)).limit(1)
      if (!row || !row.published) return null
      product = toProduct(row)
    }
    const [withLiveStock] = await overlaySquareData([product])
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
    // Singles only ever show on /singles, so they are kept out of every grid,
    // shelf and sale list whatever the admin box says.
    hideFromShopGrid: row.hideFromShopGrid || isSingle({ category: row.category as Product['category'] }),
  }
}
