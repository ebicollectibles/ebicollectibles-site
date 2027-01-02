import * as React from 'react'
import { companionProductIds } from '~/data/blog-shop'
import { createFileRoute, Link, notFound, redirect, useNavigate } from '@tanstack/react-router'
import { AddToCartControl } from '~/components/AddToCartControl'
import { FormattedText } from '~/components/FormattedText'
import { NotifyMeButton } from '~/components/NotifyMeButton'
import { ProductCard } from '~/components/ProductCard'
import { ResponsiveImage, thumbSrcSet } from '~/components/ResponsiveImage'
import { trackEvent } from '~/lib/analytics'
import { useCart } from '~/lib/cart-context'
import { promoForBuyProduct, promoForGiftProduct } from '~/lib/promotions'
import { FLAT_SHIPPING_RATE, formatMoney, getHubDisplayRange, getHubSale, getHubVariants, isSingle, starbucksRelatedProducts, type Product } from '~/lib/products'
import { RETURN_POLICY_CATEGORY_URL, SHIPPING_HANDLING_MAX_DAYS, SHIPPING_HANDLING_MIN_DAYS, SHIPS_TO_COUNTRY } from '~/lib/policy'
import { getProduct } from '~/server/products'
import shareProductIds from '~/data/share-products.json'
// A product whose share image was redone under a new file name (assets are
// cached for a year, so a changed image needs a new name).
import shareProductOverrides from '~/data/share-product-overrides.json'
import { getBlogGuidesFor } from '~/server/blog-status'
import { BlogGuideLinks } from '~/components/blog/BlogGuideLinks'

const SITE_URL = 'https://ebicollectibles.com'

// schema.org's itemCondition values Google's structured-data guidance maps
// its condition attribute onto — see the comment on products.condition in
// lib/db/schema.ts for why the same product can legitimately be either.
const CONDITION_SCHEMA_URL: Record<string, string> = {
  new: 'https://schema.org/NewCondition',
  used: 'https://schema.org/UsedCondition',
  refurbished: 'https://schema.org/RefurbishedCondition',
}

function absoluteImageUrl(img: string | undefined): string | undefined {
  if (!img) return undefined
  return img.startsWith('http') ? img : `${SITE_URL}${img.startsWith('/') ? '' : '/'}${img}`
}

