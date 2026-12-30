import * as React from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import gemSetCssUrl from '~/styles/gem-set.css?url'
import gymMapCssUrl from '~/styles/gym-map.css?url'
import { CHINA_GYMS, gymLabel, gymsByCity, type ChinaGym } from '~/data/china-gyms'
import { getBlogPostStatus } from '~/server/blog-status'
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

// The interactive map of Pokémon China's official card gyms. It wears the
// set tracker's shell (src/styles/gem-set.css): the same dark hero, fact
// strip, sticky filter bar, chips and type, so the two read as one family.

const SITE_URL = 'https://ebicollectibles.com'
const PAGE_PATH = '/china-pokemon-card-gyms'
const TOTAL = CHINA_GYMS.length
const TITLE = `Pokémon China Card Gym Map: All ${TOTAL} Official Gyms`
const DESCRIPTION = `An interactive map of every official Pokémon card gym in mainland China: ${TOTAL} gyms, their mascot Pokémon, opening dates, addresses and opening promo cards.`

// The written guide that pairs with this map. Its link only shows once the owner has turned the post live.
const GUIDE_SLUG = 'pokemon-china-card-gym-promos-guide'

export const Route = createFileRoute('/china-pokemon-card-gyms')({
  loader: () =>
    getBlogPostStatus({ data: GUIDE_SLUG })
      .then((s) => ({ guideLive: s.live }))
      .catch(() => ({ guideLive: false })),
  head: () => ({
    meta: [
      { title: `${TITLE} — EBI Collectibles` },
      // Not public yet: the owner has not turned this page live. Remove this line (and add the path to the sitemap) when they do.
      { name: 'robots', content: 'noindex, nofollow' },
      { name: 'description', content: DESCRIPTION },
      { property: 'og:title', content: TITLE },
      { property: 'og:description', content: DESCRIPTION },
      { property: 'og:url', content: `${SITE_URL}${PAGE_PATH}` },
      { property: 'og:type', content: 'website' },
    ],
    links: [
      { rel: 'stylesheet', href: gemSetCssUrl },
      { rel: 'stylesheet', href: gymMapCssUrl },
      { rel: 'canonical', href: `${SITE_URL}${PAGE_PATH}` },
    ],
  }),
  component: ChinaGymMapPage,
})

type View = { x: number; y: number; w: number; h: number }
const ASPECT = GYM_MAP_HEIGHT / GYM_MAP_WIDTH
const FULL_VIEW: View = { x: 0, y: 0, w: GYM_MAP_WIDTH, h: GYM_MAP_HEIGHT }

function project(lon: number, lat: number): [number, number] {
  return [(lon - GYM_MAP_BOUNDS.lon0) * GYM_MAP_LON_SCALE * GYM_MAP_SCALE, (GYM_MAP_BOUNDS.lat1 - lat) * GYM_MAP_SCALE]
}

function clampView(v: View): View {
  const w = Math.min(v.w, GYM_MAP_WIDTH)
  const h = w * ASPECT
  return { w, h, x: Math.max(0, Math.min(GYM_MAP_WIDTH - w, v.x)), y: Math.max(0, Math.min(GYM_MAP_HEIGHT - h, v.y)) }
}

/** The smallest map-shaped view that holds the given longitude/latitude box. */
function viewForBox(lon0: number, lon1: number, lat0: number, lat1: number): View {
  const [x0, y0] = project(lon0, lat1)
  const [x1, y1] = project(lon1, lat0)
  let w = x1 - x0
  let h = y1 - y0
  if (h / w > ASPECT) w = h / ASPECT
  else h = w * ASPECT
  return clampView({ x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - h / 2, w, h })
}

function viewForGyms(gyms: ChinaGym[]): View {
  if (gyms.length === 0) return FULL_VIEW
  const lons = gyms.map((g) => g.lon)
  const lats = gyms.map((g) => g.lat)
  const padLon = Math.max(0.35, (Math.max(...lons) - Math.min(...lons)) * 0.3)
  const padLat = Math.max(0.3, (Math.max(...lats) - Math.min(...lats)) * 0.3)
  return viewForBox(Math.min(...lons) - padLon, Math.max(...lons) + padLon, Math.min(...lats) - padLat, Math.max(...lats) + padLat)
}

