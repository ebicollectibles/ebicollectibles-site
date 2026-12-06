import * as React from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { AdminNav } from '~/components/AdminNav'
import { requireAdmin } from '~/server/admin-auth'
import { adminEbayLookup, adminEbayUsage, adminListWatchItems, adminPriceTrackerData, type TrackerRow } from '~/server/price-tracker'
import type { EbayRateLimit } from '~/server/ebay'
import type { EbaySnapshot } from '~/server/ebay'
import { EbayListingsTable, Watchlist } from '~/components/PriceWatchlist'

export const Route = createFileRoute('/admin/price-tracker')({
  // ?item=<id> opens one tracked item; without it the page is the home grid.
  validateSearch: (search: Record<string, unknown>): { item?: string } =>
    typeof search.item === 'string' && /^[0-9a-f-]{36}$/.test(search.item) ? { item: search.item } : {},
  beforeLoad: () => requireAdmin(),
  loader: async () => {
    const [tracker, watchItems] = await Promise.all([adminPriceTrackerData(), adminListWatchItems()])
    return { ...tracker, watchItems: watchItems.items, prices: watchItems.prices, feed: watchItems.feed }
  },
  component: PriceTrackerPage,
})

const mono = "'IBM Plex Mono', monospace"
const th: React.CSSProperties = {
  textAlign: 'left',
  fontFamily: mono,
  fontSize: 10.5,
  letterSpacing: '0.1em',
  textTransform: 'uppercase',
  color: '#131b28',
  padding: '10px 8px',
  borderBottom: '1px solid #131b28',
  whiteSpace: 'nowrap',
}
const td: React.CSSProperties = { padding: '9px 8px', borderBottom: '1px solid #e3e6ea', fontSize: 13, verticalAlign: 'top' }
const num: React.CSSProperties = { ...td, textAlign: 'right', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }
const input: React.CSSProperties = { padding: '7px 9px', fontSize: 13, border: '1px solid #cfd4da', borderRadius: 2, fontFamily: 'inherit' }

const DEFAULT_EXCLUDE = 'empty, proxy, custom, japanese, english, korean, sleeve, binder, acrylic'
const STORAGE_KEY = 'ebi-price-tracker-queries-v1'

// eBay search text from our product name: drop the "Pokemon TCG:" prefix,
// punctuation and the "(Simplified Chinese)" suffix, then add "chinese".
function defaultQuery(name: string): string {
  const base = name
    .replace(/^pok[eé]mon( tcg)?:?\s*/i, '')
    .replace(/\(simplified chinese\)/i, '')
    .replace(/[()\-–:]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return `pokemon ${base} chinese`
}

type Saved = Record<string, { query: string; exclude: string }>

function loadSaved(): Saved {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') as Saved
  } catch {
    return {}
  }
}
function saveSaved(s: Saved) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s))
  } catch {
    /* storage unavailable: settings just won't persist */
  }
}

const money = (n: number | null | undefined) => (n === null || n === undefined ? '—' : `$${n.toFixed(2)}`)
const shortDate = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '—')

type LookupState = { loading?: boolean; error?: string; snapshot?: EbaySnapshot }

