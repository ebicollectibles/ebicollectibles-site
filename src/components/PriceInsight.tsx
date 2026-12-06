import * as React from 'react'
import type { EbayListing, EbaySnapshot } from '~/server/ebay'

// Presentational pieces for one tracked item on /admin/price-tracker: the
// headline price, stat tiles, a price strip chart, listing cards and the
// skipped-listing breakdown. Pure (props in, markup out) so it can be
// rendered on its own. eBay photos are shown live and never saved.

const INK = '#131b28'
const MUTED = '#5a6875'
const LINE = '#e3e6ea'
const SOFT = '#f7f8fa'
const mono = "'IBM Plex Mono', monospace"
// Categorical pair for the chart (validated for colour-blind separation).
const US_COLOR = '#257de0'
const INTL_COLOR = '#f47230'

export const money = (n: number | null | undefined) => (n === null || n === undefined ? '—' : `$${n.toFixed(2)}`)
const isUS = (l: EbayListing) => (l.country ?? 'US') === 'US'

const COUNTRY_NAMES: Record<string, string> = { US: 'United States', CN: 'China', HK: 'Hong Kong', TW: 'Taiwan', JP: 'Japan', KR: 'South Korea', SG: 'Singapore', CA: 'Canada', GB: 'United Kingdom' }

