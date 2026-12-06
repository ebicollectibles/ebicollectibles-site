// eBay Browse API lookups for the internal price tracker (/admin/price-tracker).
//
// License note: eBay's API license restricts storing eBay content without
// written permission. Listings, titles, photos and seller details are never
// written to the database, KV or any cache: full results live in memory for
// a few minutes and go straight to the page. The only thing saved is our
// own worked-out summary per item (market price, range, counts) in
// price_snapshots, at the owner's direction. The OAuth app token is kept in
// memory (it is our credential, not eBay content).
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
  conditionId?: string
  itemGroupHref?: string
  itemGroupType?: string
  // Only returned when the search asks for fieldgroups=EXTENDED.
  shortDescription?: string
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
  // The seller's short description, when eBay returns one.
  description: string | null
  seller: string | null
  sellerFeedback: string | null
  country: string | null
  // Position in eBay's own results (1 = first). 0 when not tracked.
  rank: number
  // How much this listing counts toward the market price.
  weight: number
  // Seller accepts offers, so the real selling price may be lower.
  bestOffer: boolean
  // Context from our own record of earlier checks (see price_listings_seen).
  // When we first met this listing; absent on a first-ever check.
  firstSeenAt?: string
  // True when this check is the first time we have met it.
  isNew?: boolean
  // Its total before a recent price change, and when we saw the change.
  prevTotal?: number | null
  priceChangedAt?: string | null
}

// A listing we counted on an earlier check that eBay no longer returns.
export interface GoneListing {
  itemId: string
  url: string
  lastTotal: number
  firstSeenAt: string
  lastSeenAt: string
}

// eBay's item number from an API id ("v1|407356767919|0") or a listing link.
export function ebayItemNumber(idOrUrl: string): string | null {
  const m = idOrUrl.match(/^v1\|(\d+)\|/) ?? idOrUrl.match(/\/itm\/(?:[^/?]+\/)?(\d{9,})/) ?? idOrUrl.match(/^(\d{9,})$/)
  return m ? m[1] : null
}

// A listing eBay returned that we did not count, and why.
export interface SkippedListing {
  rank: number
  title: string
  url: string
  total: number | null
  reason: string
}

export const ALGO_VERSION = 'v3'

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
  highest: number | null
  // How tightly the counted prices agree: (p75 - p25) / market.
  spread: 'tight' | 'moderate' | 'wide' | null
  // Counted listings (shopper view: in eBay's order; otherwise cheapest first).
  listings: EbayListing[]
  // Shopper view only: what was passed over, in eBay's order.
  skipped: SkippedListing[]
  // Listings counted before that are no longer in eBay's results. Set by the tracker.
  gone?: GoneListing[]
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
// Used for the quick all-products look. Tracked items use
// summarizeShopperView below.
export function summarizeEbaySearch(
  query: string,
  json: { total?: number; itemSummaries?: EbayItemSummary[] },
  opts: { excludeWords?: string[]; requiredWords?: string[]; minFeedback?: number } = {},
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
      description: null,
      seller: s.seller?.username ?? null,
      sellerFeedback: s.seller?.feedbackPercentage ?? null,
      country: s.itemLocation?.country ?? null,
      rank: 0,
      weight: 1,
      bestOffer: (s.buyingOptions ?? []).includes('BEST_OFFER'),
    })
  }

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
    highest: totals.length ? totals[totals.length - 1] : null,
    spread: spreadFor(p25, med, p75),
    listings,
    skipped: [],
    fetchedAt: new Date().toISOString(),
  }
}

function spreadFor(p25: number | null, med: number | null, p75: number | null): 'tight' | 'moderate' | 'wide' | null {
  if (p25 === null || med === null || p75 === null || med <= 0) return null
  const rel = (p75 - p25) / med
  return rel < 0.15 ? 'tight' : rel < 0.35 ? 'moderate' : 'wide'
}

