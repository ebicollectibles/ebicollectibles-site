import * as React from 'react'
import { useRouter } from '@tanstack/react-router'
import { adminCheckWatchItem, adminDeleteWatchItem, adminSaveWatchItem } from '~/server/price-tracker'
import type { EbaySnapshot } from '~/server/ebay'
import { CHINESE_EXCLUSIVES } from '~/data/chinese-exclusives'
import { PriceInsight, SellerFlag } from '~/components/PriceInsight'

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

type LookupState = { loading?: boolean; error?: string; snapshot?: EbaySnapshot }
type Form = { id?: string; name: string; setName: string; kind: 'card' | 'sealed'; query: string; requiredWords: string; excludeWords: string }
const blank: Form = { name: '', setName: '', kind: 'card', query: '', requiredWords: '', excludeWords: CARD_DEFAULT_EXCLUDE }

const INK = '#131b28'
const MUTED = '#3d4756'
const LINE = '#e3e6ea'
const RUST = '#a85b2c'
const CREAM = '#fffaf1'

// Our own picture of the card, when the item is one of the Chinese
// exclusives we already hold art for (matched by card number and name).
function ownImageFor(item: WatchItem): string | null {
  const name = item.name.toLowerCase()
  const hit = CHINESE_EXCLUSIVES.find((c) => name.includes(c.number.toLowerCase()) && name.includes(c.name.toLowerCase()))
  return hit?.image ?? null
}

const ebaySearchUrl = (query: string, sold: boolean) =>
  `https://www.ebay.com/sch/i.html?_nkw=${encodeURIComponent(query)}${sold ? '&LH_Sold=1&LH_Complete=1' : '&LH_BIN=1'}`

const linkBtn: React.CSSProperties = { ...btnStyle, textDecoration: 'none', display: 'inline-block' }

export function ItemPanel({
  item,
  state,
  ebayConfigured,
  onCheck,
  onEdit,
  onRemove,
}: {
  item: WatchItem
  state: LookupState
  ebayConfigured: boolean
  onCheck: () => void
  onEdit: () => void
  onRemove: () => void
}) {
  const snap = state.snapshot
  const img = ownImageFor(item)
  const [copied, setCopied] = React.useState(false)
  const copy = async () => {
    if (!snap) return
    const text = `${item.name}${item.setName ? `, ${item.setName}` : ''}: market ${money(snap.market)} (eBay asking, ${snap.nClean} listings, ${money(snap.lowest)} to ${money(snap.highest)}), checked ${new Date(snap.fetchedAt).toLocaleString()}`
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <article style={{ border: `1px solid ${INK}`, borderRadius: 2, background: '#fff', overflow: 'hidden', marginBottom: 24 }}>
      <header style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'stretch', padding: 20, borderBottom: `1px solid ${INK}` }}>
        {img && <img src={img} alt="" width={96} height={134} style={{ borderRadius: 4, objectFit: 'cover', flex: '0 0 auto', alignSelf: 'center', boxShadow: '0 2px 10px rgba(19,27,40,.2)' }} />}
        <div style={{ flex: '1 1 280px', minWidth: 0, alignSelf: 'center' }}>
          <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, letterSpacing: '0.14em', textTransform: 'uppercase', color: RUST }}>
            {[item.setName, item.kind === 'sealed' ? 'Sealed' : 'Single card, raw'].filter(Boolean).join(' · ')}
          </div>
          <h3 style={{ fontSize: 26, letterSpacing: '-0.02em', lineHeight: 1.1, fontWeight: 700, margin: '6px 0 8px', color: INK }}>{item.name}</h3>
          <div style={{ fontSize: 13.5, color: MUTED }}>eBay search: &ldquo;{item.query}&rdquo;</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
            <button style={{ ...btnStyle, background: INK, color: '#fff', fontWeight: 600 }} disabled={!ebayConfigured || state.loading} onClick={onCheck}>
              {state.loading ? 'Checking eBay…' : snap ? 'Refresh' : 'Check eBay'}
            </button>
            <a style={linkBtn} href={ebaySearchUrl(item.query, false)} target="_blank" rel="noreferrer">
              Open on eBay
            </a>
            <a style={linkBtn} href={ebaySearchUrl(item.query, true)} target="_blank" rel="noreferrer">
              Sold on eBay
            </a>
            {snap && (
              <button style={btnStyle} onClick={copy}>
                {copied ? 'Copied' : 'Copy summary'}
              </button>
            )}
            <button style={btnStyle} onClick={onEdit}>
              Edit search
            </button>
            <button style={btnStyle} onClick={onRemove}>
              Remove
            </button>
          </div>
        </div>
        <div
          style={{
            flex: '0 1 250px',
            marginLeft: 'auto',
            background: CREAM,
            border: '1px solid #f0e3cc',
            borderRadius: 2,
            padding: '16px 20px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, letterSpacing: '0.14em', textTransform: 'uppercase', color: RUST }}>
            Market price
          </div>
          <div style={{ fontSize: 46, lineHeight: 1.05, letterSpacing: '-0.02em', fontWeight: 700, color: INK, fontVariantNumeric: 'tabular-nums', marginTop: 4 }}>
            {state.loading && !snap ? '…' : money(snap?.market)}
          </div>
          <div style={{ fontSize: 13, color: INK, marginTop: 6 }}>
            {snap
              ? `eBay asking, live · ${new Date(snap.fetchedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`
              : ebayConfigured
                ? 'Not checked yet'
                : 'eBay keys not set'}
          </div>
        </div>
      </header>
      {state.error && (
        <div style={{ padding: '12px 18px', color: '#b3261e', fontSize: 13, background: '#fff5f4', borderBottom: `1px solid ${LINE}` }}>{state.error}</div>
      )}
      {snap && (
        <div style={{ padding: 20 }}>
          <PriceInsight snap={snap} />
        </div>
      )}
    </article>
  )
}

