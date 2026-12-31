import * as React from 'react'
import { Link } from '@tanstack/react-router'
import { ResponsiveImage } from '~/components/ResponsiveImage'
import { SHOW_ACRYLICS } from '~/lib/feature-flags'
import { isOnSale, rankProducts, splitNewAndUpcoming, type Product } from '~/lib/products'
import { HomeRail, availability, percentOff, sortForRail } from './HomeRail'
import { HomeGuides } from './HomeGuides'
import { HomeContest } from './HomeContest'
import { HomeStarbucksBanner } from './HomeStarbucksBanner'

// Homepage body (routes/index.tsx). Order, top to bottom: the promotion
// (while live), the shop-by row, the Starbucks range banner, best sellers, new & upcoming, the non-card
// categories, the biggest markdowns, the blog, and the restock email band
// (in the route).
// Everything product-related is worked out from the live catalog.

type ShopSearch = Record<string, unknown>

const eligibleFor = (products: Product[]) =>
  products.filter((p) => !p.hideFromShopGrid && (SHOW_ACRYLICS || p.category !== 'Acrylic Cases'))

const isBlind = (p: Product) => p.subcategory === 'Blind Box'
const isFigure = (p: Product) => p.subcategory === 'Figure' || p.subcategory === 'Plush'

interface Category {
  key: string
  title: string
  blurb: string
  match: (p: Product) => boolean
  search: ShopSearch
}

const MORE_THAN_CARDS: Category[] = [
  { key: 'special', title: 'Gift & Special Boxes', blurb: 'Premium boxes and display sets', match: (p) => p.subcategory === 'Special Products', search: { subcategory: 'Special Products' } },
  { key: 'blind', title: 'Blind Boxes', blurb: 'Figure and plush blind boxes', match: isBlind, search: { subcategory: 'Blind Box' } },
  { key: 'figure', title: 'Figures & Plush', blurb: 'Collector figures and plush', match: isFigure, search: { subcategories: ['Figure', 'Plush'] } },
  { key: 'binder', title: 'Binders', blurb: 'Pokémon China card binders', match: (p) => p.subcategory === 'Binder', search: { subcategory: 'Binder' } },
]

interface ShopLink {
  key: string
  label: string
  search: ShopSearch
  match: (p: Product, all: Product[]) => boolean
}

const isChinese = (p: Product) => p.category === 'Chinese Pokémon Products'
const isJapanese = (p: Product) => p.category === 'Japanese Pokémon Products'

// The quick-browse row at the top: every main way into the shop. A link
// with nothing in it right now drops out.
const SHOP_LINKS: ShopLink[] = [
  { key: 'cn-box', label: 'Chinese booster boxes', search: { category: 'Chinese Pokémon Products', subcategory: 'Booster Box' }, match: (p) => isChinese(p) && p.subcategory === 'Booster Box' },
  { key: 'jp', label: 'Japanese', search: { category: 'Japanese Pokémon Products' }, match: isJapanese },
  { key: 'special', label: 'Gift & special boxes', search: { subcategory: 'Special Products' }, match: (p) => p.subcategory === 'Special Products' },
  { key: 'blind', label: 'Blind boxes', search: { subcategory: 'Blind Box' }, match: isBlind },
  { key: 'figure', label: 'Figures & plush', search: { subcategories: ['Figure', 'Plush'] }, match: isFigure },
  { key: 'binder', label: 'Binders', search: { subcategory: 'Binder' }, match: (p) => p.subcategory === 'Binder' },
  { key: 'sale', label: 'On sale', search: { sale: true }, match: (p, all) => isOnSale(p, all) },
  { key: 'pre', label: 'Pre-orders', search: { preorder: true }, match: (p) => !!p.preorder && !p.comingSoon && !p.notSellable },
]

function ShopBy({ eligible, all }: { eligible: Product[]; all: Product[] }) {
  const links = SHOP_LINKS.map((l) => ({ ...l, count: eligible.filter((p) => l.match(p, all)).length })).filter((l) => l.count > 0)
  return (
    <nav className="hp2-shopby" aria-label="Shop by type">
      <div className="hp2-wrap">
        <div className="hp2-eyebrow">Simplified Chinese &amp; Japanese Pokémon</div>
        <ul className="hp2-shopby-list">
          {links.map((l) => (
            <li key={l.key}>
              <Link to="/shop" search={l.search as never} className={`hp2-chip${l.key === 'sale' ? ' hp2-chip--sale' : ''}`}>
                {l.label}
              </Link>
            </li>
          ))}
          <li>
            <Link to="/shop" className="hp2-chip hp2-chip--all">
              Shop all
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  )
}

