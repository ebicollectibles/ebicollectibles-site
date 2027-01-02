import { SHOW_ACRYLICS } from './feature-flags'

// One physical card per listing. Shown only on /singles, never in the shop
// grid, home shelves or on a product page of its own (see isSingle below).
export const SINGLES_CATEGORY = 'Singles'
export const PRODUCT_CATEGORIES = ['Chinese Pokémon Products', 'Japanese Pokémon Products', 'Acrylic Cases', SINGLES_CATEGORY] as const
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number]

export type ProductSubcategory =
  | 'Booster Box'
  | 'Blind Box'
  | 'Figure'
  | 'Plush'
  | 'Special Products'
  | 'Binder'
  | 'ETB Case'
  | 'Booster Box Case'
  | 'SPC Box Case'
  | 'First Partner Case'
  | 'Single Card'

// Which subcategories are valid under each category — drives the dependent
// dropdown in the admin product form and the grouped shop filter. "Gem
// Series"/"CSV Series" used to live here as subcategories — they're free-
// form tags now (see Product.tags below), since they're really collection/
// series names, not a product type, and admin wants to keep adding new
// ones without a code change each time.
export const SUBCATEGORIES_BY_CATEGORY: Record<ProductCategory, ProductSubcategory[]> = {
  'Chinese Pokémon Products': ['Booster Box', 'Blind Box', 'Figure', 'Plush', 'Special Products', 'Binder'],
  // Same product types as Chinese; the shop filters this one by category
  // (/shop?category=Japanese…), so it never mixes in Chinese boxes.
  'Japanese Pokémon Products': ['Booster Box', 'Special Products'],
  'Acrylic Cases': ['ETB Case', 'Booster Box Case', 'SPC Box Case', 'First Partner Case'],
  Singles: ['Single Card'],
}

export const ALL_SUBCATEGORIES: ProductSubcategory[] = [...new Set(Object.values(SUBCATEGORIES_BY_CATEGORY).flat())]

/** The categories and product types /shop can filter by. Singles have their own page. */
export const SHOP_CATEGORIES = PRODUCT_CATEGORIES.filter((c) => c !== SINGLES_CATEGORY)
export const SHOP_SUBCATEGORIES = ALL_SUBCATEGORIES.filter((s) => s !== 'Single Card')

export interface Product {
  id: string
  name: string
  category: ProductCategory
  subcategory: ProductSubcategory
  price: number
  compareAtPrice?: number
  stock: number
  squareVariationId?: string
  img?: string
  imgTablet?: string
  imgMobile?: string
  imgAlt?: string
  images?: string[]
  // Free-form collection labels (e.g. "Gem Series", "CSV Series") — unlike
  // subcategory, not a fixed list: admin can create a new one just by
  // typing it on a product, no code change needed to add a collection.
  tags?: string[]
  // Rank within "Best Selling" / "New & Upcoming" — see the comment in
  // lib/db/schema.ts. Undefined/null means unranked.
  bestSellingRank?: number
  newAndUpcomingRank?: number
  // Pins this product to a fixed position in the main /shop grid's default
  // "Featured" sort — see the comment in lib/db/schema.ts. Undefined/null
  // means unranked (falls back to the grid's normal createdAt order).
  shopSortOrder?: number
  // Absolute opt-out of a section — see the comment in lib/db/schema.ts.
  hideFromBestSelling?: boolean
  hideFromNewAndUpcoming?: boolean
  description?: string
  preorder?: boolean
  // In stock and purchasable, but fulfillment is temporarily delayed — see
  // the comment in lib/db/schema.ts. Unlike preorder, doesn't block being
  // ordered alongside other items; the UI just warns the whole order will
  // ship together once this item is ready.
  shipsWithDelay?: boolean
  // Free-form note shown on the product page regardless of stock level —
  // e.g. "More arriving mid-November." Admin's own words; not tied to any
  // of the other stock-related flags on this type.
  restockNote?: string
  comingSoon?: boolean
  // Never sold on its own; shows "Unavailable". See lib/db/schema.ts.
  unavailable?: boolean
  // Forces "Price to be announced" on a coming-soon item even if a real
  // price is set or synced live from a linked Square catalog item.
  hidePrice?: boolean
  // A hub/collage listing that only exists to funnel customers to its real
  // variants — see the comment on products.notSellable in lib/db/schema.ts.
  notSellable?: boolean
  placeholder?: string
  gtin?: string
  brand?: string
  condition?: GoogleCondition
  googleProductCategory?: string
  weightLb?: number
  // Product variants (e.g. a sealed blind box + each specific opened
  // figure) — see the comment in lib/db/schema.ts. Every product sharing
  // the same variantGroupId is a full, independently sellable product;
  // products.$id.tsx renders them as a selector on each other's page.
  variantGroupId?: string
  variantLabel?: string
  variantSortOrder?: number
  // Keeps a variant out of grid-style listings (shop, home sections,
  // header search — see rankProducts below) without affecting its own
  // detail page, Square sync, or orderability.
  hideFromShopGrid?: boolean
}

