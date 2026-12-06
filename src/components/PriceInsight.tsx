import * as React from 'react'
import type { EbayListing, EbaySnapshot } from '~/server/ebay'

// Presentational pieces for one tracked item on /admin/price-tracker: the
// confidence read-out, stat tiles, a price strip chart, listing cards and
// the skipped-listing breakdown. Pure (props in, markup out) so it can be
// rendered on its own. eBay photos are shown live and never saved.
//
// Styling follows the storefront (src/styles/app.css, home-shop.css): ink
// headings, rust mono eyebrows, cream highlight, pill buttons. The CSS is
// TRACKER_CSS below, rendered once by the Watchlist.

const INK = '#131b28'
// Chart pair in brand colours: ink for US sellers, rust for overseas.
// Checked with the palette validator: colour-blind separation (dE 30) and
// contrast on white both pass. Ink is a neutral rather than a hue, which is
// fine for a two-way split that the flags on the cards also carry.
const US_COLOR = '#131b28'
const INTL_COLOR = '#a85b2c'

export const TRACKER_CSS = `
.pt { color: #131b28; }
.pt *, .pt *::before, .pt *::after { box-sizing: border-box; }
.pt-eyebrow { font-family: 'IBM Plex Mono', monospace; font-size: 10.5px; letter-spacing: 0.14em; text-transform: uppercase; color: #a85b2c; }
.pt-panel { border: 1px solid #131b28; border-radius: 2px; background: #fff; margin-bottom: 28px; overflow: hidden; }
.pt-head { display: grid; grid-template-columns: auto minmax(0, 1fr) minmax(240px, 300px); grid-template-areas: 'art main price' 'art actions price'; column-gap: 20px; row-gap: 14px; align-items: center; padding: 20px; border-bottom: 1px solid #131b28; }
.pt-head--noart { grid-template-columns: minmax(0, 1fr) minmax(240px, 300px); grid-template-areas: 'main price' 'actions price'; }
.pt-art { grid-area: art; width: 96px; height: 134px; border-radius: 4px; object-fit: cover; box-shadow: 0 2px 10px rgba(19,27,40,.2); }
.pt-headmain { grid-area: main; min-width: 0; align-self: end; }
.pt-title { font-size: 26px; letter-spacing: -0.02em; line-height: 1.1; font-weight: 700; margin: 6px 0 6px; }
.pt-sub { font-size: 13.5px; color: #3d4756; }
.pt-actions { grid-area: actions; display: flex; flex-wrap: wrap; gap: 8px; align-self: start; }
.pt-btn { display: inline-flex; align-items: center; height: 34px; padding: 0 14px; border: 1px solid #cfd4da; border-radius: 999px; background: #fff; color: #131b28; font: inherit; font-size: 13px; font-weight: 600; white-space: nowrap; text-decoration: none; cursor: pointer; transition: border-color .12s, background .12s; }
.pt-btn:hover { border-color: #131b28; }
.pt-btn:disabled { opacity: .55; cursor: default; }
.pt-btn--primary { background: #131b28; border-color: #131b28; color: #fff; }
.pt-btn--primary:hover { background: #24314a; }
.pt-btn .ext { margin-left: 6px; font-size: 12px; opacity: .7; }
.pt-stale { color: #a85b2c; font-weight: 600; }
.pt-btn--quiet { border-color: transparent; color: #3d4756; padding: 0 8px; }
.pt-btn--quiet:hover { border-color: transparent; color: #131b28; text-decoration: underline; }
.pt :focus-visible { outline: 2px solid #a85b2c; outline-offset: 2px; }
.pt-price { grid-area: price; align-self: stretch; min-height: 152px; background: #fffaf1; border: 1px solid #f0e3cc; border-radius: 2px; padding: 16px 20px; display: flex; flex-direction: column; justify-content: center; }
.pt-price-num { font-size: 46px; line-height: 1.05; letter-spacing: -0.02em; font-weight: 700; font-variant-numeric: tabular-nums; margin-top: 4px; }
.pt-price-note { font-size: 13px; margin-top: 8px; }
.pt-conf { display: inline-flex; align-items: center; gap: 7px; align-self: flex-start; margin-top: 10px; padding: 4px 11px; border-radius: 999px; border: 1px solid; font-size: 12.5px; font-weight: 600; }
.pt-conf i { width: 8px; height: 8px; border-radius: 50%; background: currentColor; }
.pt-conf--high { color: #2d5c4a; background: #eef6f2; border-color: #cfdcd6; }
.pt-conf--medium { color: #8a4a22; background: #fff; border-color: #f0e3cc; }
.pt-conf--low { color: #b3261e; background: #fff5f4; border-color: #f3c9c5; }
.pt-form { background: #fffaf1; border-bottom: 1px solid #f0e3cc; padding: 18px 20px; }
.pt-form-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px 18px; }
.pt-form-title { font-size: 17px; font-weight: 700; margin: 0 0 14px; }
.pt-form label { display: block; font-size: 13px; font-weight: 600; }
.pt-form input, .pt-form select { display: block; width: 100%; height: 38px; margin-top: 5px; padding: 0 10px; border: 1px solid #cfd4da; border-radius: 2px; background: #fff; font: inherit; font-size: 14px; color: #131b28; }
.pt-help { display: block; font-size: 12.5px; font-weight: 400; color: #3d4756; margin-top: 4px; line-height: 1.35; }
.pt-form-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
.pt-alert { margin: 0; padding: 12px 20px; font-size: 13.5px; border-bottom: 1px solid #e3e6ea; }
.pt-alert--error { color: #8f1d17; background: #fff5f4; }
.pt-alert--note { background: #fffaf1; }
.pt-body { padding: 20px; display: grid; gap: 22px; }
.pt-tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 10px; }
.pt-tile { border: 1px solid #e3e6ea; border-radius: 2px; padding: 13px 15px; min-width: 0; }
.pt-tile-val { font-size: 21px; line-height: 1.15; font-weight: 700; margin-top: 6px; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
.pt-tile-note { font-size: 12.5px; color: #3d4756; margin-top: 4px; line-height: 1.35; }
.pt-sechead > * { min-width: 0; }
.pt-sechead { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 8px 16px; padding-bottom: 10px; border-bottom: 1px solid #131b28; margin-bottom: 14px; }
.pt-sechead h4 { font-size: 19px; letter-spacing: -0.01em; font-weight: 700; margin: 2px 0 0; }
.pt-sechead p { font-size: 13px; color: #3d4756; margin: 4px 0 0; }
.pt-seg { display: inline-flex; border: 1px solid #cfd4da; border-radius: 999px; overflow: hidden; }
.pt-seg button { height: 30px; padding: 0 13px; border: 0; background: #fff; color: #131b28; font: inherit; font-size: 12.5px; font-weight: 600; cursor: pointer; }
.pt-seg button[aria-pressed="true"] { background: #131b28; color: #fff; }
.pt-chart { position: relative; }
.pt-chart--narrow { display: none; }
.pt-legend { display: flex; flex-wrap: wrap; gap: 6px 16px; font-size: 12.5px; }
.pt-legend span { display: inline-flex; align-items: center; gap: 6px; }
.pt-tip { position: absolute; top: 6px; width: 260px; background: #131b28; color: #fff; border-radius: 4px; padding: 9px 11px; font-size: 12.5px; pointer-events: none; z-index: 2; box-shadow: 0 6px 18px rgba(19,27,40,.25); }
.pt-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(164px, 1fr)); gap: 12px; }
.pt-card { display: block; border: 1px solid #e3e6ea; border-radius: 2px; background: #fff; color: #131b28; text-decoration: none; overflow: hidden; transition: border-color .12s, transform .12s, box-shadow .12s; }
.pt-card:hover, .pt-card.is-hot { border-color: #131b28; transform: translateY(-2px); box-shadow: 0 8px 18px rgba(19,27,40,.12); }
.pt-card-img { aspect-ratio: 1 / 1; background: #f6f7f8; }
.pt-card-img img { width: 100%; height: 100%; object-fit: contain; display: block; }
.pt-card-body { padding: 10px 11px 11px; }
.pt-card-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.pt-card-price { font-size: 18px; font-weight: 700; font-variant-numeric: tabular-nums; }
.pt-card-meta { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12.5px; margin-top: 7px; white-space: nowrap; }
.pt-card-ship { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.pt-card-offer { font-weight: 600; color: #a85b2c; }
.pt-rank { flex: 0 0 auto; font-family: 'IBM Plex Mono', monospace; font-size: 11px; line-height: 1; padding: 3px 5px; border: 1px solid #cfd4da; border-radius: 3px; }
.pt-rank--top { background: #131b28; border-color: #131b28; color: #fff; }
.pt-flag { display: inline-flex; align-items: center; gap: 5px; font-family: 'IBM Plex Mono', monospace; font-size: 12px; line-height: 1; white-space: nowrap; }
.pt-flag img { display: block; border-radius: 2px; object-fit: cover; }
.pt-more { display: flex; justify-content: center; margin-top: 14px; }
.pt-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.pt-chip { display: inline-flex; align-items: center; gap: 7px; height: 32px; padding: 0 12px; border: 1px solid #cfd4da; border-radius: 999px; background: #fff; color: #131b28; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
.pt-chip:hover { border-color: #131b28; }
.pt-chip[aria-pressed="true"] { background: #131b28; border-color: #131b28; color: #fff; }
.pt-chip b { font-family: 'IBM Plex Mono', monospace; font-weight: 500; opacity: .8; }
.pt-skiplist { margin-top: 12px; border: 1px solid #e3e6ea; border-radius: 2px; max-height: 320px; overflow-y: auto; }
.pt-skiprow { display: flex; gap: 12px; align-items: baseline; padding: 8px 12px; border-bottom: 1px solid #e3e6ea; color: #131b28; text-decoration: none; font-size: 13px; }
.pt-skiprow:last-child { border-bottom: 0; }
.pt-skiprow:hover { background: #f6f7f8; }
.pt-skiprow .t { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pt-skiprow .n { flex: 0 0 44px; font-family: 'IBM Plex Mono', monospace; font-size: 11.5px; color: #3d4756; }
.pt-skiprow .p { flex: 0 0 auto; font-variant-numeric: tabular-nums; }
.pt-skiprow .w { flex: 0 0 auto; font-size: 12.5px; color: #3d4756; }
.pt-skel { background: linear-gradient(90deg, #eef0f2 25%, #e2e5e9 37%, #eef0f2 63%); background-size: 400% 100%; animation: pt-shimmer 1.3s ease infinite; border-radius: 2px; }
@keyframes pt-shimmer { 0% { background-position: 100% 0; } 100% { background-position: 0 0; } }
@media (prefers-reduced-motion: reduce) { .pt-skel { animation: none; } .pt-card { transition: none; } .pt-card:hover, .pt-card.is-hot { transform: none; } }
@media (max-width: 760px) {
  .pt-head, .pt-head--noart { grid-template-columns: auto minmax(0, 1fr); grid-template-areas: 'art main' 'price price' 'actions actions'; padding: 16px; column-gap: 14px; }
  .pt-head--noart { grid-template-columns: minmax(0, 1fr); grid-template-areas: 'main' 'price' 'actions'; }
  .pt-art { width: 64px; height: 89px; }
  .pt-headmain { align-self: center; }
  .pt-title { font-size: 20px; }
  .pt-price-num { font-size: 40px; }
  .pt-actions { display: grid; grid-template-columns: 1fr 1fr; }
  .pt-actions .pt-btn { justify-content: center; }
  .pt-actions .pt-btn--quiet { justify-content: center; }
  .pt-body { padding: 14px; gap: 18px; }
  .pt-tiles { grid-template-columns: 1fr 1fr; }
  .pt-tile-val { font-size: 18px; }
  .pt-tile { padding: 11px 12px; }
  .pt-cards { grid-template-columns: 1fr 1fr; gap: 10px; }
  .pt-skiprow .w { display: none; }
  .pt-form-grid { grid-template-columns: 1fr; }
  .pt-chart--wide { display: none; }
  .pt-chart--narrow { display: block; }
  .pt-sechead h4 { font-size: 17px; }
}
`

