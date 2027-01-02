import * as React from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { z } from 'zod'
import { AddToCartControl } from '~/components/AddToCartControl'
import { FormattedText } from '~/components/FormattedText'
import { useCart } from '~/lib/cart-context'
import { STARBUCKS_PROMO_SHIPPING_RATE, formatMoney, gymPromoNumber, isSingle, parseSingleDetails, sealedBoxesForSingle, visibleSingles, type Product } from '~/lib/products'
import { CHINA_GYMS, gymLabel } from '~/data/china-gyms'

// Single cards for sale: one physical card per listing. Every card is a tile
// here (copies of the same card share one tile and are chosen inside it) and
// opens its details in place; a single never gets a page of its own
// (routes/products.$id.tsx sends its product link here with ?card=<id>).
//
// The tile picture is a generic image of the card (product.img), the same for
// every copy of that card. Photos of the exact copy, when the owner adds any,
// are the product's other images and only show inside its details.

const SITE_URL = 'https://ebicollectibles.com'
const TITLE = 'Pokémon Singles'
const DESCRIPTION = 'Single Pokémon cards for sale, one of each: Simplified Chinese and Japanese chase cards and promos, each listed with its condition.'

const singlesSearchSchema = z.object({
  // The router JSON-parses query values, so an all-digit id arrives as a number.
  card: z
    .union([z.string(), z.number()])
    .transform((v) => String(v))
    .optional()
    .catch(undefined),
  // Tracking params (?ref=, UTM tags) stay on the URL; the root layout reads them.
}).passthrough()

export const Route = createFileRoute('/singles')({
  validateSearch: singlesSearchSchema,
  head: () => ({
    meta: [
      { title: `${TITLE} — EBI Collectibles` },
      { name: 'description', content: DESCRIPTION },
      { property: 'og:title', content: `${TITLE} — EBI Collectibles` },
      { property: 'og:description', content: DESCRIPTION },
      { property: 'og:url', content: `${SITE_URL}/singles` },
    ],
    links: [{ rel: 'canonical', href: `${SITE_URL}/singles` }],
  }),
  component: SinglesPage,
})

const monoLabel: React.CSSProperties = {
  fontFamily: "'IBM Plex Mono', monospace",
  fontSize: 10.5,
  letterSpacing: '0.14em',
  textTransform: 'uppercase',
  color: '#131b28',
}

/** The fact a tile leads with under the name, e.g. "Gem Pack Vol. 6 · 07/07". */
function tileMeta(facts: { label: string; value: string }[]): string {
  const pick = (label: string) => facts.find((f) => f.label.toLowerCase() === label)?.value
  return [pick('set name') ?? pick('set'), pick('number')].filter(Boolean).join(' · ')
}

function priceLabel(p: Product): string {
  return p.comingSoon && (p.hidePrice || p.price <= 0) ? 'Price to be announced' : formatMoney(p.price)
}

/** Copies of the same card share a variantGroupId; they show as one tile. */
function groupKey(p: Product): string {
  return p.variantGroupId || p.id
}

