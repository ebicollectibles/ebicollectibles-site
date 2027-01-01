import * as React from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import gemSetCssUrl from '~/styles/gem-set.css?url'
import gymMapCssUrl from '~/styles/gym-map.css?url'
import { CHINA_GYMS, gymLabel, gymsByCity, type ChinaGym } from '~/data/china-gyms'
import { getBlogPostStatus } from '~/server/blog-status'
import { useCart } from '~/lib/cart-context'
import { formatMoney, gymPromoListing, visibleSingles, isGymPromo } from '~/lib/products'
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
      { name: 'description', content: DESCRIPTION },
      { property: 'og:title', content: TITLE },
      { property: 'og:description', content: DESCRIPTION },
      { property: 'og:image', content: `${SITE_URL}/assets/share/china-card-gyms-v1.jpg` },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:alt', content: 'A map of mainland China marking every official Pokémon card gym, with the Articuno, Togekiss and Volcarona gym promo cards, beside the words China Card Gym Map' },
      { property: 'og:url', content: `${SITE_URL}${PAGE_PATH}` },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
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

/** A view of some gyms that is never narrower than minWidth, so a single city keeps some country around it. */
function viewAround(gyms: ChinaGym[], minWidth: number): View {
  const v = viewForGyms(gyms)
  if (v.w >= minWidth) return v
  return clampView({ x: v.x + v.w / 2 - minWidth / 2, y: v.y + v.h / 2 - (minWidth * ASPECT) / 2, w: minWidth, h: minWidth * ASPECT })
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

/** How far the map can be zoomed by hand: the narrowest view, in map units. */
const MIN_VIEW_WIDTH = 34
const KM_PER_UNIT = 111.2 / GYM_MAP_SCALE

// Pokémon China's official image of a gym's promo card, where the site has one.
const CARD_IMAGES = new Set(['articuno', 'beldum', 'blitzle', 'bronzong', 'chatot', 'cottonee', 'cramorant', 'klang', 'larvitar', 'magmar', 'mawile', 'mienfoo', 'nosepass', 'palafin', 'poliwhirl', 'shellder', 'slakoth', 'solrock', 'spinda', 'spritzee', 'staryu', 'steenee', 'surskit', 'togekiss', 'uxie', 'volcarona'])
function cardImage(g: ChinaGym): string | null {
  const key = g.mascot.toLowerCase()
  return g.promoNumber && CARD_IMAGES.has(key) ? `/assets/blog/pokemon-china-card-dojo-openings-2026-${key}-v1.webp` : null
}

function sameView(a: View, b: View): boolean {
  return Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5 && Math.abs(a.w - b.w) < 0.5
}

/** The land, sea and borders. They never change, so React skips them while the map moves. */
const BaseMap = React.memo(function BaseMap() {
  return (
    <>
      <rect x="0" y="0" width={GYM_MAP_WIDTH} height={GYM_MAP_HEIGHT} fill="#131b28" />
      <rect x="0" y="0" width={GYM_MAP_WIDTH} height={GYM_MAP_HEIGHT} fill="url(#gym-grid)" />
      <path d={GYM_MAP_NEIGHBOUR_PATH} fill="#1a2536" stroke="#2a384f" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      {/* The region: the land, province lines, then a crisp outline. Its glow is a layer of its own. */}
      <path d={GYM_MAP_REGION_PATH} fill="url(#gym-land)" />
      <path d={GYM_MAP_PROVINCE_PATH} fill="none" stroke="#4d638a" strokeWidth="0.8" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
      <path d={GYM_MAP_REGION_PATH} fill="none" stroke="#a9bbd6" strokeWidth="1.4" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
        {GRATICULE.map((d, i) => (
          <path key={i} d={d} fill="none" stroke="#8fa6c9" strokeOpacity="0.09" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        ))}
      </g>
    </>
  )
})

/** The soft glow around the country. It sits on its own layer so its slow fade costs nothing to draw. */
const GlowPath = React.memo(function GlowPath() {
  return <path d={GYM_MAP_REGION_PATH} fill="none" stroke="#3a6ea5" strokeWidth="9" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
})

/** The small locator map shown while zoomed in. */
const MiniLand = React.memo(function MiniLand() {
  return <path d={GYM_MAP_REGION_PATH} fill="#34486b" stroke="#a9bbd6" strokeWidth="1" vectorEffect="non-scaling-stroke" />
})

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

function clusterKey(c: Cluster): string {
  return c.gyms.map((g) => g.id).join('+')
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

// The gym shown when the page opens: Harbin, whose card is Articuno.
const DEFAULT_GYM = CHINA_GYMS.find((g) => g.id === 'harbin') ?? CHINA_GYMS[0]
const PROMO_COUNT = CHINA_GYMS.filter((g) => g.promoNumber).length
const CITY_COUNT = gymsByCity().length

function ChinaGymMapPage() {
  const { guideLive } = Route.useLoaderData()
  const [query, setQuery] = React.useState('')
  const [area, setArea] = React.useState<string | null>(null)
  const [promoOnly, setPromoOnly] = React.useState(false)
  const [listView, setListView] = React.useState<'order' | 'city'>('order')
  const [openCount, setOpenCount] = React.useState(TOTAL)
  const [selectedId, setSelectedId] = React.useState<string>(DEFAULT_GYM.id)
  const [view, setView] = React.useState<View>(FULL_VIEW)
  const [playing, setPlaying] = React.useState(false)
  const [copied, setCopied] = React.useState<'link' | null>(null)
  const [hover, setHover] = React.useState<string | null>(null)
  const [dragging, setDragging] = React.useState(false)
  const [moving, setMoving] = React.useState(false)
  const [backDepth, setBackDepth] = React.useState(0)
  const [headerH, setHeaderH] = React.useState(73)
  const [mapPx, setMapPx] = React.useState(GYM_MAP_WIDTH)
  const svgRef = React.useRef<SVGSVGElement>(null)
  const mapRef = React.useRef<HTMLDivElement>(null)
  const viewRef = React.useRef(view)
  viewRef.current = view
  const tween = React.useRef<number | null>(null)
  const backStack = React.useRef<View[]>([])
  const pointers = React.useRef(new Map<number, { x: number; y: number }>())
  const drag = React.useRef<{ sx: number; sy: number; view: View; moved: boolean; touch: boolean } | null>(null)
  const pinch = React.useRef<{ dist: number; view: View; mx: number; my: number } | null>(null)
  const swallowClick = React.useRef(false)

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
    }, 7000)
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

  const stopTween = () => {
    if (tween.current != null) cancelAnimationFrame(tween.current)
    tween.current = null
  }

  const zoomed = view.w < GYM_MAP_WIDTH - 1
  // While the map is moving, the heavier decoration rests so the movement stays smooth.
  const firstView = React.useRef(true)
  React.useEffect(() => {
    if (firstView.current) {
      firstView.current = false
      return
    }
    setMoving(true)
    const id = window.setTimeout(() => setMoving(false), 220)
    return () => window.clearTimeout(id)
  }, [view])
  // Back at the whole map by any route: nothing left to go back to.
  React.useEffect(() => {
    if (!zoomed && backStack.current.length) {
      backStack.current = []
      setBackDepth(0)
    }
  }, [zoomed])

  /** Moves to a view and remembers where the map was, so one press of Back returns there. */
  const jumpTo = (target: View) => {
    const to = clampView(target)
    const from = viewRef.current
    if (sameView(from, to)) return
    const top = backStack.current[backStack.current.length - 1]
    if (!top || !sameView(top, from)) backStack.current.push(from)
    setBackDepth(backStack.current.length)
    flyTo(to)
  }

  const goBack = () => {
    const prev = backStack.current.pop()
    setBackDepth(backStack.current.length)
    flyTo(prev ?? FULL_VIEW)
  }

  const resetView = () => {
    backStack.current = []
    setBackDepth(0)
    flyTo(FULL_VIEW)
  }

  /** Zooms by a factor while the map point (px, py) stays where it is on screen. */
  const zoomAt = (px: number, py: number, factor: number, animate: boolean) => {
    const v = viewRef.current
    const w = Math.max(Math.min(MIN_VIEW_WIDTH, v.w), Math.min(GYM_MAP_WIDTH, v.w * factor))
    const k = w / v.w
    const target = { x: px - (px - v.x) * k, y: py - (py - v.y) * k, w, h: w * ASPECT }
    if (animate) flyTo(target)
    else {
      stopTween()
      setView(clampView(target))
    }
  }
  const zoomBy = (factor: number) => {
    const v = viewRef.current
    zoomAt(v.x + v.w / 2, v.y + v.h / 2, factor, true)
  }

  /** Screen position to map position. */
  const toMap = (clientX: number, clientY: number, v: View = viewRef.current): [number, number] => {
    const r = svgRef.current!.getBoundingClientRect()
    return [v.x + ((clientX - r.left) / r.width) * v.w, v.y + ((clientY - r.top) / r.height) * v.h]
  }

  /** While zoomed in, slides the map so a gym is in view. It never changes the zoom. */
  const keepInView = (g: ChinaGym) => {
    const v = viewRef.current
    if (v.w >= GYM_MAP_WIDTH - 1) return
    const [x, y] = project(g.lon, g.lat)
    const mx = v.w * 0.12
    const my = v.h * 0.12
    if (x > v.x + mx && x < v.x + v.w - mx && y > v.y + my && y < v.y + v.h - my) return
    flyTo({ x: x - v.w / 2, y: y - v.h / 2, w: v.w, h: v.h })
  }

  const selectGym = (g: ChinaGym, opts: { zoom?: boolean; scroll?: boolean; quiet?: boolean } = {}) => {
    setSelectedId(g.id)
    setCopied(null)
    setPlaying(false)
    setOpenCount((n) => Math.max(n, g.order))
    if (!opts.quiet) window.history.replaceState(window.history.state, '', `#gym=${g.id}`)
    if (opts.zoom) {
      // Close enough that this gym stands apart from its nearest neighbour, but no closer than a city needs.
      const [gx, gy] = project(g.lon, g.lat)
      const nearest = Math.min(...CHINA_GYMS.filter((x) => x.id !== g.id).map((x) => Math.hypot(project(x.lon, x.lat)[0] - gx, project(x.lon, x.lat)[1] - gy)))
      jumpTo(viewAround(CHINA_GYMS.filter((x) => x.city === g.city), Math.min(64, (nearest * mapPx) / 30)))
    }
    else keepInView(g)
    if (opts.scroll) {
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      mapRef.current?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' })
    }
  }
  const selectGymRef = React.useRef(selectGym)
  selectGymRef.current = selectGym

  // A link to one gym (#gym=beijing-xihongmen) opens the map on it.
  React.useEffect(() => {
    const id = /^#gym=([a-z0-9-]+)$/.exec(window.location.hash)?.[1]
    const g = id ? CHINA_GYMS.find((x) => x.id === id) : undefined
    if (g) selectGymRef.current(g, { quiet: true, scroll: true })
  }, [])

  const openCluster = (c: Cluster) => {
    const current = c.gyms.find((g) => g.id === selectedId)
    setSelectedId((current ?? c.gyms[0]).id)
    setCopied(null)
    jumpTo(viewForGyms(c.gyms))
  }

  const pickArea = (key: string | null) => {
    setArea(key)
    if (key) jumpTo(viewForGyms(CHINA_GYMS.filter((g) => areaOf(g) === key)))
    else resetView()
  }

  // Drag to move, pinch to zoom. One finger only moves the map once it is zoomed in, so the page still scrolls.
  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      const [mx, my] = toMap((a.x + b.x) / 2, (a.y + b.y) / 2)
      stopTween()
      pinch.current = { dist: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), view: viewRef.current, mx, my }
      drag.current = null
      swallowClick.current = true
      for (const id of pointers.current.keys()) e.currentTarget.setPointerCapture(id)
    } else if (pointers.current.size === 1) {
      drag.current = { sx: e.clientX, sy: e.clientY, view: viewRef.current, moved: false, touch: e.pointerType === 'touch' }
    }
  }
  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!pointers.current.has(e.pointerId)) return
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const r = e.currentTarget.getBoundingClientRect()
    if (pinch.current && pointers.current.size >= 2) {
      const [a, b] = [...pointers.current.values()]
      const p = pinch.current
      const w = Math.max(MIN_VIEW_WIDTH, Math.min(GYM_MAP_WIDTH, (p.view.w * p.dist) / Math.max(1, Math.hypot(a.x - b.x, a.y - b.y))))
      const fx = ((a.x + b.x) / 2 - r.left) / r.width
      const fy = ((a.y + b.y) / 2 - r.top) / r.height
      setView(clampView({ x: p.mx - fx * w, y: p.my - fy * w * ASPECT, w, h: w * ASPECT }))
      return
    }
    const d = drag.current
    if (!d) return
    if (d.touch && d.view.w >= GYM_MAP_WIDTH - 1) return
    const dx = e.clientX - d.sx
    const dy = e.clientY - d.sy
    if (!d.moved) {
      if (Math.hypot(dx, dy) < 5) return
      d.moved = true
      swallowClick.current = true
      stopTween()
      setDragging(true)
      setHover(null)
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    setView(clampView({ x: d.view.x - (dx / r.width) * d.view.w, y: d.view.y - (dy / r.height) * d.view.h, w: d.view.w, h: d.view.h }))
  }
  const onPointerEnd = (e: React.PointerEvent<SVGSVGElement>) => {
    pointers.current.delete(e.pointerId)
    if (pointers.current.size < 2) pinch.current = null
    if (pointers.current.size === 1) {
      const [rest] = [...pointers.current.values()]
      drag.current = { sx: rest.x, sy: rest.y, view: viewRef.current, moved: true, touch: e.pointerType === 'touch' }
    } else if (pointers.current.size === 0) {
      drag.current = null
      setDragging(false)
      // The click that ends a drag belongs to the drag, not to whatever is under the pointer.
      window.setTimeout(() => void (swallowClick.current = false), 0)
    }
  }

  // Ctrl or ⌘ + scroll (and a trackpad pinch) zooms about the pointer. A plain scroll moves the page as usual.
  React.useEffect(() => {
    const el = svgRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      const v = viewRef.current
      const r = el.getBoundingClientRect()
      const px = v.x + ((e.clientX - r.left) / r.width) * v.w
      const py = v.y + ((e.clientY - r.top) / r.height) * v.h
      const w = Math.max(Math.min(MIN_VIEW_WIDTH, v.w), Math.min(GYM_MAP_WIDTH, v.w * Math.exp(Math.max(-40, Math.min(40, e.deltaY)) * 0.009)))
      const k = w / v.w
      if (tween.current != null) cancelAnimationFrame(tween.current)
      tween.current = null
      setView(clampView({ x: px - (px - v.x) * k, y: py - (py - v.y) * k, w, h: w * ASPECT }))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  const onMapKeyDown = (e: React.KeyboardEvent<SVGSVGElement>) => {
    const v = viewRef.current
    const pan = (dx: number, dy: number) => flyTo({ x: v.x + dx * v.w * 0.25, y: v.y + dy * v.h * 0.25, w: v.w, h: v.h })
    const keys: Record<string, () => void> = {
      ArrowLeft: () => pan(-1, 0),
      ArrowRight: () => pan(1, 0),
      ArrowUp: () => pan(0, -1),
      ArrowDown: () => pan(0, 1),
      '+': () => zoomBy(0.6),
      '=': () => zoomBy(0.6),
      '-': () => zoomBy(1 / 0.6),
      '0': resetView,
      Escape: () => void (viewRef.current.w < GYM_MAP_WIDTH - 1 && goBack()),
    }
    const run = keys[e.key]
    if (!run) return
    if (e.key.startsWith('Arrow') && v.w >= GYM_MAP_WIDTH - 1) return
    e.preventDefault()
    run()
  }

  // Searching moves the map to what was found, and a single match is selected.
  const searched = React.useRef(false)
  React.useEffect(() => {
    if (!q) {
      if (searched.current) {
        searched.current = false
        resetView()
      }
      return
    }
    const id = window.setTimeout(() => {
      const found = CHINA_GYMS.filter(matches)
      if (found.length === 0 || found.length === TOTAL) return
      searched.current = true
      if (found.length === 1) {
        setSelectedId(found[0].id)
        setOpenCount((n) => Math.max(n, found[0].order))
      }
      if (backStack.current.length === 0) {
        backStack.current.push(FULL_VIEW)
        setBackDepth(1)
      }
      flyTo(viewAround(found, 110))
    }, 350)
    return () => window.clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q])

  // The selected gym's promo card, when it is for sale on the Singles page.
  const { products } = useCart()
  const promoListing = gymPromoListing(products, selected.promoNumber)
  const promosForSale = React.useMemo(() => visibleSingles(products).filter(isGymPromo).length, [products])

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${PAGE_PATH}#gym=${selected.id}`)
      setCopied('link')
    } catch {
      setCopied(null)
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

  const marker = (key: string, x: number, y: number, label: string, onActivate: () => void, opts: { count?: number; active?: boolean; pulse?: boolean; text?: string; at?: 'r' | 'l' | 'b' | 't' }) => {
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
        onPointerEnter={(e) => void (e.pointerType !== 'touch' && setHover(key))}
        onPointerLeave={() => setHover((h) => (h === key ? null : h))}
        onFocus={() => setHover(key)}
        onBlur={() => setHover((h) => (h === key ? null : h))}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onActivate()
          }
        }}
      >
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
          <text x={opts.at === 'l' ? x - r - 6 * unit : opts.at === 'b' || opts.at === 't' ? x : x + r + 6 * unit} textAnchor={opts.at === 'l' ? 'end' : opts.at === 'b' || opts.at === 't' ? 'middle' : 'start'} y={opts.at === 'b' ? y + r + 15 * unit : opts.at === 't' ? y - r - 7 * unit : y + 4 * unit} fontSize={12 * unit} fontWeight={600} fill="#f3f5f8" stroke="#131b28" strokeWidth={3.2 * unit} paintOrder="stroke" style={{ fontFamily: 'Archivo, Helvetica, sans-serif', pointerEvents: 'none' }}>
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
      <span className="mid">
        <span className="txt">
          <span className="nm">{gymLabel(g)}</span>
          <span className="sub">
            {g.mascot} <span lang="zh-Hans">{g.mascotZh}</span> · {g.province}
          </span>
          <GiftTag gym={g} />
        </span>
        {cardImage(g) && <img src={cardImage(g)!} alt={`${g.mascot} gym promo card`} loading="lazy" width={43} height={60} />}
      </span>
    </button>
  )

  const selectedIndex = selected.order - 1

  // Names beside markers. A name is only drawn where it fits: to the right, else to the left, else not at all,
  // so names never run over each other or over another marker. The selected gym gets first pick.
  const labels = (() => {
    const out = new Map<string, { text: string; at: 'r' | 'l' | 'b' | 't' }>()
    const stageW = mapPx
    const stageH = mapPx * ASPECT
    const taken: [number, number, number, number][] = clusters.map((c) => {
      const r = (c.gyms.length > 1 ? 11 : 7.5) + 2
      return [(c.x - view.x) / unit - r, (c.y - view.y) / unit - r, (c.x - view.x) / unit + r, (c.y - view.y) / unit + r]
    })
    const free = (b: [number, number, number, number]) => b[0] >= 2 && b[2] <= stageW - 2 && b[1] >= 2 && b[3] <= stageH - 2 && !taken.some((t) => b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1])
    const wanted = clusters
      .map((c) => {
        const active = c.gyms.some((g) => g.id === selectedId)
        const cities = new Set(c.gyms.map((g) => g.city))
        let text: string | undefined
        if (c.gyms.length === 1) text = showNames ? (c.gyms[0].area ?? c.gyms[0].city) : active ? gymLabel(c.gyms[0]).replace(' · ', ' ') : view.w < 640 ? c.gyms[0].city : undefined
        else if (cities.size === 1 && view.w < 640) text = c.gyms[0].city
        return { c, text, active }
      })
      .filter((w) => w.text)
      .sort((a, b) => Number(b.active) - Number(a.active))
    for (const { c, text } of wanted) {
      const cx = (c.x - view.x) / unit
      const cy = (c.y - view.y) / unit
      const r = c.gyms.length > 1 ? 11 : 7.5
      const w = text!.length * 7.4 + 6
      const spots: ['r' | 'l' | 'b' | 't', [number, number, number, number]][] = [
        ['r', [cx + r + 3, cy - 9, cx + r + 6 + w, cy + 9]],
        ['l', [cx - r - 6 - w, cy - 9, cx - r - 3, cy + 9]],
        ['b', [cx - w / 2, cy + r + 3, cx + w / 2, cy + r + 20]],
        ['t', [cx - w / 2, cy - r - 20, cx + w / 2, cy - r - 3]],
      ]
      const spot = spots.find(([, box]) => free(box))
      if (!spot) continue
      taken.push(spot[1])
      out.set(clusterKey(c), { text: text!, at: spot[0] })
    }
    return out
  })()

  const tipCluster = hover && !dragging ? clusters.find((c) => clusterKey(c) === hover) : undefined
  const tip = tipCluster ? { gyms: tipCluster.gyms, fx: (tipCluster.x - view.x) / view.w, fy: (tipCluster.y - view.y) / view.h } : null

  // A scale bar in round numbers, never wider than about 110 pixels.
  const scale = (() => {
    const km = [2000, 1000, 500, 200, 100, 50, 20, 10, 5, 2, 1].find((k) => k / KM_PER_UNIT / unit <= 110) ?? 1
    return { km, px: Math.round(km / KM_PER_UNIT / unit) }
  })()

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

      <div className="wrap gym-main">
        <div className="gym-layout" id="map" ref={mapRef}>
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
              <div className={moving ? 'gym-stage is-moving' : 'gym-stage'}>
                {/* Three layers share one view: the still geography, its glow, and the gyms on top. */}
                <svg className="gym-base" viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`} aria-hidden="true">
                  <defs>
                    <pattern id="gym-grid" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform={`scale(${unit})`}>
                      <circle cx="1.5" cy="1.5" r="1" fill="#1f2b40" />
                    </pattern>
                    <linearGradient id="gym-land" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stopColor="#2a3a56" />
                      <stop offset="1" stopColor="#34486b" />
                    </linearGradient>
                  </defs>
                  <BaseMap />
                  {!showNames && (
                    <g style={{ fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '0.12em', textTransform: 'uppercase' }} fill="#5f7191" fontSize={Math.min(10.5, 10.5 * unit * 1.1)} textAnchor="middle">
                      <text x="806" y="372">Yellow Sea</text>
                      <text x="842" y="492">East China Sea</text>
                      <text x="672" y="684">South China Sea</text>
                    </g>
                  )}
                </svg>
                <svg className="gym-glow" viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`} aria-hidden="true">
                  {!moving && <GlowPath />}
                </svg>
                <svg
                  ref={svgRef}
                  viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
                  role="group"
                  tabIndex={0}
                  aria-label={`Map of mainland China showing ${onMap.length} official Pokémon card gyms. Arrow keys move the map, plus and minus zoom, zero shows the whole map.`}
                  className={dragging ? 'gym-top is-dragging' : 'gym-top'}
                  style={{ touchAction: zoomed ? 'none' : 'pan-y' }}
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerEnd}
                  onPointerCancel={onPointerEnd}
                  onClickCapture={(e) => {
                    if (!swallowClick.current) return
                    swallowClick.current = false
                    e.stopPropagation()
                    e.preventDefault()
                  }}
                  onDoubleClick={(e) => {
                    if ((e.target as Element).closest('.gym-marker')) return
                    const [px, py] = toMap(e.clientX, e.clientY)
                    zoomAt(px, py, 0.5, true)
                  }}
                  onKeyDown={onMapKeyDown}
                >
                  {/* Ambient, kept passive: a reticle that moves from gym to gym with a faint trace. */}
                  <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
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
                            <path className="gym-trace" d={`M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}`} pathLength={1} fill="none" stroke="#e59a63" strokeOpacity="0.4" strokeWidth="1" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                            <g className="gym-reticle" stroke="#e59a63" strokeOpacity="0.8" strokeWidth="1.3" fill="none">
                              <path d={`M${x2 - b} ${y2 - b + t}V${y2 - b}H${x2 - b + t}M${x2 + b - t} ${y2 - b}H${x2 + b}V${y2 - b + t}M${x2 + b} ${y2 + b - t}V${y2 + b}H${x2 + b - t}M${x2 - b + t} ${y2 + b}H${x2 - b}V${y2 + b - t}`} vectorEffect="non-scaling-stroke" />
                            </g>
                          </g>
                        )
                      })()}
                  </g>

                  {/* Gyms that would overlap share one numbered marker and split apart as the map zooms in. */}
                  {clusters.map((c) => {
                    const key = clusterKey(c)
                    const active = c.gyms.some((g) => g.id === selectedId)
                    const pulse = c.gyms.some((g) => g.id === latest?.id) && openCount < TOTAL
                    const label = labels.get(key)
                    if (c.gyms.length === 1) {
                      const g = c.gyms[0]
                      return marker(key, c.x, c.y, `${gymLabel(g)} gym, ${g.mascot}`, () => selectGym(g), { active, pulse, text: label?.text, at: label?.at })
                    }
                    const names = [...new Set(c.gyms.map((g) => g.city))]
                    const where = names.length > 3 ? `${names.slice(0, 3).join(', ')} and more` : names.join(', ')
                    return marker(key, c.x, c.y, `${where}: ${c.gyms.length} gyms. Zoom in.`, () => openCluster(c), { count: c.gyms.length, active, pulse, text: label?.text, at: label?.at })
                  })}
                </svg>

                {/* What is under the pointer, without having to select it. */}
                {tip && (
                  <div className="gym-tip" style={{ left: `${tip.fx * 100}%`, top: `${tip.fy * 100}%` }} data-side={tip.fx > 0.66 ? 'left' : 'right'} data-drop={tip.fy < 0.24 ? 'down' : 'up'} aria-hidden="true">
                    {tip.gyms.length === 1 ? (
                      <>
                        <b>{gymLabel(tip.gyms[0])}</b>
                        <span>
                          {tip.gyms[0].mascot} <span lang="zh-Hans">{tip.gyms[0].mascotZh}</span>
                        </span>
                        <span className="dim">{tip.gyms[0].promoNumber ? `Promo ${tip.gyms[0].promoNumber}` : tip.gyms[0].otherGifts.join(', ')}</span>
                      </>
                    ) : (
                      <>
                        <b>{tip.gyms.length} gyms</b>
                        {tip.gyms.slice(0, 5).map((g) => (
                          <span key={g.id}>
                            {gymLabel(g).replace(' · ', ' ')} <span className="dim">{g.mascot}</span>
                          </span>
                        ))}
                        {tip.gyms.length > 5 && <span className="dim">and {tip.gyms.length - 5} more</span>}
                        <span className="dim">Select to zoom in</span>
                      </>
                    )}
                  </div>
                )}

                {zoomed && (
                  <button type="button" className="gym-back" onClick={goBack}>
                    <span aria-hidden="true">←</span> {backDepth > 0 && backStack.current[backDepth - 1] && backStack.current[backDepth - 1].w < GYM_MAP_WIDTH - 1 ? 'Back' : 'Whole map'}
                  </button>
                )}

                <div className="gym-ctl" role="group" aria-label="Map zoom">
                  <button type="button" aria-label="Zoom in" disabled={view.w <= MIN_VIEW_WIDTH + 0.5} onClick={() => zoomBy(0.55)}>
                    +
                  </button>
                  <button type="button" aria-label="Zoom out" disabled={!zoomed} onClick={() => zoomBy(1.8)}>
                    −
                  </button>
                  <button type="button" aria-label="Show the whole map" disabled={!zoomed} onClick={resetView}>
                    <svg viewBox="0 0 16 16" aria-hidden="true">
                      <path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>

                {/* Where the zoomed view sits in the country. Select a spot to move there. */}
                {zoomed && (
                  <svg
                    className="gym-mini"
                    viewBox={`0 0 ${GYM_MAP_WIDTH} ${GYM_MAP_HEIGHT}`}
                    aria-hidden="true"
                    onClick={(e) => {
                      const r = e.currentTarget.getBoundingClientRect()
                      const v = viewRef.current
                      flyTo({ x: ((e.clientX - r.left) / r.width) * GYM_MAP_WIDTH - v.w / 2, y: ((e.clientY - r.top) / r.height) * GYM_MAP_HEIGHT - v.h / 2, w: v.w, h: v.h })
                    }}
                  >
                    <MiniLand />
                    <rect x={view.x} y={view.y} width={view.w} height={view.h} fill="rgb(229 154 99 / .25)" stroke="#e59a63" strokeWidth="2" vectorEffect="non-scaling-stroke" />
                    {view.w < 90 && <circle cx={view.x + view.w / 2} cy={view.y + view.h / 2} r="26" fill="none" stroke="#e59a63" strokeWidth="2" vectorEffect="non-scaling-stroke" />}
                  </svg>
                )}

                <div className="gym-scale" aria-hidden="true">
                  <i style={{ width: `${scale.px}px` }} />
                  {scale.km} km
                </div>
              </div>
              <div className="gym-map-foot">
                <span className="key">
                  <i className="one" aria-hidden="true" /> One gym
                </span>
                <span className="key">
                  <i className="many" aria-hidden="true">
                    3
                  </i>{' '}
                  Several gyms: select to zoom in
                </span>
                <span className="grow" />
                <span className="how fine">Drag to move · Ctrl + scroll to zoom</span>
                <span className="how coarse">Pinch to zoom · drag to move</span>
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
                    if (!playing) resetView()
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
              <div className="years" aria-hidden="true">
                {byYear.map(([y, n]) => (
                  <span key={y} style={{ flexGrow: n }} title={`${y}: ${n}`}>
                    {n / TOTAL > 0.1 && (
                      <>
                        {y} <small>{n} gyms</small>
                      </>
                    )}
                  </span>
                ))}
              </div>
            </div>

          <aside className="gym-panel" aria-live="polite">
            <div className="gym-panel-head">
              <span>Gym No. {String(selected.order).padStart(2, '0')}</span>
              <span>{selected.province}</span>
            </div>
            <div className="gym-panel-body">
              <div className="top">
                <div>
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
                </div>
                {cardImage(selected) && <img key={selected.id} src={cardImage(selected)!} alt={`The ${selected.mascot} ${selected.promoNumber} promo card, official image`} width={108} height={151} />}
              </div>
              {selected.note && <p className="note">{selected.note}</p>}
              <div className="addr">
                <div className="lbl">Address</div>
                <div className="txt" lang="zh-Hans">
                  {selected.addressZh}
                </div>
              </div>
              <div className="nav">
                <button type="button" className="btn-line" disabled={selectedIndex === 0} onClick={() => selectGym(CHINA_GYMS[Math.max(0, selectedIndex - 1)])}>
                  ← Earlier
                </button>
                <button type="button" className="btn-line" disabled={selectedIndex === TOTAL - 1} onClick={() => selectGym(CHINA_GYMS[Math.min(TOTAL - 1, selectedIndex + 1)])}>
                  Later →
                </button>
                <button type="button" className="btn-line" onClick={() => selectGym(selected, { zoom: true })}>
                  Zoom to gym
                </button>
                <button type="button" className="btn-line" onClick={copyLink}>
                  {copied === 'link' ? 'Link copied' : 'Copy link'}
                </button>
                {promoListing && (
                  <Link className="btn-line wide gym-buy" to="/singles" search={{ card: promoListing.id }}>
                    Buy the {selected.mascot} promo · {formatMoney(promoListing.price)} →
                  </Link>
                )}
                <a className="btn-line wide" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selected.addressZh)}`} target="_blank" rel="noopener noreferrer">
                  Open in maps ↗
                </a>
              </div>
            </div>
          </aside>
        </div>

        <h2 className="gym-sec-head">
          <span>{listView === 'city' ? 'Gyms by city' : 'All gyms, newest first'}</span>
        </h2>
        {filtered.length === 0 && <p className="gym-empty">No gym matches that search.</p>}
        {listView === 'order' && <div className="gym-grid">{[...filtered].reverse().map(tile)}</div>}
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
      </div>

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
            {promosForSale > 0 && (
              <p>
                <Link to="/singles" search={{}} style={{ color: 'inherit', fontWeight: 600 }}>
                  Gym promo cards in stock →
                </Link>
              </p>
            )}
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