// Google's condition [condition] attribute values — see the comment on
// products.condition in lib/db/schema.ts.
export const GOOGLE_CONDITIONS = ['new', 'used', 'refurbished'] as const
export type GoogleCondition = (typeof GOOGLE_CONDITIONS)[number]

// GS1 check-digit validation for a GTIN-13 (UPC/EAN barcode) — shared by
// the admin form (instant feedback) and the server (authoritative check).
// Algorithm: from the 12 digits excluding the check digit, weight the
// rightmost 3, alternating 1/3 going left, sum, check digit = (10 - sum%10) % 10.
export function isValidGtin13(value: string): boolean {
  if (!/^\d{13}$/.test(value)) return false
  const digits = value.split('').map(Number)
  const checkDigit = digits[12]
  let sum = 0
  for (let i = 0; i < 12; i++) {
    const fromRight = 11 - i
    sum += digits[i] * (fromRight % 2 === 0 ? 3 : 1)
  }
  return (10 - (sum % 10)) % 10 === checkDigit
}

// Product catalog now lives in Postgres (see src/lib/db/schema.ts and
// scripts/seed.ts for the initial data) — fetched via src/server/products.ts.

/**
 * Whether a product belongs in a shop filter of these subcategories. A blind
 * box of figures or plush also counts as Figure or Plush, so the "Figures &
 * Plush" filter shows the figure and plush blind boxes too.
 */
export function inSubcategories(p: Pick<Product, 'subcategory' | 'name'>, subs: readonly string[]): boolean {
  if (subs.includes(p.subcategory)) return true
  if (p.subcategory !== 'Blind Box') return false
  if (subs.includes('Figure') && /figure|palm-size/i.test(p.name)) return true
  if (subs.includes('Plush') && /plush/i.test(p.name)) return true
  return false
}

export function isSingle(p: Pick<Product, 'category'>): boolean {
  return p.category === SINGLES_CATEGORY
}

/**
 * The singles shoppers can see: in stock, or announced as coming soon. A sold
 * card is simply left out, so nothing lingers as "Sold out". Chase cards come
 * first and gym promos after them, newest first within each (the catalog
 * arrives oldest first).
 */
export function visibleSingles(products: Product[]): Product[] {
  const shown = products.filter((p) => isSingle(p) && !p.unavailable && (p.comingSoon || p.stock > 0)).reverse()
  return [...shown.filter((p) => !isGymPromo(p)), ...shown.filter(isGymPromo)]
}

/** A gym opening promo listing: its product id starts with single-gym-promo-. */
export function isGymPromo(p: Pick<Product, 'id'>): boolean {
  return p.id.startsWith('single-gym-promo-')
}

/** The promo number a gym promo listing is for ("243/SV-P"), read from its id (single-gym-promo-spinda-243-sv-p). */
export function gymPromoNumber(p: Pick<Product, 'id'>): string | null {
  const m = isGymPromo(p) ? /-(\d{3})-sv-p$/.exec(p.id) : null
  return m ? `${m[1]}/SV-P` : null
}