/** The card's name without a copy number, e.g. "Applin 1907/07 #0021" -> "Applin 1907/07". */
function cardName(p: Product): string {
  return p.name.replace(/\s+#\d+$/, '')
}

function copyLabel(p: Product): string {
  return p.variantLabel?.trim() || p.name.match(/#\d+$/)?.[0] || p.name
}

/**
 * Centering written with four ratios (front left/right, front top/bottom,
 * back left/right, back top/bottom) shows as a small table; anything else
 * shows as written.
 */
function Centering({ value }: { value: string }) {
  const r = value.match(/\d{1,2}\s*\/\s*\d{1,2}/g)?.map((x) => x.replace(/\s+/g, ''))
  if (!r || r.length !== 4) return <>{value}</>
  return (
    <table className="ebi-single-centering">
      <thead>
        <tr>
          <td />
          <th scope="col">Left / right</th>
          <th scope="col">Top / bottom</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">Front</th>
          <td>{r[0]}</td>
          <td>{r[1]}</td>
        </tr>
        <tr>
          <th scope="row">Back</th>
          <td>{r[2]}</td>
          <td>{r[3]}</td>
        </tr>
      </tbody>
    </table>
  )
}

function CardImage({ product, size }: { product: Product; size: 'tile' | 'detail' }) {
  if (!product.img) {
    // No generic image of the card yet: show the first photo of this copy.
    const first = (product.images ?? []).find((src) => src && !/\.(mp4|webm)$/i.test(src))
    if (first) return <img src={toMedia(first).view} alt={product.imgAlt ?? product.name} width={800} height={1000} loading={size === 'tile' ? 'lazy' : 'eager'} decoding="async" />
    return (
      <div className="ebi-single-noimg" aria-hidden="true">
        <span>{product.name}</span>
      </div>
    )
  }
  return <img src={product.img} alt={product.imgAlt ?? product.name} width={300} height={419} loading={size === 'tile' ? 'lazy' : 'eager'} decoding="async" />
}

// Media of the exact copy. Files under /assets/singles/ come in sizes made
// when the listing was prepared: <name>.webp (full), <name>-md.webp (shown in
// the viewer), <name>-thumb.webp; a video has <name>-poster.webp and a thumb.
type Media = { src: string; label: string; video: boolean; view: string; thumb: string; poster?: string }

function mediaLabel(src: string): string {
  const name = (src.split('/').pop() ?? '').replace(/\.[a-z0-9]+$/i, '').replace(/^\d+[-_ ]*/, '')
  const words = name.replace(/[-_]+/g, ' ').trim()
  return words ? (words.charAt(0).toUpperCase() + words.slice(1)).replace(/pokemon/gi, 'Pokémon') : 'Photo'
}

function toMedia(src: string): Media {
  const video = /\.(mp4|webm)$/i.test(src)
  const sized = src.startsWith('/assets/singles/')
  const base = src.replace(/\.[a-z0-9]+$/i, '')
  if (video) return { src, label: mediaLabel(src), video, view: src, thumb: sized ? `${base}-thumb.webp` : '', poster: sized ? `${base}-poster.webp` : undefined }
  return { src, label: mediaLabel(src), video, view: sized ? `${base}-md.webp` : src, thumb: sized ? `${base}-thumb.webp` : src }
}

function SinglesPage() {
  const { products } = useCart()
  const { card } = Route.useSearch()
  const navigate = useNavigate()
  const singles = React.useMemo(() => visibleSingles(products), [products])
  const open = card ? singles.find((p) => p.id === card) : undefined
  // One tile per card; copies of the same card are chosen inside its details.
  const groups = React.useMemo(() => {
    const map = new Map<string, Product[]>()
    for (const p of singles) map.set(groupKey(p), [...(map.get(groupKey(p)) ?? []), p])
    return [...map.values()].map((copies) =>
      [...copies].sort((a, b) => (a.variantSortOrder ?? 0) - (b.variantSortOrder ?? 0) || a.name.localeCompare(b.name)),
    )
  }, [singles])
  const copies = open ? (groups.find((g) => g.some((p) => p.id === open.id)) ?? [open]) : []
  // Sealed boxes of the open card's set, for a shopper who would rather open the set.
  const sealed = React.useMemo(() => (open ? sealedBoxesForSingle(products, open) : []), [products, open])
  // A gym promo links to its gym on the gym map.
  const openPromo = open ? gymPromoNumber(open) : null
  const openGym = openPromo ? CHINA_GYMS.find((g) => g.promoNumber === openPromo) : undefined
  // A link to a card that has since sold (or never existed) lands here too.
  const gone = !!card && !open && products.some((p) => p.id === card && isSingle(p))

  const dialogRef = React.useRef<HTMLDialogElement>(null)
  const openerRef = React.useRef<string | null>(null)

  const show = (id: string) => {
    openerRef.current = id
    navigate({ to: '/singles', search: (prev) => ({ ...prev, card: id }), resetScroll: false })
  }
  const close = React.useCallback(() => {
    // Keeps ?ref= and UTM tags on the URL: the cookie banner cannot be used
    // while a card is open, so they must still be there once it closes.
    navigate({ to: '/singles', search: (prev) => ({ ...prev, card: undefined }), resetScroll: false, replace: true })
  }, [navigate])

  // The details open as a modal dialog, so focus stays inside and Esc closes it.
  React.useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
    if (open) openerRef.current = (groups.find((g) => g.some((p) => p.id === open.id)) ?? [open])[0].id
    if (!open && openerRef.current) {
      document.getElementById(`single-${openerRef.current}`)?.focus()
      openerRef.current = null
    }
  }, [open])

  const details = open ? parseSingleDetails(open.description) : null
  // Photos and video of this exact copy: every image after the generic one.
  const media = React.useMemo(() => (open ? (open.images ?? []).filter((src) => src && src !== open.img).map(toMedia) : []), [open])
  const [shown, setShown] = React.useState(0)
  React.useEffect(() => setShown(0), [open?.id])
  const current = media[Math.min(shown, Math.max(0, media.length - 1))]
  const touchX = React.useRef<number | null>(null)
  const step = (d: number) => setShown((i) => (i + d + media.length) % media.length)
  const fact = (label: string) => details?.facts.find((f) => f.label.toLowerCase() === label)?.value
  // Condition, grading and condition notes sit beside the price; the rest is the details table.
  const specs = (details?.facts ?? []).filter((f) => !['condition', 'grading', 'condition notes'].includes(f.label.toLowerCase()))

  return (
    <section style={{ maxWidth: 1240, margin: '0 auto', padding: '40px 20px 80px' }}>
      <div style={monoLabel}>Shop</div>
      <h1 style={{ fontSize: 38, letterSpacing: '-0.025em', fontWeight: 700, margin: '10px 0 0' }}>Singles</h1>
      <p style={{ fontSize: 15.5, lineHeight: 1.6, color: '#3d4a5c', margin: '12px 0 0', maxWidth: 640 }}>
        Individual cards, one of each. Every listing is a single physical card, described as it is. Select a card for its condition and details.
      </p>

      {gone && (
        <p role="status" className="ebi-single-note">
          That card has sold. Here is what is available now.
        </p>
      )}

      <h2 className="sr-only">Cards</h2>
      {singles.length === 0 ? (
        <p style={{ margin: '36px 0 0', fontSize: 15.5, color: '#3d4a5c' }}>
          No singles are listed right now. <Link to="/shop">Browse the shop</Link>.
        </p>
      ) : (
        <ul className="ebi-singles-grid">
          {groups.map((group) => {
            const p = group[0]
            const many = group.length > 1
            const facts = parseSingleDetails(p.description).facts
            const condition = facts.find((f) => f.label.toLowerCase() === 'condition')?.value
            const meta = tileMeta(facts)
            const low = Math.min(...group.map((c) => c.price))
            const samePrice = group.every((c) => c.price === low)
            // Cards in hand: each listing counts its stock, so a sealed promo with 4 in stock reads "4 copies".
            const units = group.reduce((n, c) => n + Math.max(1, c.stock), 0)
            return (
              <li key={p.id}>
                <button type="button" id={`single-${p.id}`} className="ebi-single-tile" onClick={() => show(p.id)} aria-haspopup="dialog">
                  <span className="ebi-single-art">
                    <CardImage product={p} size="tile" />
                  </span>
                  <span className="ebi-single-body">
                    <span className="ebi-single-name">{many ? cardName(p) : p.name}</span>
                    {meta && <span className="ebi-single-meta">{meta}</span>}
                    <span className="ebi-single-foot">
                      <span className="ebi-single-price">{many && !samePrice ? `From ${formatMoney(low)}` : priceLabel(p)}</span>
                      {p.comingSoon && !many ? (
                        <span className="ebi-single-chip">Coming soon</span>
                      ) : (
                        <span className="ebi-single-chip">{units === 1 ? '1 copy' : `${units} copies`}</span>
                      )}
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <dialog
        ref={dialogRef}
        className={media.length > 0 ? 'ebi-single-dialog has-media' : 'ebi-single-dialog'}
        aria-labelledby="single-dialog-title"
        onClose={() => open && close()}
        onClick={(e) => {
          // A click on the backdrop (the dialog element itself) closes it.
          if (e.target === e.currentTarget) close()
        }}
      >
        {open && details && (
          <div className="ebi-single-detail">
            <button type="button" className="ebi-single-close" onClick={close} aria-label="Close card details">
              ×
            </button>
            {current ? (
              <div
                className="ebi-single-viewer"
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight') step(1)
                  if (e.key === 'ArrowLeft') step(-1)
                }}
              >
                <ul className="ebi-single-thumbs" aria-label="Photos of this copy">
                  {media.map((m, i) => (
                    <li key={m.src}>
                      <button type="button" aria-label={`Show ${m.label.toLowerCase()}`} aria-pressed={i === shown} onClick={() => setShown(i)}>
                        {m.thumb ? <img src={m.thumb} alt={`${m.label} photo`} loading="lazy" decoding="async" /> : <span>{m.label}</span>}
                        {m.video && (
                          <span className="ebi-single-play" aria-hidden="true">
                            ▶
                          </span>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="ebi-single-stage-wrap">
                  <div
                    className="ebi-single-stage"
                    onTouchStart={(e) => {
                      touchX.current = e.touches[0].clientX
                    }}
                    onTouchEnd={(e) => {
                      if (touchX.current == null || media.length < 2) return
                      const dx = e.changedTouches[0].clientX - touchX.current
                      touchX.current = null
                      // A sideways swipe of a thumb's width changes the photo.
                      if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1)
                    }}
                  >
                    {current.video ? (
                      <video key={current.src} src={current.src} poster={current.poster} controls playsInline loop muted preload="none" />
                    ) : (
                      <a href={current.src} target="_blank" rel="noopener noreferrer" title="Open full size">
                        <img key={current.view} src={current.view} alt={`${open.name}: ${current.label.toLowerCase()}, photo of this copy`} decoding="async" />
                      </a>
                    )}
                    {media.length > 1 && (
                      <>
                        <button type="button" className="ebi-single-nav prev" onClick={() => step(-1)} aria-label="Previous photo">
                          ‹
                        </button>
                        <button type="button" className="ebi-single-nav next" onClick={() => step(1)} aria-label="Next photo">
                          ›
                        </button>
                      </>
                    )}
                    <span className="ebi-single-count" aria-hidden="true">
                      {shown + 1} / {media.length}
                    </span>
                  </div>
                  <p className="ebi-single-caption">
                    <b>{current.label}</b> · photo of this exact card{!current.video && ' · select it for full size'}{media.length > 1 && <span className="ebi-single-swipehint"> · swipe for more</span>}
                  </p>
                </div>
              </div>
            ) : (
              <div className="ebi-single-detail-art">
                <CardImage product={open} size="detail" />
                {open.img && <p className="ebi-single-caption">Reference image of the card, not a photo of this copy.</p>}
              </div>
            )}
            <div className="ebi-single-detail-body">
              <div style={monoLabel}>Single card</div>
              <h2 id="single-dialog-title" className="ebi-single-title">
                {open.name}
              </h2>
              {(fact('condition') || fact('grading')) && (
                <p className="ebi-single-condition">
                  <span>Condition</span>
                  <b>{[fact('condition'), fact('grading')].filter(Boolean).join(' · ')}</b>
                </p>
              )}
              {fact('condition notes') && <p className="ebi-single-condnote">{fact('condition notes')}</p>}

              <div className="ebi-single-buybox">
                <p className="ebi-single-bigprice">{priceLabel(open)}</p>
                {/* A numbered copy (#0026) always shows the copy picker, even when it is the only one,
                    so every photographed single reads the same way. Gym promos have no copy number. */}
                {(copies.length > 1 || /^#\d+$/.test(copyLabel(open))) && (
                  <div className="ebi-single-copies">
                    <label className="ebi-single-copies-label" htmlFor="single-copy-select">
                      {copies.length > 1 ? 'Choose a copy' : 'Copy'} · {copies.length} available
                    </label>
                    <select
                      id="single-copy-select"
                      value={open.id}
                      onChange={(e) => navigate({ to: '/singles', search: (prev) => ({ ...prev, card: e.target.value }), resetScroll: false, replace: true })}
                    >
                      {copies.map((c) => (
                        <option key={c.id} value={c.id}>
                          {copyLabel(c)} · {formatMoney(c.price)}
                        </option>
                      ))}
                    </select>
                    <p>{copies.length > 1 ? 'Each copy has its own photos and condition. Add more than one to the cart to buy several.' : 'The photos and condition shown are of this exact copy.'}</p>
                  </div>
                )}
                <div style={{ marginTop: 16 }}>
                  <AddToCartControl product={open} padding={15} fontSize={14} maxWidth={420} />
                </div>
                <dl className="ebi-single-terms">
                  <dt>Availability</dt>
                  <dd>{open.comingSoon ? 'Coming soon' : open.stock > 1 ? `${open.stock} available` : 'One available'}</dd>
                  <dt>Shipping</dt>
                  <dd>{formatMoney(STARBUCKS_PROMO_SHIPPING_RATE)} on an order with only singles. Ships from the US.</dd>
                </dl>
              </div>
              {open.restockNote && <p className="ebi-single-note">{open.restockNote}</p>}
            </div>

            <div className="ebi-single-specs">
              <h3>Item details</h3>
              {specs.length > 0 && (
                <dl className="ebi-single-facts">
                  {specs.map((f) => (
                    <div key={f.label}>
                      <dt>{f.label}</dt>
                      <dd>{f.label.toLowerCase() === 'centering' ? <Centering value={f.value} /> : f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {details.notes && <FormattedText text={details.notes} style={{ fontSize: 14.5, lineHeight: 1.6, color: '#3d4a5c', marginTop: 14 }} />}
              {sealed.length > 0 && (
                <div className="ebi-single-sealed">
                  <h3>Buy the set sealed</h3>
                  <ul>
                    {sealed.map((box) => (
                      <li key={box.id}>
                        <Link to="/products/$id" params={{ id: box.id }}>
                          <img src={box.img} alt="" width={64} height={64} loading="lazy" decoding="async" />
                          <span className="name">{box.name}</span>
                          <span className="price">{formatMoney(box.price)}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {openGym && (
                <p style={{ fontSize: 14.5, marginTop: 14 }}>
                  <a href={`/china-pokemon-card-gyms#gym=${openGym.id}`} style={{ color: '#131b28', fontWeight: 600 }}>
                    See the {gymLabel(openGym).replace(' · ', ' ')} gym on the map →
                  </a>
                </p>
              )}
            </div>
          </div>
        )}
      </dialog>
    </section>
  )
}