// Weighted median: the price where half the total weight sits at or below.
export function weightedMedian(points: Array<{ value: number; weight: number }>): number | null {
  const pts = points.filter((p) => p.weight > 0).sort((a, b) => a.value - b.value)
  if (pts.length === 0) return null
  const half = pts.reduce((t, p) => t + p.weight, 0) / 2
  let cum = 0
  for (let i = 0; i < pts.length; i++) {
    cum += pts[i].weight
    if (cum > half) return pts[i].value
    if (cum === half) return i + 1 < pts.length ? (pts[i].value + pts[i + 1].value) / 2 : pts[i].value
  }
  return pts[pts.length - 1].value
}

// Pure: "shopper view" market price (algorithm v2). Exported for tests.
//
// Reads eBay's results in eBay's own Best Match order. The Browse API order
// is the organic ranking: paid "Sponsored" placements a shopper sees on the
// site are the same listings pushed up for a fee, and that paid position is
// not a price signal, so the organic order is the better basis.
//
//   1. Walk the results in order and skip anything that is not the exact
//      item: leave-out word in the title, a required word missing, a
//      multi-option listing (its price is for an unknown option), an
//      auction, a graded card (cards only), no photo, seller under 98%
//      feedback or under 10 feedback. Every skip is kept with its reason.
//   2. One listing per seller: the one eBay ranks highest.
//   3. Drop prices far from the rest: under half or over double the median
//      of the first topN candidates.
//   4. Count the first topN (default 20, about what a shopper scrolls).
//      The first 10 count double: that is what most shoppers actually see.
//   5. market = weighted median of price + shipping.
// --- Listings that admit, in their own words, to not being one raw card ---

const firstMatch = (text: string, patterns: RegExp[]): string | null => {
  for (const p of patterns) {
    const m = text.match(p)
    if (m) return m[0].trim()
  }
  return null
}

// Card numbers such as 0107/07, 01 07/07 or 0106/007, normalised.
const cardNumbers = (text: string): string[] => [
  ...new Set([...text.matchAll(/\b(\d{2})\s?(\d{2})\/0?(\d{2})\b/g)].map((m) => `${m[1]}${m[2]}/${m[3]}`)),
]

const MULTI_TITLE = [
  /\b(?:x\s?[2-9]|[2-9]\s?x)\b/,
  /\b(?:two|three|four|both|pair|duo|playset)\b/,
  /\b(?:set|lot|bundle) of (?:[2-9]|two|three|four)\b/,
  /\b[2-9]\s?(?:cards|pcs|pieces|copies|card lot|card set)\b/,
  /\bqty:?\s?[2-9]\b/,
  /\s\+\s/,
]
// Descriptions talk about "both sides" and "two photos", so only phrases
// that are plainly about how many cards are being sold.
const MULTI_DESC = [
  /\b(?:x\s?[2-9]|[2-9]\s?x)\b/,
  /\b(?:both|two|three|four|[2-9]) (?:cards|copies)\b/,
  /\b(?:set|lot|bundle) of (?:[2-9]|two|three|four)\b/,
  /\byou (?:will )?(?:get|receive) (?:both|two|three|[2-9])\b/,
  /\b(?:includes|comes with) (?:both|two|three|[2-9]) /,
]
// Grading companies, including the ones common on Chinese cards.
const GRADERS = 'psa|bgs|cgc|sgc|ccic|gba|pca|ags|hga|mnt|tag|ace|arc|cga|pgc|rcg|beckett'
// "PSA 10 candidate" and "not graded" describe a raw card, so those are let through.
const RAW_HYPE = String.raw`(?!\s*(?:candidate|contender|worthy|potential|quality|ready|\?))`
const GRADED_TEXT = [
  new RegExp(String.raw`\b(?:${GRADERS})\s?-?\s?(?:10|9\.5|9|8\.5|8|7)\b${RAW_HYPE}`),
  new RegExp(String.raw`\bgem\s?(?:mint|mt)\s?(?:10|9\.5|9)?\b${RAW_HYPE}`),
  /\b(?:pristine|perfect) 10\b/,
  /\bblack label\b/,
  /\bslab(?:bed)?\b/,
  /\bpop(?:ulation)? ?\d+\b/,
  /(?<!un)(?<!not )(?<!non[- ])(?<!be )(?<!get it )\bgraded\b(?! (?:before|yet|soon))/,
]

