import * as React from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { cardSearchValidator, cardSearchValue, openCardIdFromSearch } from '~/lib/gem-sets/card-search'
import rawData from '~/data/jp-ninja-spinner-m4.json'
import { buildGemSetData } from '~/lib/gem-sets/buildSetData'
import { buildGemSetHead } from '~/lib/gem-sets/head'
import type { GemSetConfig, GemSetData } from '~/lib/gem-sets/types'
import { GemSetPage } from '~/components/gem-set/GemSetPage'
import { getBlogGuidesFor } from '~/server/blog-status'

// Japanese set page. DRAFT: noindex, and `draft: true` in
// src/data/japanese-sets-index.ts keeps it off /sets/japanese and out of the
// sitemap until the owner switches it on. Built on the shared Gem Set engine;
// this file only supplies the set's data and editorial config.
//
// Ninja Spinner (M4), officially 拡張パック「ニンジャスピナー」. Its cards were
// released in English as part of Chaos Rising. The full 120-card list,
// 001-083 main set plus 37 secret rares, is from the official Japanese card
// database (product 953), and every image loads from pokemon-card.com.
// English card names are the official ones from Chaos Rising.

const raw: GemSetData = { ...(rawData as GemSetData) }
const data = buildGemSetData(raw)

const config: GemSetConfig = {
  routePath: '/sets/japanese/ninja-spinner-m4',
  storageKey: 'jp-m4-have',
  // Mega Greninja ex, the set's Mega Ultra Rare, leads: its Special Art Rare
  // in the center, its gold Mega Ultra Rare beside it, with the Mega Floette
  // ex, Mega Dragalge ex and Cinccino ex Special Art Rares around them.
  fanIds: ['115', '116', '114', '120', '117'],
  fanCaption: "The set's top chase cards",
  // Greninja blue and a tongue-scarf pink, after the set's Mega Greninja ex.
  glow1: 'rgb(40 110 170 / .30)',
  glow2: 'rgb(150 40 90 / .22)',
  region: { label: 'Japanese', path: '/sets/japanese', listName: 'Japanese Sets' },
  noindex: true,
  heroLede:
    'All 120 cards in Ninja Spinner (M4), the Japanese set behind the English Chaos Rising. The 83-card main set has 71 Pokémon, 9 Trainer cards and 3 Special Energy cards. Secret rares run from 084 to 120: Art Rares, Super Rares, Special Art Rares and a gold Mega Ultra Rare Mega Greninja ex. Tap any card for a closer look and its other printings.',
  pokemonFact: '71',
  rarityVersionLabelsOverride: {
    'Common (C)': '001–070 (mixed)',
    'Uncommon (U)': '009–080 (mixed)',
    'Rare (R)': '007–083 (mixed)',
    'Double Rare (RR)': '003–071 (mixed)',
    'Art Rare (AR)': '084–095',
    'Super Rare (SR)': '096–113',
    'Special Art Rare (SAR)': '114–119',
    'Mega Ultra Rare (MUR)': '120',
  },
  aboutParagraphs: [
    'Ninja Spinner, 拡張パック「ニンジャスピナー」, is a Japanese Pokémon TCG expansion in the Mega Evolution series (ポケモンカードゲーム MEGA), released March 13, 2026, with set code M4. A booster pack has 5 cards.',
    "The set has 120 cards. The 83-card main set has 71 Pokémon, including 8 Double Rare ex (Beedrill ex, Mega Pyroar ex, Mega Greninja ex, Mega Floette ex, Gourgeist ex, Cobalion ex, Mega Dragalge ex and Cinccino ex), 9 Trainer cards and 3 Special Energy cards (Nitro Fire Energy, Bubbly Water Energy and Magnetic Metal Energy). The 37 secret rares are 12 Art Rares, 18 Super Rares (8 ex Pokémon and 10 Trainer cards), 6 Special Art Rares and one Mega Ultra Rare, a gold Mega Greninja ex.",
    "Ninja Spinner's cards were released in English as part of Chaos Rising, which is larger and numbers its cards differently from the Japanese set. This page lists the Japanese set as printed, with the official English card names.",
  ],
  faq: [
    { q: 'How many cards are in Ninja Spinner?', a: '120 cards: an 83-card main set (71 Pokémon, 9 Trainer cards and 3 Special Energy cards) plus 37 secret rares (12 Art Rare, 18 Super Rare, 6 Special Art Rare and 1 Mega Ultra Rare).' },
    { q: 'What is the English version of Ninja Spinner?', a: 'Chaos Rising. It has more cards than the Japanese set and different card numbers.' },
    { q: 'What are the chase cards?', a: "Mega Greninja ex as the gold Mega Ultra Rare 120/083 and the Special Art Rare 114/083. The other Special Art Rares are Mega Floette ex, Mega Dragalge ex, Cinccino ex, AZ's Tranquility and Roxie's Performance." },
    { q: "What's Ninja Spinner's rarity scheme?", a: 'An 8-tier scheme: Common, Uncommon, Rare, Double Rare, Art Rare, Super Rare, Special Art Rare and Mega Ultra Rare, from most common to rarest.' },
    { q: 'How many cards are in a pack?', a: '5 cards per booster pack.' },
    { q: 'When did Ninja Spinner release?', a: 'March 13, 2026, in Japan.' },
    { q: 'What language are the cards in?', a: 'Japanese.' },
  ],
  metaTitle: 'Pokémon Ninja Spinner (M4) Japanese Card List: All 120 Cards | EBI Collectibles',
  metaDescription:
    'All 120 cards in Ninja Spinner (ニンジャスピナー, M4), the Japanese set behind the English Chaos Rising, with Mega Greninja ex as a gold Mega Ultra Rare.',
  ogTitle: 'Pokémon Ninja Spinner (M4) Japanese Card List: All 120 Cards',
  ogDescription:
    'All 120 cards in Ninja Spinner (ニンジャスピナー, M4), the Japanese set behind the English Chaos Rising. Browse by Pokémon and filter by rarity.',
}

export const Route = createFileRoute('/sets/japanese/ninja-spinner-m4')({
  loader: () => getBlogGuidesFor({ data: { setPath: '/sets/japanese/ninja-spinner-m4' } }).catch(() => []),
  validateSearch: cardSearchValidator(/^\d{3}$/),
  head: () => buildGemSetHead(data, config),
  component: NinjaSpinnerPage,
})

function NinjaSpinnerPage() {
  const search = Route.useSearch()
  const navigate = useNavigate()
  const navigateToCard = React.useCallback(
    (id: string | undefined) => navigate({ to: '/sets/japanese/ninja-spinner-m4', search: (prev) => ({ ...prev, card: cardSearchValue(id) }), replace: true }),
    [navigate],
  )
  return <GemSetPage raw={raw} data={data} config={config} openCardId={openCardIdFromSearch(search)} navigateToCard={navigateToCard} />
}
