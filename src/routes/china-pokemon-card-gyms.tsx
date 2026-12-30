import * as React from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { CHINA_GYMS, gymLabel, gymsByCity, type ChinaGym } from '~/data/china-gyms'
import {
  GYM_MAP_BOUNDS,
  GYM_MAP_HEIGHT,
  GYM_MAP_LON_SCALE,
  GYM_MAP_NEIGHBOUR_PATH,
  GYM_MAP_PROVINCE_PATH,
  GYM_MAP_REGION_PATH,
  GYM_MAP_SCALE,
  GYM_MAP_WIDTH,
} from '~/data/china-gym-map'

const SITE_URL = 'https://ebicollectibles.com'
const PAGE_PATH = '/china-pokemon-card-gyms'
const TOTAL = CHINA_GYMS.length
const TITLE = `Pokémon China Card Gym Map: All ${TOTAL} Official Gyms`
const DESCRIPTION = `An interactive map of every official Pokémon card gym in mainland China: ${TOTAL} gyms, their mascot Pokémon, opening dates, addresses and opening promo cards.`

export const Route = createFileRoute('/china-pokemon-card-gyms')({
  head: () => ({
    meta: [
      { title: `${TITLE} — EBI Collectibles` },
      { name: 'description', content: DESCRIPTION },
      { property: 'og:title', content: TITLE },
      { property: 'og:description', content: DESCRIPTION },
      { property: 'og:url', content: `${SITE_URL}${PAGE_PATH}` },
    ],
    links: [{ rel: 'canonical', href: `${SITE_URL}${PAGE_PATH}` }],
  }),
  component: ChinaGymMapPage,
})

type View = { x: number; y: number; w: number; h: number }
const ASPECT = GYM_MAP_HEIGHT / GYM_MAP_WIDTH
const FULL_VIEW: View = { x: 0, y: 0, w: GYM_MAP_WIDTH, h: GYM_MAP_HEIGHT }

function project(lon: number, lat: number): [number, number] {
  return [(lon - GYM_MAP_BOUNDS.lon0) * GYM_MAP_LON_SCALE * GYM_MAP_SCALE, (GYM_MAP_BOUNDS.lat1 - lat) * GYM_MAP_SCALE]
}

/** The smallest map-shaped view that holds the given longitude/latitude box. */
function viewForBox(lon0: number, lon1: number, lat0: number, lat1: number): View {
  const [x0, y0] = project(lon0, lat1)
  const [x1, y1] = project(lon1, lat0)
  let w = x1 - x0
  let h = y1 - y0
  if (h / w > ASPECT) w = h / ASPECT
  else h = w * ASPECT
  const cx = (x0 + x1) / 2
  const cy = (y0 + y1) / 2
  return clampView({ x: cx - w / 2, y: cy - h / 2, w, h })
}

function clampView(v: View): View {
  const w = Math.min(v.w, GYM_MAP_WIDTH)
  const h = w * ASPECT
  return { w, h, x: Math.max(0, Math.min(GYM_MAP_WIDTH - w, v.x)), y: Math.max(0, Math.min(GYM_MAP_HEIGHT - h, v.y)) }
}

function viewForGyms(gyms: ChinaGym[]): View {
  const lons = gyms.map((g) => g.lon)
  const lats = gyms.map((g) => g.lat)
  const padLon = Math.max(0.35, (Math.max(...lons) - Math.min(...lons)) * 0.6)
  const padLat = Math.max(0.3, (Math.max(...lats) - Math.min(...lats)) * 0.6)
  return viewForBox(Math.min(...lons) - padLon, Math.max(...lons) + padLon, Math.min(...lats) - padLat, Math.max(...lats) + padLat)
}