export const money = (n: number | null | undefined) =>
  n === null || n === undefined ? '—' : `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const isUS = (l: EbayListing) => (l.country ?? 'US') === 'US'
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

const COUNTRY_NAMES: Record<string, string> = {
  US: 'United States',
  CN: 'China',
  HK: 'Hong Kong',
  TW: 'Taiwan',
  JP: 'Japan',
  KR: 'South Korea',
  SG: 'Singapore',
  CA: 'Canada',
  GB: 'United Kingdom',
}
const countryName = (code: string | null) => (code ? (COUNTRY_NAMES[code.toUpperCase()] ?? code.toUpperCase()) : 'Unknown')

// The seller's country as a real flag picture plus its two letters. Uses
// flag images rather than flag emoji, which Windows does not draw.
export function SellerFlag({ country, size = 18 }: { country: string | null; size?: number }) {
  if (!country || !/^[A-Za-z]{2}$/.test(country)) return <span>—</span>
  const code = country.toUpperCase()
  return (
    <span className="pt-flag" title={`Seller in ${countryName(code)}`} aria-label={`Seller in ${countryName(code)}`}>
      <img
        src={`https://flagcdn.com/w40/${code.toLowerCase()}.png`}
        alt=""
        width={size}
        height={Math.round(size * 0.75)}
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

