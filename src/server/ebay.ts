// eBay Browse API lookups for the internal price tracker (/admin/price-tracker).
//
// License note: eBay's API license does not allow storing or caching eBay
// listing data or prices without written permission. Every lookup here is
// live, the result goes straight back to the admin page, and nothing from
// eBay is written to the database, KV or any cache. Only the OAuth app token
// is kept in memory (it is our credential, not eBay content).
//
// Credentials are Worker secrets: EBAY_CLIENT_ID and EBAY_CLIENT_SECRET
// (eBay developer console, Production keyset: App ID and Cert ID).

const TOKEN_URL = 'https://api.ebay.com/identity/v1/oauth2/token'
const SEARCH_URL = 'https://api.ebay.com/buy/browse/v1/item_summary/search'
const SCOPE = 'https://api.ebay.com/oauth/api_scope'

let cachedToken: { token: string; expiresAt: number } | null = null

export function isEbayConfigured(): boolean {
  return !!process.env.EBAY_CLIENT_ID && !!process.env.EBAY_CLIENT_SECRET
}

async function getAppToken(): Promise<string> {
  const now = Date.now()
  if (cachedToken && cachedToken.expiresAt - 60_000 > now) return cachedToken.token

  const id = process.env.EBAY_CLIENT_ID
  const secret = process.env.EBAY_CLIENT_SECRET
  if (!id || !secret) throw new Error('eBay API keys are not set (EBAY_CLIENT_ID / EBAY_CLIENT_SECRET).')

  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${btoa(`${id}:${secret}`)}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ grant_type: 'client_credentials', scope: SCOPE }).toString(),
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`eBay token request failed (${res.status}): ${text.slice(0, 200)}`)
  }
  const json = (await res.json()) as { access_token?: string; expires_in?: number }
  if (!json.access_token) throw new Error('eBay token response had no access_token.')
  cachedToken = { token: json.access_token, expiresAt: now + (json.expires_in ?? 7200) * 1000 }
  return json.access_token
}

interface EbayItemSummary {
  itemId?: string
  title?: string
  price?: { value?: string; currency?: string }
  shippingOptions?: Array<{ shippingCost?: { value?: string } }>
  itemWebUrl?: string
  image?: { imageUrl?: string }
  condition?: string
  seller?: { username?: string; feedbackPercentage?: string; feedbackScore?: number }
  itemLocation?: { country?: string }
  buyingOptions?: string[]
}

export interface EbayListing {
  itemId: string
  title: string
  price: number
  shipping: number | null
  total: number
  url: string
  imageUrl: string | null
  condition: string | null
  seller: string | null
  sellerFeedback: string | null
  country: string | null
}

export interface EbaySnapshot {
  query: string
  totalResults: number
  shown: number
  lowest: number | null
  median: number | null
  average: number | null
  listings: EbayListing[]
  fetchedAt: string
}

function median(sorted: number[]): number | null {
  if (sorted.length === 0) return null
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

const round2 = (n: number) => Math.round(n * 100) / 100

// Pure: turns a Browse API search response into the numbers the tracker
// shows. Exported for tests.
export function summarizeEbaySearch(
  query: string,
  json: { total?: number; itemSummaries?: EbayItemSummary[] },
  opts: { excludeWords?: string[] } = {},
): EbaySnapshot {
  const exclude = (opts.excludeWords ?? []).map((w) => w.trim().toLowerCase()).filter(Boolean)
  const listings: EbayListing[] = []
  for (const s of json.itemSummaries ?? []) {
    const price = Number(s.price?.value)
    if (!s.itemId || !s.title || !Number.isFinite(price) || (s.price?.currency && s.price.currency !== 'USD')) continue
    const title = s.title
    if (exclude.some((w) => title.toLowerCase().includes(w))) continue
    const shipRaw = s.shippingOptions?.[0]?.shippingCost?.value
    const shipping = shipRaw === undefined ? null : Number(shipRaw)
    const ship = shipping !== null && Number.isFinite(shipping) ? shipping : null
    listings.push({
      itemId: s.itemId,
      title,
      price,
      shipping: ship,
      total: round2(price + (ship ?? 0)),
      url: s.itemWebUrl ?? `https://www.ebay.com/itm/${s.itemId}`,
      imageUrl: s.image?.imageUrl ?? null,
      condition: s.condition ?? null,
      seller: s.seller?.username ?? null,
      sellerFeedback: s.seller?.feedbackPercentage ?? null,
      country: s.itemLocation?.country ?? null,
    })
  }
  listings.sort((a, b) => a.total - b.total)
  const totals = listings.map((l) => l.total)
  return {
    query,
    totalResults: json.total ?? listings.length,
    shown: listings.length,
    lowest: totals[0] ?? null,
    median: median(totals) === null ? null : round2(median(totals) as number),
    average: totals.length ? round2(totals.reduce((a, b) => a + b, 0) / totals.length) : null,
    listings,
    fetchedAt: new Date().toISOString(),
  }
}

// Live search of active fixed-price listings on eBay US. Sealed product is
// limited to new condition; single cards are not (eBay lists cards as
// graded/ungraded rather than new/used). Sorted by price; up to 50
// results. Nothing is stored.
export async function searchEbayActive(
  query: string,
  opts: { excludeWords?: string[]; newOnly?: boolean } = {},
): Promise<EbaySnapshot> {
  const token = await getAppToken()
  const filters = ['buyingOptions:{FIXED_PRICE}', 'priceCurrency:USD']
  if (opts.newOnly !== false) filters.push('conditions:{NEW}')
  const params = new URLSearchParams({
    q: query,
    filter: filters.join(','),
    sort: 'price',
    limit: '50',
  })
  const res = await fetch(`${SEARCH_URL}?${params.toString()}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      'X-EBAY-C-MARKETPLACE-ID': 'EBAY_US',
      Accept: 'application/json',
    },
  })
  if (res.status === 401) cachedToken = null
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`eBay search failed (${res.status}): ${text.slice(0, 200)}`)
  }
  return summarizeEbaySearch(query, await res.json(), opts)
}