/** The listing on the Singles page for a gym's promo card, when one is for sale. */
export function gymPromoListing(products: Product[], promoNumber: string | undefined): Product | undefined {
  return promoNumber ? visibleSingles(products).find((p) => gymPromoNumber(p) === promoNumber) : undefined
}

/**
 * Sealed booster boxes of the set a single comes from, for a shopper who
 * decides to open the set instead. The set is read from the single's
 * "Set name" fact ("Gem Pack Vol. 6" matches "Gem Volume 6 Booster Box",
 * "Black Bolt" matches both Black Bolt boxes). In stock only; a promo card
 * (no set on sale as a box) returns nothing.
 */
export function sealedBoxesForSingle(products: Product[], single: Pick<Product, 'description'>): Product[] {
  const setName = parseSingleDetails(single.description).facts.find((f) => f.label.toLowerCase() === 'set name')?.value
  if (!setName) return []
  const needle = setName.replace(/Gem Pack Vol\.?\s*(\d+)/i, 'Gem Volume $1').trim().toLowerCase()
  if (needle.length < 4) return []
  const gem = /^gem volume \d+$/.test(needle)
  return products.filter((p) => {
    if (isSingle(p) || p.subcategory !== 'Booster Box' || p.notSellable || p.unavailable || p.comingSoon || p.stock <= 0) return false
    const name = p.name.toLowerCase()
    // "Gem Volume 1" must not match "Gem Volume 10".
    return gem ? new RegExp(`${needle}(?!\\d)`).test(name) : name.includes(needle)
  })
}

/**
 * Splits a single's description into its facts and its notes. Lines written
 * as "Condition: Near mint" become the facts table; everything else is notes.
 */
export function parseSingleDetails(description: string | undefined): { facts: { label: string; value: string }[]; notes: string } {
  const facts: { label: string; value: string }[] = []
  const notes: string[] = []
  for (const line of (description ?? '').split(/\r?\n/)) {
    const m = /^\s*([A-Za-z][A-Za-z /]{1,23}):\s+(\S.*?)\s*$/.exec(line)
    if (m) facts.push({ label: m[1], value: m[2] })
    else notes.push(line)
  }
  return { facts, notes: notes.join('\n').trim() }
}

export const FLAT_SHIPPING_RATE = 10

// Starbucks China lenticular promos ship in an envelope: a cart holding only
// these (any options, any quantity, the 5-pack set included) pays this flat
// rate instead. Anything else in the cart and the normal flat rate applies.
export const STARBUCKS_PROMO_SHIPPING_RATE = 1.99
const STARBUCKS_PROMO_ID_PREFIX = 'pokemon-chinese-starbucks-lenticular-cards'

export function isStarbucksPromo(productId: string): boolean {
  return productId.startsWith(STARBUCKS_PROMO_ID_PREFIX)
}

// Single cards ship the same way (owner's call, Dec 31, 2026): an order with
// only singles, or only singles and Starbucks promos, pays the envelope rate.
// A single is recognised by its product id, so every single's id must start
// with this prefix.
const SINGLE_ID_PREFIX = 'single-'

export function isSingleId(productId: string): boolean {
  return productId.startsWith(SINGLE_ID_PREFIX)
}

/** Ships in an envelope: a Starbucks promo card or a single card. */
export function shipsInEnvelope(productId: string): boolean {
  return isStarbucksPromo(productId) || isSingleId(productId)
}

export function flatShippingRateFor(productIds: string[]): number {
  return productIds.length > 0 && productIds.every(shipsInEnvelope) ? STARBUCKS_PROMO_SHIPPING_RATE : FLAT_SHIPPING_RATE
}

// What an add-on order pays when the order it joins was only ever charged for
// an envelope but the new items need a box (owner's call, Dec 2026). Without
// it, a card-only order at the envelope rate followed by a boxed add-on at no
// shipping got a box shipped for the envelope rate.
export const ENVELOPE_TO_BOX_SHIPPING_TOP_UP = 8