// What in the title says this is more than one card, or null.
export function multipleInTitle(title: string): string | null {
  const t = title.toLowerCase()
  const hit = firstMatch(t, MULTI_TITLE)
  if (hit) return hit === '+' ? '+' : hit
  const nums = cardNumbers(t)
  return nums.length > 1 ? nums.join(' and ') : null
}
export function multipleInDescription(desc: string): string | null {
  return firstMatch(desc.toLowerCase(), MULTI_DESC)
}
// What in a title or description says the card is graded, or null. Text
// that calls the card raw or ungraded is trusted over a grade-like phrase.
export function gradedInText(text: string): string | null {
  const t = text.toLowerCase()
  if (/\b(?:raw|ungraded|un-graded|not graded|non[- ]graded)\b/.test(t)) return null
  return firstMatch(t, GRADED_TEXT)
}

// --- Plain reasons for a skipped listing ---
// A leave-out word says what the listing really is, so the reason names
// that instead of just quoting the word.
const LEAVE_OUT_KINDS: Array<{ words: string[]; reason: string }> = [
  { words: ['sealed', 'booster', 'box', 'boxes', 'pack', 'packs', 'case', 'display', 'etb', 'tin'], reason: 'Sealed product, not the single card' },
  { words: ['psa', 'bgs', 'cgc', 'sgc', 'ccic', 'ace', 'tag', 'beckett', 'graded', 'slab', 'slabbed'], reason: 'Graded card' },
  { words: ['proxy', 'custom', 'fake', 'replica', 'fan made', 'orica'], reason: 'Not a genuine card' },
  { words: ['japanese', 'english', 'korean', 'thai', 'indonesian', 'traditional'], reason: 'Different language version' },
  { words: ['lot', 'bundle', 'set of', 'collection'], reason: 'More than one item' },
  { words: ['damaged', 'played', 'crease', 'creased', 'heavily', 'poor'], reason: 'Damaged or played copy' },
  { words: ['not included'], reason: 'The card is not included' },
]
export function leaveOutReason(word: string): string {
  const w = word.toLowerCase().trim()
  const kind = LEAVE_OUT_KINDS.find((k) => k.words.includes(w))
  return kind ? `${kind.reason} (title says "${w}")` : `Title has "${w}"`
}
// Which required word is missing tells us what the listing is instead.
export function missingReason(missing: string, index: number): string {
  const alts = missing.split('|')
  const shown = alts.map((a) => `"${a}"`).join(' or ')
  if (alts.some((a) => /\d{2}/.test(a) && !/[a-z]{3,}/i.test(a))) return `A different card number (title lacks ${shown})`
  if (index === 0) return `A different card (title does not say ${shown})`
  return `Not from this set (title lacks ${shown})`
}

const COUNTRY_LABELS: Record<string, string> = { HK: 'Hong Kong', TW: 'Taiwan', JP: 'Japan', KR: 'South Korea', SG: 'Singapore', CA: 'Canada', GB: 'United Kingdom', MO: 'Macau', MY: 'Malaysia', AU: 'Australia', DE: 'Germany' }

