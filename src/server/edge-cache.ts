// A small read-through cache for data that every page load needs but that
// rarely changes (the product catalog, the list of live blog posts). Reading
// those from the database on each request is what used up the database's
// monthly data transfer in Dec 2026.
//
// A value is kept for its TTL in two places: this Worker isolate's memory,
// and the Cache API, which other isolates in the same Cloudflare location
// share. clearCached() drops both copies here. Copies in other Cloudflare
// locations can't be reached, so they expire on their own within the TTL:
// keep TTLs short enough that a stale page for that long is acceptable.
//
// Values must survive JSON (no Dates, Maps or class instances).

const memo = new Map<string, { at: number; data: unknown }>()

const edge = () => (globalThis as { caches?: { default?: Cache } }).caches?.default
const requestFor = (key: string) => new Request(`https://edge-cache.internal/${encodeURIComponent(key)}`)

export async function cached<T>(key: string, ttlMs: number, load: () => Promise<T>): Promise<T> {
  const now = Date.now()
  const hit = memo.get(key)
  if (hit && now - hit.at < ttlMs) return hit.data as T
  const cache = edge()
  if (cache) {
    try {
      const res = await cache.match(requestFor(key))
      if (res) {
        const stored = (await res.json()) as { at: number; data: T }
        if (stored && typeof stored.at === 'number' && now - stored.at < ttlMs) {
          memo.set(key, stored)
          return stored.data
        }
      }
    } catch {
      /* miss or unavailable: load it */
    }
  }
  const data = await load()
  const entry = { at: now, data }
  memo.set(key, entry)
  if (cache) {
    try {
      await cache.put(
        requestFor(key),
        new Response(JSON.stringify(entry), {
          headers: { 'content-type': 'application/json', 'cache-control': `max-age=${Math.ceil(ttlMs / 1000)}` },
        }),
      )
    } catch {
      /* best effort */
    }
  }
  return data
}

export async function clearCached(key: string): Promise<void> {
  memo.delete(key)
  try {
    await edge()?.delete(requestFor(key))
  } catch {
    /* best effort: the copy expires on its own */
  }
}

/** Test hook: forget everything held in memory. */
export function resetCachedMemoForTests() {
  memo.clear()
}