// One of the account's unshipped in-stock orders, as far as shipping goes.
export interface PendingOrderShipping {
  shippingCost: number
  productIds: string[]
}

// Shipping for an in-stock order placed by a signed-in customer who may have
// unshipped in-stock orders it can ship with. The one place this is decided:
// placeOrder (server/orders.ts) charges it and hasPendingOrder
// (server/customers.ts) previews it.
//   undefined  no add-on rule applies: the cart pays its normal rate
//   0          ships with a pending order at no extra shipping
//   top-up     the cart needs a box and nothing pending has paid for one
// pendingOrders must already be limited to the account's orders with
// fulfillment_status 'pending' and has_preorder false. A pre-order cart never
// adds onto anything.
export function addOnShippingFor(
  cartProductIds: string[],
  pendingOrders: PendingOrderShipping[],
  cartHasPreorder = false,
): number | undefined {
  if (cartHasPreorder || pendingOrders.length === 0) return undefined
  const cartNeedsBox = flatShippingRateFor(cartProductIds) === FLAT_SHIPPING_RATE
  if (!cartNeedsBox) return 0
  // A box is already paid for when any pending order holds something other
  // than promo cards, or paid at least the top-up in shipping. An order with
  // no items on record counts as boxed, so a gap in the data never charges.
  const boxAlreadyPaid = pendingOrders.some(
    (o) => o.shippingCost >= ENVELOPE_TO_BOX_SHIPPING_TOP_UP || o.productIds.length === 0 || !o.productIds.every(shipsInEnvelope),
  )
  return boxAlreadyPaid ? 0 : ENVELOPE_TO_BOX_SHIPPING_TOP_UP
}

// Whether checkout asks "ship now, or wait and ship with your pre-order".
// Only for an in-stock cart on an account with an unshipped pre-order, and
// not when the add-on rule above already decides this order's shipping (an
// unshipped in-stock order exists): that order ships with the in-stock one,
// so there is nothing to choose. Asking anyway left checkout waiting on a
// choice card that the pages hide in that case, so nothing could be ordered.
export function shipTogetherChoiceOffered(opts: { cartHasPreorder: boolean; hasPendingPreorder: boolean; addOnRuleApplies: boolean }): boolean {
  return !opts.cartHasPreorder && opts.hasPendingPreorder && !opts.addOnRuleApplies
}

// The checkout note that goes with the top-up. envelopeOrderShipping is what
// that earlier order paid for shipping.
export function envelopeTopUpNote(envelopeOrderNo: number, envelopeOrderShipping: number): string {
  const paid = envelopeOrderShipping > 0 ? ` for ${formatMoney(envelopeOrderShipping)}` : ''
  return `Your order #EBI-${envelopeOrderNo} was set to ship in an envelope${paid}. These items need a box, so shipping on this order is ${formatMoney(ENVELOPE_TO_BOX_SHIPPING_TOP_UP)} and both orders ship together.`
}

export function formatMoney(n: number): string {
  return '$' + n.toFixed(2)
}

// Real, pickable variants of a notSellable hub/collage listing — every
// other product sharing its variantGroupId that isn't itself notSellable
// and has a variant label set (an unlabeled sibling is presumed not meant
// to be offered as a pickable option — see the comment on this same filter
// in products.$id.tsx, which also keeps the page's own id in when it's
// viewing a variant directly rather than the hub). Shared by the product
// page's Options dropdown and ProductCard's price-range display below, so
// a hub card's range always agrees with what its own page would show.
export function getHubVariants(product: Product, allProducts: Product[]): Product[] {
  if (!product.variantGroupId) return []
  return allProducts.filter(
    (p) =>
      p.variantGroupId === product.variantGroupId &&
      !p.notSellable &&
      (p.id === product.id || (p.variantLabel && p.variantLabel.trim())),
  )
}