const REGIONS: { key: string; label: string; view: View }[] = [
  { key: 'all', label: 'All China', view: FULL_VIEW },
  { key: 'north', label: 'North', view: viewForBox(112.5, 129.5, 35, 47.5) },
  { key: 'east', label: 'Yangtze Delta', view: viewForBox(116.4, 122.6, 27.4, 32.6) },
  { key: 'south', label: 'Pearl River Delta', view: viewForBox(112.6, 114.6, 21.9, 23.5) },
  { key: 'central', label: 'Central & West', view: viewForBox(102.5, 120.5, 23.8, 35.2) },
]

/** At or below this view width a lone gym's marker also shows its name. */
const LABEL_LEVEL_WIDTH = 430

type Cluster = { gyms: ChinaGym[]; x: number; y: number }

/** Groups gyms whose markers would overlap at the current zoom, so they split apart as the map zooms in. */
function clusterGyms(gyms: ChinaGym[], reach: number): Cluster[] {
  const clusters: Cluster[] = []
  for (const g of gyms) {
    const [x, y] = project(g.lon, g.lat)
    const near = clusters.find((c) => Math.hypot(c.x - x, c.y - y) < reach)
    if (near) {
      near.gyms.push(g)
      near.x = (near.x * (near.gyms.length - 1) + x) / near.gyms.length
      near.y = (near.y * (near.gyms.length - 1) + y) / near.gyms.length
    } else clusters.push({ gyms: [g], x, y })
  }
  return clusters
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  return `${MONTHS[m - 1]} ${d}, ${y}`
}

const INK = '#131b28'
const MUTED = '#5a6875'
const mono: React.CSSProperties = { fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '0.12em', textTransform: 'uppercase' }