// The parts of the country used by the filter chips.
const AREAS: { key: string; label: string; provinces: string[] }[] = [
  { key: 'east', label: 'East', provinces: ['Shanghai', 'Jiangsu', 'Zhejiang', 'Anhui', 'Fujian', 'Jiangxi', 'Shandong'] },
  { key: 'south', label: 'South & Central', provinces: ['Guangdong', 'Hunan', 'Hubei'] },
  { key: 'north', label: 'North', provinces: ['Beijing', 'Tianjin'] },
  { key: 'southwest', label: 'Southwest', provinces: ['Sichuan', 'Chongqing'] },
  { key: 'northeast', label: 'Northeast', provinces: ['Liaoning', 'Heilongjiang'] },
  { key: 'northwest', label: 'Northwest', provinces: ['Shaanxi'] },
]
function areaOf(g: ChinaGym): string {
  return AREAS.find((a) => a.provinces.includes(g.province))?.key ?? ''
}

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

/** A pie slice from the origin, between two angles in degrees. */
function sector(radius: number, a0: number, a1: number): string {
  const p = (a: number) => `${(radius * Math.cos((a * Math.PI) / 180)).toFixed(2)} ${(radius * Math.sin((a * Math.PI) / 180)).toFixed(2)}`
  return `M0 0L${p(a0)}A${radius} ${radius} 0 0 1 ${p(a1)}Z`
}

/** Faint lines of longitude and latitude every five degrees. */
const GRATICULE: string[] = (() => {
  const lines: string[] = []
  for (let lon = 75; lon <= 135; lon += 5) {
    const [x] = project(lon, 0)
    lines.push(`M${x.toFixed(1)} 0V${GYM_MAP_HEIGHT}`)
  }
  for (let lat = 20; lat <= 50; lat += 5) {
    const [, y] = project(GYM_MAP_BOUNDS.lon0, lat)
    lines.push(`M0 ${y.toFixed(1)}H${GYM_MAP_WIDTH}`)
  }
  return lines
})()

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  return `${MONTHS[m - 1]} ${d}, ${y}`
}

function giftLabel(g: ChinaGym): string {
  return [g.promoNumber ? `${g.promoNumber} ${g.mascot}` : null, ...g.otherGifts].filter(Boolean).join(', ')
}

function GiftTag({ gym }: { gym: ChinaGym }) {
  return (
    <span className="gym-tag" data-kind={gym.promoNumber ? 'promo' : 'gift'}>
      <span className="sym" aria-hidden="true">
        {gym.promoNumber ? '★' : '●'}
      </span>
      {gym.promoNumber ? `Promo ${gym.promoNumber}` : gym.otherGifts.join(', ')}
    </span>
  )
}

const PROMO_COUNT = CHINA_GYMS.filter((g) => g.promoNumber).length
const CITY_COUNT = gymsByCity().length