export function summarizeShopperView(
  query: string,
  json: { total?: number; itemSummaries?: EbayItemSummary[] },
  opts: {
    excludeWords?: string[]
    requiredWords?: string[]
    minFeedback?: number
    minFeedbackScore?: number
    topN?: number
    rejectGraded?: boolean
    // Seller locations that count. Default: the US and mainland China only.
    sellerCountries?: string[]
  } = {},
): EbaySnapshot {
  const exclude = words(opts.excludeWords)
  const required = words(opts.requiredWords)
  const minFeedback = opts.minFeedback ?? 98
  const allowedCountries = (opts.sellerCountries ?? ['US', 'CN']).map((c) => c.toUpperCase())
  // Small sellers are fine; only a seller with no feedback at all is left out.
  const minScore = opts.minFeedbackScore ?? 1
  const topN = opts.topN ?? 20
  const raw = json.itemSummaries ?? []
  const skipped: SkippedListing[] = []
  let candidates: EbayListing[] = []

  raw.forEach((s, i) => {
    const rank = i + 1
    const price = Number(s.price?.value)
    const title = s.title ?? ''
    const url = s.itemWebUrl ?? (s.itemId ? `https://www.ebay.com/itm/${s.itemId}` : '')
    const shipRaw = s.shippingOptions?.[0]?.shippingCost?.value
    const shipNum = shipRaw === undefined ? null : Number(shipRaw)
    const ship = shipNum !== null && Number.isFinite(shipNum) ? shipNum : null
    const total = Number.isFinite(price) ? round2(price + (ship ?? 0)) : null
    const skip = (reason: string) => skipped.push({ rank, title, url, total, reason })

    if (!s.itemId || !title) return
    if (total === null || (s.price?.currency && s.price.currency !== 'USD')) return skip('Not priced in USD')
    const lower = title.toLowerCase()
    const bad = exclude.find((w) => hasWord(lower, w))
    if (bad) return skip(leaveOutReason(bad))
    const missing = required.find((w) => !hasRequired(lower, w))
    if (missing) return skip(missingReason(missing, required.indexOf(missing)))
    if (s.itemGroupHref || s.itemGroupType) return skip('Multi-option listing (price is for an unknown option)')
    const desc = (s.shortDescription ?? '').trim()
    const multiT = multipleInTitle(title)
    if (multiT) return skip(`Title says more than one item ("${multiT}")`)
    const multiD = desc ? multipleInDescription(desc) : null
    if (multiD) return skip(`Description says more than one item ("${multiD}")`)
    const buying = s.buyingOptions ?? []
    if (buying.includes('AUCTION')) return skip('Auction')
    if (opts.rejectGraded && /graded/i.test(s.condition ?? '') && !/ungraded/i.test(s.condition ?? '')) return skip('Graded card')
    if (opts.rejectGraded) {
      const gT = gradedInText(title)
      if (gT) return skip(`Title says graded ("${gT}")`)
      const gD = desc ? gradedInText(desc) : null
      if (gD) return skip(`Description says graded ("${gD}")`)
    }
    if (!s.image?.imageUrl) return skip('No photo')
    const from = s.itemLocation?.country?.toUpperCase()
    if (from && !allowedCountries.includes(from)) return skip(`Seller is outside the US and China (${COUNTRY_LABELS[from] ?? from})`)
    const fb = s.seller?.feedbackPercentage === undefined ? null : Number(s.seller.feedbackPercentage)
    if (fb !== null && Number.isFinite(fb) && fb < minFeedback) return skip(`Seller feedback under ${minFeedback}%`)
    const score = s.seller?.feedbackScore
    if (typeof score === 'number' && score < minScore) return skip(minScore <= 1 ? 'Brand new seller (no feedback yet)' : `New seller (under ${minScore} feedback)`)

    candidates.push({
      itemId: s.itemId,
      title,
      price,
      shipping: ship,
      total,
      url,
      imageUrl: s.image.imageUrl,
      condition: s.condition ?? null,
      description: desc || null,
      seller: s.seller?.username ?? null,
      sellerFeedback: s.seller?.feedbackPercentage ?? null,
      country: s.itemLocation?.country ?? null,
      rank,
      weight: 1,
      bestOffer: buying.includes('BEST_OFFER'),
    })
  })

  // A seller with several copies listed counts each time, as a shopper sees them.

  // Prices far from the rest.
  const ref = percentile(
    candidates
      .slice(0, topN)
      .map((l) => l.total)
      .sort((x, y) => x - y),
    0.5,
  )
  if (ref !== null && candidates.length >= 3) {
    candidates = candidates.filter((l) => {
      if (l.total >= 0.5 * ref && l.total <= 2 * ref) return true
      skipped.push({ rank: l.rank, title: l.title, url: l.url, total: l.total, reason: 'Price far from the rest' })
      return false
    })
  }

  const listings = candidates.slice(0, topN).map((l, i) => ({ ...l, weight: i < 10 ? 2 : 1 }))
  skipped.sort((a, b) => a.rank - b.rank)

  const totals = listings.map((l) => l.total).sort((x, y) => x - y)
  const p25 = percentile(totals, 0.25)
  const p75 = percentile(totals, 0.75)
  const market = weightedMedian(listings.map((l) => ({ value: l.total, weight: l.weight })))
  const r = (n: number | null) => (n === null ? null : round2(n))
  return {
    query,
    algoVersion: ALGO_VERSION,
    totalResults: json.total ?? raw.length,
    nRaw: raw.length,
    nClean: listings.length,
    shown: listings.length,
    floor: r(p25),
    market: r(market),
    p25: r(p25),
    p75: r(p75),
    confidence: listings.length >= 10 ? 'high' : listings.length >= 5 ? 'medium' : 'low',
    lowest: totals[0] ?? null,
    median: r(percentile(totals, 0.5)),
    average: totals.length ? round2(totals.reduce((a, b) => a + b, 0) / totals.length) : null,
    highest: totals.length ? totals[totals.length - 1] : null,
    spread: spreadFor(p25, market, p75),
    listings,
    skipped: skipped.slice(0, 60),
    fetchedAt: new Date().toISOString(),
  }
}

