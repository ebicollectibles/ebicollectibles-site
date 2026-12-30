import { createFileRoute } from '@tanstack/react-router'
import { RankedProductPage } from '~/components/RankedProductPage'
import { HomeGuides } from '~/components/home/HomeGuides'
import { getBlogLiveMap } from '~/server/blog-status'
import homeShopCssUrl from '~/styles/home-shop.css?url'

const SITE_URL = 'https://ebicollectibles.com'

const NEWS_COPY = {
  eyebrow: 'News',
  heading: 'Latest Pokémon China news',
  body: 'New releases and announcements from Pokémon China, with what is in each box.',
}

export const Route = createFileRoute('/new-and-upcoming')({
  loader: async () => ({ live: await getBlogLiveMap() }),
  head: () => ({
    meta: [
      { title: 'New & Upcoming — EBI Collectibles' },
      { name: 'description', content: 'Shop New & Upcoming — Simplified Chinese Pokémon, verified before it ships.' },
      { property: 'og:title', content: 'New & Upcoming — EBI Collectibles' },
      { property: 'og:description', content: 'Shop New & Upcoming — Simplified Chinese Pokémon, verified before it ships.' },
      { property: 'og:url', content: `${SITE_URL}/new-and-upcoming` },
    ],
    links: [
      { rel: 'canonical', href: `${SITE_URL}/new-and-upcoming` },
      { rel: 'stylesheet', href: homeShopCssUrl },
    ],
  }),
  component: NewAndUpcoming,
})

function NewAndUpcoming() {
  const { live } = Route.useLoaderData()
  return (
    <>
      <RankedProductPage title="New" rankField="newAndUpcomingRank" />
      <HomeGuides live={live} tags={['New release', 'News', 'PokéNews']} copy={NEWS_COPY} starter={false} />
    </>
  )
}