export function Watchlist({ items, ebayConfigured }: { items: WatchItem[]; ebayConfigured: boolean }) {
  const router = useRouter()
  const [lookups, setLookups] = React.useState<Record<string, LookupState>>({})
  const [form, setForm] = React.useState<Form | null>(null)
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const check = React.useCallback(async (id: string) => {
    setLookups((l) => ({ ...l, [id]: { ...l[id], loading: true, error: undefined } }))
    const res = await adminCheckWatchItem({ data: { id } }).catch((e: unknown) => ({
      ok: false as const,
      error: e instanceof Error ? e.message : 'Lookup failed',
    }))
    setLookups((l) => ({ ...l, [id]: res.ok ? { snapshot: res.snapshot } : { snapshot: l[id]?.snapshot, error: res.error } }))
  }, [])

  // Check every tracked item once when the page opens.
  const started = React.useRef(false)
  React.useEffect(() => {
    if (started.current || !ebayConfigured) return
    started.current = true
    void (async () => {
      for (const item of items) await check(item.id)
    })()
  }, [items, ebayConfigured, check])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!form) return
    const name = form.name.trim()
    if (!name) return
    const query = form.query.trim() || `pokemon ${form.setName} ${name} chinese`.replace(/\s+/g, ' ').trim()
    setSaving(true)
    setError(null)
    try {
      const saved = await adminSaveWatchItem({ data: { ...form, name, query, active: true } })
      setForm(null)
      await router.invalidate()
      if (ebayConfigured) void check(saved.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save.')
    } finally {
      setSaving(false)
    }
  }

  async function remove(item: WatchItem) {
    if (!confirm(`Stop tracking ${item.name}?`)) return
    await adminDeleteWatchItem({ data: { id: item.id } })
    await router.invalidate()
  }

  const field = (label: string, key: keyof Form, placeholder = '', flex = '1 1 180px') => (
    <label style={{ fontSize: 12, flex }}>
      {label}
      <input
        style={{ ...inputStyle, width: '100%', display: 'block', marginTop: 4 }}
        placeholder={placeholder}
        value={(form?.[key] as string) ?? ''}
        onChange={(e) => form && setForm({ ...form, [key]: e.target.value })}
      />
    </label>
  )

  return (
    <section style={{ marginTop: 8 }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', margin: '0 0 6px' }}>
        <h2 style={{ fontSize: 28, letterSpacing: '-0.02em', fontWeight: 700, margin: 0 }}>Tracking</h2>
        {!form && (
          <button style={btnStyle} onClick={() => setForm(blank)}>
            Add item
          </button>
        )}
      </div>
      <details style={{ fontSize: 13.5, color: INK, margin: '0 0 14px', maxWidth: 900 }}>
        <summary style={{ cursor: 'pointer' }}>How the market price is worked out</summary>
        <p style={{ margin: '8px 0 0' }}>
          It reads the first 200 Buy It Now results in eBay&apos;s own order, with shipping as a US buyer sees it. That order is
          the unpaid ranking, so sponsored placement does not move the price. Anything that is not the exact item is skipped
          with a reason. Each seller counts once, prices under half or over double the rest are dropped, and the first 20 left
          are used, with the top 10 counting double. The market price is the weighted middle of those. These are asking
          prices, checked live when the page opens, and nothing from eBay is saved.
        </p>
      </details>

      {form && (
        <form onSubmit={submit} style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'flex-end', marginBottom: 14, background: '#f7f8fa', padding: 12, borderRadius: 8 }}>
          {field('Name', 'name', 'Ponyta 0107/07')}
          {field('Set', 'setName', 'Gem Pack Vol. 4')}
          <label style={{ fontSize: 12, flex: '0 1 120px' }}>
            Type
            <select
              style={{ ...inputStyle, width: '100%', display: 'block', marginTop: 4 }}
              value={form.kind}
              onChange={(e) => setForm({ ...form, kind: e.target.value as 'card' | 'sealed' })}
            >
              <option value="card">Card</option>
              <option value="sealed">Sealed</option>
            </select>
          </label>
          {field('eBay search (blank = name + set + chinese)', 'query', '', '2 1 280px')}
          {field('Title must have (comma separated; use | for either/or)', 'requiredWords', 'ponyta, 0107|07/07', '2 1 280px')}
          {field('Leave out titles with', 'excludeWords', '', '2 1 280px')}
          <button type="submit" style={btnStyle} disabled={saving}>
            {saving ? 'Saving…' : form.id ? 'Save and re-check' : 'Add'}
          </button>
          <button type="button" style={btnStyle} onClick={() => setForm(null)}>
            Cancel
          </button>
          {error && <div style={{ color: '#b3261e', fontSize: 12, width: '100%' }}>{error}</div>}
        </form>
      )}

      {items.length === 0 ? (
        <div style={{ fontSize: 13, color: MUTED }}>Nothing tracked yet.</div>
      ) : (
        items.map((c) => (
          <ItemPanel
            key={c.id}
            item={c}
            state={lookups[c.id] ?? {}}
            ebayConfigured={ebayConfigured}
            onCheck={() => check(c.id)}
            onRemove={() => remove(c)}
            onEdit={() => {
              setForm({
                id: c.id,
                name: c.name,
                setName: c.setName ?? '',
                kind: c.kind === 'sealed' ? 'sealed' : 'card',
                query: c.query,
                requiredWords: c.requiredWords,
                excludeWords: c.excludeWords,
              })
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          />
        ))
      )}
    </section>
  )
}