// One plain read on how far to trust the price: enough listings, and do
// they agree with each other.
export type ConfidenceLevel = 'high' | 'medium' | 'low'
export function confidenceOf(snap: EbaySnapshot): { level: ConfidenceLevel; label: string; reason: string } {
  const n = snap.nClean
  const agree = snap.spread === 'tight' ? 'prices agree closely' : snap.spread === 'moderate' ? 'prices agree fairly well' : 'prices are scattered'
  if (n < 5) return { level: 'low', label: 'Low confidence', reason: `Only ${plural(n, 'listing')} matched` }
  if (n >= 10 && snap.spread !== 'wide') return { level: 'high', label: 'High confidence', reason: `${plural(n, 'listing')}, ${agree}` }
  return { level: 'medium', label: 'Medium confidence', reason: `${plural(n, 'listing')}, ${agree}` }
}

export function ConfidencePill({ snap }: { snap: EbaySnapshot }) {
  const c = confidenceOf(snap)
  return (
    <span className={`pt-conf pt-conf--${c.level}`} title={c.reason}>
      <i />
      {c.label}
    </span>
  )
}

function Tile({ label, value, note }: { label: string; value: React.ReactNode; note?: React.ReactNode }) {
  return (
    <div className="pt-tile">
      <div className="pt-eyebrow">{label}</div>
      <div className="pt-tile-val">{value}</div>
      {note && <div className="pt-tile-note">{note}</div>}
    </div>
  )
}