export const Route = createFileRoute('/products/$id')({
  // Separate from the cart's product list (populated by the root loader) —
  // this exists purely to give head() below something to build per-product
  // meta tags from; the page itself still reads from useCart() as before.
  loader: async ({ params, location }) => {
    const [product, blogGuides] = await Promise.all([
      getProduct({ data: { id: params.id } }),
      getBlogGuidesFor({ data: { productId: params.id } }).catch(() => []),
    ])
    // A missing or unpublished product is a real 404 (the root route's
    // NotFound page, which also carries noindex) rather than a 200 page
    // saying "not found", which search engines treat as a soft 404.
    if (!product) throw notFound()
    // A single has no page of its own: cart, order and search links land on
    // /singles with that card open, or just the page once it has sold.
    // Tracking on the link (?ref= affiliate code, UTM tags) rides along, or
    // an affiliate's link to a single would lose its credit in the redirect.
    if (isSingle(product)) {
      const carried = Object.fromEntries(Object.entries((location.search ?? {}) as Record<string, unknown>).filter(([k]) => k === 'ref' || k.startsWith('utm_')))
      throw redirect({ to: '/singles', search: { ...carried, card: product.id } })
    }
    return { ...product, blogGuides }
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return {}
    const title = `${loaderData.name} — EBI Collectibles`
    // Same "is there a price a shopper can see" rule the page and
    // ProductCard use (coming soon at $0, hidePrice, and notSellable hub
    // listings show none). Without one, the description must not open with
    // "$0.00" and the JSON-LD must not carry an Offer priced at 0 (or at a
    // price the listing deliberately hides). Display metadata only.
    const hasVisiblePrice = loaderData.price > 0 && !loaderData.hidePrice && !loaderData.notSellable
    const description = `${hasVisiblePrice ? `${formatMoney(loaderData.price)} — ` : ''}${loaderData.name}. Simplified Chinese Pokémon, verified before it ships. ${
      loaderData.comingSoon ? (loaderData.preorder ? 'Pre-orders open soon' : 'Coming soon') : loaderData.stock > 0 ? 'In stock' : 'Currently sold out'
    }, ships from Washington.`
    const url = `${SITE_URL}/products/${params.id}`
    const image = absoluteImageUrl(loaderData.img)
    const shareOverride = (shareProductOverrides as Record<string, string>)[params.id]
    const shareImage = shareOverride
      ? `${SITE_URL}/assets/share/${shareOverride}`
      : (shareProductIds as string[]).includes(params.id)
        ? `${SITE_URL}/assets/share/product-${params.id}.jpg`
        : null

    return {
      meta: [
        { title },
        { name: 'description', content: description },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        { property: 'og:type', content: 'product' },
        { property: 'og:url', content: url },
        // Link previews use the wide 1200x630 card made for this product when
        // one exists (public/assets/share); a product added since the cards
        // were last generated falls back to its square photo.
        ...(shareImage
          ? [
              { property: 'og:image', content: shareImage },
              { property: 'og:image:width', content: '1200' },
              { property: 'og:image:height', content: '630' },
              { property: 'og:image:alt', content: `${loaderData.name}: product photo beside the product name` },
              { name: 'twitter:image', content: shareImage },
            ]
          : image
            ? [{ property: 'og:image', content: image }]
            : []),
        // Product rich results need an offer, so a listing with no visible
        // price (not sellable, hidden price or $0) gets no Product markup at
        // all. Google flags Product markup without offers as an invalid item.
        ...(hasVisiblePrice ? [{
          'script:ld+json': {
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: loaderData.name,
            ...(image ? { image: [image] } : {}),
            description,
            // Feeds Google's free Shopping listings via automated feeds
            // (structured data read straight off the page, no submitted
            // feed file) — omitted entirely when not yet filled in on a
            // product, rather than emitting an empty string, since Google
            // treats a present-but-empty identifier as an error rather
            // than "not provided."
            ...(loaderData.gtin ? { gtin13: loaderData.gtin } : {}),
            ...(loaderData.brand ? { brand: { '@type': 'Brand', name: loaderData.brand } } : {}),
            ...(loaderData.googleProductCategory ? { category: loaderData.googleProductCategory } : {}),
            // No mpn field exists, so brand alone never satisfies Google's
            // identifier requirement — anything without a gtin genuinely has
            // no qualifying identifier. Telling Google that explicitly (vs.
            // just omitting gtin13) stops it from flagging the product as
            // "missing identifier" indefinitely, since it can't otherwise
            // tell "none exists" from "forgot to add it."
            ...(loaderData.gtin ? {} : { identifierExists: false }),
            ...(hasVisiblePrice ? { offers: {
              '@type': 'Offer',
              url,
              priceCurrency: 'USD',
              price: loaderData.price,
              availability: loaderData.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
              ...(loaderData.condition ? { itemCondition: CONDITION_SCHEMA_URL[loaderData.condition] } : {}),
              // Flat rate is accurate for every order that can currently be
              // placed — Alaska/Hawaii checkout is blocked while their real
              // Shippo-quoted rate is being rolled out (BLOCK_HI_AK_CHECKOUT
              // in feature-flags.ts); revisit this once that's lifted, since
              // those two states won't pay the flat rate anymore.
              shippingDetails: {
                '@type': 'OfferShippingDetails',
                shippingRate: { '@type': 'MonetaryAmount', value: FLAT_SHIPPING_RATE, currency: 'USD' },
                shippingDestination: { '@type': 'DefinedRegion', addressCountry: SHIPS_TO_COUNTRY },
                deliveryTime: {
                  '@type': 'ShippingDeliveryTime',
                  handlingTime: {
                    '@type': 'QuantitativeValue',
                    minValue: SHIPPING_HANDLING_MIN_DAYS,
                    maxValue: SHIPPING_HANDLING_MAX_DAYS,
                    unitCode: 'DAY',
                  },
                },
              },
              // No general returns on sealed collectibles (see
              // refund-policy.tsx) — RETURN_POLICY_CATEGORY_URL reflects that
              // honestly rather than implying a return window that doesn't
              // exist.
              hasMerchantReturnPolicy: {
                '@type': 'MerchantReturnPolicy',
                returnPolicyCategory: RETURN_POLICY_CATEGORY_URL,
                applicableCountry: SHIPS_TO_COUNTRY,
              },
            } } : {}),
          },
        }] : []),
      ],
      links: [{ rel: 'canonical', href: url }],
    }
  },
  component: ProductDetailPage,
})

const STRIPES = 'repeating-linear-gradient(45deg, #eef0f2 0px, #eef0f2 7px, #f6f7f8 7px, #f6f7f8 14px)'

const monoLabel: React.CSSProperties = {
  fontFamily: "'IBM Plex Mono', monospace",
  fontSize: 10.5,
  letterSpacing: '0.14em',
  textTransform: 'uppercase',
  color: '#131b28',
}