// For a sold-out product: the first other variant in its group (by
// variantSortOrder) that can be bought right now, if any. Used by
// ProductCard so a listing stays "in stock" while any variant is.
export function getInStockVariant(product: Product, allProducts: Product[]): Product | undefined {
  if (!product.variantGroupId) return undefined
  return allProducts
    .filter((p) => p.id !== product.id && p.variantGroupId === product.variantGroupId && !p.notSellable && !p.comingSoon && p.stock > 0)
    .sort((a, b) => (a.variantSortOrder ?? Infinity) - (b.variantSortOrder ?? Infinity))[0]
}

// A hub's sale state from its variants: onSale when any visible option is
// marked down, and wasPrice (the crossed-out price) only when every option
// has the same price and the same was price, so one strikethrough is true
// for all of them.
export function getHubSale(variants: Product[]): { onSale: boolean; wasPrice: number | null } {
  const priced = variants.filter((v) => v.price > 0 && !v.hidePrice)
  const onSale = priced.some((v) => v.compareAtPrice != null && v.compareAtPrice > v.price)
  const first = priced[0]
  const uniform =
    first != null &&
    first.compareAtPrice != null &&
    first.compareAtPrice > first.price &&
    priced.every((v) => v.price === first.price && v.compareAtPrice === first.compareAtPrice)
  return { onSale, wasPrice: uniform ? first.compareAtPrice! : null }
}

// What the shop's sale view (?sale=true) lists: a product marked down
// itself, an option listing with any option marked down, or a sold-out
// product whose in-stock variant is marked down (the card shows that one).
export function isOnSale(p: Product, allProducts: Product[]): boolean {
  const own = (x: Product) => x.price > 0 && !x.hidePrice && x.compareAtPrice != null && x.compareAtPrice > x.price
  if (p.comingSoon) return false
  if (p.notSellable) return getHubSale(getHubVariants(p, allProducts)).onSale
  if (own(p)) return true
  const alt = p.stock <= 0 ? getInStockVariant(p, allProducts) : undefined
  return !!alt && own(alt)
}

// Price range across a hub's variants — a single number when they all cost
// the same, a {min,max} spread otherwise, null when none of them have a
// visible price yet (new line, or every one has its own hidePrice set).
export function getHubPriceRange(variants: Product[]): { min: number; max: number } | null {
  const prices = variants.filter((v) => v.price > 0 && !v.hidePrice).map((v) => v.price)
  if (prices.length === 0) return null
  return { min: Math.min(...prices), max: Math.max(...prices) }
}

// The price range a hub's card and page show, or null for none. The hub's
// own hidePrice means "price to be announced", so it only applies while the
// hub is still coming soon. Once the hub is live its options are on sale
// with their prices in the Options list, so the range shows whenever any
// option has a visible price; a flag left ticked from before launch no
// longer blanks the card. An option's own hidePrice still leaves that one
// option out (getHubPriceRange).
export function getHubDisplayRange(hub: Pick<Product, 'comingSoon' | 'hidePrice'>, variants: Product[]): { min: number; max: number } | null {
  if (hub.comingSoon && hub.hidePrice) return null
  return getHubPriceRange(variants)
}

/** Every listing in the Pokemon x Starbucks range shares this id prefix. */
export const STARBUCKS_RANGE_ID_PREFIX = 'pokemon-chinese-starbucks-'

/** True when the catalog has a Pokemon x Starbucks listing with its own shop tile. */
export function hasStarbucksRange(products: Pick<Product, 'id' | 'hideFromShopGrid'>[]): boolean {
  return products.some((p) => p.id.startsWith(STARBUCKS_RANGE_ID_PREFIX) && !p.hideFromShopGrid)
}

const STARBUCKS_LENTICULAR_HUB_ID = 'pokemon-chinese-starbucks-lenticular-cards'
const STARBUCKS_TOTE_HUB_ID = 'pokemon-chinese-starbucks-tote-bags'

function isStarbucksCup(p: Pick<Product, 'id'>): boolean {
  return (
    p.id.startsWith(STARBUCKS_RANGE_ID_PREFIX) &&
    !p.id.startsWith(STARBUCKS_LENTICULAR_HUB_ID) &&
    !p.id.startsWith('pokemon-chinese-starbucks-tote-bag') &&
    !p.id.includes('fridge-magnet') &&
    !p.id.includes('calendar')
  )
}