// --- Strip chart: one dot per counted listing along a price axis ---

function niceTicks(lo: number, hi: number, count = 5): number[] {
  const span = hi - lo || 1
  const raw = span / count
  const mag = Math.pow(10, Math.floor(Math.log10(raw)))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw
  const ticks: number[] = []
  for (let t = Math.ceil(lo / step) * step; t <= hi + 1e-9; t += step) ticks.push(Math.round(t * 100) / 100)
  return ticks
}

// One drawing of the chart at a given pixel width. It is drawn twice (wide
// and narrow) and CSS shows the one that fits, so text and dots stay a
// readable size on a phone instead of shrinking with the page.
function StripSvg({
  snap,
  width,
  className,
  hotId,
  onHot,
}: {
  snap: EbaySnapshot
  width: number
  className: string
  hotId?: string | null
  onHot?: (id: string | null) => void
}) {
  const narrow = width < 600
  const padX = narrow ? 18 : 28
  const axisY = narrow ? 128 : 96
  const height = axisY + 30
  const ls = snap.listings
  const lowest = snap.lowest as number
  const highest = snap.highest as number
  const pad = Math.max((highest - lowest) * 0.08, highest * 0.02, 0.5)
  const lo = Math.max(0, lowest - pad)
  const hi = highest + pad
  const x = (v: number) => padX + ((v - lo) / (hi - lo)) * (width - 2 * padX)

  // Stack dots that would overlap (simple beeswarm, upward from the axis).
  const placed: Array<{ l: EbayListing; cx: number; cy: number; r: number }> = []
  for (const l of [...ls].sort((a, b) => a.total - b.total)) {
    const r = l.weight > 1 ? 7 : 5
    const cx = x(l.total)
    let cy = axisY - 16
    while (placed.some((p) => Math.hypot(p.cx - cx, p.cy - cy) < p.r + r + 2)) cy -= 4
    placed.push({ l, cx, cy, r })
  }
  const mx = snap.market !== null ? x(snap.market) : null
  const hot = hotId ? placed.find((p) => p.l.itemId === hotId) : undefined
  const bandTop = 28

  return (
    <div className={`pt-chart ${className}`}>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label="Counted listing prices, price plus shipping">
        {snap.p25 !== null && snap.p75 !== null && (
          <rect x={x(snap.p25)} y={bandTop} width={Math.max(2, x(snap.p75) - x(snap.p25))} height={axisY - bandTop} fill="#f0e3cc" rx={2} />
        )}
        <line x1={padX} x2={width - padX} y1={axisY} y2={axisY} stroke="#cfd4da" strokeWidth={1} />
        {niceTicks(lo, hi, narrow ? 4 : 5).map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={axisY} y2={axisY + 5} stroke="#cfd4da" strokeWidth={1} />
            <text x={x(t)} y={axisY + 21} textAnchor="middle" fontSize={13} fill={INK} style={{ fontVariantNumeric: 'tabular-nums' }}>
              ${t % 1 === 0 ? t : t.toFixed(2)}
            </text>
          </g>
        ))}
        {mx !== null && (
          <g>
            <line x1={mx} x2={mx} y1={22} y2={axisY} stroke={INK} strokeWidth={2} />
            <text x={Math.min(Math.max(mx, 62), width - 62)} y={15} textAnchor="middle" fontSize={14} fontWeight={700} fill={INK}>
              Market {money(snap.market)}
            </text>
          </g>
        )}
        {placed.map(({ l, cx, cy, r }) => (
          <a key={l.itemId} href={l.url} target="_blank" rel="noreferrer" onMouseEnter={() => onHot?.(l.itemId)} onMouseLeave={() => onHot?.(null)}>
            <circle cx={cx} cy={cy} r={r + 6} fill="transparent" />
            {hotId === l.itemId && <circle cx={cx} cy={cy} r={r + 5} fill="none" stroke="#a85b2c" strokeWidth={2} />}
            <circle cx={cx} cy={cy} r={r} fill={isUS(l) ? US_COLOR : INTL_COLOR} stroke="#fff" strokeWidth={2} />
          </a>
        ))}
      </svg>
      {hot && (
        <div className="pt-tip" style={{ left: `clamp(0px, calc(${(hot.cx / width) * 100}% - 130px), calc(100% - 260px))` }}>
          <div style={{ fontWeight: 700, fontSize: 15 }}>
            {money(hot.l.total)} <span style={{ fontWeight: 400, opacity: 0.8 }}>· #{hot.l.rank} on eBay</span>
          </div>
          <div style={{ opacity: 0.9, margin: '3px 0' }}>{hot.l.title.slice(0, 90)}</div>
          <div style={{ opacity: 0.8 }}>
            {hot.l.seller ?? 'Seller'}
            {hot.l.sellerFeedback ? ` (${hot.l.sellerFeedback}%)` : ''} · {countryName(hot.l.country)}
          </div>
        </div>
      )}
    </div>
  )
}

