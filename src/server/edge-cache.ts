// A small read-through cache for data that every page load needs but that
// rarely changes (the product catalog, the list of live blog posts). Reading
// those from the database on each request is what used up the database's
// monthly data transfer in Dec 2026.
//
// A value is kept in two places: this Worker isolate's memory, and the Cache
// API, which other isolates in the same Cloudflare location share.
//
// How fresh it is: a copy is trusted for `checkEveryMs`. After that, the
// caller's `version` function asks the database for a short fingerprint of
// the data (a few bytes back, not the data itself). If the fingerprint still
// matches, the copy is kept and trusted for another `checkEveryMs`; only a
// changed fingerprint, or no copy at all, downloads the data again. So the
// big download happens when the data really changed, not on a timer.
//
// clearCached() drops both copies here, for edits made through the site.
// Copies in other Cloudflare locations notice the change at their next
// fingerprint check, within `checkEveryMs`.
//
// Values must survive JSON (no Dates, Maps or class instances).

type Entry<T> = { checkedAt: number; version: string; data: T }

const memo = new Map<string, Entry<unknown>>()
// How long the Cache API may hold a copy between fingerprint checks.
const KEEP_SECONDS = 24 * 60 * 60

// Counts since this isolate started, for /api/cache-status.
const stats = { isolate: Math.random().toString(36).slice(2, 8), startedAt: Date.now(), memoHits: 0, edgeHits: 0, revalidated: 0, loads: 0, staleServed: 0, edgeErrors: 0 }
export function cacheStats() {
  return { ...stats, ageSeconds: Math.round((Date.now() - stats.startedAt) / 1000), hasEdgeCache: !!edge(), keys: [...memo.keys()] }
}

const edge = () => (globalThis as { caches?: { default?: Cache } }).caches?.default
const requestFor = (key: string) => new Request(`https://edge-cache.internal/${encodeURIComponent(key)}`)

async function edgeGet<T>(key: string): Promise<Entry<T> | null> {
  const cache = edge()
  if (!cache) return null
  try {
    const res = await cache.match(requestFor(key))
    if (!res) return null
    const stored = (await res.json()) as Entry<T>
    return stored && typeof stored.checkedAt === 'number' && typeof stored.version === 'string' ? stored : null
  } catch {
    stats.edgeErrors++
    return null
  }
}

async function edgePut(key: string, entry: Entry<unknown>): Promise<void> {
  const cache = edge()
  if (!cache) return
  try {
    await cache.put(
      requestFor(key),
      new Response(JSON.stringify(entry), { headers: { 'content-type': 'application/json', 'cache-control': `max-age=${KEEP_SECONDS}` } }),
    )
  } catch {
    stats.edgeErrors++
  }
}

export async function cached<T>(key: string, opts: { checkEveryMs: number; version: () => Promise<string>; load: () => Promise<T> }): Promise<T> {
  const now = Date.now()
  const fresh = (e: Entry<unknown> | null | undefined): e is Entry<unknown> => !!e && now - e.checkedAt < opts.checkEveryMs

  const held = memo.get(key)
  if (fresh(held)) {
    stats.memoHits++
    return held.data as T
  }
  const shared = await edgeGet<T>(key)
  if (fresh(shared)) {
    stats.edgeHits++
    memo.set(key, shared)
    return shared.data
  }

  // Nothing fresh. Take the newest copy on hand and ask whether it still matches.
  const stale = [held as Entry<T> | undefined, shared ?? undefined].filter((e): e is Entry<T> => !!e).sort((a, b) => b.checkedAt - a.checkedAt)[0]
  let version: string
  try {
    version = await opts.version()
  } catch (err) {
    // Database unreachable: an old copy beats an error page. It is checked
    // again on the next request.
    if (stale) {
      stats.staleServed++
      return stale.data
    }
    throw err
  }
  if (stale && stale.version === version) {
    stats.revalidated++
    const entry = { ...stale, checkedAt: now }
    memo.set(key, entry)
    await edgePut(key, entry)
    return entry.data
  }
  stats.loads++
  const entry = { checkedAt: now, version, data: await opts.load() }
  memo.set(key, entry)
  await edgePut(key, entry)
  return entry.data
}

export async function clearCached(key: string): Promise<void> {
  memo.delete(key)
  try {
    await edge()?.delete(requestFor(key))
  } catch {
    /* best effort: the copy is checked against the database within checkEveryMs anyway */
  }
}

/** Test hook: forget everything held in memory. */
export function resetCachedMemoForTests() {
  memo.clear()
}
