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

// Secrets pasted into a dashboard often pick up spaces, line breaks or
// quotes; strip them so a copy-paste slip doesn't break auth.
function cleanSecret(v: string | undefined): string {
  return (v ?? '').trim().replace(/^['"]|['"]$/g, '').trim()
}

export function isEbayConfigured(): boolean {
  return !!cleanSecret(process.env.EBAY_CLIENT_ID) && !!cleanSecret(process.env.EBAY_CLIENT_SECRET)
}

// Format hints only (never the values themselves) for when eBay rejects
// the keys. Production App IDs contain "-PRD-", Production Cert IDs start
// with "PRD-"; Sandbox ones use "SBX".
export function ebayKeyHints(id: string, secret: string): string[] {
  const hints: string[] = []
  if (/SBX/i.test(id) || /^SBX-/i.test(secret)) hints.push('These look like Sandbox keys. Use the Production keyset.')
  if (!/-PRD-/i.test(id)) hints.push('EBAY_CLIENT_ID does not look like a Production App ID (it should contain "-PRD-").')
  if (!/^PRD-/i.test(secret)) hints.push('EBAY_CLIENT_SECRET does not look like a Production Cert ID (it should start with "PRD-").')
  if (/^PRD-/i.test(id) && /-PRD-/i.test(secret)) hints.push('The two keys look swapped.')
  if (hints.length === 0) {
    hints.push(
      'Both keys look like Production keys, so eBay may not have switched the keyset on yet (check the Marketplace Account Deletion notice on the keyset), or one key was copied incompletely.',
    )
  }
  return hints
}

async function getAppToken(): Promise<string> {
  const now = Date.now()
  if (cachedToken && cachedToken.expiresAt - 60_000 > now) return cachedToken.token

  const id = cleanSecret(process.env.EBAY_CLIENT_ID)
  const secret = cleanSecret(process.env.EBAY_CLIENT_SECRET)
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
    const hint = res.status === 401 ? ` ${ebayKeyHints(id, secret).join(' ')}` : ''
    throw new Error(`eBay token request failed (${res.status}): ${text.slice(0, 200)}${hint}`)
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

export const ALGO_VERSION = 'v1'

export interface EbaySnapshot {
  query: string
  algoVersion: string
  totalResults: number
  // Listings eBay returned on this page, before our filters.
  nRaw: number
  // Listings left after filters, one-per-seller and outlier removal.
  nClean: number
  shown: number
  // Our price index (all on price + shipping, cleaned listings only):
  // floor = 25th percentile, market = median.
  floor: number | null
  market: number | null
  p25: number | null
  p75: number | null
  confidence: 'high' | 'medium' | 'low'
  lowest: number | null
  median: number | null
  average: number | null
  // Cleaned listings, cheapest first.
  listings: EbayListing[]
  fetchedAt: string
}

const round2 = (n: number) => Math.round(n * 100) / 100

// Linear-interpolated percentile of an ascending array (p in 0..1).
export function percentile(sorted: number[], p: number): number | null {
  if (sorted.length === 0) return null
  if (sorted.length === 1) return sorted[0]
  const idx = (sorted.length - 1) * p
  const lo = Math.floor(idx)
  const hi = Math.ceil(idx)
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo)
}

export function confidenceFor(n: number): 'high' | 'medium' | 'low' {
  return n >= 8 ? 'high' : n >= 4 ? 'medium' : 'low'
}

const words = (list?: string[]) => (list ?? []).map((w) => w.trim().toLowerCase()).filter(Boolean)

// Whole-word match (so "ace" doesn't hit "case", "lot" doesn't hit "slot",
// "graded" doesn't hit "ungraded"). Works for phrases and card numbers too.
function hasWord(lowerTitle: string, word: string): boolean {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`).test(lowerTitle)
}

// A required entry can list alternatives with "|", e.g. "0107|07/07|01 07"
// passes if the title has any one of them.
function hasRequired(lowerTitle: string, entry: string): boolean {
  return entry.split('|').some((alt) => alt.trim() !== '' && hasWord(lowerTitle, alt.trim()))
}

// Pure: turns a Browse API search response into our price index (algorithm
// v1). Exported for tests.
//   1. Price + shipping, USD only.
//   2. Title must contain every required word and none of the excluded ones
//      (whole words; a required entry may give alternatives with "|").
//   3. Seller feedback at least minFeedback % when eBay reports it.
//   4. One listing per seller (their cheapest), so one seller can't set the price.
//   5. Outliers: drop under 0.6x or over 1.75x the median, then Tukey fences
//      (1.5x the interquartile range) when 4+ remain.
//   6. floor = 25th percentile, market = median; confidence by count.
// With opts.topN, steps 4 and 5 are skipped: the first N passing listings in
// eBay's own order are used and market is their median.
export function summarizeEbaySearch(
  query: string,
  json: { total?: number; itemSummaries?: EbayItemSummary[] },
  opts: { excludeWords?: string[]; requiredWords?: string[]; minFeedback?: number; topN?: number } = {},
): EbaySnapshot {
  const exclude = words(opts.excludeWords)
  const required = words(opts.requiredWords)
  const minFeedback = opts.minFeedback ?? 98
  const raw = json.itemSummaries ?? []

  let listings: EbayListing[] = []
  for (const s of raw) {
    const price = Number(s.price?.value)
    if (!s.itemId || !s.title || !Number.isFinite(price) || (s.price?.currency && s.price.currency !== 'USD')) continue
    const title = s.title
    const lower = title.toLowerCase()
    if (exclude.some((w) => hasWord(lower, w))) continue
    if (!required.every((w) => hasRequired(lower, w))) continue
    const fb = s.seller?.feedbackPercentage === undefined ? null : Number(s.seller.feedbackPercentage)
    if (fb !== null && Number.isFinite(fb) && fb < minFeedback) continue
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

  if (opts.topN) {
    // "What a shopper sees" mode: keep eBay's own order (Best Match) and
    // take the first N listings that passed the title and seller filters.
    // No one-per-seller or outlier trimming; the median handles stragglers.
    listings = listings.slice(0, opts.topN)
  } else {
    // One per seller: keep each seller's cheapest.
    listings.sort((a, b) => a.total - b.total)
    const seen = new Set<string>()
    listings = listings.filter((l) => {
      if (!l.seller) return true
      if (seen.has(l.seller)) return false
      seen.add(l.seller)
      return true
    })

    // Outliers around the median.
    const m = percentile(listings.map((l) => l.total), 0.5)
    if (m !== null) listings = listings.filter((l) => l.total >= 0.6 * m && l.total <= 1.75 * m)
    if (listings.length >= 4) {
      const t = listings.map((l) => l.total)
      const q1 = percentile(t, 0.25) as number
      const q3 = percentile(t, 0.75) as number
      const iqr = q3 - q1
      listings = listings.filter((l) => l.total >= q1 - 1.5 * iqr && l.total <= q3 + 1.5 * iqr)
    }
  }

  const totals = listings.map((l) => l.total).sort((x, y) => x - y)
  const p25 = percentile(totals, 0.25)
  const med = percentile(totals, 0.5)
  const p75 = percentile(totals, 0.75)
  const r = (n: number | null) => (n === null ? null : round2(n))
  return {
    query,
    algoVersion: ALGO_VERSION,
    totalResults: json.total ?? raw.length,
    nRaw: raw.length,
    nClean: listings.length,
    shown: listings.length,
    floor: r(p25),
    market: r(med),
    p25: r(p25),
    p75: r(p75),
    confidence: confidenceFor(listings.length),
    lowest: totals[0] ?? null,
    median: r(med),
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
  opts: { excludeWords?: string[]; requiredWords?: string[]; newOnly?: boolean; topN?: number } = {},
): Promise<EbaySnapshot> {
  const token = await getAppToken()
  const filters = ['buyingOptions:{FIXED_PRICE}', 'priceCurrency:USD']
  if (opts.newOnly !== false) filters.push('conditions:{NEW}')
  const params = new URLSearchParams({
    q: query,
    filter: filters.join(','),
    limit: opts.topN ? '100' : '50',
  })
  // With topN we want eBay's default order (Best Match, what a shopper
  // sees), so no sort is sent; otherwise cheapest first.
  if (!opts.topN) params.set('sort', 'price')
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
