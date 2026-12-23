import type * as React from 'react'
import { ProductCard } from '~/components/ProductCard'
import { useCart } from '~/lib/cart-context'
import { rankProducts, splitNewAndUpcoming } from '~/lib/products'

const monoLabel: React.CSSProperties = {
  fontFamily: "'IBM Plex Mono', monospace",
  fontSize: 10.5,
  letterSpacing: '0.14em',
  textTransform: 'uppercase',
  color: '#131b28',
}

// The full, ranked version of a homepage teaser (Best Selling / New &
// Upcoming) — every product, ranked ones first (lowest rank first), then
// everything unranked after them. Shared by both /best-selling and
// /new-and-upcoming since they're otherwise identical.
export function RankedProductPage({ title, rankField }: { title: string; rankField: 'bestSellingRank' | 'newAndUpcomingRank' }) {
  const { products } = useCart()
  // /new-and-upcoming shows two curated lists, "New" and "Upcoming" (see
  // splitNewAndUpcoming); the Upcoming one is left out while it is empty.
  // /best-selling keeps the full ranked list.
  const split = rankField === 'newAndUpcomingRank' ? splitNewAndUpcoming(products) : null
  // When nothing is "New" the page leads with the Upcoming list instead of
  // an empty grid under a "New" heading.
  const onlyUpcoming = !!split && split.fresh.length === 0 && split.upcoming.length > 0
  const ranked = split ? (onlyUpcoming ? split.upcoming : split.fresh) : rankProducts(products, rankField)
  const upcoming = split && !onlyUpcoming ? split.upcoming : []

  return (
    <section style={{ maxWidth: 1240, margin: '0 auto', padding: '40px 20px 80px' }}>
      <div style={monoLabel}>Shop</div>
      <h1 style={{ fontSize: 38, letterSpacing: '-0.025em', fontWeight: 700, margin: '10px 0 0' }}>{onlyUpcoming ? 'Upcoming' : title}</h1>
      <h2 className="sr-only">Products</h2>
      <div className="ebi-shop-grid" style={{ background: '#e3e6ea', border: '1px solid #e3e6ea', marginTop: 24 }}>
        {ranked.map((p, i) => (
          <ProductCard key={p.id} product={p} variant="full" priority={i < 4} />
        ))}
      </div>
      {upcoming.length > 0 && (
        <>
          <h2 style={{ fontSize: 30, letterSpacing: '-0.02em', fontWeight: 700, margin: '48px 0 0' }}>Upcoming</h2>
          <div className="ebi-shop-grid" style={{ background: '#e3e6ea', border: '1px solid #e3e6ea', marginTop: 24 }}>
            {upcoming.map((p) => (
              <ProductCard key={p.id} product={p} variant="full" />
            ))}
          </div>
        </>
      )}
    </section>
  )
}
