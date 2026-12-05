import * as React from 'react'
import { useRouter } from '@tanstack/react-router'
import { adminCheckWatchItem, adminDeleteWatchItem, adminSaveWatchItem } from '~/server/price-tracker'
import type { EbaySnapshot } from '~/server/ebay'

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
            <td style={{ ...tdStyle, color: '#5a6875' }}>{ranked ? x.rank : i + 1}</td>
            <td style={tdStyle}>
              {/* Shown live from eBay, never saved. */}
              {x.imageUrl && <img src={x.imageUrl} alt="" width={44} height={44} loading="lazy" referrerPolicy="no-referrer" style={{ objectFit: 'cover', display: 'block' }} />}
            </td>
            <td style={tdStyle}>
              <a href={x.url} target="_blank" rel="noreferrer" style={{ color: '#131b28' }}>
                {x.title}
              </a>
              {x.bestOffer && <span style={{ fontSize: 11, color: '#9a6b00', marginLeft: 6, whiteSpace: 'nowrap' }}>takes offers</span>}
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
            <td style={{ ...tdStyle, fontSize: 12 }}>{x.country ?? '—'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function SkippedListingsTable({ snap }: { snap: EbaySnapshot }) {
  const [show, setShow] = React.useState(false)
  if (snap.skipped.length === 0) return null
  return (
    <div style={{ marginTop: 12 }}>
      <button style={btnStyle} onClick={() => setShow(!show)}>
        {show ? 'Hide' : 'Show'} {snap.skipped.length} skipped listing{snap.skipped.length === 1 ? '' : 's'} and why
      </button>
      {show && (
        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 8 }}>
          <thead>
            <tr>
              <th style={thStyle}>eBay #</th>
              <th style={thStyle}>Listing</th>
              <th style={{ ...thStyle, textAlign: 'right' }}>Total</th>
              <th style={thStyle}>Why skipped</th>
            </tr>
          </thead>
          <tbody>
            {snap.skipped.map((x) => (
              <tr key={`${x.rank}-${x.reason}`}>
                <td style={{ ...tdStyle, color: '#5a6875' }}>{x.rank}</td>
                <td style={tdStyle}>
                  <a href={x.url} target="_blank" rel="noreferrer" style={{ color: '#5a6875' }}>
                    {x.title}
                  </a>
                </td>
                <td style={numStyle}>{money(x.total)}</td>
                <td style={{ ...tdStyle, fontSize: 12 }}>{x.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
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

const spreadLabel = { tight: 'closely', moderate: 'fairly well', wide: 'poorly' } as const
const spreadColor = { tight: '#3f7a63', moderate: '#9a6b00', wide: '#b3261e' } as const

type LookupState = { loading?: boolean; error?: string; snapshot?: EbaySnapshot }
type Form = { id?: string; name: string; setName: string; kind: 'card' | 'sealed'; query: string; requiredWords: string; excludeWords: string }
const blank: Form = { name: '', setName: '', kind: 'card', query: '', requiredWords: '', excludeWords: CARD_DEFAULT_EXCLUDE }

export function Watchlist({ items, ebayConfigured }: { items: WatchItem[]; ebayConfigured: boolean }) {
  const router = useRouter()
  const [lookups, setLookups] = React.useState<Record<string, LookupState>>({})
  const [form, setForm] = React.useState<Form | null>(null)
  const [open, setOpen] = React.useState<string | null>(null)
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!form) return
    const name = form.name.trim()
    if (!name) return
    const query = form.query.trim() || `pokemon ${form.setName} ${name} chinese`.replace(/\s+/g, ' ').trim()
    setSaving(true)
    setError(null)
    try {
      await adminSaveWatchItem({ data: { ...form, name, query, active: true } })
      setForm(null)
      await router.invalidate()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save.')
    } finally {
      setSaving(false)
    }
  }

  async function check(id: string) {
    setLookups((l) => ({ ...l, [id]: { ...l[id], loading: true, error: undefined } }))
    const res = await adminCheckWatchItem({ data: { id } }).catch((e: unknown) => ({
      ok: false as const,
      error: e instanceof Error ? e.message : 'Lookup failed',
    }))
    setLookups((l) => ({ ...l, [id]: res.ok ? { snapshot: res.snapshot } : { error: res.error } }))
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
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', margin: '0 0 10px' }}>
        <h2 style={{ fontSize: 18, margin: 0 }}>Tracking</h2>
        {!form && (
          <button style={btnStyle} onClick={() => setForm(blank)}>
            Add item
          </button>
        )}
      </div>
      <p style={{ fontSize: 13, color: '#5a6875', margin: '0 0 12px', maxWidth: 860 }}>
        Market price comes from the first 20 matching Buy It Now listings in eBay&apos;s own order (price + shipping to a US
        buyer). Listings that are not the exact item are skipped with a reason, each seller counts once, prices far from the
        rest are dropped, and the first 10 count double. eBay&apos;s order here is the unpaid ranking, so sponsored placement
        does not move the price. Asking prices, checked live, not saved.
      </p>

      {form && (
        <form onSubmit={submit} style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'flex-end', marginBottom: 14, background: '#f7f8fa', padding: 12 }}>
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
          {field('Required words (comma separated)', 'requiredWords', 'ponyta, chinese', '1 1 200px')}
          {field('Leave out titles with', 'excludeWords', '', '2 1 280px')}
          <button type="submit" style={btnStyle} disabled={saving}>
            {saving ? 'Saving…' : form.id ? 'Save' : 'Add'}
          </button>
          <button type="button" style={btnStyle} onClick={() => setForm(null)}>
            Cancel
          </button>
          {error && <div style={{ color: '#b3261e', fontSize: 12, width: '100%' }}>{error}</div>}
        </form>
      )}

      {items.length === 0 ? (
        <div style={{ fontSize: 13, color: '#5a6875' }}>Nothing tracked yet.</div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 820 }}>
            <thead>
              <tr>
                <th style={thStyle}>Item</th>
                <th style={{ ...thStyle, textAlign: 'right' }}>Market price</th>
                <th style={thStyle}>Based on</th>
                <th style={thStyle} />
              </tr>
            </thead>
            <tbody>
              {items.map((c) => {
                const l = lookups[c.id] ?? {}
                const snap = l.snapshot
                return (
                  <React.Fragment key={c.id}>
                    <tr>
                      <td style={tdStyle}>
                        <div style={{ fontWeight: 600 }}>{c.name}</div>
                        <div style={{ fontSize: 11.5, color: '#5a6875' }}>
                          {[c.setName, c.kind === 'sealed' ? 'Sealed' : 'Card, raw'].filter(Boolean).join(' · ')}
                        </div>
                        <div style={{ fontSize: 11.5, color: '#5a6875' }}>Search: {c.query}</div>
                      </td>
                      <td style={{ ...numStyle, fontWeight: 700, fontSize: 18 }}>{l.loading ? '…' : money(snap?.market)}</td>
                      <td style={{ ...tdStyle, fontSize: 12, color: '#5a6875' }}>
                        {snap ? (
                          <>
                            {snap.nClean} listing{snap.nClean === 1 ? '' : 's'}, {money(snap.lowest)} to {money(snap.highest)}
                            <div>
                              Prices agree: <span style={{ color: spreadColor[snap.spread ?? 'wide'] }}>{spreadLabel[snap.spread ?? 'wide']}</span>
                              {' · '}
                              {snap.skipped.length} skipped
                            </div>
                            {snap.nClean < 5 && <div style={{ color: '#b3261e' }}>Too few listings to trust</div>}
                          </>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td style={{ ...tdStyle, whiteSpace: 'nowrap' }}>
                        <button style={btnStyle} disabled={!ebayConfigured || l.loading} onClick={() => check(c.id)}>
                          Check eBay
                        </button>{' '}
                        <button style={btnStyle} disabled={!snap} onClick={() => setOpen(open === c.id ? null : c.id)}>
                          {open === c.id ? 'Hide' : 'Listings'}
                        </button>{' '}
                        <button
                          style={btnStyle}
                          onClick={() =>
                            setForm({
                              id: c.id,
                              name: c.name,
                              setName: c.setName ?? '',
                              kind: c.kind === 'sealed' ? 'sealed' : 'card',
                              query: c.query,
                              requiredWords: c.requiredWords,
                              excludeWords: c.excludeWords,
                            })
                          }
                        >
                          Edit
                        </button>{' '}
                        <button style={btnStyle} onClick={() => remove(c)}>
                          Remove
                        </button>
                      </td>
                    </tr>
                    {l.error && (
                      <tr>
                        <td colSpan={4} style={{ ...tdStyle, color: '#b3261e', fontSize: 12 }}>
                          {l.error}
                        </td>
                      </tr>
                    )}
                    {open === c.id && snap && (
                      <tr>
                        <td colSpan={4} style={{ ...tdStyle, background: '#f7f8fa' }}>
                          <div style={{ fontSize: 12, color: '#5a6875', marginBottom: 8 }}>
                            {snap.nClean} listings counted of the first {snap.nRaw} eBay returned ({snap.totalResults} total matches) ·
                            checked {new Date(snap.fetchedAt).toLocaleTimeString()}
                          </div>
                          <EbayListingsTable snap={snap} />
                          <SkippedListingsTable snap={snap} />
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
