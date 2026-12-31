import * as React from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { cardSearchValidator, cardSearchValue, openCardIdFromSearch } from '~/lib/gem-sets/card-search'
import rawData from '~/data/jp-inferno-x-m2.json'
import { buildGemSetData } from '~/lib/gem-sets/buildSetData'
import { buildGemSetHead } from '~/lib/gem-sets/head'
import type { GemSetConfig, GemSetData } from '~/lib/gem-sets/types'
import { GemSetPage } from '~/components/gem-set/GemSetPage'
import { getBlogGuidesFor } from '~/server/blog-status'

// Japanese set page, listed on /sets/japanese and in the sitemap. Built on the shared Gem
// Set engine; this file only supplies the set's data and editorial config.
//
// Inferno X (M2), officially 拡張パック「インフェルノX」. Its cards were
// released in English as part of Phantasmal Flames. The full 116-card list,
// 001-080 main set plus 36 secret rares, is from the official Japanese card
// database (product 949), and every image loads from pokemon-card.com.
// English card names are the official ones from Phantasmal Flames (reprints
// keep their earlier official English names).

const raw: GemSetData = { ...(rawData as GemSetData) }
const data = buildGemSetData(raw)

const config: GemSetConfig = {
  routePath: '/sets/japanese/inferno-x-m2',
  storageKey: 'jp-m2-have',
  // Mega Charizard X ex, the Pokémon on the pack, leads: its Special Art Rare
  // in the center, its gold Mega Ultra Rare beside it, with the Oricorio ex,
  // Mega Lopunny ex and Dawn Special Art Rares around them.
  fanIds: ['111', '114', '110', '116', '115'],
  fanCaption: "The set's top chase cards",
  // Charizard X blue and a fire orange, after the set's Mega Charizard X ex.
  glow1: 'rgb(40 90 200 / .30)',
  glow2: 'rgb(220 90 30 / .22)',
  region: { label: 'Japanese', path: '/sets/japanese', listName: 'Japanese Sets' },
  heroLede:
    'All 116 cards in Inferno X (M2), the Japanese set behind the English Phantasmal Flames. The 80-card main set has 72 Pokémon and 8 Trainer cards. Secret rares run from 081 to 116: Art Rares, Super Rares, Special Art Rares and a gold Mega Ultra Rare Mega Charizard X ex. Tap any card for a closer look and its other printings.',
  pokemonFact: '72',
  rarityVersionLabelsOverride: {
    'Common (C)': '001–071 (mixed)',
    'Uncommon (U)': '003–080 (mixed)',
    'Rare (R)': '008–067 (mixed)',
    'Double Rare (RR)': '004–072 (mixed)',
    'Art Rare (AR)': '081–092',
    'Super Rare (SR)': '093–109',
    'Special Art Rare (SAR)': '110–115',
    'Mega Ultra Rare (MUR)': '116',
  },
  aboutParagraphs: [
    'Inferno X, 拡張パック「インフェルノX」, is a Japanese Pokémon TCG expansion in the Mega Evolution series (ポケモンカードゲーム MEGA), released September 26, 2025, with set code M2. Mega Charizard X ex is on the pack. A booster pack has 5 cards.',
    "The set has 116 cards. The 80-card main set has 72 Pokémon, including 8 Double Rare ex (Mega Heracross ex, Mega Charizard X ex, Oricorio ex, Rotom ex, Mismagius ex, Mega Sharpedo ex, Empoleon ex and Mega Lopunny ex), and 8 Trainer cards (Jumbo Ice Cream, Blowtorch, Sacred Charm, Grimsley's Move, Dawn, Firebreather, Battle Cage and Dizzying Valley). The 36 secret rares are 12 Art Rares, 17 Super Rares (8 ex Pokémon, 8 Trainer cards and Ignition Energy), 6 Special Art Rares and one Mega Ultra Rare, a gold Mega Charizard X ex.",
    "Inferno X's cards were released in English as part of Phantasmal Flames, which numbers its cards differently from the Japanese set. This page lists the Japanese set as printed, with the official English card names.",
  ],
  faq: [
    { q: 'How many cards are in Inferno X?', a: '116 cards: an 80-card main set (72 Pokémon and 8 Trainer cards) plus 36 secret rares (12 Art Rare, 17 Super Rare, 6 Special Art Rare and 1 Mega Ultra Rare).' },
    { q: 'What is the English version of Inferno X?', a: 'Phantasmal Flames. Its card numbers differ from the Japanese set.' },
    { q: 'What are the chase cards?', a: 'Mega Charizard X ex, the Pokémon on the pack, as the gold Mega Ultra Rare 116/080 and the Special Art Rare 110/080. The other Special Art Rares are Oricorio ex, Rotom ex, Mega Sharpedo ex, Mega Lopunny ex and Dawn.' },
    { q: "What's Inferno X's rarity scheme?", a: 'An 8-tier scheme: Common, Uncommon, Rare, Double Rare, Art Rare, Super Rare, Special Art Rare and Mega Ultra Rare, from most common to rarest.' },
    { q: 'How many cards are in a pack?', a: '5 cards per booster pack.' },
    { q: 'When did Inferno X release?', a: 'September 26, 2025, in Japan.' },
    { q: 'What language are the cards in?', a: 'Japanese.' },
  ],
  metaTitle: 'Pokémon Inferno X (M2) Japanese Card List: All 116 Cards | EBI Collectibles',
  metaDescription:
    'All 116 cards in Inferno X (インフェルノX, M2), the Japanese set behind the English Phantasmal Flames, with Mega Charizard X ex as a gold Mega Ultra Rare.',
  ogTitle: 'Pokémon Inferno X (M2) Japanese Card List: All 116 Cards',
  ogDescription:
    'All 116 cards in Inferno X (インフェルノX, M2), the Japanese set behind the English Phantasmal Flames. Browse by Pokémon and filter by rarity.',
}

export const Route = createFileRoute('/sets/japanese/inferno-x-m2')({
  loader: () => getBlogGuidesFor({ data: { setPath: '/sets/japanese/inferno-x-m2' } }).catch(() => []),
  validateSearch: cardSearchValidator(/^\d{3}$/),
  head: () => buildGemSetHead(data, config),
  component: InfernoXPage,
})

function InfernoXPage() {
  const search = Route.useSearch()
  const navigate = useNavigate()
  const navigateToCard = React.useCallback(
    (id: string | undefined) => navigate({ to: '/sets/japanese/inferno-x-m2', search: (prev) => ({ ...prev, card: cardSearchValue(id) }), replace: true }),
    [navigate],
  )
  return <GemSetPage raw={raw} data={data} config={config} openCardId={openCardIdFromSearch(search)} navigateToCard={navigateToCard} />
}