/**
 * "You may also like" for a Pokemon x Starbucks listing: the lenticular
 * cards, the tote bags, then more cups. Cups follow the one being viewed in
 * the owner's New & Upcoming order (wrapping round), so each cup's page
 * shows different neighbours. Returns null for any other product, which
 * keeps the default suggestions.
 */
export function starbucksRelatedProducts(product: Product, products: Product[], limit = 4): Product[] | null {
  if (!product.id.startsWith(STARBUCKS_RANGE_ID_PREFIX)) return null
  const visible = products.filter((p) => p.id !== product.id && !p.hideFromShopGrid && !(product.variantGroupId && p.variantGroupId === product.variantGroupId))
  const hubs = [STARBUCKS_LENTICULAR_HUB_ID, STARBUCKS_TOTE_HUB_ID].flatMap((id) => visible.filter((p) => p.id === id))
  const byRank = (a: Product, b: Product) => (a.newAndUpcomingRank ?? 999) - (b.newAndUpcomingRank ?? 999) || a.id.localeCompare(b.id)
  const cups = visible.filter(isStarbucksCup).sort(byRank)
  const after = cups.filter((p) => byRank(p, product) > 0)
  const before = cups.filter((p) => byRank(p, product) <= 0)
  return [...hubs, ...after, ...before].slice(0, limit)
}

const HIDE_FIELD = {
  bestSellingRank: 'hideFromBestSelling',
  newAndUpcomingRank: 'hideFromNewAndUpcoming',
} as const

// Shared by the homepage's Best Selling/New & Upcoming teasers and their
// "View All" pages: ranked products first (lowest rank first), then every
// unranked product after them — except anything hidden from this specific
// section (see hideFromBestSelling/hideFromNewAndUpcoming), which never
// shows here at all, curated or not. `products` is assumed to already be
// in createdAt-ascending order (how getProducts returns it) — reversed for
// the unranked tail so those come out newest-first.
export function rankProducts(products: Product[], rankField: 'bestSellingRank' | 'newAndUpcomingRank'): Product[] {
  // A variant meant only to be reached via its sibling's selector (see
  // hideFromShopGrid on Product above) shouldn't surface here either, same
  // as it's excluded from the shop grid and header search. Acrylic Cases is
  // excluded too while SHOW_ACRYLICS is off, same reasoning as shop.tsx.
  const eligible = products.filter(
    (p) => !p[HIDE_FIELD[rankField]] && !p.hideFromShopGrid && (SHOW_ACRYLICS || p.category !== 'Acrylic Cases'),
  )
  const ranked = eligible.filter((p) => p[rankField] != null).sort((a, b) => a[rankField]! - b[rankField]!)
  const unranked = eligible.filter((p) => p[rankField] == null).slice().reverse()
  return [...ranked, ...unranked]
}

/**
 * "Upcoming" is for what is not in hand yet: pre-orders, and coming-soon
 * products whose price is still to be announced. A coming-soon product that
 * already shows its price is in hand and waiting to go on sale, so it
 * belongs under "New".
 */
export function isUpcomingProduct(p: Product): boolean {
  return !!(p.preorder || (p.comingSoon && p.hidePrice))
}

/**
 * The admin's New & Upcoming list (one ranked list in /admin) split into the
 * two shelves customers see: "New" for what is here, "Upcoming" for
 * pre-orders and price-to-be-announced products (see isUpcomingProduct). Only ranked products appear; an empty
 * shelf is simply not shown.
 */
export function splitNewAndUpcoming(products: Product[]): { fresh: Product[]; upcoming: Product[] } {
  const ranked = rankProducts(products, 'newAndUpcomingRank').filter((p) => p.newAndUpcomingRank != null)
  return { fresh: ranked.filter((p) => !isUpcomingProduct(p)), upcoming: ranked.filter(isUpcomingProduct) }
}