export function PriceStrip({ snap, hotId, onHot }: { snap: EbaySnapshot; hotId?: string | null; onHot?: (id: string | null) => void }) {
  if (snap.listings.length < 5 || snap.lowest === null || snap.highest === null) return null
  const hasIntl = snap.listings.some((l) => !isUS(l))
  return (
    <section>
      <div className="pt-sechead">
        <div>
          <div className="pt-eyebrow">Price spread</div>
          <h4>Where the counted listings sit</h4>
        </div>
        <div className="pt-legend">
          <span>
            <svg width="10" height="10">
              <circle cx="5" cy="5" r="5" fill={US_COLOR} />
            </svg>
            US seller
          </span>
          {hasIntl && (
            <span>
              <svg width="10" height="10">
                <circle cx="5" cy="5" r="5" fill={INTL_COLOR} />
              </svg>
              Overseas seller
            </span>
          )}
          <span>
            <svg width="14" height="14">
              <circle cx="7" cy="7" r="7" fill={US_COLOR} />
            </svg>
            Top 10 on eBay
          </span>
          <span>
            <svg width="16" height="10">
              <rect x="0" y="0" width="16" height="10" fill="#f0e3cc" />
            </svg>
            Typical range
          </span>
        </div>
      </div>
      <StripSvg snap={snap} width={1000} className="pt-chart--wide" hotId={hotId} onHot={onHot} />
      <StripSvg snap={snap} width={380} className="pt-chart--narrow" hotId={hotId} onHot={onHot} />
    </section>
  )
}