// The seller's country as a real flag picture plus its two letters, on a
// white pill so it reads on top of a photo. Uses flag images rather than
// flag emoji, which Windows does not draw.
export function SellerFlag({ country, size = 18 }: { country: string | null; size?: number }) {
  if (!country || !/^[A-Za-z]{2}$/.test(country)) return <span>—</span>
  const code = country.toUpperCase()
  const name = COUNTRY_NAMES[code] ?? code
  const h = Math.round(size * 0.75)
  return (
    <span
      title={`Seller in ${name}`}
      aria-label={`Seller in ${name}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        background: '#fff',
        border: '1px solid #cfd4da',
        borderRadius: 4,
        padding: '2px 6px 2px 4px',
        fontFamily: "'IBM Plex Mono', monospace",
        fontSize: 11,
        color: '#131b28',
        lineHeight: 1,
        whiteSpace: 'nowrap',
      }}
    >
      <img
        src={`https://flagcdn.com/w40/${code.toLowerCase()}.png`}
        alt=""
        width={size}
        height={h}
        style={{ display: 'block', borderRadius: 2, objectFit: 'cover' }}
        onError={(e) => {
          e.currentTarget.style.display = 'none'
        }}
      />
      {code}
    </span>
  )
}

function median(values: number[]): number | null {
  if (values.length === 0) return null
  const s = [...values].sort((a, b) => a - b)
  const mid = Math.floor(s.length / 2)
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2
}

const eyebrow: React.CSSProperties = {
  fontFamily: mono,
  fontSize: 10.5,
  letterSpacing: '0.1em',
  textTransform: 'uppercase',
  color: MUTED,
}

function Tile({ label, value, note }: { label: string; value: React.ReactNode; note?: React.ReactNode }) {
  return (
    <div style={{ border: `1px solid ${LINE}`, borderRadius: 6, padding: '12px 14px', background: '#fff', minWidth: 0 }}>
      <div style={eyebrow}>{label}</div>
      <div style={{ fontSize: 20, fontWeight: 700, color: INK, marginTop: 6, fontVariantNumeric: 'tabular-nums' }}>{value}</div>
      {note && <div style={{ fontSize: 12, color: MUTED, marginTop: 4 }}>{note}</div>}
    </div>
  )
}

const AGREE = {
  tight: { label: 'Closely', note: 'Sellers are within a narrow band', color: '#3f7a63' },
  moderate: { label: 'Fairly well', note: 'Some spread between sellers', color: '#9a6b00' },
  wide: { label: 'Poorly', note: 'Prices are scattered: treat with care', color: '#b3261e' },
} as const

// --- Strip chart: one dot per counted listing along a price axis ---

const W = 1000
const PAD_X = 28
const AXIS_Y = 118

function niceTicks(lo: number, hi: number, count = 5): number[] {
  const span = hi - lo || 1
  const raw = span / count
  const mag = Math.pow(10, Math.floor(Math.log10(raw)))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw
  const ticks: number[] = []
  for (let t = Math.ceil(lo / step) * step; t <= hi + 1e-9; t += step) ticks.push(Math.round(t * 100) / 100)
  return ticks
}

export function PriceStrip({ snap }: { snap: EbaySnapshot }) {
  const [hover, setHover] = React.useState<{ l: EbayListing; x: number; y: number } | null>(null)
  const ls = snap.listings
  if (ls.length < 2 || snap.lowest === null || snap.highest === null) return null
  const pad = Math.max((snap.highest - snap.lowest) * 0.08, snap.highest * 0.02, 0.5)
  const lo = Math.max(0, snap.lowest - pad)
  const hi = snap.highest + pad
  const x = (v: number) => PAD_X + ((v - lo) / (hi - lo)) * (W - 2 * PAD_X)

  // Stack dots that would overlap (simple beeswarm, upward from the axis).
  const placed: Array<{ l: EbayListing; cx: number; cy: number; r: number }> = []
  for (const l of [...ls].sort((a, b) => a.total - b.total)) {
    const r = l.weight > 1 ? 7 : 5
    const cx = x(l.total)
    let cy = AXIS_Y - 16
    while (placed.some((p) => Math.hypot(p.cx - cx, p.cy - cy) < p.r + r + 2)) cy -= 4
    placed.push({ l, cx, cy, r })
  }
  const hasIntl = ls.some((l) => !isUS(l))
  const mx = snap.market !== null ? x(snap.market) : null

  return (
    <div style={{ position: 'relative', border: `1px solid ${LINE}`, borderRadius: 6, background: '#fff', padding: '12px 14px 8px' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 16px', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={eyebrow}>Where the counted listings sit (price + shipping)</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, fontSize: 12, color: MUTED }}>
          <span>
            <svg width="10" height="10" style={{ marginRight: 5, verticalAlign: -1 }}>
              <circle cx="5" cy="5" r="5" fill={US_COLOR} />
            </svg>
            US seller
          </span>
          {hasIntl && (
            <span>
              <svg width="10" height="10" style={{ marginRight: 5, verticalAlign: -1 }}>
                <circle cx="5" cy="5" r="5" fill={INTL_COLOR} />
              </svg>
              Overseas seller
            </span>
          )}
          <span>Bigger dot = top 10 on eBay (counts double)</span>
          <span>
            <svg width="14" height="10" style={{ marginRight: 5, verticalAlign: -1 }}>
              <rect x="0" y="1" width="14" height="8" fill="#e9edf2" />
            </svg>
            Middle half of prices
          </span>
        </div>
      </div>
      <svg viewBox={`0 0 ${W} 150`} style={{ width: '100%', height: 'auto', display: 'block', marginTop: 4 }} role="img" aria-label="Counted listing prices">
        {snap.p25 !== null && snap.p75 !== null && (
          <rect x={x(snap.p25)} y={30} width={Math.max(2, x(snap.p75) - x(snap.p25))} height={AXIS_Y - 30} fill="#e9edf2" rx={3} />
        )}
        <line x1={PAD_X} x2={W - PAD_X} y1={AXIS_Y} y2={AXIS_Y} stroke="#cfd4da" strokeWidth={1} />
        {niceTicks(lo, hi).map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={AXIS_Y} y2={AXIS_Y + 5} stroke="#cfd4da" strokeWidth={1} />
            <text x={x(t)} y={AXIS_Y + 20} textAnchor="middle" fontSize={13} fill={MUTED} style={{ fontVariantNumeric: 'tabular-nums' }}>
              ${t % 1 === 0 ? t : t.toFixed(2)}
            </text>
          </g>
        ))}
        {mx !== null && (
          <g>
            <line x1={mx} x2={mx} y1={22} y2={AXIS_Y} stroke={INK} strokeWidth={2} />
            <text x={Math.min(Math.max(mx, 90), W - 90)} y={15} textAnchor="middle" fontSize={14} fontWeight={700} fill={INK}>
              Market {money(snap.market)}
            </text>
          </g>
        )}
        {placed.map(({ l, cx, cy, r }) => (
          <g key={l.itemId} onMouseEnter={() => setHover({ l, x: cx, y: cy })} onMouseLeave={() => setHover(null)} style={{ cursor: 'pointer' }}>
            <a href={l.url} target="_blank" rel="noreferrer">
              <circle cx={cx} cy={cy} r={r + 6} fill="transparent" />
              <circle cx={cx} cy={cy} r={r} fill={isUS(l) ? US_COLOR : INTL_COLOR} stroke="#fff" strokeWidth={2} />
            </a>
          </g>
        ))}
      </svg>
      {hover && (
        <div
          style={{
            position: 'absolute',
            left: `clamp(8px, calc(${(hover.x / W) * 100}% - 130px), calc(100% - 268px))`,
            top: 34,
            width: 260,
            background: INK,
            color: '#fff',
            borderRadius: 6,
            padding: '8px 10px',
            fontSize: 12,
            pointerEvents: 'none',
            zIndex: 2,
          }}
        >
          <div style={{ fontWeight: 700, fontSize: 14 }}>
            {money(hover.l.total)} <span style={{ fontWeight: 400, opacity: 0.75 }}>· eBay #{hover.l.rank}</span>
          </div>
          <div style={{ opacity: 0.85, margin: '2px 0' }}>{hover.l.title.slice(0, 90)}</div>
          <div style={{ opacity: 0.75 }}>
            {hover.l.seller ?? 'Seller'}
            {hover.l.sellerFeedback ? ` (${hover.l.sellerFeedback}%)` : ''} · {COUNTRY_NAMES[(hover.l.country ?? '').toUpperCase()] ?? hover.l.country ?? '—'}
          </div>
        </div>
      )}
    </div>
  )
}

// --- Listing cards ---

function Badge({ children, tone = 'plain' }: { children: React.ReactNode; tone?: 'plain' | 'ink' | 'warn' }) {
  const tones = {
    plain: { background: '#eef0f3', color: INK },
    ink: { background: INK, color: '#fff' },
    warn: { background: '#fff3d6', color: '#7a5500' },
  } as const
  return (
    <span style={{ ...tones[tone], fontFamily: mono, fontSize: 10, letterSpacing: '0.04em', padding: '2px 6px', borderRadius: 3, whiteSpace: 'nowrap' }}>
      {children}
    </span>
  )
}

export function ListingCards({ snap }: { snap: EbaySnapshot }) {
  if (snap.listings.length === 0) return null
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(168px, 1fr))', gap: 12 }}>
      {snap.listings.map((l) => (
        <a
          key={l.itemId}
          href={l.url}
          target="_blank"
          rel="noreferrer"
          style={{ border: `1px solid ${LINE}`, borderRadius: 6, background: '#fff', color: INK, textDecoration: 'none', overflow: 'hidden', display: 'block' }}
        >
          <div style={{ position: 'relative', aspectRatio: '1 / 1', background: SOFT }}>
            {l.imageUrl && (
              <img src={l.imageUrl} alt="" loading="lazy" referrerPolicy="no-referrer" style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
            )}
            <div style={{ position: 'absolute', top: 6, left: 6, display: 'flex', gap: 4 }}>
              <Badge tone="ink">eBay #{l.rank}</Badge>
              {l.weight > 1 && <Badge>×2</Badge>}
            </div>
            <div style={{ position: 'absolute', top: 4, right: 6 }}>
              <SellerFlag country={l.country} size={20} />
            </div>
          </div>
          <div style={{ padding: '8px 10px 10px' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 6 }}>
              <span style={{ fontSize: 17, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{money(l.total)}</span>
              <span style={{ fontSize: 11, color: MUTED, whiteSpace: 'nowrap' }}>
                {l.shipping === null ? 'ship ?' : l.shipping === 0 ? 'free ship' : `${money(l.price)} + ${money(l.shipping)}`}
              </span>
            </div>
            <div
              style={{
                fontSize: 12,
                color: MUTED,
                margin: '4px 0 6px',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                minHeight: 30,
              }}
            >
              {l.title}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, alignItems: 'center' }}>
              {l.bestOffer && <Badge tone="warn">takes offers</Badge>}
              <span style={{ fontSize: 11, color: MUTED, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {l.seller ?? ''}
                {l.sellerFeedback ? ` ${l.sellerFeedback}%` : ''}
              </span>
            </div>
          </div>
        </a>
      ))}
    </div>
  )
}

// --- Skipped listings, grouped by reason ---

export function reasonGroup(reason: string): string {
  if (reason.startsWith('Title has')) return 'Leave-out word in title'
  if (reason.startsWith('Title is missing')) return 'Not this exact card'
  if (reason.startsWith('Same seller')) return 'Same seller again'
  if (reason.startsWith('Multi-option')) return 'Multi-option listing'
  if (reason.startsWith('Seller feedback') || reason.startsWith('New seller')) return 'Seller not trusted'
  return reason
}

export function SkippedBreakdown({ snap }: { snap: EbaySnapshot }) {
  const [open, setOpen] = React.useState<string | null>(null)
  if (snap.skipped.length === 0) return null
  const groups = new Map<string, typeof snap.skipped>()
  for (const s of snap.skipped) {
    const g = reasonGroup(s.reason)
    groups.set(g, [...(groups.get(g) ?? []), s])
  }
  const sorted = [...groups.entries()].sort((a, b) => b[1].length - a[1].length)
  return (
    <div>
      <div style={{ ...eyebrow, marginBottom: 8 }}>Skipped {snap.skipped.length} listings. Click a reason to see them.</div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {sorted.map(([g, rows]) => (
          <button
            key={g}
            onClick={() => setOpen(open === g ? null : g)}
            style={{
              border: `1px solid ${open === g ? INK : '#cfd4da'}`,
              background: open === g ? INK : '#fff',
              color: open === g ? '#fff' : INK,
              borderRadius: 999,
              padding: '5px 12px',
              fontSize: 12.5,
              cursor: 'pointer',
            }}
          >
            {g} <strong style={{ marginLeft: 4 }}>{rows.length}</strong>
          </button>
        ))}
      </div>
      {open && (
        <div style={{ marginTop: 10, border: `1px solid ${LINE}`, borderRadius: 6, background: '#fff', maxHeight: 320, overflowY: 'auto' }}>
          {(groups.get(open) ?? []).map((s) => (
            <a
              key={`${s.rank}-${s.reason}`}
              href={s.url}
              target="_blank"
              rel="noreferrer"
              style={{ display: 'flex', gap: 10, alignItems: 'baseline', padding: '7px 12px', borderBottom: `1px solid ${LINE}`, color: INK, textDecoration: 'none', fontSize: 12.5 }}
            >
              <span style={{ color: MUTED, fontFamily: mono, fontSize: 11, flex: '0 0 44px' }}>#{s.rank}</span>
              <span style={{ flex: '1 1 auto', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.title}</span>
              <span style={{ flex: '0 0 auto', fontVariantNumeric: 'tabular-nums' }}>{money(s.total)}</span>
              <span style={{ flex: '0 0 auto', color: MUTED, fontSize: 11.5 }}>{s.reason}</span>
            </a>
          ))}
        </div>
      )}
    </div>
  )
}

// --- The whole insight block for one snapshot ---

export function PriceInsight({ snap }: { snap: EbaySnapshot }) {
  const us = snap.listings.filter(isUS)
  const intl = snap.listings.filter((l) => !isUS(l))
  const usMed = median(us.map((l) => l.total))
  const intlMed = median(intl.map((l) => l.total))
  const offers = snap.listings.filter((l) => l.bestOffer).length
  const agree = snap.spread ? AGREE[snap.spread] : null
  const thin = snap.nClean < 5

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      {thin && (
        <div style={{ border: '1px solid #e2b13c', background: '#fff8e6', borderRadius: 6, padding: '9px 12px', fontSize: 13 }}>
          Only {snap.nClean} listing{snap.nClean === 1 ? '' : 's'} matched, so this price is a rough guide. Check the skipped list: the
          search words may be too strict.
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(138px, 1fr))', gap: 10 }}>
        <Tile label="Cheapest counted" value={money(snap.lowest)} note="Lowest trusted Buy It Now" />
        <Tile
          label="Middle half"
          value={<span style={{ whiteSpace: 'nowrap', fontSize: 17 }}>{money(snap.p25)} – {money(snap.p75)}</span>}
          note="Where most listings sit"
        />
        <Tile
          label="Listings counted"
          value={snap.nClean}
          note={`of the first ${snap.nRaw} results · ${snap.skipped.length} skipped`}
        />
        <Tile
          label="Prices agree"
          value={agree ? <span style={{ color: agree.color }}>{agree.label}</span> : '—'}
          note={agree?.note}
        />
        <Tile
          label="US vs overseas"
          value={usMed !== null ? money(usMed) : '—'}
          note={
            intlMed !== null
              ? `US middle (${us.length}) · overseas ${money(intlMed)} (${intl.length})`
              : `All ${us.length} counted sellers are in the US`
          }
        />
        <Tile label="Take offers" value={`${offers} of ${snap.nClean}`} note="May sell below the asking price" />
      </div>
      <PriceStrip snap={snap} />
      <div>
        <div style={{ ...eyebrow, marginBottom: 8 }}>Counted listings, in eBay&apos;s order. Photos are live from eBay.</div>
        <ListingCards snap={snap} />
      </div>
      <SkippedBreakdown snap={snap} />
    </div>
  )
}
