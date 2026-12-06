import { createFileRoute } from '@tanstack/react-router'
import { publicListWatchItems } from '~/server/price-tracker'
import { Watchlist } from '~/components/PriceWatchlist'

// Read-only copy of the price tracker for people the owner sends the link
// to. Not linked from anywhere, kept out of search and the sitemap. All
// editing stays on /admin/price-tracker.
export const Route = createFileRoute('/price-tracker')({
  loader: () => publicListWatchItems(),
  head: () => ({
    meta: [
      { title: 'Price tracker | EBI Collectibles' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: PublicPriceTracker,
})

function PublicPriceTracker() {
  const { items, ebayConfigured } = Route.useLoaderData()
  return (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '8px 16px 64px' }}>
      <Watchlist items={items} ebayConfigured={ebayConfigured} readOnly />
    </div>
  )
}