function MoreThanCards({ eligible }: { eligible: Product[] }) {
  const tiles = MORE_THAN_CARDS.map((c) => {
    const items = sortForRail(eligible.filter(c.match))
    return { ...c, lead: items.find((p) => p.img), total: items.length }
  }).filter((t) => t.total > 0)
  if (tiles.length === 0) return null
  return (
    <section className="hp2-section" aria-labelledby="hp2-more">
      <div className="hp2-wrap">
        <div className="hp2-head">
          <div>
            <div className="hp2-eyebrow">Beyond booster boxes</div>
            <h2 id="hp2-more">Gift boxes, figures &amp; more</h2>
          </div>
          <div className="hp2-head-actions">
            <Link to="/shop" className="hp2-seeall">
              Shop everything
            </Link>
          </div>
        </div>
        <ul className="hp2-cats">
          {tiles.map((t) => (
            <li key={t.key}>
              <Link to="/shop" search={t.search as never} className="hp2-cat">
                <span className="hp2-cat-img">
                  {t.lead?.img && <ResponsiveImage desktop={t.lead.img} alt={t.lead.imgAlt || t.lead.name} loading="lazy" sizes="(max-width: 700px) 45vw, 280px" />}
                </span>
                <span className="hp2-cat-title">{t.title}</span>
                <span className="hp2-cat-sub">{t.blurb}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function HomeV2({ products, live }: { products: Product[]; live: Record<string, string> }) {
  const data = React.useMemo(() => {
    const eligible = eligibleFor(products)
    const sale = eligible
      .filter((p) => !p.comingSoon && !p.notSellable && p.stock > 0 && percentOff(p) > 0)
      .sort((a, b) => percentOff(b) - percentOff(a) || (a.bestSellingRank ?? 999) - (b.bestSellingRank ?? 999))
    const saleCount = eligible.filter((p) => isOnSale(p, products)).length
    // Admin's Best Selling order, minus anything sold out.
    const best = rankProducts(products, 'bestSellingRank').filter((p) => p.bestSellingRank != null && availability(p) < 2)
    // The admin's New & Upcoming list, shown as two rails: "New" (without
    // what the top of Best sellers already shows) and "Upcoming" (pre-orders
    // and coming-soon products), which is hidden while it is empty.
    const seen = new Set(best.slice(0, 8).map((p) => p.id))
    const split = splitNewAndUpcoming(products)
    const fresh = split.fresh.filter((p) => !seen.has(p.id))
    const upcoming = split.upcoming
    return { eligible, sale, saleCount, best, fresh, upcoming }
  }, [products])

  return (
    <div className="hp2">
      {/* Browse-first (owner's call, Dec 2026): a quick shop-by row, then
          best sellers, what's new, the other categories and the markdowns. */}
      <HomeContest />
      <ShopBy eligible={data.eligible} all={products} />
      <HomeStarbucksBanner products={products} />
      <HomeRail
        id="best"
        eyebrow="What collectors buy"
        title="Best sellers"
        products={data.best}
        seeAll={{ label: 'See all', to: '/best-selling' }}
      />
      <HomeRail
        id="new"
        eyebrow="Just landed"
        title="New"
        products={data.fresh}
        seeAll={{ label: 'See all', to: '/new-and-upcoming' }}
      />
      {data.upcoming.length > 0 && (
        <HomeRail
          id="upcoming"
          eyebrow="Pre-orders and what's next"
          title="Upcoming"
          products={data.upcoming}
          seeAll={{ label: 'See all', to: '/new-and-upcoming' }}
        />
      )}
      <MoreThanCards eligible={data.eligible} />
      <HomeRail
        id="sale"
        eyebrow="On sale now"
        title="Biggest markdowns"
        blurb="Sorted by percent off."
        products={data.sale}
        pill={(p) => {
          const off = percentOff(p)
          return off >= 1 ? { text: `${off}% off`, tone: 'sale' } : null
        }}
        seeAll={{ label: `See all ${data.saleCount}`, to: '/shop', search: { sale: true } }}
        tone="cream"
      />
      <HomeGuides live={live} />
    </div>
  )
}
