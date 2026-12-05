import * as React from 'react'
import { adminEbayLookup } from '~/server/price-tracker'
import type { EbaySnapshot } from '~/server/ebay'

// Chase-card watchlist for /admin/price-tracker. The list of cards and their
// eBay searches is our own setting, kept in this browser's localStorage.
// eBay results are fetched live per click and never stored.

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
  return (
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <thead>
        <tr>
          <th style={thStyle}>Listing</th>
          <th style={{ ...thStyle, textAlign: 'right' }}>Price</th>
          <th style={{ ...thStyle, textAlign: 'right' }}>Ship</th>
          <th style={{ ...thStyle, textAlign: 'right' }}>Total</th>
          <th style={thStyle}>Condition</th>
          <th style={thStyle}>Seller</th>
          <th style={thStyle}>From</th>
        </tr>
      </thead>
      <tbody>
        {snap.listings.slice(0, 15).map((x) => (
          <tr key={x.itemId}>
            <td style={tdStyle}>
              <a href={x.url} target="_blank" rel="noreferrer" style={{ color: '#131b28' }}>
                {x.title}
              </a>
            </td>
            <td style={numStyle}>{money(x.price)}</td>
            <td style={numStyle}>{x.shipping === null ? '—' : x.shipping === 0 ? 'Free' : money(x.shipping)}</td>
            <td style={numStyle}>{money(x.total)}</td>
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

export interface WatchCard {
  id: string
  name: string
  setName: string
  query: string
  exclude: string
}

// Raw (ungraded) by default; for a graded price make a separate entry with
// e.g. "psa 10" in the search and psa removed from the leave-out list.
export const CARD_DEFAULT_EXCLUDE = 'psa, bgs, cgc, ace, graded, slab, proxy, custom, japanese, english, korean, lot, bundle'
const CARDS_KEY = 'ebi-price-tracker-cards-v1'

function loadCards(): WatchCard[] {
  try {
    const v = JSON.parse(localStorage.getItem(CARDS_KEY) || '[]')
    return Array.isArray(v) ? (v as WatchCard[]) : []
  } catch {
    return []
  }
}
function saveCards(cards: WatchCard[]) {
  try {
    localStorage.setItem(CARDS_KEY, JSON.stringify(cards))
  } catch {
    /* storage unavailable */
  }
}

type LookupState = { loading?: boolean; error?: string; snapshot?: EbaySnapshot }
const blank = { name: '', setName: '', query: '', exclude: CARD_DEFAULT_EXCLUDE }

export function ChaseCardWatchlist({ ebayConfigured }: { ebayConfigured: boolean }) {
  const [cards, setCards] = React.useState<WatchCard[]>([])
  const [lookups, setLookups] = React.useState<Record<string, LookupState>>({})
  const [form, setForm] = React.useState(blank)
  const [editing, setEditing] = React.useState<string | null>(null)
  const [open, setOpen] = React.useState<string | null>(null)

  React.useEffect(() => setCards(loadCards()), [])
  const persist = (next: WatchCard[]) => {
    setCards(next)
    saveCards(next)
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const name = form.name.trim()
    if (!name) return
    const query = form.query.trim() || `pokemon ${form.setName} ${name} chinese`.replace(/\s+/g, ' ').trim()
    if (editing) {
      persist(cards.map((c) => (c.id === editing ? { ...c, ...form, name, query } : c)))
    } else {
      persist([...cards, { id: crypto.randomUUID(), ...form, name, query }])
    }
    setForm(blank)
    setEditing(null)
  }

  async function check(c: WatchCard) {
    setLookups((l) => ({ ...l, [c.id]: { ...l[c.id], loading: true, error: undefined } }))
    const res = await adminEbayLookup({
      data: { query: c.query, excludeWords: c.exclude.split(',').map((w) => w.trim()).filter(Boolean), newOnly: false },
    }).catch((e: unknown) => ({ ok: false as const, error: e instanceof Error ? e.message : 'Lookup failed' }))
    setLookups((l) => ({ ...l, [c.id]: res.ok ? { snapshot: res.snapshot } : { error: res.error } }))
  }

  async function checkAll() {
    for (const c of cards) await check(c)
  }

  return (
    <section style={{ marginTop: 36 }}>
      <h2 style={{ fontSize: 18, margin: '0 0 4px' }}>Chase cards</h2>
      <p style={{ fontSize: 13, color: '#5a6875', margin: '0 0 12px', maxWidth: 820 }}>
        Singles to watch, such as a Gem pack chase card. Raw (ungraded) by default: graded slabs are left out. For a PSA 10
        price, add a second entry with &quot;psa 10&quot; in the search and psa taken out of the leave-out list. This list is
        saved in this browser.
      </p>

      <form onSubmit={submit} style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'flex-end', marginBottom: 12 }}>
        <label style={{ fontSize: 12, flex: '1 1 180px' }}>
          Card
          <input style={{ ...inputStyle, width: '100%', display: 'block', marginTop: 4 }} placeholder="Ponyta" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </label>
        <label style={{ fontSize: 12, flex: '1 1 160px' }}>
          Set
          <input style={{ ...inputStyle, width: '100%', display: 'block', marginTop: 4 }} placeholder="Gem Pack 4" value={form.setName} onChange={(e) => setForm({ ...form, setName: e.target.value })} />
        </label>
        <label style={{ fontSize: 12, flex: '2 1 260px' }}>
          eBay search (blank = card + set + chinese)
          <input style={{ ...inputStyle, width: '100%', display: 'block', marginTop: 4 }} value={form.query} onChange={(e) => setForm({ ...form, query: e.target.value })} />
        </label>
        <label style={{ fontSize: 12, flex: '2 1 260px' }}>
          Leave out titles with
          <input style={{ ...inputStyle, width: '100%', display: 'block', marginTop: 4 }} value={form.exclude} onChange={(e) => setForm({ ...form, exclude: e.target.value })} />
        </label>
        <button type="submit" style={btnStyle}>
          {editing ? 'Save' : 'Add card'}
        </button>
        {editing && (
          <button type="button" style={btnStyle} onClick={() => (setEditing(null), setForm(blank))}>
            Cancel
          </button>
        )}
        {cards.length > 0 && (
          <button type="button" style={btnStyle} disabled={!ebayConfigured} onClick={checkAll}>
            Check eBay for {cards.length}
          </button>
        )}
      </form>

      {cards.length > 0 && (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 760 }}>
            <thead>
              <tr>
                <th style={thStyle}>Card</th>
                <th style={thStyle}>Search</th>
                <th style={{ ...thStyle, textAlign: 'right' }}>eBay low</th>
                <th style={{ ...thStyle, textAlign: 'right' }}>eBay median</th>
                <th style={{ ...thStyle, textAlign: 'right' }}>Listings</th>
                <th style={thStyle} />
              </tr>
            </thead>
            <tbody>
              {cards.map((c) => {
                const l = lookups[c.id] ?? {}
                const snap = l.snapshot
                return (
                  <React.Fragment key={c.id}>
                    <tr>
                      <td style={tdStyle}>
                        <div style={{ fontWeight: 600 }}>{c.name}</div>
                        <div style={{ fontSize: 11.5, color: '#5a6875' }}>{c.setName}</div>
                      </td>
                      <td style={{ ...tdStyle, fontSize: 12, color: '#5a6875' }}>{c.query}</td>
                      <td style={numStyle}>{l.loading ? '…' : money(snap?.lowest)}</td>
                      <td style={numStyle}>{l.loading ? '…' : money(snap?.median)}</td>
                      <td style={numStyle}>{snap ? snap.shown : '—'}</td>
                      <td style={{ ...tdStyle, whiteSpace: 'nowrap' }}>
                        <button style={btnStyle} disabled={!ebayConfigured || l.loading} onClick={() => check(c)}>
                          eBay
                        </button>{' '}
                        <button style={btnStyle} onClick={() => setOpen(open === c.id ? null : c.id)}>
                          {open === c.id ? 'Hide' : 'Listings'}
                        </button>{' '}
                        <button
                          style={btnStyle}
                          onClick={() => {
                            setEditing(c.id)
                            setForm({ name: c.name, setName: c.setName, query: c.query, exclude: c.exclude })
                          }}
                        >
                          Edit
                        </button>{' '}
                        <button
                          style={btnStyle}
                          onClick={() => {
                            if (confirm(`Remove ${c.name}?`)) persist(cards.filter((x) => x.id !== c.id))
                          }}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                    {l.error && (
                      <tr>
                        <td colSpan={6} style={{ ...tdStyle, color: '#b3261e', fontSize: 12 }}>
                          {l.error}
                        </td>
                      </tr>
                    )}
                    {open === c.id && snap && (
                      <tr>
                        <td colSpan={6} style={{ ...tdStyle, background: '#f7f8fa' }}>
                          <div style={{ fontSize: 12, color: '#5a6875', marginBottom: 8 }}>
                            {snap.shown} listings shown of {snap.totalResults} matches, average {money(snap.average)} · checked{' '}
                            {new Date(snap.fetchedAt).toLocaleTimeString()}
                          </div>
                          <EbayListingsTable snap={snap} />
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