function PriceTrackerPage() {
  const { rows, ebayConfigured, watchItems, prices, feed } = Route.useLoaderData()
  const { item } = Route.useSearch()
  const navigate = useNavigate({ from: '/admin/price-tracker' })
  const select = (id: string | null) => void navigate({ search: id ? { item: id } : {} })
  const hrefFor = (id: string | null) => (id ? `/admin/price-tracker?item=${id}` : '/admin/price-tracker')
  const [showProducts, setShowProducts] = React.useState(false)
  const [saved, setSaved] = React.useState<Saved>({})
  const [lookups, setLookups] = React.useState<Record<string, LookupState>>({})
  const [open, setOpen] = React.useState<string | null>(null)
  const [filter, setFilter] = React.useState('')
  const [showUnpublished, setShowUnpublished] = React.useState(false)
  const [checkingAll, setCheckingAll] = React.useState(false)

  React.useEffect(() => setSaved(loadSaved()), [])

  // eBay's own count of today's calls. Read once the page has made its checks, and on request.
  const [usage, setUsage] = React.useState<{ limits?: EbayRateLimit[]; error?: string; loading?: boolean }>({})
  const loadUsage = React.useCallback(async () => {
    setUsage((u) => ({ ...u, loading: true }))
    const res = await adminEbayUsage().catch((e: unknown) => ({ ok: false as const, error: e instanceof Error ? e.message : 'Could not read eBay usage.' }))
    setUsage(res.ok ? { limits: res.limits } : { error: res.error })
  }, [])
  React.useEffect(() => {
    if (ebayConfigured) void loadUsage()
  }, [ebayConfigured, loadUsage])

  const settingsFor = (r: TrackerRow) => saved[r.id] ?? { query: defaultQuery(r.name), exclude: DEFAULT_EXCLUDE }
  const updateSettings = (id: string, next: { query: string; exclude: string }) => {
    const s = { ...saved, [id]: next }
    setSaved(s)
    saveSaved(s)
  }

  const visible = rows.filter(
    (r) => (showUnpublished || r.published) && (!filter || r.name.toLowerCase().includes(filter.toLowerCase())),
  )

  async function check(r: TrackerRow) {
    const s = settingsFor(r)
    setLookups((l) => ({ ...l, [r.id]: { ...l[r.id], loading: true, error: undefined } }))
    const res = await adminEbayLookup({
      data: { query: s.query, excludeWords: s.exclude.split(',').map((w) => w.trim()).filter(Boolean) },
    }).catch((e: unknown) => ({ ok: false as const, error: e instanceof Error ? e.message : 'Lookup failed' }))
    setLookups((l) => ({ ...l, [r.id]: res.ok ? { snapshot: res.snapshot } : { error: res.error } }))
  }

  async function checkAll() {
    setCheckingAll(true)
    for (const r of visible) {
      // One at a time keeps us well inside eBay's call limits.
      await check(r)
    }
    setCheckingAll(false)
  }

  return (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '24px 16px 64px' }}>
      <AdminNav />
      {!ebayConfigured && (
        <div className="pt pt-notice">
          <strong>eBay keys are not set yet.</strong> Add <code>EBAY_CLIENT_ID</code> and <code>EBAY_CLIENT_SECRET</code> as Worker
          secrets to turn on eBay checks.
        </div>
      )}

      <Watchlist items={watchItems} prices={prices} feed={feed} ebayConfigured={ebayConfigured} selectedId={item} onSelect={select} hrefFor={hrefFor} />

      {ebayConfigured && (
        <div className="pt pt-notice" style={{ marginTop: 28, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 16px' }}>
          <div style={{ flex: '1 1 320px' }}>
            <strong>eBay calls today: </strong>
            {usage.error ? (
              <span style={{ color: '#8f1d17' }}>{usage.error}</span>
            ) : !usage.limits ? (
              'Checking…'
            ) : usage.limits.length === 0 ? (
              'eBay did not report a daily limit.'
            ) : (
              usage.limits
                .filter((l, i, all) => l.used > 0 || i === 0 || all.length === 1)
                .map((l) => (
                  <span key={l.name} style={{ marginRight: 14, whiteSpace: 'nowrap' }}>
                    {l.used.toLocaleString()} of {l.limit.toLocaleString()} used, {l.remaining.toLocaleString()} left
                    {usage.limits && usage.limits.length > 1 ? ` (${l.name})` : ''}
                    {l.resetsAt ? `, resets ${new Date(l.resetsAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}` : ''}
                  </span>
                ))
            )}
          </div>
          <button className="pt-btn pt-btn--sm" disabled={usage.loading} onClick={loadUsage}>
            {usage.loading ? 'Checking…' : 'Check again'}
          </button>
        </div>
      )}

      <div className="pt" style={{ marginTop: 44 }}>
      <div className="pt-sechead" style={{ alignItems: 'center', marginBottom: showProducts ? 14 : 0 }}>
        <div>
          <div className="pt-eyebrow">Your shop</div>
          <h4>All Chinese products, your price and sales</h4>
        </div>
        <button className="pt-btn" aria-expanded={showProducts} onClick={() => setShowProducts(!showProducts)}>
          {showProducts ? 'Hide' : `Show ${rows.length} products`}
        </button>
      </div>

      {showProducts && (
      <>
      <p style={{ fontSize: 13.5, color: '#3d4756', margin: '0 0 16px', maxWidth: 820 }}>
        Our price and stock are live from Square. Sales are paid site and marketplace orders. eBay numbers are a quick live
        look at Buy It Now listings and are not part of the tracked index.
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginBottom: 12 }}>
        <input className="pt-input" style={{ minWidth: 240 }} placeholder="Filter products" aria-label="Filter products" value={filter} onChange={(e) => setFilter(e.target.value)} />
        <label style={{ fontSize: 13, display: 'flex', gap: 6, alignItems: 'center' }}>
          <input type="checkbox" checked={showUnpublished} onChange={(e) => setShowUnpublished(e.target.checked)} />
          Show unpublished
        </label>
        <button className="pt-btn" disabled={!ebayConfigured || checkingAll} onClick={checkAll}>
          {checkingAll ? 'Checking…' : `Check eBay for ${visible.length}`}
        </button>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 980 }}>
          <thead>
            <tr>
              <th style={th}>Product</th>
              <th style={{ ...th, textAlign: 'right' }}>Our price</th>
              <th style={{ ...th, textAlign: 'right' }}>Stock</th>
              <th style={{ ...th, textAlign: 'right' }}>Sold 30d</th>
              <th style={{ ...th, textAlign: 'right' }}>Sold 90d</th>
              <th style={{ ...th, textAlign: 'right' }}>Avg sold 90d</th>
              <th style={th}>Last sold</th>
              <th style={{ ...th, textAlign: 'right' }}>eBay low</th>
              <th style={{ ...th, textAlign: 'right' }}>eBay median</th>
              <th style={{ ...th, textAlign: 'right' }}>Vs median</th>
              <th style={th} />
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => {
              const l = lookups[r.id] ?? {}
              const snap = l.snapshot
              const diff = snap?.median ? r.price - snap.median : null
              const s = settingsFor(r)
              return (
                <React.Fragment key={r.id}>
                  <tr>
                    <td style={td}>
                      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                        {r.img && <img src={r.img} alt="" width={36} height={36} style={{ objectFit: 'contain', flexShrink: 0 }} />}
                        <div>
                          <div style={{ fontWeight: 600 }}>{r.name}</div>
                          <div style={{ fontSize: 11.5, color: '#5a6875' }}>
                            {r.subcategory}
                            {!r.published && ' · unpublished'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={num}>{money(r.price)}</td>
                    <td style={num}>{r.stock}</td>
                    <td style={num}>{r.sales.qty30}</td>
                    <td style={num}>{r.sales.qty90}</td>
                    <td style={num}>{money(r.sales.avgPrice90)}</td>
                    <td style={{ ...td, whiteSpace: 'nowrap' }}>{shortDate(r.sales.lastSoldAt)}</td>
                    <td style={num}>{l.loading ? '…' : money(snap?.lowest)}</td>
                    <td style={num}>{l.loading ? '…' : money(snap?.median)}</td>
                    <td style={{ ...num, color: diff === null ? undefined : diff > 0 ? '#b3261e' : '#3f7a63' }}>
                      {diff === null ? '—' : `${diff > 0 ? '+' : ''}${money(diff).replace('$-', '-$')}`}
                    </td>
                    <td style={{ ...td, whiteSpace: 'nowrap' }}>
                      <button className="pt-btn pt-btn--sm" disabled={!ebayConfigured || l.loading} onClick={() => check(r)}>
                        eBay
                      </button>{' '}
                      <button className="pt-btn pt-btn--sm" onClick={() => setOpen(open === r.id ? null : r.id)}>
                        {open === r.id ? 'Hide' : 'Details'}
                      </button>
                    </td>
                  </tr>
                  {l.error && (
                    <tr>
                      <td colSpan={11} style={{ ...td, color: '#b3261e', fontSize: 12 }}>
                        {l.error}
                      </td>
                    </tr>
                  )}
                  {open === r.id && (
                    <tr>
                      <td colSpan={11} style={{ ...td, background: '#fffaf1' }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'flex-end', marginBottom: 10 }}>
                          <label style={{ fontSize: 12, flex: '2 1 320px' }}>
                            eBay search
                            <input
                              style={{ ...input, width: '100%', display: 'block', marginTop: 4 }}
                              value={s.query}
                              onChange={(e) => updateSettings(r.id, { ...s, query: e.target.value })}
                            />
                          </label>
                          <label style={{ fontSize: 12, flex: '1 1 260px' }}>
                            Leave out titles with (comma separated)
                            <input
                              style={{ ...input, width: '100%', display: 'block', marginTop: 4 }}
                              value={s.exclude}
                              onChange={(e) => updateSettings(r.id, { ...s, exclude: e.target.value })}
                            />
                          </label>
                          <button className="pt-btn pt-btn--sm" disabled={!ebayConfigured || l.loading} onClick={() => check(r)}>
                            Search again
                          </button>
                          <button
                            className="pt-btn pt-btn--sm"
                            onClick={() => updateSettings(r.id, { query: defaultQuery(r.name), exclude: DEFAULT_EXCLUDE })}
                          >
                            Reset
                          </button>
                        </div>
                        <div style={{ fontSize: 12, color: '#5a6875', marginBottom: 8 }}>
                          All-time sold: {r.sales.qtyAll}
                          {snap &&
                            ` · eBay: ${snap.shown} listings shown of ${snap.totalResults} matches, average ${money(snap.average)} · checked ${new Date(snap.fetchedAt).toLocaleTimeString()}`}
                        </div>
                        {snap && <EbayListingsTable snap={snap} />}
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              )
            })}
          </tbody>
        </table>
      </div>
      </>
      )}
      </div>
    </div>
  )
}