// --- Listing cards ---

const shipText = (l: EbayListing, short = false) =>
  l.shipping === null ? (short ? 'Ship ?' : 'Shipping not shown') : l.shipping === 0 ? (short ? 'Free ship' : 'Free shipping') : `${money(l.shipping)} ${short ? 'ship' : 'shipping'}`

export function ListingCards({ snap, hotId, onHot }: { snap: EbaySnapshot; hotId?: string | null; onHot?: (id: string | null) => void }) {
  const [sort, setSort] = React.useState<'ebay' | 'price'>('ebay')
  const [showAll, setShowAll] = React.useState(false)
  if (snap.listings.length === 0) return null
  const ordered = sort === 'ebay' ? snap.listings : [...snap.listings].sort((a, b) => a.total - b.total)
  const FIRST = 12
  const visible = showAll ? ordered : ordered.slice(0, FIRST)
  return (
    <section>
      <div className="pt-sechead">
        <div>
          <div className="pt-eyebrow">Counted listings</div>
          <h4>{plural(snap.nClean, 'listing')} behind the price</h4>
          <p>
            Prices include shipping. Dark numbers are eBay&apos;s top 10 and count double. Click a card to open it on eBay.
          </p>
        </div>
        <div className="pt-seg" role="group" aria-label="Sort the listings">
          <button aria-pressed={sort === 'ebay'} onClick={() => setSort('ebay')}>
            eBay order
          </button>
          <button aria-pressed={sort === 'price'} onClick={() => setSort('price')}>
            Lowest price
          </button>
        </div>
      </div>
      <div className="pt-cards">
        {visible.map((l) => (
          <a
            key={l.itemId}
            href={l.url}
            target="_blank"
            rel="noreferrer"
            className={`pt-card${hotId === l.itemId ? ' is-hot' : ''}`}
            title={`${l.title}\n${l.seller ?? ''}${l.sellerFeedback ? ` (${l.sellerFeedback}% feedback)` : ''}`}
            onMouseEnter={() => onHot?.(l.itemId)}
            onMouseLeave={() => onHot?.(null)}
          >
            <div className="pt-card-img">{l.imageUrl && <img src={l.imageUrl} alt="" loading="lazy" referrerPolicy="no-referrer" />}</div>
            <div className="pt-card-body">
              <div className="pt-card-top">
                <span className="pt-card-price">{money(l.total)}</span>
                <span className={`pt-rank${l.weight > 1 ? ' pt-rank--top' : ''}`}>#{l.rank}</span>
              </div>
              <div className="pt-card-meta">
                <span className="pt-card-ship">
                  {shipText(l, l.bestOffer)}
                  {l.bestOffer && <span className="pt-card-offer"> · offers</span>}
                </span>
                <SellerFlag country={l.country} />
              </div>
            </div>
          </a>
        ))}
      </div>
      {ordered.length > FIRST && (
        <div className="pt-more">
          <button className="pt-btn" onClick={() => setShowAll(!showAll)}>
            {showAll ? 'Show fewer' : `Show all ${ordered.length} listings`}
          </button>
        </div>
      )}
    </section>
  )
}

// --- Skipped listings, grouped by reason ---

export function reasonGroup(reason: string): string {
  if (reason.startsWith('Title has')) return 'Leave-out word in title'
  if (reason.startsWith('Title is missing')) return 'Not this exact item'
  if (reason.startsWith('Same seller')) return 'Same seller again'
  if (reason.startsWith('Multi-option')) return 'Multi-option listing'
  if (reason.startsWith('Seller feedback') || reason.startsWith('New seller')) return 'Seller not trusted'
  return reason
}