function ChinaGymMapPage() {
  const [openCount, setOpenCount] = React.useState(TOTAL)
  const [selectedId, setSelectedId] = React.useState<string>(CHINA_GYMS[4].id)
  const [view, setView] = React.useState<View>(FULL_VIEW)
  const [playing, setPlaying] = React.useState(false)
  const [copied, setCopied] = React.useState(false)
  const svgRef = React.useRef<SVGSVGElement>(null)
  const [mapPx, setMapPx] = React.useState(GYM_MAP_WIDTH)
  React.useEffect(() => {
    const el = svgRef.current
    if (!el) return
    const update = () => setMapPx(Math.max(280, el.clientWidth || GYM_MAP_WIDTH))
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const viewRef = React.useRef(view)
  viewRef.current = view
  const tween = React.useRef<number | null>(null)

  const openGyms = React.useMemo(() => CHINA_GYMS.slice(0, openCount), [openCount])
  const selected = CHINA_GYMS.find((g) => g.id === selectedId) ?? CHINA_GYMS[0]
  const latest = openGyms[openGyms.length - 1]
  const showNames = view.w <= LABEL_LEVEL_WIDTH
  // Map units per screen pixel, so markers and textures keep their size on a phone.
  const unit = view.w / mapPx

  const flyTo = React.useCallback((target: View) => {
    if (tween.current != null) cancelAnimationFrame(tween.current)
    const from = viewRef.current
    const to = clampView(target)
    const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduce) return setView(to)
    const start = performance.now()
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 480)
      const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
      setView({ x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, w: from.w + (to.w - from.w) * e, h: from.h + (to.h - from.h) * e })
      if (t < 1) tween.current = requestAnimationFrame(step)
    }
    tween.current = requestAnimationFrame(step)
  }, [])

  React.useEffect(() => () => void (tween.current != null && cancelAnimationFrame(tween.current)), [])

  // Timeline playback: one gym every 450ms, in opening order.
  React.useEffect(() => {
    if (!playing) return
    if (openCount >= TOTAL) return setPlaying(false)
    const id = window.setTimeout(() => {
      setOpenCount((n) => Math.min(TOTAL, n + 1))
      setSelectedId(CHINA_GYMS[Math.min(TOTAL - 1, openCount)].id)
    }, 450)
    return () => window.clearTimeout(id)
  }, [playing, openCount])

  const selectGym = (g: ChinaGym, zoom = false) => {
    setSelectedId(g.id)
    setCopied(false)
    if (g.order > openCount) setOpenCount(g.order)
    if (zoom) flyTo(viewForGyms(CHINA_GYMS.filter((x) => x.city === g.city)))
  }

  const openCluster = (c: Cluster) => {
    const current = c.gyms.find((g) => g.id === selectedId)
    setSelectedId((current ?? c.gyms[0]).id)
    setCopied(false)
    flyTo(viewForGyms(c.gyms))
  }

  const zoomBy = (factor: number) => {
    const v = viewRef.current
    const w = Math.max(18, Math.min(GYM_MAP_WIDTH, v.w * factor))
    flyTo({ x: v.x + v.w / 2 - w / 2, y: v.y + v.h / 2 - (w * ASPECT) / 2, w, h: w * ASPECT })
  }

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(selected.addressZh)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  const clusters = React.useMemo(() => clusterGyms(openGyms, 21 * unit), [openGyms, unit])
  const byYear = React.useMemo(() => {
    const m = new Map<string, number>()
    for (const g of CHINA_GYMS) m.set(g.opened.slice(0, 4), (m.get(g.opened.slice(0, 4)) ?? 0) + 1)
    return [...m.entries()]
  }, [])
  const cityCount = gymsByCity().length
  const provinceCount = new Set(CHINA_GYMS.map((g) => g.province)).size
  const promoCount = CHINA_GYMS.filter((g) => g.promoNumber).length
  const multi = gymsByCity()
    .filter((c) => c.gyms.length > 1)
    .sort((a, b) => b.gyms.length - a.gyms.length)

  const markerButton = (key: string, x: number, y: number, label: string, onActivate: () => void, opts: { count?: number; active?: boolean; pulse?: boolean; text?: string }) => {
    const r = (opts.count && opts.count > 1 ? 11 : 8) * unit
    return (
      <g
        key={key}
        role="button"
        tabIndex={0}
        aria-label={label}
        onClick={onActivate}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onActivate()
          }
        }}
        className="gym-marker"
        style={{ cursor: 'pointer' }}
      >
        <title>{label}</title>
        {opts.pulse && <rect x={x - r * 1.9} y={y - r * 1.9} width={r * 3.8} height={r * 3.8} rx={r * 0.5} fill="none" stroke="#ffd447" strokeWidth={2.2 * unit} className="gym-pulse" />}
        <rect x={x - r} y={y - r} width={r * 2} height={r * 2} rx={r * 0.32} fill={opts.active ? '#ffd447' : '#e5412d'} stroke={INK} strokeWidth={1.8 * unit} />
        <rect x={x - r * 0.48} y={y - r * 0.48} width={r * 0.96} height={r * 0.96} rx={r * 0.16} fill="#ffffff" stroke={INK} strokeWidth={1.1 * unit} />
        {opts.count && opts.count > 1 && (
          <text x={x} y={y + 3.6 * unit} textAnchor="middle" fontSize={10 * unit} fontWeight={700} fill={INK} style={{ fontFamily: "'IBM Plex Mono', monospace", pointerEvents: 'none' }}>
            {opts.count}
          </text>
        )}
        {opts.text && (
          <text
            x={x + r + 5 * unit}
            y={y + 4 * unit}
            fontSize={12 * unit}
            fontWeight={700}
            fill={INK}
            stroke="#f4f8ec"
            strokeWidth={3.4 * unit}
            paintOrder="stroke"
            style={{ fontFamily: 'Archivo, Helvetica, sans-serif', pointerEvents: 'none' }}
          >
            {opts.text}
          </text>
        )}
      </g>
    )
  }

  const selectedIndex = selected.order - 1
  const giftText = [selected.promoNumber ? `${selected.mascot} promo card, ${selected.promoNumber}` : null, ...selected.otherGifts].filter(Boolean).join('; ')

  return (
    <section style={{ maxWidth: 1180, margin: '0 auto', padding: '36px 20px 90px', fontFamily: 'Archivo, Helvetica, sans-serif', color: INK }}>
      <style>{`
        .gym-map-grid { display: grid; grid-template-columns: minmax(0, 1fr) 330px; gap: 18px; align-items: start; }
        .gym-marker:focus-visible rect:first-of-type { outline: none; }
        .gym-marker:focus-visible { outline: 3px solid #ffd447; outline-offset: 2px; }
        .gym-pulse { animation: gymPulse 1.3s ease-out infinite; transform-box: fill-box; transform-origin: center; }
        @keyframes gymPulse { 0% { opacity: .95; transform: scale(.55); } 100% { opacity: 0; transform: scale(1.25); } }
        @media (prefers-reduced-motion: reduce) { .gym-pulse { animation: none; opacity: .7; } }
        .gym-chip { border: 2px solid ${INK}; background: #fff; color: ${INK}; padding: 7px 11px; font: 600 12px Archivo, Helvetica, sans-serif; border-radius: 3px; cursor: pointer; }
        .gym-chip[aria-pressed="true"] { background: ${INK}; color: #fff; }
        .gym-chip:hover { background: #ffd447; color: ${INK}; }
        .gym-table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
        .gym-table th { text-align: left; font: 600 10.5px 'IBM Plex Mono', monospace; letter-spacing: .12em; text-transform: uppercase; color: ${MUTED}; padding: 8px 10px; border-bottom: 2px solid ${INK}; }
        .gym-table td { padding: 9px 10px; border-bottom: 1px solid #e3e7eb; vertical-align: top; }
        .gym-table tr[data-selected="true"] td { background: #fff7d6; }
        .gym-row-btn { background: none; border: 0; padding: 0; font: inherit; font-weight: 700; color: ${INK}; cursor: pointer; text-align: left; text-decoration: underline; text-decoration-color: #c9d0d6; text-underline-offset: 3px; }
        .gym-row-btn:hover { text-decoration-color: ${INK}; }
        @media (max-width: 900px) { .gym-map-grid { grid-template-columns: minmax(0, 1fr); } .gym-hide-sm { display: none; } }
      `}</style>

      <div style={{ ...mono, fontSize: 10.5 }}>Explore</div>
      <h1 style={{ fontSize: 'clamp(28px, 4.2vw, 40px)', letterSpacing: '-0.025em', fontWeight: 700, margin: '10px 0 0', lineHeight: 1.1 }}>Pokémon China official card gym map</h1>
      <p style={{ fontSize: 15.5, lineHeight: 1.6, margin: '14px 0 0', maxWidth: '68ch' }}>
        Pokémon China runs {TOTAL} official card gyms across {cityCount} cities in mainland China. Each one is a permanent store built around the trading card game, with its own mascot Pokémon and, in most cases, its own promo card. Pick a
        marker to see where a gym is, when it opened and what it gave out.
      </p>

      <div className="gym-map-grid" style={{ marginTop: 26 }}>
        <div>
          {/* The map, framed like a handheld region map. */}
          <div style={{ border: `4px solid ${INK}`, borderRadius: 10, background: INK, boxShadow: '0 5px 0 #0a0f17' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '8px 12px', color: '#fff' }}>
              <span style={{ ...mono, fontSize: 10.5 }}>China region · card gym map</span>
              <span style={{ ...mono, fontSize: 10.5, color: '#ffd447' }} aria-live="polite">
                Gyms open {openCount} / {TOTAL}
              </span>
            </div>
            <svg
              ref={svgRef}
              viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
              role="group"
              aria-label={`Map of mainland China showing ${openCount} official Pokémon card gyms`}
              style={{ display: 'block', width: '100%', height: 'auto', background: '#4f9fe0', borderRadius: '0 0 5px 5px', touchAction: 'manipulation' }}
            >
              <defs>
                <pattern id="gym-sea" patternTransform={`scale(${unit})`} width="26" height="14" patternUnits="userSpaceOnUse">
                  <rect width="26" height="14" fill="#4f9fe0" />
                  <path d="M2 5q3-3 6 0t6 0" fill="none" stroke="#86c2f2" strokeWidth="1.3" strokeLinecap="round" />
                  <path d="M15 11q2-2 4 0t4 0" fill="none" stroke="#3f8bcb" strokeWidth="1.1" strokeLinecap="round" />
                </pattern>
                <pattern id="gym-grass" patternTransform={`scale(${unit})`} width="18" height="18" patternUnits="userSpaceOnUse">
                  <rect width="18" height="18" fill="#7fce5f" />
                  <path d="M3 6l1.5-3L6 6M11 14l1.5-3 1.5 3" fill="none" stroke="#5fb245" strokeWidth="1.1" strokeLinecap="round" />
                </pattern>
                <pattern id="gym-peaks" patternTransform={`scale(${unit})`} width="26" height="20" patternUnits="userSpaceOnUse">
                  <rect width="26" height="20" fill="#b7c98a" />
                  <path d="M2 16l6-10 6 10z" fill="#8f9f6a" stroke="#6d7a4c" strokeWidth="0.8" />
                  <path d="M6.2 9l1.8-3 1.8 3z" fill="#f4f6ee" />
                  <path d="M15 18l4.5-7 4.5 7z" fill="#9aab73" stroke="#6d7a4c" strokeWidth="0.7" />
                </pattern>
                <pattern id="gym-sand" patternTransform={`scale(${unit})`} width="16" height="12" patternUnits="userSpaceOnUse">
                  <rect width="16" height="12" fill="#e7d58f" />
                  <circle cx="4" cy="4" r="0.9" fill="#c9b469" />
                  <circle cx="12" cy="9" r="0.9" fill="#c9b469" />
                </pattern>
                <clipPath id="gym-region-clip">
                  <path d={GYM_MAP_REGION_PATH} />
                </clipPath>
                <radialGradient id="gym-fade">
                  <stop offset="0" stopColor="#fff" stopOpacity="1" />
                  <stop offset="0.55" stopColor="#fff" stopOpacity="0.9" />
                  <stop offset="1" stopColor="#fff" stopOpacity="0" />
                </radialGradient>
                <mask id="gym-west-mask">
                  <ellipse cx="235" cy="462" rx="330" ry="175" fill="url(#gym-fade)" />
                </mask>
                <mask id="gym-north-mask">
                  <ellipse cx="300" cy="235" rx="330" ry="150" fill="url(#gym-fade)" />
                  <ellipse cx="560" cy="205" rx="170" ry="80" fill="url(#gym-fade)" />
                </mask>
              </defs>

              <rect x="0" y="0" width={GYM_MAP_WIDTH} height={GYM_MAP_HEIGHT} fill="url(#gym-sea)" />
              <path d={GYM_MAP_NEIGHBOUR_PATH} fill="#cfd8c0" stroke="#aab59a" strokeWidth="1" vectorEffect="non-scaling-stroke" />

              {/* The region: a dark outline, grass, then highlands in the west and dry country in the north-west. */}
              <path d={GYM_MAP_REGION_PATH} fill="none" stroke="#1f4d2a" strokeWidth="7" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              <path d={GYM_MAP_REGION_PATH} fill="url(#gym-grass)" />
              <g clipPath="url(#gym-region-clip)">
                <rect x="0" y="250" width="620" height="420" fill="url(#gym-peaks)" mask="url(#gym-west-mask)" />
                <rect x="0" y="60" width="760" height="340" fill="url(#gym-sand)" mask="url(#gym-north-mask)" />
              </g>
              <path d={GYM_MAP_PROVINCE_PATH} fill="none" stroke="#3e8a34" strokeWidth="1" strokeDasharray="4 3" opacity="0.75" vectorEffect="non-scaling-stroke" />
              <path d={GYM_MAP_REGION_PATH} fill="none" stroke="#f4f8ec" strokeWidth="1.6" strokeLinejoin="round" opacity="0.7" vectorEffect="non-scaling-stroke" />

              {!showNames && (
                <g style={{ fontFamily: 'Archivo, Helvetica, sans-serif', pointerEvents: 'none' }} fill="#eaf5ff" fontStyle="italic" fontSize="13" textAnchor="middle" opacity="0.92">
                  <text x="800" y="372">Yellow Sea</text>
                  <text x="835" y="492">East China Sea</text>
                  <text x="672" y="682">South China Sea</text>
                </g>
              )}

              {/* Markers. Gyms that would overlap share one numbered marker and split apart as the map zooms in. */}
              {clusters.map((c) => {
                const active = c.gyms.some((g) => g.id === selectedId)
                const pulse = c.gyms.some((g) => g.id === latest?.id) && openCount < TOTAL
                if (c.gyms.length === 1) {
                  const g = c.gyms[0]
                  return markerButton(g.id, c.x, c.y, `${gymLabel(g)} gym, ${g.mascot}`, () => selectGym(g), { active, pulse, text: showNames ? (g.area ?? g.city) : undefined })
                }
                const names = [...new Set(c.gyms.map((g) => g.city))]
                const where = names.length > 3 ? `${names.slice(0, 3).join(', ')} and more` : names.join(', ')
                return markerButton(c.gyms.map((g) => g.id).join('+'), c.x, c.y, `${where}: ${c.gyms.length} gyms. Zoom in.`, () => openCluster(c), { count: c.gyms.length, active, pulse })
              })}
            </svg>
          </div>

          {/* Controls */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14, alignItems: 'center' }}>
            {REGIONS.map((r) => (
              <button key={r.key} type="button" className="gym-chip" aria-pressed={Math.abs(view.w - r.view.w) < 0.5 && Math.abs(view.x - r.view.x) < 0.5} onClick={() => flyTo(r.view)}>
                {r.label}
              </button>
            ))}
            <span style={{ flex: 1 }} />
            <button type="button" className="gym-chip" aria-label="Zoom in" onClick={() => zoomBy(0.55)}>
              +
            </button>
            <button type="button" className="gym-chip" aria-label="Zoom out" onClick={() => zoomBy(1.8)}>
              −
            </button>
          </div>

          <p style={{ fontSize: 12.5, color: MUTED, margin: '10px 0 0' }}>A red square is a gym. A number means that many gyms sit close together: select it to zoom in.</p>

          <div style={{ marginTop: 14, border: `2px solid ${INK}`, borderRadius: 4, padding: '12px 14px', background: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'baseline', flexWrap: 'wrap' }}>
              <label htmlFor="gym-timeline" style={{ ...mono, fontSize: 10.5 }}>
                Timeline
              </label>
              <span style={{ fontSize: 13.5 }}>
                <strong>{openCount}</strong> {openCount === 1 ? 'gym' : 'gyms'} by {formatDate(latest.opened)}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 8 }}>
              <button
                type="button"
                className="gym-chip"
                onClick={() => {
                  if (!playing && openCount >= TOTAL) {
                    setOpenCount(1)
                    setSelectedId(CHINA_GYMS[0].id)
                  }
                  setPlaying((p) => !p)
                }}
              >
                {playing ? 'Pause' : 'Play'}
              </button>
              <input
                id="gym-timeline"
                type="range"
                min={1}
                max={TOTAL}
                step={1}
                value={openCount}
                onChange={(e) => {
                  const n = Number(e.target.value)
                  setPlaying(false)
                  setOpenCount(n)
                  setSelectedId(CHINA_GYMS[n - 1].id)
                }}
                aria-valuetext={`${openCount} gyms open by ${formatDate(latest.opened)}`}
                style={{ flex: 1, accentColor: '#e5412d' }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: MUTED, marginTop: 4 }}>
              <span>{formatDate(CHINA_GYMS[0].opened)}</span>
              <span>{formatDate(CHINA_GYMS[TOTAL - 1].opened)}</span>
            </div>
          </div>
        </div>

        {/* Selected gym */}
        <aside aria-live="polite" style={{ border: `3px solid ${INK}`, borderRadius: 8, background: '#fff', boxShadow: '0 4px 0 #0a0f17' }}>
          <div style={{ background: '#e5412d', color: '#fff', padding: '9px 14px', borderBottom: `3px solid ${INK}`, borderRadius: '4px 4px 0 0', display: 'flex', justifyContent: 'space-between', gap: 8 }}>
            <span style={{ ...mono, fontSize: 10.5 }}>
              Gym No. {String(selected.order).padStart(2, '0')}
            </span>
            <span style={{ ...mono, fontSize: 10.5 }}>{selected.province}</span>
          </div>
          <div style={{ padding: '14px 16px 16px' }}>
            <h2 style={{ fontSize: 23, fontWeight: 700, letterSpacing: '-0.02em', margin: 0, lineHeight: 1.15 }}>{gymLabel(selected)}</h2>
            <div lang="zh-Hans" style={{ fontSize: 13, color: MUTED, marginTop: 4 }}>
              {selected.nameZh}
            </div>

            <dl style={{ margin: '14px 0 0', display: 'grid', gridTemplateColumns: 'auto 1fr', columnGap: 12, rowGap: 9, fontSize: 14 }}>
              <dt style={{ ...mono, fontSize: 10, color: MUTED, paddingTop: 3 }}>Mascot</dt>
              <dd style={{ margin: 0 }}>
                <strong>{selected.mascot}</strong> <span lang="zh-Hans" style={{ color: MUTED }}>({selected.mascotZh})</span>
              </dd>
              <dt style={{ ...mono, fontSize: 10, color: MUTED, paddingTop: 3 }}>Opening</dt>
              <dd style={{ margin: 0 }}>{formatDate(selected.opened)}</dd>
              <dt style={{ ...mono, fontSize: 10, color: MUTED, paddingTop: 3 }}>Gift</dt>
              <dd style={{ margin: 0 }}>{giftText || 'Not recorded'}</dd>
            </dl>

            {selected.note && <p style={{ fontSize: 13.5, lineHeight: 1.55, margin: '12px 0 0' }}>{selected.note}</p>}

            <div style={{ marginTop: 14, padding: '10px 12px', background: '#f4f6f8', border: '1px solid #dfe4e8', borderRadius: 4 }}>
              <div style={{ ...mono, fontSize: 10, color: MUTED }}>Address</div>
              <div lang="zh-Hans" style={{ fontSize: 14, lineHeight: 1.5, marginTop: 4 }}>
                {selected.addressZh}
              </div>
              <button type="button" className="gym-chip" style={{ marginTop: 8, padding: '5px 9px' }} onClick={copyAddress}>
                {copied ? 'Copied' : 'Copy address'}
              </button>
            </div>

            <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
              <button type="button" className="gym-chip" style={{ flex: 1 }} disabled={selectedIndex === 0} onClick={() => selectGym(CHINA_GYMS[Math.max(0, selectedIndex - 1)])}>
                ← Earlier
              </button>
              <button type="button" className="gym-chip" style={{ flex: 1 }} disabled={selectedIndex === TOTAL - 1} onClick={() => selectGym(CHINA_GYMS[Math.min(TOTAL - 1, selectedIndex + 1)])}>
                Later →
              </button>
            </div>
            <button type="button" className="gym-chip" style={{ width: '100%', marginTop: 8 }} onClick={() => selectGym(selected, true)}>
              Show on map
            </button>
          </div>
        </aside>
      </div>

      {/* The guide */}
      <div style={{ marginTop: 54, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 28 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>What an official card gym is</h2>
          <p style={{ fontSize: 14.5, lineHeight: 1.65, margin: '10px 0 0' }}>
            An official card gym is Pokémon China's own store for the trading card game. It sells cards and Pokémon merchandise and hosts play: beginner lessons, casual battles and gym tournaments. Every gym has a mascot Pokémon that shares its
            logo with Pikachu, and merchandise made only for that gym.
          </p>
        </div>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>How the promo cards work</h2>
          <p style={{ fontSize: 14.5, lineHeight: 1.65, margin: '10px 0 0' }}>
            {promoCount} of the {TOTAL} gyms have a promo card of their mascot, numbered in the Simplified Chinese SV-P promo series. A gym gives its card out in store, with a qualifying purchase, for a limited time around its opening, so each
            card is tied to one place and one moment. The other gyms marked their opening with a small gift such as a bookmark or keychain.
          </p>
        </div>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>How fast the map filled in</h2>
          <p style={{ fontSize: 14.5, lineHeight: 1.65, margin: '10px 0 0' }}>
            The first gym opened in Shanghai on {formatDate(CHINA_GYMS[0].opened)}. Openings by year: {byYear.map(([y, n]) => `${y}: ${n}`).join(', ')}. The gyms now reach {provinceCount} provinces and municipalities.{' '}
            {multi.map((c) => `${c.city} has ${c.gyms.length}`).join(', ')}.
          </p>
        </div>
      </div>

      <h2 style={{ fontSize: 24, fontWeight: 700, letterSpacing: '-0.02em', margin: '54px 0 0' }}>All {TOTAL} gyms in opening order</h2>
      <div style={{ overflowX: 'auto', marginTop: 14 }}>
        <table className="gym-table">
          <thead>
            <tr>
              <th scope="col">No.</th>
              <th scope="col">Gym</th>
              <th scope="col">Mascot</th>
              <th scope="col">Opening date</th>
              <th scope="col">Promo card or gift</th>
              <th scope="col" className="gym-hide-sm">
                Province
              </th>
            </tr>
          </thead>
          <tbody>
            {CHINA_GYMS.map((g) => (
              <tr key={g.id} data-selected={g.id === selectedId}>
                <td style={{ fontFamily: "'IBM Plex Mono', monospace", color: MUTED }}>{String(g.order).padStart(2, '0')}</td>
                <td>
                  <button
                    type="button"
                    className="gym-row-btn"
                    onClick={() => {
                      selectGym(g, true)
                      if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
                    }}
                  >
                    {gymLabel(g)}
                  </button>
                </td>
                <td>
                  {g.mascot} <span lang="zh-Hans" style={{ color: MUTED }}>{g.mascotZh}</span>
                </td>
                <td style={{ whiteSpace: 'nowrap' }}>{formatDate(g.opened)}</td>
                <td>{[g.promoNumber ? `${g.promoNumber} ${g.mascot}` : null, ...g.otherGifts].filter(Boolean).join('; ') || 'Not recorded'}</td>
                <td className="gym-hide-sm">{g.province}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p style={{ fontSize: 12.5, lineHeight: 1.6, color: MUTED, margin: '18px 0 0', maxWidth: '75ch' }}>
        The map is an illustration. Markers show the district each gym is in, not its exact door. Opening hours and events change, so check Pokémon China's official channels before a visit.
      </p>

      <div style={{ marginTop: 34, padding: '20px 22px', border: `2px solid ${INK}`, borderRadius: 6, display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 700 }}>Simplified Chinese Pokémon cards, shipped from the US</div>
          <div style={{ fontSize: 14, color: MUTED, marginTop: 4 }}>Booster boxes, gift boxes and merchandise from Pokémon China.</div>
        </div>
        <Link to="/shop" search={{ category: 'Chinese Pokémon Products' }} className="ebi-btn-dark" style={{ background: INK, color: '#fff', borderRadius: 2, padding: '12px 22px', fontSize: 13.5, fontWeight: 600 }}>
          Shop Chinese Pokémon
        </Link>
      </div>
    </section>
  )
}
