import * as React from 'react'
import { useRouter } from '@tanstack/react-router'
import { adminCheckWatchItem, adminDeleteWatchItem, adminSaveWatchItem, publicCheckWatchItem } from '~/server/price-tracker'
import type { EbaySnapshot } from '~/server/ebay'
import { CHINESE_EXCLUSIVES } from '~/data/chinese-exclusives'
import { ConfidencePill, InsightSkeleton, PriceInsight, SellerFlag, TRACKER_CSS, confidenceOf } from '~/components/PriceInsight'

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
  return new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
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
  onEdit,
  onRemove,
}: {
  item: WatchItem
  state: LookupState
  ebayConfigured: boolean
  now: number
  editing?: React.ReactNode
  onCheck: () => void
  onEdit?: () => void
  onRemove?: () => void
}) {
  const snap = state.snapshot
  const img = ownImageFor(item)
  const [copied, setCopied] = React.useState(false)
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
        {img && <img className="pt-art" src={img} alt="" width={96} height={134} />}
        <div className="pt-headmain">
          <div className="pt-eyebrow">{[item.setName, item.kind === 'sealed' ? 'Sealed' : 'Raw card'].filter(Boolean).join(' · ')}</div>
          <h3 className="pt-title">{item.name}</h3>
          <div className="pt-sub">Searching eBay for &ldquo;{item.query}&rdquo;</div>
        </div>
        <div className="pt-actions">
          <button className="pt-btn pt-btn--primary" disabled={!ebayConfigured || state.loading} onClick={onCheck}>
            {state.loading ? 'Checking eBay…' : snap ? 'Refresh' : 'Check eBay'}
          </button>
          <a className="pt-btn" href={ebaySearchUrl(item.query, false)} target="_blank" rel="noreferrer">
            See it on eBay
            <span className="ext" aria-hidden="true">↗</span>
          </a>
          <a className="pt-btn" href={ebaySearchUrl(item.query, true)} target="_blank" rel="noreferrer">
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
            <div className="pt-price-num">{money(snap?.market)}</div>
          )}
          {snap ? (
            <>
              <ConfidencePill snap={snap} />
              <div className="pt-price-note">
                {confidenceOf(snap).reason}. eBay asking prices, checked {timeAgo(snap.fetchedAt, now)}.
                {now - new Date(snap.fetchedAt).getTime() > 30 * 60000 && <span className="pt-stale"> Refresh for a current price.</span>}
              </div>
            </>
          ) : (
            <div className="pt-price-note">
              {state.loading ? 'Checking eBay…' : state.error ? 'Could not reach eBay. Details below.' : ebayConfigured ? 'Not checked yet' : 'eBay keys are not set'}
            </div>
          )}
        </div>
      </header>
      {editing}
      {state.error && (
        <p className="pt-alert pt-alert--error">
          <strong>eBay check failed.</strong> {state.error}
        </p>
      )}
      {snap && snap.nClean < 5 && (
        <p className="pt-alert pt-alert--note">
          Only {snap.nClean} listing{snap.nClean === 1 ? '' : 's'} matched, so treat this price as a rough guide. Look at the skipped list
          below: the search words may be too strict.
        </p>
      )}
      {snap ? <PriceInsight snap={snap} /> : state.loading ? <InsightSkeleton /> : null}
    </article>
  )
}

// A one-line read on every tracked item, shown when there are two or more.
// Each one jumps to its full panel.
export function WatchOverview({ items, lookups }: { items: WatchItem[]; lookups: Record<string, LookupState> }) {
  if (items.length < 2) return null
  return (
    <nav className="pt-over" aria-label="Tracked items">
      {items.map((it) => {
        const st = lookups[it.id] ?? {}
        const snap = st.snapshot
        const c = snap ? confidenceOf(snap) : null
        return (
          <a key={it.id} href={`#pt-item-${it.id}`}>
            <div className="pt-over-name">{it.name}</div>
            <div className="pt-over-row">
              <span className="pt-over-price">{st.loading && !snap ? '…' : money(snap?.market)}</span>
              <span className={`pt-over-conf${c ? ` pt-over-conf--${c.level}` : ''}`}>
                <i />
                {c ? c.label.replace(' confidence', '') : st.loading ? 'Checking' : st.error ? 'Failed' : 'Not checked'}
              </span>
            </div>
          </a>
        )
      })}
    </nav>
  )
}