// Live search of active fixed-price listings on eBay US. Sealed product is
// limited to new condition; single cards are not (eBay lists cards as
// graded/ungraded rather than new/used). Nothing is stored.
//   - default: cheapest first, up to 50, summarised by summarizeEbaySearch.
//   - opts.topN: eBay's default Best Match order, up to 200, summarised by
//     summarizeShopperView.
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
    limit: opts.topN ? '200' : '50',
  })
  if (!opts.topN) params.set('sort', 'price')
  // EXTENDED adds each listing's short description, read for "2 cards", "PSA 10" and the like.
  else params.set('fieldgroups', 'EXTENDED,MATCHING_ITEMS')
  // Tells eBay the shopper is in the US so shipping costs come back the way
  // a US buyer would see them. Uses the shop's own ship-from ZIP when set.
  const zip = (process.env.SHIP_FROM_ZIP ?? '').trim().slice(0, 5)
  const location = /^\d{5}$/.test(zip) ? `country=US,zip=${zip}` : 'country=US'
  const res = await fetch(`${SEARCH_URL}?${params.toString()}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      'X-EBAY-C-MARKETPLACE-ID': 'EBAY_US',
      'X-EBAY-C-ENDUSERCTX': `contextualLocation=${encodeURIComponent(location)}`,
      Accept: 'application/json',
    },
  })
  if (res.status === 401) cachedToken = null
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`eBay search failed (${res.status}): ${text.slice(0, 200)}`)
  }
  const json = await res.json()
  return opts.topN
    ? summarizeShopperView(query, json, {
        excludeWords: opts.excludeWords,
        requiredWords: opts.requiredWords,
        topN: opts.topN,
        rejectGraded: opts.newOnly === false,
      })
    : summarizeEbaySearch(query, json, opts)
}

// --- How much of the daily eBay call allowance is used ---

export interface EbayRateLimit {
  name: string
  used: number
  limit: number
  remaining: number
  resetsAt: string | null
}

// Picks the daily (24 hour) limits out of eBay's getRateLimits response.
export function parseRateLimits(json: unknown): EbayRateLimit[] {
  const out: EbayRateLimit[] = []
  const apis = (json as { rateLimits?: Array<{ apiName?: string; resources?: Array<{ name?: string; rates?: Array<Record<string, unknown>> }> }> })?.rateLimits ?? []
  for (const api of apis) {
    for (const res of api.resources ?? []) {
      for (const rate of res.rates ?? []) {
        const limit = Number(rate.limit)
        if (!Number.isFinite(limit) || limit <= 0 || Number(rate.timeWindow) !== 86400) continue
        const remaining = Number(rate.remaining)
        const used = Number.isFinite(Number(rate.count)) ? Number(rate.count) : limit - remaining
        out.push({
          name: res.name ?? api.apiName ?? 'eBay',
          used,
          limit,
          remaining: Number.isFinite(remaining) ? remaining : limit - used,
          resetsAt: typeof rate.reset === 'string' ? rate.reset : null,
        })
      }
    }
  }
  return out
}

// Live from eBay's Developer Analytics API. Not stored.
export async function getEbayRateLimits(): Promise<EbayRateLimit[]> {
  const token = await getAppToken()
  const res = await fetch('https://api.ebay.com/developer/analytics/v1_beta/rate_limit/?api_context=buy&api_name=browse', {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`eBay rate limit check failed (${res.status}): ${text.slice(0, 200)}`)
  }
  return parseRateLimits(await res.json())
}