function ChinaGymMapPage() {
  const { guideLive } = Route.useLoaderData()
  const [query, setQuery] = React.useState('')
  const [area, setArea] = React.useState<string | null>(null)
  const [promoOnly, setPromoOnly] = React.useState(false)
  const [listView, setListView] = React.useState<'order' | 'city'>('order')
  const [openCount, setOpenCount] = React.useState(TOTAL)
  const [selectedId, setSelectedId] = React.useState<string>(CHINA_GYMS[4].id)
  const [view, setView] = React.useState<View>(FULL_VIEW)
  const [playing, setPlaying] = React.useState(false)
  const [copied, setCopied] = React.useState(false)
  const [headerH, setHeaderH] = React.useState(73)
  const [mapPx, setMapPx] = React.useState(GYM_MAP_WIDTH)
  const svgRef = React.useRef<SVGSVGElement>(null)
  const mapRef = React.useRef<HTMLDivElement>(null)
  const viewRef = React.useRef(view)
  viewRef.current = view
  const tween = React.useRef<number | null>(null)

  // The site header is sticky too: keep the filter bar sitting right under it.
  React.useEffect(() => {
    const header = document.querySelector('header')
    if (!header) return
    let rafId: number | null = null
    const update = () => {
      if (rafId != null) return
      rafId = requestAnimationFrame(() => {
        rafId = null
        const next = header.getBoundingClientRect().height
        setHeaderH((prev) => (prev === next ? prev : next))
      })
    }
    update()
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('resize', update)
      if (rafId != null) cancelAnimationFrame(rafId)
    }
  }, [])

  // Map units per screen pixel, so markers keep their size on a phone.
  React.useEffect(() => {
    const el = svgRef.current
    if (!el) return
    const update = () => setMapPx(Math.max(280, el.clientWidth || GYM_MAP_WIDTH))
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const unit = view.w / mapPx

  const q = query.trim().toLowerCase()
  const matches = React.useCallback(
    (g: ChinaGym) => {
      if (area && areaOf(g) !== area) return false
      if (promoOnly && !g.promoNumber) return false
      if (!q) return true
      return [g.city, g.area ?? '', g.province, g.mascot, g.mascotZh, g.nameZh, g.promoNumber ?? '', g.addressZh].some((s) => s.toLowerCase().includes(q))
    },
    [area, promoOnly, q],
  )
  const filtered = React.useMemo(() => CHINA_GYMS.filter(matches), [matches])
  const onMap = React.useMemo(() => filtered.filter((g) => g.order <= openCount), [filtered, openCount])
  const clusters = React.useMemo(() => clusterGyms(onMap, 21 * unit), [onMap, unit])
  const selected = CHINA_GYMS.find((g) => g.id === selectedId) ?? CHINA_GYMS[0]
  const latest = CHINA_GYMS[openCount - 1]
  const showNames = view.w <= LABEL_LEVEL_WIDTH

  // Ambient motion: every few seconds the map "scans" the next gym, drawing a reticle on it and a trace
  // from the one before. It is decoration only and never changes the selected gym.
  const [scan, setScan] = React.useState<{ at: number; from: number } | null>(null)
  React.useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let i = 0
    const id = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return
      setScan((prev) => {
        i = (i + 7) % TOTAL
        return { at: i, from: prev?.at ?? (i + TOTAL - 7) % TOTAL }
      })
    }, 3600)
    return () => window.clearInterval(id)
  }, [])
  const scanGym = scan && CHINA_GYMS[scan.at].order <= openCount ? CHINA_GYMS[scan.at] : null
  const scanFrom = scan ? CHINA_GYMS[scan.from] : null

  const flyTo = React.useCallback((target: View) => {
    if (tween.current != null) cancelAnimationFrame(tween.current)
    const from = viewRef.current
    const to = clampView(target)
    const calm = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (calm) return setView(to)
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

  const selectGym = (g: ChinaGym, opts: { zoom?: boolean; scroll?: boolean } = {}) => {
    setSelectedId(g.id)
    setCopied(false)
    if (g.order > openCount) setOpenCount(g.order)
    if (opts.zoom) flyTo(viewForGyms(CHINA_GYMS.filter((x) => x.city === g.city)))
    if (opts.scroll) {
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      mapRef.current?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' })
    }
  }

  const openCluster = (c: Cluster) => {
    const current = c.gyms.find((g) => g.id === selectedId)
    setSelectedId((current ?? c.gyms[0]).id)
    setCopied(false)
    flyTo(viewForGyms(c.gyms))
  }

  const pickArea = (key: string | null) => {
    setArea(key)
    flyTo(key ? viewForGyms(CHINA_GYMS.filter((g) => areaOf(g) === key)) : FULL_VIEW)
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

  const byYear = React.useMemo(() => {
    const m = new Map<string, number>()
    for (const g of CHINA_GYMS) m.set(g.opened.slice(0, 4), (m.get(g.opened.slice(0, 4)) ?? 0) + 1)
    return [...m.entries()]
  }, [])
  const provinceCount = new Set(CHINA_GYMS.map((g) => g.province)).size
  const multi = gymsByCity()
    .filter((c) => c.gyms.length > 1)
    .sort((a, b) => b.gyms.length - a.gyms.length)
  const cityGroups = React.useMemo(() => gymsByCity(filtered).sort((a, b) => b.gyms.length - a.gyms.length || a.city.localeCompare(b.city)), [filtered])

  const marker = (key: string, x: number, y: number, label: string, onActivate: () => void, opts: { count?: number; active?: boolean; pulse?: boolean; text?: string }) => {
    const many = Boolean(opts.count && opts.count > 1)
    const r = (many ? 11 : 7.5) * unit
    return (
      <g
        key={key}
        role="button"
        tabIndex={0}
        aria-label={label}
        className="gym-marker"
        onClick={onActivate}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onActivate()
          }
        }}
      >
        <title>{label}</title>
        {/* A larger invisible target, so a marker is easy to hit on a phone. */}
        <circle cx={x} cy={y} r={Math.max(r, 16 * unit)} fill="transparent" />
        <circle cx={x} cy={y} r={r * 2.6} fill="none" stroke="#f3f5f8" strokeWidth={1.1 * unit} className="gym-ping" style={{ animationDelay: `${-((x * 7 + y * 13) % 46) / 10}s`, pointerEvents: 'none' }} />
        {opts.pulse && <circle cx={x} cy={y} r={r * 2.4} fill="none" stroke="#f3f5f8" strokeWidth={1.6 * unit} className="gym-pulse" />}
        {opts.active && <circle cx={x} cy={y} r={r + 5 * unit} fill="none" stroke="#e59a63" strokeWidth={1.8 * unit} />}
        <circle className="gym-dot" cx={x} cy={y} r={r} fill={opts.active ? '#e59a63' : '#f3f5f8'} stroke="#131b28" strokeWidth={1.6 * unit} />
        {many ? (
          <text x={x} y={y + 3.7 * unit} textAnchor="middle" fontSize={10.5 * unit} fontWeight={600} fill="#131b28" style={{ fontFamily: "'IBM Plex Mono', monospace", pointerEvents: 'none' }}>
            {opts.count}
          </text>
        ) : (
          <circle cx={x} cy={y} r={r * 0.36} fill="#131b28" style={{ pointerEvents: 'none' }} />
        )}
        {opts.text && (
          <text x={x + r + 6 * unit} y={y + 4 * unit} fontSize={12 * unit} fontWeight={600} fill="#f3f5f8" stroke="#131b28" strokeWidth={3.2 * unit} paintOrder="stroke" style={{ fontFamily: 'Archivo, Helvetica, sans-serif', pointerEvents: 'none' }}>
            {opts.text}
          </text>
        )}
      </g>
    )
  }

  const tile = (g: ChinaGym) => (
    <button key={g.id} type="button" className="gym-tile" aria-pressed={g.id === selectedId} onClick={() => selectGym(g, { zoom: true, scroll: true })}>
      <span className="top">
        <span className="no">No. {String(g.order).padStart(2, '0')}</span>
        <span className="no">
          <time dateTime={g.opened}>{formatDate(g.opened)}</time>
        </span>
      </span>
      <span className="nm">{gymLabel(g)}</span>
      <span className="sub">
        {g.mascot} <span lang="zh-Hans">{g.mascotZh}</span> · {g.province}
      </span>
      <GiftTag gym={g} />
    </button>
  )

  const selectedIndex = selected.order - 1

  return (
    <div className="gem-set" style={{ '--header-h': `${headerH}px`, '--glow-1': 'rgb(58 110 165 / .30)', '--glow-2': 'rgb(63 122 99 / .22)' } as React.CSSProperties}>
      <section className="hero" id="top">
        <div className="wrap">
          <div>
            <nav className="crumbs" aria-label="Breadcrumb">
              <Link to="/shop">Shop</Link>
              <span aria-hidden="true">/</span>
              <Link to="/shop" search={{ category: 'Chinese Pokémon Products' }}>
                Chinese
              </Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Card gyms</span>
            </nav>
            <div className="eyebrow">Mainland China · Official card gyms</div>
            <h1>
              China Card Gyms <span>Interactive gym map</span>
            </h1>
            <p className="lede">
              Pokémon China runs {TOTAL} official card gyms across {CITY_COUNT} cities. Each is a permanent store built around the trading card game, with its own mascot Pokémon and, in most cases, its own promo card. Pick a marker to see where
              a gym is, when it opened and what it gave out.
            </p>
            <dl className="facts">
              <div>
                <dt>Gyms</dt>
                <dd>{TOTAL}</dd>
              </div>
              <div>
                <dt>Cities</dt>
                <dd>{CITY_COUNT}</dd>
              </div>
              <div>
                <dt>First opened</dt>
                <dd>
                  <time dateTime={CHINA_GYMS[0].opened}>{formatDate(CHINA_GYMS[0].opened)}</time>
                </dd>
              </div>
              <div>
                <dt>Promo cards</dt>
                <dd>{PROMO_COUNT}</dd>
              </div>
            </dl>
            <div className="hero-cta">
              <Link className="btn btn-light" to="/shop" search={{ category: 'Chinese Pokémon Products' }}>
                Shop Chinese Pokémon →
              </Link>
              <a
                className="btn btn-ghost"
                href="#map"
                onClick={(e) => {
                  e.preventDefault()
                  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
                  mapRef.current?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' })
                }}
              >
                Explore the map
              </a>
            </div>
            {guideLive && (
              <p className="hero-guides">
                <span>Read our guide:</span>
                <Link to="/blog/pokemon-china-card-gym-promos-guide">Every gym promo card</Link>
              </p>
            )}
          </div>
          {/* A quiet outline of the same map, where the set tracker fans its cards. */}
          <div className="gym-hero-map" aria-hidden="true">
            <svg viewBox={`40 20 ${GYM_MAP_WIDTH - 60} ${GYM_MAP_HEIGHT - 30}`}>
              <path d={GYM_MAP_REGION_PATH} fill="rgb(255 255 255 / .05)" stroke="rgb(255 255 255 / .5)" strokeWidth="1.4" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              {CHINA_GYMS.map((g) => {
                const [x, y] = project(g.lon, g.lat)
                return (
                  <g key={g.id}>
                    <circle cx={x} cy={y} r="13" fill="rgb(243 245 248 / .10)" />
                    <circle cx={x} cy={y} r="4.6" fill="#f3f5f8" />
                  </g>
                )
              })}
            </svg>
            <div className="cap">{TOTAL} gyms, from Harbin to Zhuhai</div>
          </div>
        </div>
      </section>

      <div className="bar gym-bar">
        <div className="wrap">
          <div className="search">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search city, district or Pokémon" aria-label="Search gyms" />
          </div>
          <div className="chips" role="group" aria-label="Filter by part of China">
            {AREAS.map((a) => (
              <button key={a.key} type="button" className="chip" aria-pressed={area === a.key} onClick={() => pickArea(area === a.key ? null : a.key)}>
                {a.label} <span className="n">{CHINA_GYMS.filter((g) => areaOf(g) === a.key).length}</span>
              </button>
            ))}
            <button type="button" className="chip" data-r="RR" aria-pressed={promoOnly} onClick={() => setPromoOnly((p) => !p)}>
              <span className="sym" aria-hidden="true">
                ★
              </span>
              Promo card <span className="n">{PROMO_COUNT}</span>
            </button>
          </div>
          <div className="views" role="group" aria-label="List order">
            <button type="button" aria-pressed={listView === 'order'} onClick={() => setListView('order')}>
              Opening order
            </button>
            <button type="button" aria-pressed={listView === 'city'} onClick={() => setListView('city')}>
              By city
            </button>
          </div>
          <div className="count" aria-live="polite">
            <span>
              <b>{filtered.length}</b> of {TOTAL} gyms
            </span>
          </div>
        </div>
      </div>

      <main className="wrap gym-main">
        <div className="gym-layout" id="map" ref={mapRef}>
          <div>
            <div className="gym-map">
              <div className="gym-map-head">
                <span className="gym-feed">
                  <i aria-hidden="true" />
                  Mainland China
                  <span className="gym-ticker" aria-hidden="true" key={scanGym?.id ?? 'idle'}>
                    {scanGym ? `· ${gymLabel(scanGym).replace(' · ', ' ')} · ${scanGym.lat.toFixed(2)}°N ${scanGym.lon.toFixed(2)}°E` : ''}
                  </span>
                </span>
                <span aria-live="polite">
                  Open <b>{openCount}</b> / {TOTAL}
                </span>
              </div>
              <svg ref={svgRef} viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`} style={{ '--gym-h': `${view.h}px` } as React.CSSProperties} role="group" aria-label={`Map of mainland China showing ${onMap.length} official Pokémon card gyms`}>
                <defs>
                  <pattern id="gym-grid" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform={`scale(${unit})`}>
                    <circle cx="1.5" cy="1.5" r="1" fill="#1f2b40" />
                  </pattern>
                  <linearGradient id="gym-land" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#2a3a56" />
                    <stop offset="1" stopColor="#34486b" />
                  </linearGradient>
                </defs>

                <rect x="0" y="0" width={GYM_MAP_WIDTH} height={GYM_MAP_HEIGHT} fill="#131b28" />
                <rect x="0" y="0" width={GYM_MAP_WIDTH} height={GYM_MAP_HEIGHT} fill="url(#gym-grid)" />
                <path d={GYM_MAP_NEIGHBOUR_PATH} fill="#1a2536" stroke="#2a384f" strokeWidth="1" vectorEffect="non-scaling-stroke" />

                {/* The region: a soft glow, the land, province lines, then a crisp outline. */}
                <path d={GYM_MAP_REGION_PATH} fill="none" stroke="#3a6ea5" strokeOpacity="0.35" strokeWidth="9" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                <path d={GYM_MAP_REGION_PATH} fill="url(#gym-land)" />
                <path d={GYM_MAP_PROVINCE_PATH} fill="none" stroke="#4d638a" strokeWidth="0.8" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
                <path d={GYM_MAP_REGION_PATH} fill="none" stroke="#a9bbd6" strokeWidth="1.4" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />

                {!showNames && (
                  <g style={{ fontFamily: "'IBM Plex Mono', monospace", pointerEvents: 'none', letterSpacing: '0.12em', textTransform: 'uppercase' }} fill="#5f7191" fontSize="10.5" textAnchor="middle">
                    <text x="806" y="372">Yellow Sea</text>
                    <text x="842" y="492">East China Sea</text>
                    <text x="672" y="684">South China Sea</text>
                  </g>
                )}

                {/* Ambient layer: a graticule, a slow radar sweep, a scan line, and the trace and reticle of the current scan. */}
                <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
                  {GRATICULE.map((d, i) => (
                    <path key={i} d={d} fill="none" stroke="#8fa6c9" strokeOpacity="0.09" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                  ))}
                  <g transform={`translate(${view.x + view.w / 2} ${view.y + view.h / 2})`}>
                    <g className="gym-sweep">
                      {[0, 1, 2, 3, 4, 5, 6].map((k) => (
                        <path key={k} d={sector(view.w * 0.78, -k * 7 - 7, -k * 7)} fill="#7fb0e6" fillOpacity={0.085 - k * 0.011} />
                      ))}
                      <line x1="0" y1="0" x2={view.w * 0.78} y2="0" stroke="#bcd6f5" strokeOpacity="0.5" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                    </g>
                  </g>
                  <rect className="gym-scanline" x={view.x} y={view.y} width={view.w} height={Math.max(1.4 * unit, 0.02)} fill="#bcd6f5" fillOpacity="0.28" />
                  {scanGym &&
                    scanFrom &&
                    (() => {
                      const [x1, y1] = project(scanFrom.lon, scanFrom.lat)
                      const [x2, y2] = project(scanGym.lon, scanGym.lat)
                      const mx = (x1 + x2) / 2
                      const my = (y1 + y2) / 2 - Math.hypot(x2 - x1, y2 - y1) * 0.22
                      const b = 15 * unit
                      const t = 6 * unit
                      return (
                        <g key={scanGym.id}>
                          <path className="gym-trace" d={`M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}`} pathLength={1} fill="none" stroke="#e59a63" strokeOpacity="0.75" strokeWidth="1.4" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                          <g className="gym-reticle" stroke="#e59a63" strokeWidth="1.6" fill="none" vectorEffect="non-scaling-stroke">
                            <path d={`M${x2 - b} ${y2 - b + t}V${y2 - b}H${x2 - b + t}M${x2 + b - t} ${y2 - b}H${x2 + b}V${y2 - b + t}M${x2 + b} ${y2 + b - t}V${y2 + b}H${x2 + b - t}M${x2 - b + t} ${y2 + b}H${x2 - b}V${y2 + b - t}`} vectorEffect="non-scaling-stroke" />
                          </g>
                        </g>
                      )
                    })()}
                </g>

                {/* Gyms that would overlap share one numbered marker and split apart as the map zooms in. */}
                {clusters.map((c) => {
                  const active = c.gyms.some((g) => g.id === selectedId)
                  const pulse = c.gyms.some((g) => g.id === latest?.id) && openCount < TOTAL
                  if (c.gyms.length === 1) {
                    const g = c.gyms[0]
                    return marker(g.id, c.x, c.y, `${gymLabel(g)} gym, ${g.mascot}`, () => selectGym(g), { active, pulse, text: showNames ? (g.area ?? g.city) : undefined })
                  }
                  const names = [...new Set(c.gyms.map((g) => g.city))]
                  const where = names.length > 3 ? `${names.slice(0, 3).join(', ')} and more` : names.join(', ')
                  return marker(c.gyms.map((g) => g.id).join('+'), c.x, c.y, `${where}: ${c.gyms.length} gyms. Zoom in.`, () => openCluster(c), { count: c.gyms.length, active, pulse })
                })}
              </svg>
              <div className="gym-map-foot">
                <span>A number means that many gyms sit close together. Select it to zoom in.</span>
                <span className="grow" />
                <button type="button" className="gym-zoom" onClick={() => flyTo(FULL_VIEW)}>
                  Whole map
                </button>
                <button type="button" className="gym-zoom" aria-label="Zoom in" onClick={() => zoomBy(0.55)}>
                  +
                </button>
                <button type="button" className="gym-zoom" aria-label="Zoom out" onClick={() => zoomBy(1.8)}>
                  −
                </button>
              </div>
            </div>

            <div className="gym-timeline">
              <div className="row">
                <label htmlFor="gym-timeline" className="lbl">
                  Timeline
                </label>
                <span className="now">
                  <b>{openCount}</b> {openCount === 1 ? 'gym' : 'gyms'} by {formatDate(latest.opened)}
                </span>
              </div>
              <div className="ctl">
                <button
                  type="button"
                  className="btn-line btn-ink"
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
                />
              </div>
              <div className="ends">
                <span>{formatDate(CHINA_GYMS[0].opened)}</span>
                <span>{formatDate(CHINA_GYMS[TOTAL - 1].opened)}</span>
              </div>
            </div>
          </div>

          <aside className="gym-panel" aria-live="polite">
            <div className="gym-panel-head">
              <span>Gym No. {String(selected.order).padStart(2, '0')}</span>
              <span>{selected.province}</span>
            </div>
            <div className="gym-panel-body">
              <h2>{gymLabel(selected)}</h2>
              <div className="zh" lang="zh-Hans">
                {selected.nameZh}
              </div>
              <dl>
                <dt>Mascot</dt>
                <dd>
                  <b>{selected.mascot}</b>{' '}
                  <span lang="zh-Hans" style={{ color: 'var(--slate)' }}>
                    {selected.mascotZh}
                  </span>
                </dd>
                <dt>Opening</dt>
                <dd className="mono">
                  <time dateTime={selected.opened}>{formatDate(selected.opened)}</time>
                </dd>
                <dt>{selected.promoNumber ? 'Promo' : 'Gift'}</dt>
                <dd>{giftLabel(selected) || 'Not recorded'}</dd>
              </dl>
              {selected.note && <p className="note">{selected.note}</p>}
              <div className="addr">
                <div className="lbl">Address</div>
                <div className="txt" lang="zh-Hans">
                  {selected.addressZh}
                </div>
                <button type="button" className="btn-line" onClick={copyAddress}>
                  {copied ? 'Copied' : 'Copy address'}
                </button>
              </div>
              <div className="nav">
                <button type="button" className="btn-line" disabled={selectedIndex === 0} onClick={() => selectGym(CHINA_GYMS[Math.max(0, selectedIndex - 1)])}>
                  ← Earlier
                </button>
                <button type="button" className="btn-line" disabled={selectedIndex === TOTAL - 1} onClick={() => selectGym(CHINA_GYMS[Math.min(TOTAL - 1, selectedIndex + 1)])}>
                  Later →
                </button>
                <button type="button" className="btn-line wide" onClick={() => selectGym(selected, { zoom: true })}>
                  Show on map
                </button>
              </div>
            </div>
          </aside>
        </div>

        <h2 className="gym-sec-head">
          <span>{listView === 'city' ? 'Gyms by city' : 'All gyms in opening order'}</span>
        </h2>
        {filtered.length === 0 && <p className="gym-empty">No gym matches that search.</p>}
        {listView === 'order' && <div className="gym-grid">{filtered.map(tile)}</div>}
        {listView === 'city' &&
          cityGroups.map(({ city, gyms }) => (
            <section key={city}>
              <h3 className="gym-city-head">
                {city}
                <small>
                  {gyms.length} {gyms.length === 1 ? 'gym' : 'gyms'}
                </small>
              </h3>
              <div className="gym-grid">{gyms.map(tile)}</div>
            </section>
          ))}
      </main>

      <section className="gym-about">
        <div className="wrap">
          <div>
            <h2>What an official card gym is</h2>
            <p>
              An official card gym is Pokémon China's own store for the trading card game. It sells cards and Pokémon merchandise and hosts play: beginner lessons, casual battles and gym tournaments. Every gym has a mascot Pokémon that shares
              its logo with Pikachu, and merchandise made only for that gym.
            </p>
          </div>
          <div>
            <h2>How the promo cards work</h2>
            <p>
              {PROMO_COUNT} of the {TOTAL} gyms have a promo card of their mascot, numbered in the Simplified Chinese SV-P promo series. A gym gives its card out in store, with a qualifying purchase, for a limited time around its opening, so
              each card is tied to one place and one moment. The other gyms marked their opening with a small gift such as a bookmark or keychain.
            </p>
          </div>
          <div>
            <h2>How fast the map filled in</h2>
            <p>
              The first gym opened in Shanghai on {formatDate(CHINA_GYMS[0].opened)}. Openings by year: {byYear.map(([y, n]) => `${y}: ${n}`).join(', ')}. The gyms now reach {provinceCount} provinces and municipalities.{' '}
              {multi.map((c) => `${c.city} has ${c.gyms.length}`).join(', ')}.
            </p>
          </div>
          <p className="fine">The map is an illustration. Markers show the district each gym is in, not its exact door. Opening hours and events change, so check Pokémon China's official channels before a visit.</p>
        </div>
      </section>

      <section className="gym-cta">
        <div className="wrap">
          <div>
            <h2>Simplified Chinese Pokémon cards, shipped from the US</h2>
            <p>Booster boxes, gift boxes and merchandise from Pokémon China.</p>
          </div>
          <Link className="btn-line btn-ink" to="/shop" search={{ category: 'Chinese Pokémon Products' }}>
            Shop Chinese Pokémon →
          </Link>
        </div>
      </section>
    </div>
  )
}