export function SkippedBreakdown({ snap }: { snap: EbaySnapshot }) {
  const groups = new Map<string, typeof snap.skipped>()
  for (const s of snap.skipped) {
    const g = reasonGroup(s.reason)
    groups.set(g, [...(groups.get(g) ?? []), s])
  }
  const sorted = [...groups.entries()].sort((a, b) => b[1].length - a[1].length)
  // When too few listings matched, open the biggest group straight away:
  // that is where a too-strict search shows up.
  const [open, setOpen] = React.useState<string | null>(snap.nClean < 5 ? (sorted[0]?.[0] ?? null) : null)
  if (snap.skipped.length === 0) return null
  return (
    <section>
      <div className="pt-sechead">
        <div>
          <div className="pt-eyebrow">Left out</div>
          <h4>{plural(snap.skipped.length, 'listing')} skipped</h4>
          <p>Pick a reason to see what was passed over. If a good listing is in here, the search words need loosening.</p>
        </div>
      </div>
      <div className="pt-chips">
        {sorted.map(([g, rows]) => (
          <button key={g} className="pt-chip" aria-pressed={open === g} onClick={() => setOpen(open === g ? null : g)}>
            {g} <b>{rows.length}</b>
          </button>
        ))}
      </div>
      {open && (
        <div className="pt-skiplist">
          {(groups.get(open) ?? []).map((s) => (
            <a key={`${s.rank}-${s.reason}`} className="pt-skiprow" href={s.url} target="_blank" rel="noreferrer">
              <span className="n">#{s.rank}</span>
              <span className="t">{s.title}</span>
              <span className="p">{money(s.total)}</span>
              <span className="w">{s.reason}</span>
            </a>
          ))}
        </div>
      )}
    </section>
  )
}

// --- Loading placeholder with the same shape as the real thing ---

export function InsightSkeleton() {
  return (
    <div className="pt-body" aria-busy="true" aria-label="Checking eBay">
      <div className="pt-tiles">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="pt-tile">
            <div className="pt-skel" style={{ height: 10, width: '55%' }} />
            <div className="pt-skel" style={{ height: 22, width: '70%', marginTop: 10 }} />
            <div className="pt-skel" style={{ height: 10, width: '85%', marginTop: 10 }} />
          </div>
        ))}
      </div>
      <div className="pt-skel" style={{ height: 120 }} />
      <div className="pt-cards">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="pt-card" style={{ pointerEvents: 'none' }}>
            <div className="pt-skel" style={{ aspectRatio: '1 / 1' }} />
            <div className="pt-card-body">
              <div className="pt-skel" style={{ height: 18, width: '60%' }} />
              <div className="pt-skel" style={{ height: 11, width: '85%', marginTop: 9 }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// --- The whole insight block for one snapshot ---

export function PriceInsight({ snap }: { snap: EbaySnapshot }) {
  const [hotId, setHotId] = React.useState<string | null>(null)
  const us = snap.listings.filter(isUS)
  const intl = snap.listings.filter((l) => !isUS(l))
  const usMed = median(us.map((l) => l.total))
  const intlMed = median(intl.map((l) => l.total))
  const offers = snap.listings.filter((l) => l.bestOffer).length

  return (
    <div className="pt-body">
      <div className="pt-tiles">
        <Tile label="Lowest price" value={money(snap.lowest)} note="Cheapest trusted Buy It Now, with shipping" />
        <Tile label="Typical range" value={`${money(snap.p25)} to ${money(snap.p75)}`} note="The middle half of listings" />
        <Tile
          label="Listings counted"
          value={snap.nClean}
          note={`${snap.skipped.length} skipped${offers ? ` · ${offers} take offers` : ''}`}
        />
        <Tile
          label="Sellers"
          value={intl.length === 0 ? 'All US' : `${us.length} US · ${intl.length} overseas`}
          note={
            intl.length === 0
              ? 'No overseas sellers in the count'
              : `Typical US ${money(usMed)} · overseas ${money(intlMed)}`
          }
        />
      </div>
      <PriceStrip snap={snap} hotId={hotId} onHot={setHotId} />
      <ListingCards snap={snap} hotId={hotId} onHot={setHotId} />
      <SkippedBreakdown snap={snap} />
    </div>
  )
}
