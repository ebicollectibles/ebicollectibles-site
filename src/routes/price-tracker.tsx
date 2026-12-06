import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { publicListWatchItems } from '~/server/price-tracker'
import { Watchlist } from '~/components/PriceWatchlist'

// Read-only copy of the price tracker for people the owner sends the link
// to. Not linked from anywhere, kept out of search and the sitemap. All
// editing stays on /admin/price-tracker.
export const Route = createFileRoute('/price-tracker')({
  // ?item=<id> opens one tracked item; without it the page is the home grid.
  validateSearch: (search: Record<string, unknown>): { item?: string } =>
    typeof search.item === 'string' && /^[0-9a-f-]{36}$/.test(search.item) ? { item: search.item } : {},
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
  const { items, prices, feed, ebayConfigured } = Route.useLoaderData()
  const { item } = Route.useSearch()
  const navigate = useNavigate({ from: '/price-tracker' })
  const select = (id: string | null) => void navigate({ search: id ? { item: id } : {} })
  const hrefFor = (id: string | null) => (id ? `/price-tracker?item=${id}` : '/price-tracker')
  return (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '8px 16px 64px' }}>
      <Watchlist items={items} prices={prices} feed={feed} ebayConfigured={ebayConfigured} readOnly selectedId={item} onSelect={select} hrefFor={hrefFor} />
    </div>
  )
}
