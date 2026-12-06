import { createFileRoute, useNavigate, useRouter } from '@tanstack/react-router'
import { publicListWatchItems } from '~/server/price-tracker'
import { Watchlist } from '~/components/PriceWatchlist'
import { TRACKER_NAME, TRACKER_ORIGIN } from '~/lib/tracker-site'

// The public, read-only price tracker. It is its own site: scntcg.com
// serves this route at "/" (see router.tsx), and ebicollectibles.com/
// price-tracker redirects there (see server.ts). Kept out of search while
// it is in beta. All editing stays on /admin/price-tracker.
export const Route = createFileRoute('/price-tracker')({
  // ?item=<id> opens one tracked item; without it the page is the home grid.
  validateSearch: (search: Record<string, unknown>): { item?: string } =>
    typeof search.item === 'string' && /^[0-9a-f-]{36}$/.test(search.item) ? { item: search.item } : {},
  loader: () => publicListWatchItems(),
  head: ({ match }) => ({
    meta: [
      { title: `${TRACKER_NAME} | Simplified Chinese Pokémon card price tracker` },
      {
        name: 'description',
        content: 'Live eBay prices for Simplified Chinese Pokémon cards: current listings, recent sales and a market price for each card.',
      },
      { property: 'og:title', content: `${TRACKER_NAME} | Simplified Chinese Pokémon card price tracker` },
      { property: 'og:url', content: TRACKER_ORIGIN },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
    links: [{ rel: 'canonical', href: match.search.item ? `${TRACKER_ORIGIN}/?item=${match.search.item}` : `${TRACKER_ORIGIN}/` }],
  }),
  component: PublicPriceTracker,
})

function PublicPriceTracker() {
  const { items, prices, feed, ebayConfigured } = Route.useLoaderData()
  const { item } = Route.useSearch()
  const router = useRouter()
  const navigate = useNavigate({ from: '/price-tracker' })
  const select = (id: string | null) => void navigate({ search: id ? { item: id } : {} })
  // "/?item=…" on scntcg.com, "/price-tracker?item=…" elsewhere (local dev).
  const hrefFor = (id: string | null) => router.buildLocation({ to: '/price-tracker', search: id ? { item: id } : {} }).publicHref
  return (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '8px 16px 64px' }}>
      <Watchlist items={items} prices={prices} feed={feed} ebayConfigured={ebayConfigured} readOnly selectedId={item} onSelect={select} hrefFor={hrefFor} />
    </div>
  )
}