// Prev/next buttons flanking the photo counter below the main image —
// kept off the photo itself so they never cover part of the shot.
const navArrowStyle: React.CSSProperties = {
  width: 28,
  height: 28,
  borderRadius: '50%',
  border: '1px solid #e3e6ea',
  background: '#ffffff',
  color: '#131b28',
  fontSize: 16,
  lineHeight: 1,
  padding: 0,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
}

// One photo in the product's gallery strip — tagged with the variant it
// belongs to on a notSellable hub page (undefined for the hub's own collage
// shots), so clicking it or arrowing onto it can sync the Options dropdown,
// and so picking an Option can jump the gallery to that variant's photo.
// isHero marks the product's main `img` (the one with tablet/mobile
// responsive sources) vs. a plain extra shot from `images[]`.
type GalleryPhoto = {
  url: string
  variantId?: string
  imgTablet?: string
  imgMobile?: string
  imgAlt?: string
  isHero: boolean
}

function ProductDetailPage() {
  const { id } = Route.useParams()
  const blogGuides = Route.useLoaderData()?.blogGuides ?? []
  const { products } = useCart()
  const product = products.find((p) => p.id === id)
  const navigate = useNavigate()

  React.useEffect(() => {
    if (!product) return
    trackEvent('view_item', {
      currency: 'USD',
      value: product.price,
      items: [{ item_id: product.id, item_name: product.name, price: product.price }],
    })
  }, [product?.id])

  const notSellable = product?.notSellable === true

  // Every sellable product sharing this one's variantGroupId (including
  // itself, so it renders inline as the selected option) — see the comment
  // on Product.variantGroupId in lib/products.ts. Already available in
  // `products` (the full root-loaded list), no extra fetch needed: every
  // variant is a real product in its own right, including the ones with
  // hideFromShopGrid set.
  const variants = React.useMemo(() => {
    if (!product) return []
    return getHubVariants(product, products).sort(
      (a, b) => (a.variantSortOrder ?? Infinity) - (b.variantSortOrder ?? Infinity) || a.name.localeCompare(b.name),
    )
  }, [products, product])

  // On a notSellable hub page, the "Options" dropdown picks which real
  // variant to show/add to cart in place, instead of navigating away —
  // starts unselected ("Style: Select") rather than defaulting to the
  // first variant, so the shopper actively picks one.
  const [selectedVariantId, setSelectedVariantId] = React.useState('')
  React.useEffect(() => {
    setSelectedVariantId('')
  }, [product?.id])
  const selectedVariant = notSellable ? variants.find((v) => v.id === selectedVariantId) : undefined

  // The gallery strip: this page's own photos first, then — on a notSellable
  // hub page only — every variant's own photos appended after them, each
  // tagged with the variant it belongs to.
  const galleryItems = React.useMemo((): GalleryPhoto[] => {
    const photosOf = (p: Product, variantId: string | undefined): GalleryPhoto[] => {
      const photos: GalleryPhoto[] = []
      if (p.img) photos.push({ url: p.img, variantId, imgTablet: p.imgTablet, imgMobile: p.imgMobile, imgAlt: p.imgAlt || p.name, isHero: true })
      for (const url of p.images ?? []) {
        if (url) photos.push({ url, variantId, imgAlt: p.imgAlt || p.name, isHero: false })
      }
      return photos
    }
    if (!product) return []
    const own = photosOf(product, undefined)
    if (!notSellable) return own
    // A hub can lead with the same photo one of its variants uses (e.g. the
    // sealed box shot). Show it once, in the hub's position, tagged with
    // that variant so picking the option still jumps to it. Only a variant's
    // own lead photo tags a hub photo: a photo every variant shares (a back
    // view, a group shot) stays untagged, or the first variant would claim
    // it and picking that option would jump to a photo of another design.
    const variantPhotos = variants.flatMap((v) => photosOf(v, v.id))
    const merged = own.map((o) => {
      const match = variantPhotos.find((v) => v.isHero && v.url === o.url)
      return match ? { ...o, variantId: match.variantId } : o
    })
    const shown = new Set(merged.map((o) => o.url))
    return [...merged, ...variantPhotos.filter((v) => !shown.has(v.url))]
  }, [product, notSellable, variants])

  const [selectedImageIndex, setSelectedImageIndex] = React.useState(0)
  React.useEffect(() => {
    setSelectedImageIndex(0)
  }, [product?.id])
  const currentPhoto = galleryItems[selectedImageIndex] ?? galleryItems[0]

  // Jumps the gallery to a variant's own photo (used when the Options
  // dropdown changes) and syncs the dropdown to match whichever photo is
  // currently in view (used when arrowing/clicking through the gallery).
  const selectVariant = (variantId: string) => {
    setSelectedVariantId(variantId)
    const idx = galleryItems.findIndex((item) => item.variantId === variantId)
    if (idx !== -1) setSelectedImageIndex(idx)
  }
  const goToPhoto = (index: number) => {
    if (galleryItems.length === 0) return
    const wrapped = ((index % galleryItems.length) + galleryItems.length) % galleryItems.length
    setSelectedImageIndex(wrapped)
    const item = galleryItems[wrapped]
    if (notSellable && item.variantId && item.variantId !== selectedVariantId) {
      setSelectedVariantId(item.variantId)
    }
  }

  // Caps the thumbnail rail to the main photo's own rendered height (a
  // square, so this tracks it at any viewport width) instead of letting a
  // long gallery push the rail — and the whole row — taller than the photo.
  const mainPhotoRef = React.useRef<HTMLDivElement>(null)
  const [railMaxHeight, setRailMaxHeight] = React.useState<number>()
  React.useLayoutEffect(() => {
    const el = mainPhotoRef.current
    if (!el) return
    const update = () => setRailMaxHeight(el.clientHeight)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const related = React.useMemo(() => {
    if (!product) return []
    // A Pokemon x Starbucks listing suggests the rest of that range.
    const starbucks = starbucksRelatedProducts(product, products)
    if (starbucks && starbucks.length > 0) return starbucks
    // Companions first (a set's booster box and its binder), then the same
    // kind of product, then everything else.
    const companionIds = companionProductIds(product.id)
    const others = products.filter((p) => p.id !== product.id && !isSingle(p))
    const companions = companionIds.flatMap((id) => others.filter((p) => p.id === id))
    const remaining = others.filter((p) => !companionIds.includes(p.id))
    const sameType = remaining.filter((p) => p.subcategory === product.subcategory)
    const rest = remaining.filter((p) => p.subcategory !== product.subcategory)
    return [...companions, ...sameType, ...rest].slice(0, 4)
  }, [products, product])

  if (!product) {
    return (
      <section style={{ maxWidth: 900, margin: '0 auto', padding: '96px 20px', textAlign: 'center' }}>
        <div style={monoLabel}>Not found</div>
        <h1 style={{ fontSize: 28, fontWeight: 700, margin: '10px 0 24px' }}>We couldn&apos;t find that product.</h1>
        <Link
          to="/shop"
          className="ebi-btn-dark"
          style={{ background: '#131b28', color: '#ffffff', border: 0, borderRadius: 2, padding: '13px 24px', fontSize: 13.5, fontWeight: 600 }}
        >
          Back to shop
        </Link>
      </section>
    )
  }

  // notSellable wins over soldOut but not comingSoon — see the comment in
  // AddToCartControl.tsx.
  const comingSoon = product.comingSoon === true
  const unavailable = !notSellable && product.unavailable === true
  // <= 0, not === 0 — see AddToCartControl.tsx's identical fix for why.
  const soldOut = !notSellable && product.stock <= 0
  const onSale = product.compareAtPrice != null && product.compareAtPrice > product.price
  // Price is "to be announced" when none has been set yet, or when admin
  // explicitly hid it (hidePrice overrides even a price synced live from a
  // linked Square item) — a coming-soon item with a real, shown price
  // displays it like any other product.
  const priceKnown = product.price > 0 && !product.hidePrice
  // A notSellable hub has no price of its own (product.price is always 0)
  // — when it's also comingSoon, the top price area and each dropdown
  // option below show the real price pulled from its variants instead,
  // as a range if they differ. The hub's own hidePrice hides all of it
  // while the hub is coming soon; once live, the range shows whenever an
  // option has a visible price (getHubDisplayRange). A variant's own
  // hidePrice excludes just that one variant, same as it does for its own
  // dropdown option label.
  const hubPriceRange = notSellable ? getHubDisplayRange(product, variants) : null
  const hubSale = notSellable && !comingSoon ? getHubSale(variants) : { onSale: false, wasPrice: null }
  const badge = unavailable ? 'Unavailable' : comingSoon ? (product.preorder ? 'Pre-order' : 'Coming soon') : product.preorder ? 'Pre-order' : soldOut ? 'Sold out' : onSale || hubSale.onSale ? 'Sale' : null
  const badgeBg = product.preorder && (comingSoon || !soldOut) ? '#3f7a63' : comingSoon || soldOut ? '#5a6875' : '#a85b2c'
  const stockLabel = unavailable ? 'Unavailable' : comingSoon ? (product.preorder ? 'Pre-orders open soon' : 'Coming soon') : soldOut ? 'Out of stock' : product.preorder ? 'Ships after release' : `${product.stock} in stock`
  const stockColor = comingSoon || soldOut ? '#5a6875' : '#3f7a63'

  return (
    <section style={{ maxWidth: 1240, margin: '0 auto', padding: '40px 20px 90px' }}>
      <div style={monoLabel}>
        <Link to="/shop" style={{ color: 'inherit' }}>
          Shop
        </Link>{' '}
        / {product.subcategory}
      </div>

      <div className="ebi-product-detail-grid" style={{ marginTop: 24 }}>
        <div className="ebi-product-detail-media">
          <div className="ebi-gallery">
            {galleryItems.length > 1 && (
              <div className="ebi-gallery-rail" style={{ maxHeight: railMaxHeight }}>
                {galleryItems.map((item, i) => (
                  <button
                    key={`${item.url}-${i}`}
                    onClick={() => goToPhoto(i)}
                    aria-label={`View photo ${i + 1} of ${galleryItems.length}`}
                    aria-pressed={i === selectedImageIndex}
                    style={{
                      width: 88,
                      height: 88,
                      flexShrink: 0,
                      padding: 0,
                      background: '#f6f7f8',
                      border: `1px solid ${i === selectedImageIndex ? '#131b28' : '#e3e6ea'}`,
                      borderRadius: 2,
                      cursor: 'pointer',
                      overflow: 'hidden',
                    }}
                  >
                    <img src={item.url} srcSet={thumbSrcSet(item.url)} sizes="96px" alt={`${item.imgAlt || product.name}, photo ${i + 1}`} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  </button>
                ))}
              </div>
            )}

            <div
              ref={mainPhotoRef}
              className="ebi-gallery-main"
              style={{ position: 'relative', aspectRatio: '1 / 1', background: '#f6f7f8', overflow: 'hidden' }}
            >
              {currentPhoto ? (
                currentPhoto.isHero ? (
                  <ResponsiveImage
                    desktop={currentPhoto.url}
                    tablet={currentPhoto.imgTablet}
                    mobile={currentPhoto.imgMobile}
                    alt={currentPhoto.imgAlt || product.name}
                    priority
                    sizes="(max-width: 1024px) 100vw, 560px"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                    }}
                  />
                ) : (
                  <img
                    srcSet={thumbSrcSet(currentPhoto.url)}
                    sizes="(max-width: 1024px) 100vw, 560px"
                    src={currentPhoto.url}
                    alt={currentPhoto.imgAlt || product.name}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                    }}
                  />
                )
              ) : (
                <div style={{ width: '100%', height: '100%', backgroundImage: STRIPES }} />
              )}
              {!currentPhoto && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: 11,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: '#5a6875',
                    textAlign: 'center',
                    padding: 24,
                  }}
                >
                  {product.placeholder || 'product shot'}
                </div>
              )}
              {badge && (
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: 10,
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    padding: '6px 10px',
                    background: badgeBg,
                    color: '#ffffff',
                  }}
                >
                  {badge}
                </div>
              )}
            </div>
          </div>

          {galleryItems.length > 1 && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 18,
                marginTop: 10,
              }}
            >
              <button onClick={() => goToPhoto(selectedImageIndex - 1)} aria-label="Previous photo" style={navArrowStyle}>
                ‹
              </button>
              <span
                style={{
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: 11,
                  letterSpacing: '0.08em',
                  color: '#5a6875',
                  minWidth: 50,
                  textAlign: 'center',
                }}
              >
                {selectedImageIndex + 1} / {galleryItems.length}
              </span>
              <button onClick={() => goToPhoto(selectedImageIndex + 1)} aria-label="Next photo" style={navArrowStyle}>
                ›
              </button>
            </div>
          )}
        </div>

        <div>
          <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, letterSpacing: '0.12em', color: '#131b28' }}>
            {product.subcategory}
          </div>
          <h1 style={{ fontSize: 32, letterSpacing: '-0.02em', fontWeight: 700, lineHeight: 1.15, margin: '10px 0 0', textWrap: 'pretty' }}>
            {product.name}
          </h1>
          {notSellable && !comingSoon ? (
            selectedVariant ? (
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginTop: 18, flexWrap: 'wrap' }}>
                {selectedVariant.compareAtPrice != null && selectedVariant.compareAtPrice > selectedVariant.price && (
                  <span style={{ fontSize: 18, color: '#5a6875', textDecoration: 'line-through' }}>{formatMoney(selectedVariant.compareAtPrice)}</span>
                )}
                {!selectedVariant.unavailable && <span style={{ fontSize: 26, fontWeight: 700, color: '#131b28' }}>{formatMoney(selectedVariant.price)}</span>}
                <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, color: selectedVariant.unavailable || selectedVariant.stock <= 0 ? '#5a6875' : '#3f7a63' }}>
                  {selectedVariant.unavailable ? 'Unavailable' : selectedVariant.stock <= 0 ? 'Out of stock' : `${selectedVariant.stock} in stock`}
                </span>
              </div>
            ) : (
              // Before a pick: the range across the options, like the shop card.
              hubPriceRange && (
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginTop: 18, flexWrap: 'wrap' }}>
                  {hubSale.wasPrice != null && (
                    <span style={{ fontSize: 18, color: '#5a6875', textDecoration: 'line-through' }}>{formatMoney(hubSale.wasPrice)}</span>
                  )}
                  <span style={{ fontSize: 26, fontWeight: 700, color: '#131b28' }}>
                    {hubPriceRange.min === hubPriceRange.max ? formatMoney(hubPriceRange.min) : `${formatMoney(hubPriceRange.min)}–${formatMoney(hubPriceRange.max)}`}
                  </span>
                </div>
              )
            )
          ) : notSellable && comingSoon ? (
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginTop: 18, flexWrap: 'wrap' }}>
              {hubPriceRange == null ? (
                <span style={{ fontSize: 18, fontWeight: 500, color: '#5a6875' }}>Price to be announced</span>
              ) : hubPriceRange.min === hubPriceRange.max ? (
                <span style={{ fontSize: 26, fontWeight: 700, color: '#5a6875' }}>{formatMoney(hubPriceRange.min)}</span>
              ) : (
                <span style={{ fontSize: 26, fontWeight: 700, color: '#5a6875' }}>
                  {formatMoney(hubPriceRange.min)}–{formatMoney(hubPriceRange.max)}
                </span>
              )}
              <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, color: stockColor }}>{stockLabel}</span>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginTop: 18, flexWrap: 'wrap' }}>
              {unavailable ? null : comingSoon && !priceKnown ? (
                <span style={{ fontSize: 18, fontWeight: 500, color: '#5a6875' }}>Price to be announced</span>
              ) : (
                <>
                  {onSale && (
                    <span style={{ fontSize: 18, color: '#5a6875', textDecoration: 'line-through' }}>
                      {formatMoney(product.compareAtPrice!)}
                    </span>
                  )}
                  <span style={{ fontSize: 26, fontWeight: 700, color: comingSoon ? '#5a6875' : '#131b28' }}>
                    {formatMoney(product.price)}
                  </span>
                </>
              )}
              {!(comingSoon && !priceKnown) && (
                <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, color: stockColor }}>{stockLabel}</span>
              )}
            </div>
          )}
          {!comingSoon && !soldOut && !notSellable && product.preorder && (
            <p style={{ fontSize: 12.5, color: '#a85b2c', margin: '8px 0 0', lineHeight: 1.5 }}>
              This is a pre-order — charged in full today. Cancellations before shipment are subject to a 5% fee.
              See the{' '}
              <Link to="/refund-policy" style={{ color: '#a85b2c', fontWeight: 600 }}>
                Pre-order Policy
              </Link>
              .
            </p>
          )}
          {!comingSoon && !soldOut && !notSellable && !product.preorder && product.shipsWithDelay && (
            <p style={{ fontSize: 12.5, color: '#a85b2c', margin: '8px 0 0', lineHeight: 1.5 }}>
              This item is still on its way to us — an order with it ships once it arrives.
            </p>
          )}
          {product.restockNote && (
            <p style={{ fontSize: 13.5, fontWeight: 600, color: '#a85b2c', margin: '8px 0 0', lineHeight: 1.5 }}>{product.restockNote}</p>
          )}
          {(() => {
            // Free-gift deal on this product (lib/promotions.ts), shown only
            // while the gift is in stock.
            const promo = promoForBuyProduct(product.id)
            const gift = promo && products.find((p) => p.id === promo.giftProductId)
            if (!promo || !gift || gift.stock <= 0 || soldOut || comingSoon) return null
            // The gift's photo sits in the note so shoppers can see what they get.
            return (
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', margin: '10px 0 0', padding: '10px 12px', background: '#eef6f2', border: '1px solid #cfe5da', borderRadius: 4 }}>
                {gift.img && (
                  <Link to="/products/$id" params={{ id: gift.id }} style={{ flex: '0 0 auto', display: 'block', background: '#fff', borderRadius: 4, padding: 4, lineHeight: 0 }} aria-label={`See the free ${gift.name}`}>
                    <img src={gift.img} alt={gift.imgAlt || gift.name} width={84} height={84} loading="lazy" style={{ width: 84, height: 84, objectFit: 'contain', display: 'block' }} />
                  </Link>
                )}
                <p style={{ fontSize: 13.5, fontWeight: 600, color: '#3f7a63', margin: 0, lineHeight: 1.5 }}>
                  Get a free {gift.name.replace(/^Pokemon\s+/, '').replace(/\s*\(Simplified Chinese\)/, '')} with every {promo.buyQty} boxes: {promo.buyQty} get 1, {promo.buyQty * 2} get 2, and so on. It&rsquo;s added to your cart automatically, while supplies last.{' '}
                  <Link to="/products/$id" params={{ id: gift.id }} style={{ color: 'inherit', whiteSpace: 'nowrap' }}>
                    See the binder &rarr;
                  </Link>
                </p>
              </div>
            )
          })()}
          {(() => {
            // A gift-only product (not sellable on its own) points to the deal.
            // Once the gift is also sold on its own, the note is not shown.
            const promo = promoForGiftProduct(product.id)
            const buy = promo && products.find((p) => p.id === promo.buyProductId)
            if (!promo || !buy || !notSellable) return null
            return (
              <p style={{ fontSize: 13.5, fontWeight: 600, color: '#3f7a63', margin: '10px 0 0', lineHeight: 1.5, padding: '10px 12px', background: '#eef6f2', border: '1px solid #cfe5da', borderRadius: 4 }}>
                {product.stock > 0 ? (
                  <>
                    Only available free: one comes with every {promo.buyQty}{' '}
                    <Link to="/products/$id" params={{ id: buy.id }} style={{ color: 'inherit' }}>
                      {buy.name.replace(/^Pokemon (TCG: )?/, '').replace(/\s*\(Simplified Chinese\)/, '')}
                    </Link>{' '}
                    you buy, while supplies last.
                  </>
                ) : (
                  <>All the free binders have been claimed. Thank you to everyone who grabbed one!</>
                )}
              </p>
            )
          })()}

          {(notSellable ? variants.length >= 1 : variants.length > 1) && (
            <div style={{ marginTop: 22, maxWidth: 380 }}>
              <div id="product-variant-label" style={monoLabel}>
                Options
              </div>
              <VariantDropdown
                variants={variants}
                currentId={notSellable ? selectedVariantId : product.id}
                onPick={(id) => {
                  if (notSellable) selectVariant(id)
                  else if (id !== product.id) navigate({ to: '/products/$id', params: { id } })
                }}
              />
            </div>
          )}

          {product.description && (
            <FormattedText text={product.description} style={{ fontSize: 14.5, lineHeight: 1.65, color: '#131b28', maxWidth: '52ch', margin: '20px 0 0' }} />
          )}

          {notSellable && !comingSoon ? (
            <>
              {selectedVariant && (
                <>
                  <AddToCartControl product={selectedVariant} padding={14} fontSize={13.5} qtyBtnWidth={48} maxWidth={320} marginTop={26} />
                  {!selectedVariant.unavailable && (selectedVariant.comingSoon || selectedVariant.stock <= 0) && (
                    <NotifyMeButton productId={selectedVariant.id} padding={14} fontSize={13.5} maxWidth={320} marginTop={12} />
                  )}
                </>
              )}
              {product.variantGroupId && (
                <Link
                  to="/shop"
                  search={{ variantGroup: product.variantGroupId }}
                  style={{
                    display: 'block',
                    width: '100%',
                    maxWidth: 320,
                    marginTop: 12,
                    textAlign: 'center',
                    background: '#ffffff',
                    color: '#131b28',
                    border: '1px solid #131b28',
                    borderRadius: 2,
                    padding: 14,
                    fontSize: 13.5,
                    fontWeight: 600,
                    textDecoration: 'none',
                  }}
                >
                  Browse full collection ({variants.length})
                </Link>
              )}
            </>
          ) : notSellable && comingSoon ? (
            // Prices can show above (pulled from the variants) but nothing
            // in this group is actually orderable yet — no AddToCartControl
            // for the hub or any selected variant, whatever's picked above.
            <>
              <NotifyMeButton productId={product.id} padding={14} fontSize={13.5} maxWidth={320} marginTop={26} />
              {product.variantGroupId && (
                <Link
                  to="/shop"
                  search={{ variantGroup: product.variantGroupId }}
                  style={{
                    display: 'block',
                    width: '100%',
                    maxWidth: 320,
                    marginTop: 12,
                    textAlign: 'center',
                    background: '#ffffff',
                    color: '#131b28',
                    border: '1px solid #131b28',
                    borderRadius: 2,
                    padding: 14,
                    fontSize: 13.5,
                    fontWeight: 600,
                    textDecoration: 'none',
                  }}
                >
                  Browse full collection ({variants.length})
                </Link>
              )}
            </>
          ) : (
            <>
              <AddToCartControl product={product} padding={14} fontSize={13.5} qtyBtnWidth={48} maxWidth={320} marginTop={26} />
              {!unavailable && (comingSoon || soldOut) && <NotifyMeButton productId={product.id} padding={14} fontSize={13.5} maxWidth={320} marginTop={12} />}
            </>
          )}
          <BlogGuideLinks guides={blogGuides} />
        </div>
      </div>

      {related.length > 0 && (
        <div style={{ marginTop: 80 }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: 24,
              paddingBottom: 22,
              borderBottom: '1px solid #131b28',
            }}
          >
            <div>
              <div style={monoLabel}>Keep browsing</div>
              <h2 style={{ fontSize: 26, letterSpacing: '-0.02em', fontWeight: 700, margin: '9px 0 0' }}>You may also like</h2>
            </div>
          </div>
          <div className="ebi-arrivals-grid" style={{ background: '#e3e6ea', border: '1px solid #e3e6ea', borderTop: 0 }}>
            {related.map((p) => (
              <ProductCard key={p.id} product={p} variant="compact" />
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

type VariantOption = { id: string; name: string; variantLabel?: string | null; price: number; hidePrice?: boolean | null; comingSoon?: boolean | null; unavailable?: boolean | null; stock: number }

// Options dropdown. A native <select> can't line up names and prices, so
// this is a button that opens a list: name on the left, price on the right,
// stock status under the name. Closes on pick, Escape or a click outside.
function VariantDropdown({ variants, currentId, onPick }: { variants: VariantOption[]; currentId: string; onPick: (id: string) => void }) {
  const [open, setOpen] = React.useState(false)
  const wrapRef = React.useRef<HTMLDivElement>(null)
  const btnRef = React.useRef<HTMLButtonElement>(null)
  const listId = React.useId()
  const current = variants.find((v) => v.id === currentId)

  React.useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        btnRef.current?.focus()
      }
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const priceText = (v: VariantOption) => (v.unavailable ? '' : v.price > 0 && !v.hidePrice ? formatMoney(v.price) : 'Price TBD')
  const statusText = (v: VariantOption) => (v.unavailable ? 'Unavailable' : v.comingSoon ? 'Coming soon' : v.stock <= 0 ? 'Out of stock' : null)
  const row: React.CSSProperties = { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, width: '100%', textAlign: 'left', font: 'inherit', fontSize: 14, color: '#131b28' }
  const priceStyle = (v: VariantOption): React.CSSProperties => ({ flex: '0 0 auto', fontWeight: 600, fontVariantNumeric: 'tabular-nums', color: v.price > 0 && !v.hidePrice ? '#131b28' : '#5a6875' })
  const statusStyle: React.CSSProperties = { display: 'block', fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: '#5a6875', marginTop: 2 }

  return (
    <div ref={wrapRef} style={{ position: 'relative', marginTop: 10 }}>
      <button
        ref={btnRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby="product-variant-label product-variant-current"
        onClick={() => setOpen((o) => !o)}
        className="ebi-field"
        style={{ ...row, alignItems: 'center', padding: '11px 13px', border: '1px solid #858e9a', borderRadius: 2, background: '#ffffff', cursor: 'pointer' }}
      >
        <span id="product-variant-current" style={{ minWidth: 0, fontWeight: 600 }}>
          {current ? current.variantLabel || current.name : 'Select an option'}
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 10, flex: '0 0 auto' }}>
          {current && <span style={priceStyle(current)}>{priceText(current)}</span>}
          <span aria-hidden="true" style={{ fontSize: 11, transform: open ? 'rotate(180deg)' : undefined }}>▼</span>
        </span>
      </button>
      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-labelledby="product-variant-label"
          style={{ position: 'absolute', zIndex: 20, left: 0, right: 0, top: 'calc(100% + 4px)', listStyle: 'none', margin: 0, padding: 0, maxHeight: 380, overflowY: 'auto', border: '1px solid #858e9a', borderRadius: 2, background: '#ffffff', boxShadow: '0 10px 24px rgba(19,27,40,0.14)' }}
        >
          {variants.map((v, i) => {
            const selected = v.id === currentId
            const status = statusText(v)
            return (
              <li key={v.id} role="option" aria-selected={selected} style={{ borderTop: i === 0 ? 0 : '1px solid #e3e6ea' }}>
                <button
                  type="button"
                  autoFocus={selected}
                  onClick={() => {
                    setOpen(false)
                    onPick(v.id)
                  }}
                  style={{ ...row, padding: '10px 13px', border: 0, borderLeft: selected ? '3px solid #131b28' : '3px solid transparent', background: selected ? '#f6f7f8' : 'transparent', cursor: 'pointer' }}
                >
                  <span style={{ minWidth: 0, fontWeight: selected ? 700 : 500 }}>
                    {v.variantLabel || v.name}
                    {status && <span style={statusStyle}>{status}</span>}
                  </span>
                  <span style={priceStyle(v)}>{priceText(v)}</span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
