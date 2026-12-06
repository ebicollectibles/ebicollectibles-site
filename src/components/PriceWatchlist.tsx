import * as React from 'react'
import { useRouter } from '@tanstack/react-router'
import { adminCheckWatchItem, adminDeleteWatchItem, adminSaveWatchItem, publicCheckWatchItem, type MarketEvent, type MarketFeed, type StoredPrice } from '~/server/price-tracker'
import type { EbaySnapshot } from '~/server/ebay'
import { CHINESE_EXCLUSIVES } from '~/data/chinese-exclusives'
import { ConfidencePill, EbayLinkContext, InsightSkeleton, PriceInsight, SellerFlag, TRACKER_CSS, confidenceOf } from '~/components/PriceInsight'
import { epnLink } from '~/lib/ebay-affiliate'

// Watchlist for /admin/price-tracker. Items and their eBay searches are our
// own settings, saved in price_watch_items. eBay results are fetched live
// per click and never stored.

const mono = "'IBM Plex Mono', monospace"
export const thStyle: React.CSSProperties = {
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
export const tdStyle: React.CSSProperties = { padding: '9px 8px', borderBottom: '1px solid #e3e6ea', fontSize: 13, verticalAlign: 'top' }
export const numStyle: React.CSSProperties = { ...tdStyle, textAlign: 'right', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }
export const inputStyle: React.CSSProperties = { padding: '7px 9px', fontSize: 13, border: '1px solid #cfd4da', borderRadius: 2, fontFamily: 'inherit' }
export const btnStyle: React.CSSProperties = {
  padding: '6px 10px',
  fontSize: 12,
  border: '1px solid #131b28',
  background: '#fff',
  color: '#131b28',
  borderRadius: 2,
  cursor: 'pointer',
  whiteSpace: 'nowrap',
}

export const money = (n: number | null | undefined) => (n === null || n === undefined ? '—' : `$${n.toFixed(2)}`)

export function EbayListingsTable({ snap }: { snap: EbaySnapshot }) {
  if (snap.listings.length === 0) return <div style={{ fontSize: 13 }}>No matching listings. Try a shorter search.</div>
  const ranked = snap.listings.some((x) => x.rank > 0)
  return (
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <thead>
        <tr>
          <th style={thStyle}>{ranked ? 'eBay #' : '#'}</th>
          <th style={thStyle} />
          <th style={thStyle}>Listing</th>
          <th style={{ ...thStyle, textAlign: 'right' }}>Price</th>
          <th style={{ ...thStyle, textAlign: 'right' }}>Ship</th>
          <th style={{ ...thStyle, textAlign: 'right' }}>Total</th>
          {ranked && <th style={thStyle}>Counts</th>}
          <th style={thStyle}>Condition</th>
          <th style={thStyle}>Seller</th>
          <th style={thStyle}>From</th>
        </tr>
      </thead>
      <tbody>
        {snap.listings.slice(0, 20).map((x, i) => (
          <tr key={x.itemId}>
            <td style={tdStyle}>{ranked ? x.rank : i + 1}</td>
            <td style={tdStyle}>
              {/* Shown live from eBay, never saved. */}
              {x.imageUrl && <img src={x.imageUrl} alt="" width={44} height={44} loading="lazy" referrerPolicy="no-referrer" style={{ objectFit: 'cover', display: 'block' }} />}
            </td>
            <td style={tdStyle}>
              <a href={x.url} target="_blank" rel="noreferrer" style={{ color: '#131b28' }}>
                {x.title}
              </a>
              {x.bestOffer && <span style={{ fontSize: 11, color: '#a85b2c', marginLeft: 6, whiteSpace: 'nowrap' }}>takes offers</span>}
            </td>
            <td style={numStyle}>{money(x.price)}</td>
            <td style={numStyle}>{x.shipping === null ? '?' : x.shipping === 0 ? 'Free' : money(x.shipping)}</td>
            <td style={{ ...numStyle, fontWeight: 600 }}>{money(x.total)}</td>
            {ranked && <td style={{ ...tdStyle, fontSize: 12 }}>{x.weight > 1 ? 'Double' : 'Once'}</td>}
            <td style={{ ...tdStyle, fontSize: 12 }}>{x.condition ?? '—'}</td>
            <td style={{ ...tdStyle, fontSize: 12 }}>
              {x.seller ?? '—'}
              {x.sellerFeedback ? ` (${x.sellerFeedback}%)` : ''}
            </td>
            <td style={{ ...tdStyle, fontSize: 12 }}>
              <SellerFlag country={x.country} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export interface WatchItem {
  id: string
  name: string
  setName: string | null
  kind: string
  query: string
  requiredWords: string
  excludeWords: string
  active: boolean
}

// Raw (ungraded) by default; for a graded price add a separate item with
// e.g. "psa 10" in the search and psa removed from the leave-out list.
export const CARD_DEFAULT_EXCLUDE = 'psa, bgs, cgc, ace, graded, slab, proxy, custom, japanese, english, korean, lot, bundle'

// `full` is false when only the numbers were fetched (home grid), true once
// the listings behind them are loaded too.
export type LookupState = { loading?: boolean; error?: string; snapshot?: EbaySnapshot; full?: boolean }
type Form = { id?: string; name: string; setName: string; kind: 'card' | 'sealed'; query: string; requiredWords: string; excludeWords: string }
const blank: Form = { name: '', setName: '', kind: 'card', query: '', requiredWords: '', excludeWords: CARD_DEFAULT_EXCLUDE }

// Our own picture of the card, when the item is one of the Chinese
// exclusives we already hold art for (matched by card number and name).
function ownImageFor(item: WatchItem): string | null {
  const name = item.name.toLowerCase()
  const hit = CHINESE_EXCLUSIVES.find((c) => name.includes(c.number.toLowerCase()) && name.includes(c.name.toLowerCase()))
  return hit?.image ?? null
}

const ebaySearchUrl = (query: string, sold: boolean) =>
  `https://www.ebay.com/sch/i.html?_nkw=${encodeURIComponent(query)}${sold ? '&LH_Sold=1&LH_Complete=1' : '&LH_BIN=1'}`

function timeAgo(iso: string, now: number): string {
  const mins = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60000))
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  // Worded as a span, not a clock time, so the server and the browser agree whatever the time zone.
  if (mins < 60 * 24) return `${Math.round(mins / 60)} hr ago`
  const days = Math.round(mins / 1440)
  return days === 1 ? '1 day ago' : `${days} days ago`
}

export function ItemForm({
  form,
  setForm,
  onSubmit,
  onCancel,
  saving,
  error,
}: {
  form: Form
  setForm: (f: Form) => void
  onSubmit: (e: React.FormEvent) => void
  onCancel: () => void
  saving: boolean
  error: string | null
}) {
  const field = (label: string, key: keyof Form, help: string, placeholder = '') => (
    <label>
      {label}
      <input placeholder={placeholder} value={(form[key] as string) ?? ''} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
      <span className="pt-help">{help}</span>
    </label>
  )
  return (
    <form className="pt-form" onSubmit={onSubmit}>
      <h4 className="pt-form-title">{form.id ? 'Edit what this tracks' : 'What should it track?'}</h4>
      <div className="pt-form-grid">
        {field('Name', 'name', 'What you call it. Include the card number so our own picture shows.', 'Ponyta 0107/07')}
        {field('Set', 'setName', 'Shown above the name.', 'Gem Pack Vol. 4')}
        <label>
          Type
          <select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as 'card' | 'sealed' })}>
            <option value="card">Single card (raw, graded copies left out)</option>
            <option value="sealed">Sealed product (new only)</option>
          </select>
          <span className="pt-help">Decides which eBay conditions count.</span>
        </label>
        {field('eBay search', 'query', 'What a shopper would type. Leave blank to use name + set + chinese.', 'ponyta gem pack 4 chinese')}
        {field('Title must have', 'requiredWords', 'Every word here must be in the title. Separate with commas. For either/or write 0107|07/07.', 'ponyta, 0107|07/07')}
        {field('Leave out titles with', 'excludeWords', 'A title with any of these words is skipped. Separate with commas.')}
      </div>
      <div className="pt-form-actions">
        <button type="submit" className="pt-btn pt-btn--primary" disabled={saving}>
          {saving ? 'Saving…' : form.id ? 'Save and re-check' : 'Add and check'}
        </button>
        <button type="button" className="pt-btn" onClick={onCancel}>
          Cancel
        </button>
      </div>
      {error && <p style={{ color: '#b3261e', fontSize: 13, margin: '10px 0 0' }}>{error}</p>}
    </form>
  )
}

export function ItemPanel({
  item,
  state,
  ebayConfigured,
  now,
  editing,
  onCheck,
  stored,
  onEdit,
  onRemove,
}: {
  item: WatchItem
  state: LookupState
  ebayConfigured: boolean
  now: number
  editing?: React.ReactNode
  /** Absent on the public page: visitors cannot start an eBay check. */
  onCheck?: () => void
  stored?: StoredPrice
  onEdit?: () => void
  onRemove?: () => void
}) {
  const ebay = React.useContext(EbayLinkContext)
  const snap = state.snapshot
  const img = ownImageFor(item)
  const [copied, setCopied] = React.useState(false)
  // The card art opens larger in a popup; Esc or a click closes it.
  const [zoom, setZoom] = React.useState(false)
  React.useEffect(() => {
    if (!zoom) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setZoom(false)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [zoom])
  const copy = async () => {
    if (!snap) return
    const c = confidenceOf(snap)
    const text = `${item.name}${item.setName ? `, ${item.setName}` : ''}: market ${money(snap.market)} (eBay asking, ${c.reason}, ${money(snap.lowest)} to ${money(snap.highest)}), checked ${new Date(snap.fetchedAt).toLocaleString()}`
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <article className="pt-panel" id={`pt-item-${item.id}`}>
      <header className={`pt-head${img ? '' : ' pt-head--noart'}`}>
        {img && (
          <button type="button" className="pt-art-btn" onClick={() => setZoom(true)} aria-label={`See ${item.name} larger`}>
            <img className="pt-art" src={img} alt="" width={96} height={134} />
          </button>
        )}
        <div className="pt-headmain">
          <div className="pt-eyebrow">{[item.setName, item.kind === 'sealed' ? 'Sealed' : 'Raw card'].filter(Boolean).join(' · ')}</div>
          <h3 className="pt-title">{item.name}</h3>
          <div className="pt-sub">Searching eBay for &ldquo;{item.query}&rdquo;</div>
        </div>
        <div className="pt-actions">
          {onCheck && (
            <button className="pt-btn pt-btn--primary" disabled={!ebayConfigured || state.loading} onClick={onCheck}>
              {state.loading ? 'Checking eBay…' : snap ? 'Refresh' : 'Check eBay'}
            </button>
          )}
          <a className="pt-btn" href={ebay(ebaySearchUrl(item.query, false), 'pt-search')} target="_blank" rel="noreferrer">
            See it on eBay
            <span className="ext" aria-hidden="true">↗</span>
          </a>
          <a className="pt-btn" href={ebay(ebaySearchUrl(item.query, true), 'pt-sold')} target="_blank" rel="noreferrer">
            Sold listings
            <span className="ext" aria-hidden="true">↗</span>
          </a>
          {snap && (
            <button className="pt-btn" onClick={copy}>
              {copied ? 'Copied' : 'Copy summary'}
            </button>
          )}
          {onEdit && (
            <button className="pt-btn pt-btn--quiet" onClick={onEdit}>
              Edit
            </button>
          )}
          {onRemove && (
            <button className="pt-btn pt-btn--quiet" onClick={onRemove} aria-label={`Stop tracking ${item.name}`}>
              Remove
            </button>
          )}
        </div>
        <div className="pt-price">
          <div className="pt-eyebrow">Market price</div>
          {state.loading && !snap ? (
            <div className="pt-skel" style={{ height: 46, width: 170, marginTop: 6 }} />
          ) : (
            <div className="pt-price-num">{money(snap ? snap.market : stored?.market)}</div>
          )}
          {snap ? (
            <>
              <ConfidencePill snap={snap} />
              <div className="pt-price-note">
                {confidenceOf(snap).reason}. eBay asking prices, checked {timeAgo(snap.fetchedAt, now)}.
                {onCheck && now - new Date(snap.fetchedAt).getTime() > 30 * 60000 && <span className="pt-stale"> Refresh for a current price.</span>}
              </div>
            </>
          ) : (
            <div className="pt-price-note">
              {stored && !snap && !state.loading
                ? `${stored.nClean} listings counted. eBay asking prices, checked ${timeAgo(stored.takenAt, now)}.`
                : state.loading
                  ? onCheck
                    ? 'Checking eBay…'
                    : 'Loading…'
                  : state.error
                    ? 'Could not reach eBay. Details below.'
                    : ebayConfigured
                      ? 'Not checked yet'
                      : 'eBay keys are not set'}
            </div>
          )}
        </div>
      </header>
      {zoom && img && (
        <div className="pt-ql pt-zoom" role="dialog" aria-modal="true" aria-label={item.name} onClick={() => setZoom(false)}>
          <figure onClick={(e) => e.stopPropagation()}>
            <img src={img} alt={item.name} />
            <figcaption>
              {item.name}
              {item.setName ? ` · ${item.setName}` : ''}
            </figcaption>
          </figure>
          <button className="pt-ql-x" autoFocus aria-label="Close" onClick={() => setZoom(false)}>
            ×
          </button>
        </div>
      )}
      {editing}
      {state.error &&
        (onCheck ? (
          <p className="pt-alert pt-alert--error">
            <strong>eBay check failed.</strong> {state.error}
          </p>
        ) : (
          <p className="pt-alert pt-alert--note">{state.error}</p>
        ))}
      {snap && snap.nClean < 5 && (
        <p className="pt-alert pt-alert--note">
          Only {snap.nClean} listing{snap.nClean === 1 ? '' : 's'} matched, so treat this price as a rough guide. Look at the skipped list
          below: the search words may be too strict.
        </p>
      )}
      {snap && state.full !== false && !(state.loading && snap.listings.length === 0 && snap.nClean > 0) ? <PriceInsight snap={snap} /> : state.loading ? <InsightSkeleton /> : null}
    </article>
  )
}

// --- Home: every tracked item as a card you can search, filter and sort ---

// "Ponyta 0107/07" -> name "Ponyta", number "0107/07".
function splitName(name: string): { title: string; number: string | null } {
  const m = name.match(/^(.*?)\s+(\d{2,4}\/\d{2,3})\s*$/)
  return m ? { title: m[1], number: m[2] } : { title: name, number: null }
}
const setOrder = (setName: string | null) => {
  const m = (setName ?? '').match(/(\d+(?:\.\d+)?)\s*$/)
  return m ? Number(m[1]) : 9999
}
const shortSet = (setName: string) => setName.replace(/^Gem Pack /, '')

// Matches STORE_EVERY_MS on the server: a saved price older than this is re-checked.
const STALE_MS = 12 * 60 * 60 * 1000

type SortKey = 'set' | 'high' | 'low' | 'name'
export type HomeFilters = { q: string; set: string; sort: SortKey }

export function TrackerHome({
  items,
  lookups,
  hrefFor,
  onOpen,
  actions,
  initialSet = 'all',
  filters,
  onFilters,
  stored,
  feed,
  now: nowProp,
}: {
  items: WatchItem[]
  lookups: Record<string, LookupState>
  hrefFor: (id: string) => string
  onOpen: (id: string) => void
  actions?: React.ReactNode
  initialSet?: string
  /** Search, set and sort, held by the parent so they survive opening a card. */
  filters?: HomeFilters
  onFilters?: (f: HomeFilters) => void
  /** Saved prices, shown until (or instead of) a live check. */
  stored?: Record<string, StoredPrice>
  /** Listing activity from our own records. */
  feed?: MarketFeed
  /** Fixed clock for a stable render; defaults to now. */
  now?: number
}) {
  const [own, setOwn] = React.useState<HomeFilters>({ q: '', set: initialSet, sort: 'set' })
  const f = filters ?? own
  const update = (patch: Partial<HomeFilters>) => (onFilters ?? setOwn)({ ...f, ...patch })
  const { q, set, sort } = f
  const setQ = (v: string) => update({ q: v })
  const setSet = (v: string) => update({ set: v })
  const setSort = (v: SortKey) => update({ sort: v })

  const sets = [...new Set(items.map((i) => i.setName ?? 'Other'))].sort((a, b) => setOrder(a) - setOrder(b) || a.localeCompare(b))
  // The numbers for a tile: a live check from this visit if there is one, else the saved price.
  const numbers = (id: string): { market: number | null; nClean: number; level: 'high' | 'medium' | 'low'; at: string } | null => {
    const snap = lookups[id]?.snapshot
    if (snap) return { market: snap.market, nClean: snap.nClean, level: confidenceOf(snap).level, at: snap.fetchedAt }
    const st = stored?.[id]
    return st ? { market: st.market, nClean: st.nClean, level: st.level, at: st.takenAt } : null
  }
  const price = (i: WatchItem) => numbers(i.id)?.market ?? null
  const words = q.toLowerCase().split(/\s+/).filter(Boolean)
  const shown = items
    .filter((i) => set === 'all' || (i.setName ?? 'Other') === set)
    .filter((i) => {
      const hay = `${i.name} ${i.setName ?? ''} ${i.kind === 'sealed' ? 'sealed' : 'card'}`.toLowerCase()
      return words.every((w) => hay.includes(w))
    })
  const bySet = (a: WatchItem, b: WatchItem) => setOrder(a.setName) - setOrder(b.setName) || a.name.localeCompare(b.name)
  const sorted = [...shown].sort((a, b) => {
    if (sort === 'name') return a.name.localeCompare(b.name)
    if (sort === 'set') return bySet(a, b)
    const pa = price(a)
    const pb = price(b)
    if (pa === null || pb === null) return pa === null ? (pb === null ? bySet(a, b) : 1) : -1
    return sort === 'high' ? pb - pa : pa - pb
  })
  const grouped = false

  const priced = items.filter((i) => price(i) !== null)

  const tile = (i: WatchItem, rank?: number) => {
    const st = lookups[i.id] ?? {}
    const num = numbers(i.id)
    const { title, number } = splitName(i.name)
    const img = ownImageFor(i)
    return (
      <a
        key={i.id}
        className="pt-item"
        href={hrefFor(i.id)}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
          e.preventDefault()
          onOpen(i.id)
        }}
      >
        <div className="pt-item-art">
          {rank && <span className="pt-item-rank">#{rank}</span>}
          {img ? <img src={img} alt="" loading="lazy" /> : <div className="ph" />}
        </div>
        <div className="pt-item-body">
          <div className="pt-item-name">{title}</div>
          <div className="pt-item-num">{[grouped ? null : i.setName && shortSet(i.setName), number].filter(Boolean).join(' · ') || (i.kind === 'sealed' ? 'Sealed' : 'Card')}</div>
          {num ? (
            <div className="pt-item-price">{num.market === null ? 'No price' : money(num.market)}</div>
          ) : st.error ? (
            <div className="pt-item-price" style={{ fontSize: 15, fontWeight: 600 }}>Not available</div>
          ) : (
            <div className="pt-item-price">
              <div className="pt-skel" style={{ height: 24, width: 96 }} />
            </div>
          )}
          <div className="pt-item-meta">
            {num && num.market !== null ? (
              <>
                <i className={`pt-dot pt-dot--${num.level}`} />
                {num.level[0].toUpperCase() + num.level.slice(1)} · {num.nClean} listings
              </>
            ) : num ? (
              'No matching listings'
            ) : st.error ? (
              'eBay check failed'
            ) : (
              'Checking eBay…'
            )}
          </div>
        </div>
      </a>
    )
  }

  // The feed's own clock keeps "5m ago" identical on the server and in the browser.
  const ebay = React.useContext(EbayLinkContext)
  const now = nowProp ?? (feed?.generatedAt ? new Date(feed.generatedAt).getTime() : Date.now())
  const byId = new Map(items.map((i) => [i.id, i]))
  const open = (id: string) => (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    e.preventDefault()
    onOpen(id)
  }
  const ago = (iso: string) => {
    const mins = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60000))
    if (mins < 1) return 'just now'
    if (mins < 60) return `${mins}m ago`
    if (mins < 60 * 24) return `${Math.round(mins / 60)}h ago`
    const days = Math.round(mins / 1440)
    return days < 7 ? `${days}d ago` : new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }
  const delta = (id: string) => {
    const st = stored?.[id]
    const cur = numbers(id)?.market
    if (!st || st.prevMarket === null || cur === null || cur === undefined) return null
    const d = Math.round((cur - st.prevMarket) * 100) / 100
    return Math.abs(d) < 0.01 ? null : d
  }
  const ranked = [...priced].sort((a, b) => (price(b) as number) - (price(a) as number))
  const suggestions = words.length > 0 ? sorted.slice(0, 6) : []
  const movers = ranked
    .map((i) => ({ i, d: delta(i.id) }))
    .filter((m): m is { i: WatchItem; d: number } => m.d !== null)
    .sort((a, b) => Math.abs(b.d) - Math.abs(a.d))
    .slice(0, 5)
  const [feedKind, setFeedKind] = React.useState<'all' | 'moves'>('all')
  const [feedAll, setFeedAll] = React.useState(false)
  const events = (feed?.events ?? []).filter((e) => byId.has(e.watchItemId))
  const feedShown = events.filter((e) =>
    feedKind === 'all' ? true : e.kind === 'drop' || e.kind === 'rise',
  )
  const FEED_FIRST = 12
  // How a listing's total sits against its card's market price.
  const vsMarket = (e: MarketEvent): { text: string; cls: string; title: string; pct: number } | null => {
    const it = byId.get(e.watchItemId)
    const m = it ? price(it) : null
    if (m === null || m <= 0) return null
    const pct = Math.round(((e.total - m) / m) * 100)
    const title = `Compared with the ${money(m)} market price`
    if (Math.abs(pct) < 3) return { text: 'at market', cls: '', title, pct }
    return { text: `${Math.abs(pct)}% ${pct < 0 ? 'under' : 'over'}`, cls: pct < 0 ? 'under' : 'over', title, pct }
  }
  // Listings sitting furthest under their card's market price, one per card.
  const deals = (() => {
    const seen = new Set<string>()
    return events
      .map((e) => ({ e, vs: vsMarket(e) }))
      .filter((x): x is { e: MarketEvent; vs: NonNullable<ReturnType<typeof vsMarket>> } => !!x.vs && x.vs.pct <= -5 && x.vs.pct >= -45)
      .sort((a, b) => a.vs.pct - b.vs.pct)
      .filter((x) => (seen.has(x.e.watchItemId) ? false : (seen.add(x.e.watchItemId), true)))
      .slice(0, 5)
  })()
  const kindCount = (_k: 'moves') => events.filter((e) => e.kind === 'drop' || e.kind === 'rise').length
  const BADGE: Record<MarketEvent['kind'], string> = { new: 'New', listed: 'Listed', drop: 'Price drop', rise: 'Price up' }

  return (
    <>
      <header className="pt-hero">
        <div className="pt-hero-top">
          <div className="pt-hero-eyebrow">
            <i className="pt-live" />
            Chinese Pokémon price tracker
          </div>
          {actions}
        </div>
        <div className="pt-hero-art" aria-hidden="true">
          {ranked
            .slice(0, 3)
            .map((i) => ownImageFor(i))
            .filter((src): src is string => !!src)
            .map((src, n) => (
              <img key={src} src={src} alt="" className={`a${n}`} />
            ))}
        </div>
        <h1>What Chinese chase cards are going for right now</h1>
        <p>
          Real eBay Buy It Now listings for every Gem Pack exclusive, checked card by card and boiled down to one market price you
          can trust.
        </p>
        <form
          className="pt-hero-search"
          role="search"
          onSubmit={(e) => {
            e.preventDefault()
            if (sorted.length === 1 || (words.length > 0 && sorted.length > 0)) onOpen(sorted[0].id)
          }}
        >
          <input
            type="search"
            placeholder="Search a card: Umbreon, 0307/07, Vol. 4"
            aria-label="Search tracked cards"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            autoComplete="off"
          />
          <button type="submit">Search</button>
          {words.length > 0 && (
            <div className="pt-sug" role="listbox" aria-label="Matching cards">
              {suggestions.length === 0 ? (
                <div className="pt-sug-none">No tracked card matches that yet.</div>
              ) : (
                suggestions.map((i) => {
                  const img = ownImageFor(i)
                  const { title, number } = splitName(i.name)
                  return (
                    <a key={i.id} href={hrefFor(i.id)} onClick={open(i.id)} role="option" aria-selected="false">
                      {img ? <img src={img} alt="" /> : <span className="ph" />}
                      <span>
                        <b>{title}</b>
                        <small>{[i.setName, number].filter(Boolean).join(' · ')}</small>
                      </span>
                      <strong>{money(price(i))}</strong>
                    </a>
                  )
                })
              )}
            </div>
          )}
        </form>
        <div className="pt-hero-quick">
          <span>Jump to</span>
          {sets.map((sName) => (
            <a
              key={sName}
              href="#pt-all"
              onClick={() => update({ q: '', set: sName })}
              aria-current={set === sName ? 'true' : undefined}
            >
              {shortSet(sName)}
            </a>
          ))}
        </div>
      </header>

      {ranked.length > 0 && (
        <div className="pt-ticker" aria-label="Market prices, highest first">
          <div className="pt-ticker-track">
            {[0, 1].map((copy) => (
              <div key={copy} className="pt-ticker-set" aria-hidden={copy === 1 ? 'true' : undefined}>
                {ranked.map((i) => {
                  const d = delta(i.id)
                  const { title } = splitName(i.name)
                  return (
                    <a key={i.id} href={hrefFor(i.id)} onClick={open(i.id)} tabIndex={copy === 1 ? -1 : undefined}>
                      <b>{title}</b>
                      <small>{i.setName ? shortSet(i.setName) : ''}</small>
                      <strong>{money(price(i))}</strong>
                      {d !== null && <em className={d > 0 ? 'up' : 'down'}>{d > 0 ? '▲' : '▼'} {money(Math.abs(d))}</em>}
                    </a>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="pt-market">
        <section className="pt-board">
          <div className="pt-group-head">
            <h3>Latest on eBay</h3>
            {kindCount('moves') > 0 && (
            <div className="pt-seg" role="group" aria-label="Filter activity">
              <button aria-pressed={feedKind === 'all'} onClick={() => setFeedKind('all')}>
                All
              </button>
              {kindCount('moves') > 0 && (
                <button aria-pressed={feedKind === 'moves'} onClick={() => setFeedKind('moves')}>
                  Price moves
                </button>
              )}
            </div>
            )}
          </div>
          {feedShown.length === 0 ? (
            <div className="pt-empty">Listing activity shows here once each card has been checked.</div>
          ) : (
            <ol className="pt-lgrid">
              {(feedAll ? feedShown : feedShown.slice(0, FEED_FIRST)).map((e) => {
                const it = byId.get(e.watchItemId) as WatchItem
                const art = ownImageFor(it)
                const { title, number } = splitName(it.name)
                const vs = vsMarket(e)
                return (
                  <li key={`${e.watchItemId}-${e.itemNumber}`} className="pt-lcard">
                    <a className="pt-lcard-img" href={hrefFor(it.id)} onClick={open(it.id)} title={e.title ?? it.name}>
                      {e.imageUrl ? (
                        <img src={e.imageUrl} alt="" loading="lazy" referrerPolicy="no-referrer" />
                      ) : art ? (
                        <img className="art" src={art} alt="" loading="lazy" />
                      ) : null}
                      {(e.kind === 'drop' || e.kind === 'rise') && <span className={`pt-badge pt-badge--${e.kind}`}>{BADGE[e.kind]}</span>}
                    </a>
                    <div className="pt-lcard-body">
                      <div className="pt-lcard-top">
                        <b>{money(e.total)}</b>
                        {vs && <span className={`pt-vs ${vs.cls}`} title={vs.title}>{vs.text}</span>}
                      </div>
                      <a className="pt-lcard-name" href={hrefFor(it.id)} onClick={open(it.id)}>
                        {title} <small>{[it.setName && shortSet(it.setName), number].filter(Boolean).join(' · ')}</small>
                      </a>
                      <div className="pt-lcard-meta">
                        <span>
                          {e.prevTotal !== null
                            ? `was ${money(e.prevTotal)}`
                            : e.shipping === null
                              ? 'Shipping not shown'
                              : e.shipping === 0
                                ? 'Free shipping'
                                : `${money(e.shipping)} shipping`}
                          {e.bestOffer ? ' · offers' : ''}
                        </span>
                        {e.country && <SellerFlag country={e.country} code={false} />}
                      </div>
                      <div className="pt-lcard-foot">
                        <span>{ago(e.at)}</span>
                        <a href={ebay(`https://www.ebay.com/itm/${e.itemNumber}`, 'pt-board')} target="_blank" rel="noreferrer" aria-label={`Open this ${title} listing on eBay`}>
                          eBay <span aria-hidden="true">↗</span>
                        </a>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ol>
          )}
          {feedShown.length > FEED_FIRST && (
            <div className="pt-more">
              <button className="pt-btn" onClick={() => setFeedAll(!feedAll)}>
                {feedAll ? 'Show fewer' : `Show ${feedShown.length - FEED_FIRST} more`}
              </button>
            </div>
          )}
        </section>

        <aside className="pt-side">
          <div className="pt-group-head">
            <h3>Biggest chases</h3>
            <span>Market price</span>
          </div>
          <ol className="pt-rank-list">
            {ranked.slice(0, 8).map((i, n) => {
              const img = ownImageFor(i)
              const { title } = splitName(i.name)
              const num = numbers(i.id)
              return (
                <li key={i.id}>
                  <a href={hrefFor(i.id)} onClick={open(i.id)}>
                    <span className="n">{n + 1}</span>
                    {img ? <img src={img} alt="" loading="lazy" /> : <span className="ph" />}
                    <span className="t">
                      <b>{title}</b>
                      <small>
                        {i.setName ? shortSet(i.setName) : ''}
                        {num ? ` · ${num.nClean} listings` : ''}
                      </small>
                    </span>
                    <strong>{money(price(i))}</strong>
                  </a>
                </li>
              )
            })}
          </ol>
          {deals.length > 0 && (
            <>
              <div className="pt-group-head">
                <h3>Under market right now</h3>
                <span>Asking price</span>
              </div>
              <ol className="pt-rank-list">
                {deals.map(({ e, vs }) => {
                  const it = byId.get(e.watchItemId) as WatchItem
                  const img = e.imageUrl ?? ownImageFor(it)
                  const { title } = splitName(it.name)
                  return (
                    <li key={e.itemNumber}>
                      <a href={hrefFor(it.id)} onClick={open(it.id)}>
                        {img ? <img src={img} alt="" loading="lazy" referrerPolicy="no-referrer" /> : <span className="ph" />}
                        <span className="t">
                          <b>{title}</b>
                          <small>
                            {money(e.total)} · market {money(price(it))}
                          </small>
                        </span>
                        <span className="pt-move up">{Math.abs(vs.pct)}% under</span>
                      </a>
                    </li>
                  )
                })}
              </ol>
            </>
          )}
          {movers.length > 0 && (
            <>
              <div className="pt-group-head">
                <h3>Moved since last check</h3>
                <span>Market price</span>
              </div>
              <ol className="pt-rank-list">
                {movers.map(({ i, d }) => {
                  const img = ownImageFor(i)
                  const { title } = splitName(i.name)
                  return (
                    <li key={i.id}>
                      <a href={hrefFor(i.id)} onClick={open(i.id)}>
                        {img ? <img src={img} alt="" loading="lazy" /> : <span className="ph" />}
                        <span className="t">
                          <b>{title}</b>
                          <small>
                            {i.setName ? shortSet(i.setName) : ''} · now {money(price(i))}
                          </small>
                        </span>
                        <span className={`pt-move ${d > 0 ? 'up' : 'down'}`}>
                          {d > 0 ? '▲' : '▼'} {money(Math.abs(d))}
                        </span>
                      </a>
                    </li>
                  )
                })}
              </ol>
            </>
          )}
        </aside>
      </div>

      <div className="pt-steps">
        <div>
          <div className="pt-eyebrow">01 · The exact card</div>
          <p>Every listing has to name the card and its number. Graded copies, bundles, multi-card lots and auctions are left out.</p>
        </div>
        <div>
          <div className="pt-eyebrow">02 · What a shopper sees</div>
          <p>Prices include shipping to the US and follow eBay&apos;s own order, so the number matches what you find when you look.</p>
        </div>
        <div>
          <div className="pt-eyebrow">03 · Shown, not claimed</div>
          <p>Open any card to see the listings behind its price, the ones that were skipped and why, and how sure the number is.</p>
        </div>
      </div>

      <div className="pt-group-head" id="pt-all">
        <h3>{set !== 'all' ? set : words.length > 0 ? 'Search results' : 'All tracked cards'}</h3>
        <div className="pt-group-tools">
          <span>{sorted.length === 1 ? '1 card' : `${sorted.length} cards`}</span>
          {(set !== 'all' || words.length > 0) && (
            <button className="pt-btn pt-btn--sm" onClick={() => update({ q: '', set: 'all' })}>
              Show all
            </button>
          )}
          <label className="pt-home-sort">
            <span className="sr">Sort</span>
            <select className="pt-select" aria-label="Sort cards" value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
              <option value="set">Sort: by set</option>
              <option value="high">Sort: price, high to low</option>
              <option value="low">Sort: price, low to high</option>
              <option value="name">Sort: name</option>
            </select>
          </label>
        </div>
      </div>
      {sets.length > 1 && (
        <div className="pt-setchips" role="group" aria-label="Filter by set">
          <button className="pt-chip" aria-pressed={set === 'all'} onClick={() => setSet('all')}>
            All sets
          </button>
          {sets.map((sName) => (
            <button key={sName} className="pt-chip" aria-pressed={set === sName} onClick={() => setSet(set === sName ? 'all' : sName)}>
              {shortSet(sName)} <b>{items.filter((i) => (i.setName ?? 'Other') === sName).length}</b>
            </button>
          ))}
        </div>
      )}
      {sorted.length === 0 ? (
        <div className="pt-empty">{items.length === 0 ? 'Nothing is being tracked yet.' : 'No tracked card matches that. Try a shorter search, or Show all.'}</div>
      ) : (
        <div className="pt-grid">{sorted.map((i) => tile(i))}</div>
      )}
    </>
  )
}

// A short shelf of other tracked cards under an open card.
function MoreCards({
  title,
  items,
  lookups,
  stored,
  hrefFor,
  onOpen,
}: {
  title: string
  items: WatchItem[]
  lookups: Record<string, LookupState>
  stored?: Record<string, StoredPrice>
  hrefFor: (id: string) => string
  onOpen: (id: string) => void
}) {
  return (
    <section className="pt-group" style={{ marginTop: 6 }}>
      <div className="pt-group-head">
        <h3>{title}</h3>
      </div>
      <div className="pt-more-row">
        {items.map((i) => {
          const m = lookups[i.id]?.snapshot ? lookups[i.id]?.snapshot?.market : stored?.[i.id]?.market
          const img = ownImageFor(i)
          const { title: t, number } = splitName(i.name)
          return (
            <a
              key={i.id}
              className="pt-mini"
              href={hrefFor(i.id)}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
                e.preventDefault()
                onOpen(i.id)
              }}
            >
              {img ? <img src={img} alt="" loading="lazy" /> : <span className="ph" />}
              <span>
                <b>{t}</b>
                <small>{[i.setName && shortSet(i.setName), number].filter(Boolean).join(' · ')}</small>
                <strong>{m !== undefined ? money(m) : lookups[i.id]?.error ? 'Not available' : '…'}</strong>
              </span>
            </a>
          )
        })}
      </div>
    </section>
  )
}

const plainLink = (url: string) => url

const DISCLOSURE = (
  <p style={{ fontSize: 12.5, color: '#3d4756', margin: '14px 0 0', maxWidth: 900 }}>
    Links to eBay on this page are affiliate links. When you buy through one, EBI Collectibles may earn a commission from eBay at no
    extra cost to you.
  </p>
)

const HOW_IT_WORKS = (
  <details style={{ fontSize: 13.5, maxWidth: 900, marginTop: 8 }}>
    <summary style={{ cursor: 'pointer', fontWeight: 600 }}>How the market price is worked out</summary>
    <p style={{ margin: '8px 0 0', lineHeight: 1.5 }}>
      It reads the first 200 Buy It Now results in eBay&apos;s own order, with shipping as a US buyer sees it. That order is the unpaid
      ranking, so sponsored placement does not move the price. Anything that is not the exact item is skipped with a reason, including a
      title or description that says it is more than one card or a graded one. A seller with several copies counts each time, sellers
      with no feedback yet are left out, only listings shipping from the US or China count, prices under half or over double the rest are dropped, and the first 20 left are used, with
      the top 10 counting double. The market price is the weighted middle of those. Confidence is high with 10 or more listings that
      agree, medium with 5 or more, and low below that. Every card is re-checked on a schedule, about twice a day, and the page
      shows what the last check found.
    </p>
  </details>
)

export function Watchlist({
  items,
  prices,
  feed,
  ebayConfigured,
  readOnly = false,
  selectedId,
  onSelect,
  hrefFor,
}: {
  items: WatchItem[]
  /** Saved prices from our own database, newest per item. */
  prices?: Record<string, StoredPrice>
  /** Listing activity from our own records, for the landing page. */
  feed?: MarketFeed
  ebayConfigured: boolean
  readOnly?: boolean
  selectedId?: string
  onSelect: (id: string | null) => void
  hrefFor: (id: string | null) => string
}) {
  const router = useRouter()
  const [lookups, setLookups] = React.useState<Record<string, LookupState>>({})
  const [form, setForm] = React.useState<Form | null>(null)
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [now, setNow] = React.useState(() => (feed?.generatedAt ? new Date(feed.generatedAt).getTime() : Date.now()))
  const [filters, setFilters] = React.useState<HomeFilters>({ q: '', set: 'all', sort: 'set' })

  // Keeps "checked 3 min ago" fresh.
  React.useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000)
    return () => clearInterval(t)
  }, [])

  const check = React.useCallback(
    async (id: string, opts: { full?: boolean; fresh?: boolean } = {}) => {
      const full = opts.full ?? false
      setLookups((l) => ({ ...l, [id]: { ...l[id], loading: true, error: undefined } }))
      const res = await (readOnly ? publicCheckWatchItem : adminCheckWatchItem)({
        data: { id, summary: !full, fresh: !readOnly && !!opts.fresh },
      }).catch((e: unknown) => ({ ok: false as const, error: e instanceof Error ? e.message : 'Lookup failed' }))
      setNow(Date.now())
      setLookups((l) => {
        const prev = l[id]
        if (!res.ok) return { ...l, [id]: { snapshot: prev?.snapshot, full: prev?.full, error: res.error } }
        // Numbers arriving late must not replace listings already loaded.
        if (!full && prev?.full && prev.snapshot) return { ...l, [id]: { snapshot: prev.snapshot, full: true } }
        return { ...l, [id]: { snapshot: res.snapshot, full } }
      })
    },
    [readOnly],
  )

  // Home grid shows saved prices. Only items with no saved price, or one
  // older than half a day, are re-checked on eBay, three at a time.
  const started = React.useRef(false)
  React.useEffect(() => {
    // Visitors never start eBay checks: the public page shows what the schedule stored.
    if (started.current || !ebayConfigured || readOnly) return
    started.current = true
    const stale = (id: string) => {
      const at = prices?.[id]?.takenAt
      return !at || Date.now() - new Date(at).getTime() > STALE_MS
    }
    const queue = items.filter((i) => i.id !== selectedId && stale(i.id)).map((i) => i.id)
    const worker = async () => {
      for (let id = queue.shift(); id; id = queue.shift()) await check(id)
    }
    void Promise.all([worker(), worker(), worker()])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, ebayConfigured, check])

  // Detail: load the listings for the open item if only its numbers are in.
  const selected = selectedId ? items.find((i) => i.id === selectedId) : undefined
  const selState = selected ? lookups[selected.id] : undefined
  React.useEffect(() => {
    if (!selected || (!ebayConfigured && !readOnly)) return
    if (selState?.full || selState?.loading || selState?.error) return
    void check(selected.id, { full: true })
  }, [selected, selState?.full, selState?.loading, selState?.error, ebayConfigured, check])
  React.useEffect(() => {
    if (typeof window !== 'undefined') window.scrollTo({ top: 0 })
  }, [selectedId])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!form) return
    const name = form.name.trim()
    if (!name) {
      setError('Give it a name first.')
      return
    }
    const query = form.query.trim() || `pokemon ${form.setName} ${name} chinese`.replace(/\s+/g, ' ').trim()
    setSaving(true)
    setError(null)
    try {
      const saved = await adminSaveWatchItem({ data: { ...form, name, query, active: true } })
      setForm(null)
      await router.invalidate()
      if (ebayConfigured) void check(saved.id, { full: saved.id === selectedId, fresh: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save.')
    } finally {
      setSaving(false)
    }
  }

  async function remove(item: WatchItem) {
    if (!confirm(`Stop tracking ${item.name}?`)) return
    await adminDeleteWatchItem({ data: { id: item.id } })
    onSelect(null)
    await router.invalidate()
  }

  const formEl = form && (
    <ItemForm
      form={form}
      setForm={setForm}
      onSubmit={submit}
      onCancel={() => {
        setForm(null)
        setError(null)
      }}
      saving={saving}
      error={error}
    />
  )

  // Visitors' eBay links carry the affiliate tracking; the owner's admin links stay plain.
  const linker = readOnly ? epnLink : plainLink

  if (selected) {
    const ordered = [...items].sort((a, b) => setOrder(a.setName) - setOrder(b.setName) || a.name.localeCompare(b.name))
    const at = ordered.findIndex((i) => i.id === selected.id)
    const prev = ordered[(at - 1 + ordered.length) % ordered.length]
    const next = ordered[(at + 1) % ordered.length]
    const siblings = ordered.filter((i) => i.id !== selected.id && i.setName === selected.setName)
    const go = (id: string | null) => (e: React.MouseEvent) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
      e.preventDefault()
      setForm(null)
      onSelect(id)
    }
    // A summary-only snapshot has no listings yet: show the header price with the loading body.
    const st = selState ?? {}
    const panelState: LookupState = st.snapshot && !st.full ? { ...st, loading: true } : st
    return (
      <section className="pt" style={{ marginTop: 22 }}>
        <style>{TRACKER_CSS}</style>
        <EbayLinkContext.Provider value={linker}>
        <div className="pt-crumbs">
          <a className="pt-btn" href={hrefFor(null)} onClick={go(null)}>
            ← All cards
          </a>
          {ordered.length > 1 && (
            <div className="pt-crumbs-nav">
              <a className="pt-btn" href={hrefFor(prev.id)} onClick={go(prev.id)} title={prev.name}>
                ← Previous
              </a>
              <a className="pt-btn" href={hrefFor(next.id)} onClick={go(next.id)} title={next.name}>
                Next →
              </a>
            </div>
          )}
        </div>
        <ItemPanel
          key={selected.id}
          item={selected}
          state={panelState}
          ebayConfigured={ebayConfigured}
          now={now}
          editing={form?.id === selected.id ? formEl : undefined}
          onCheck={readOnly ? undefined : () => check(selected.id, { full: true, fresh: true })}
          stored={prices?.[selected.id]}
          onRemove={readOnly ? undefined : () => remove(selected)}
          onEdit={
            readOnly
              ? undefined
              : () =>
                  setForm(
                    form?.id === selected.id
                      ? null
                      : {
                          id: selected.id,
                          name: selected.name,
                          setName: selected.setName ?? '',
                          kind: selected.kind === 'sealed' ? 'sealed' : 'card',
                          query: selected.query,
                          requiredWords: selected.requiredWords,
                          excludeWords: selected.excludeWords,
                        },
                  )
          }
        />
        {ordered.length > 1 && (
          <MoreCards
            title={siblings.length > 0 ? `More from ${selected.setName}` : 'Other tracked cards'}
            items={(siblings.length > 0 ? siblings : ordered.filter((i) => i.id !== selected.id)).slice(0, 6)}
            lookups={lookups}
            stored={prices}
            hrefFor={hrefFor}
            onOpen={(id) => {
              setForm(null)
              onSelect(id)
            }}
          />
        )}
        {HOW_IT_WORKS}
        {readOnly && DISCLOSURE}
      </EbayLinkContext.Provider>
      </section>
    )
  }

  return (
    <section className="pt" style={{ marginTop: 22 }}>
      <style>{TRACKER_CSS}</style>
      <EbayLinkContext.Provider value={linker}>
      {form && !form.id && (
        <article className="pt-panel">
          <header className="pt-head" style={{ borderBottom: 0, paddingBottom: 6 }}>
            <div className="pt-headmain">
              <div className="pt-eyebrow">New item</div>
              <h3 className="pt-title">Track another item</h3>
            </div>
          </header>
          {formEl}
        </article>
      )}
      <TrackerHome
        items={items}
        lookups={lookups}
        hrefFor={hrefFor}
        onOpen={(id) => onSelect(id)}
        filters={filters}
        onFilters={setFilters}
        stored={prices}
        feed={feed}
        actions={
          !readOnly && !form ? (
            <button className="pt-btn pt-btn--primary" onClick={() => setForm(blank)}>
              Track another item
            </button>
          ) : undefined
        }
      />
      {HOW_IT_WORKS}
      {readOnly && DISCLOSURE}
      </EbayLinkContext.Provider>
    </section>
  )
}