export function Watchlist({ items, ebayConfigured, readOnly = false }: { items: WatchItem[]; ebayConfigured: boolean; readOnly?: boolean }) {
  const router = useRouter()
  const [lookups, setLookups] = React.useState<Record<string, LookupState>>({})
  const [form, setForm] = React.useState<Form | null>(null)
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [now, setNow] = React.useState(() => Date.now())

  // Keeps "checked 3 min ago" fresh.
  React.useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000)
    return () => clearInterval(t)
  }, [])

  const check = React.useCallback(async (id: string) => {
    setLookups((l) => ({ ...l, [id]: { ...l[id], loading: true, error: undefined } }))
    const res = await (readOnly ? publicCheckWatchItem : adminCheckWatchItem)({ data: { id } }).catch((e: unknown) => ({
      ok: false as const,
      error: e instanceof Error ? e.message : 'Lookup failed',
    }))
    setNow(Date.now())
    setLookups((l) => ({ ...l, [id]: res.ok ? { snapshot: res.snapshot } : { snapshot: l[id]?.snapshot, error: res.error } }))
  }, [readOnly])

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
  const anyLoading = Object.values(lookups).some((l) => l.loading)

  return (
    <section className="pt" style={{ marginTop: 22 }}>
      <style>{TRACKER_CSS}</style>
      <div className="pt-sechead" style={{ alignItems: 'center' }}>
        <div>
          <div className="pt-eyebrow">Price tracker</div>
          <h2 style={{ fontSize: 28, letterSpacing: '-0.02em', fontWeight: 700, margin: '2px 0 0', lineHeight: 1.1 }}>What it is going for on eBay</h2>
          <p style={{ maxWidth: 760 }}>
            Live Buy It Now asking prices for the exact item, the way a shopper meets them. Checked when you open this page. Nothing from
            eBay is saved.{readOnly ? ' Prices refresh at most every 15 minutes.' : ''}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {items.length > 1 && (
            <button
              className="pt-btn"
              disabled={!ebayConfigured || anyLoading}
              onClick={async () => {
                for (const item of items) await check(item.id)
              }}
            >
              Refresh all
            </button>
          )}
          {!form && !readOnly && (
            <button className="pt-btn pt-btn--primary" onClick={() => setForm(blank)}>
              Track another item
            </button>
          )}
        </div>
      </div>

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

      <WatchOverview items={items} lookups={lookups} />

      {items.length === 0 && !form ? (
        <div className="pt-panel" style={{ padding: 28, textAlign: 'center' }}>
          <p style={{ fontSize: 15, margin: readOnly ? 0 : '0 0 12px' }}>Nothing is being tracked yet.</p>
          {!readOnly && (
            <button className="pt-btn pt-btn--primary" onClick={() => setForm(blank)}>
              Track your first item
            </button>
          )}
        </div>
      ) : (
        items.map((c) => (
          <ItemPanel
            key={c.id}
            item={c}
            state={lookups[c.id] ?? {}}
            ebayConfigured={ebayConfigured}
            now={now}
            editing={form?.id === c.id ? formEl : undefined}
            onCheck={() => check(c.id)}
            onRemove={readOnly ? undefined : () => remove(c)}
            onEdit={readOnly ? undefined : () =>
              setForm(
                form?.id === c.id
                  ? null
                  : {
                      id: c.id,
                      name: c.name,
                      setName: c.setName ?? '',
                      kind: c.kind === 'sealed' ? 'sealed' : 'card',
                      query: c.query,
                      requiredWords: c.requiredWords,
                      excludeWords: c.excludeWords,
                    },
              )
            }
          />
        ))
      )}

      <details style={{ fontSize: 13.5, maxWidth: 900 }}>
        <summary style={{ cursor: 'pointer', fontWeight: 600 }}>How the market price is worked out</summary>
        <p style={{ margin: '8px 0 0', lineHeight: 1.5 }}>
          It reads the first 200 Buy It Now results in eBay&apos;s own order, with shipping as a US buyer sees it. That order is the
          unpaid ranking, so sponsored placement does not move the price. Anything that is not the exact item is skipped with a reason, including a title or description that says it is more than one card or a graded one.
          A seller with several copies counts each time, sellers with no feedback yet are left out, prices under half or over double the rest are dropped, and the first 20 left are used, with the top
          10 counting double. The market price is the weighted middle of those. Confidence is high with 10 or more listings that
          agree, medium with 5 or more, and low below that.
        </p>
      </details>
    </section>
  )
}
