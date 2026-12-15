import * as React from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { cardSearchValidator, cardSearchValue, openCardIdFromSearch } from '~/lib/gem-sets/card-search'
import rawData from '~/data/jp-abyss-eye-m5.json'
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
// Abyss Eye (M5), officially 拡張パック「アビスアイ」. Its cards were released
// in English as part of Pitch Black. The full 118-card list, 001-081 main set
// plus 37 secret rares, is from the official Japanese card database (product
// 954), and every image loads from pokemon-card.com. English card names are
// the official ones from Pitch Black.

const raw: GemSetData = { ...(rawData as GemSetData) }
const data = buildGemSetData(raw)

const config: GemSetConfig = {
  routePath: '/sets/japanese/abyss-eye-m5',
  storageKey: 'jp-m5-have',
  // Mega Darkrai ex, the set's Mega Ultra Rare, leads: its Special Art Rare
  // in the center, its gold Mega Ultra Rare beside it, with the Mega Zeraora
  // ex, Mega Chandelure ex and Morpeko ex Special Art Rares around them.
  fanIds: ['112', '113', '114', '118', '115'],
  fanCaption: "The set's top chase cards",
  // Deep violet and a dark red, after the set's Mega Darkrai ex.
  glow1: 'rgb(90 40 120 / .30)',
  glow2: 'rgb(160 30 50 / .22)',
  region: { label: 'Japanese', path: '/sets/japanese', listName: 'Japanese Sets' },
  noindex: true,
  heroLede:
    'All 118 cards in Abyss Eye (M5), the Japanese set behind the English Pitch Black. The 81-card main set has 69 Pokémon, 10 Trainer cards and 2 Special Energy cards. Secret rares run from 082 to 118: Art Rares, Super Rares, Special Art Rares and a gold Mega Ultra Rare Mega Darkrai ex. Tap any card for a closer look and its other printings.',
  pokemonFact: '69',
  rarityVersionLabelsOverride: {
    'Common (C)': '001–072 (mixed)',
    'Uncommon (U)': '006–079 (mixed)',
    'Rare (R)': '011–081 (mixed)',
    'Double Rare (RR)': '004–063 (mixed)',
    'Art Rare (AR)': '082–093',
    'Super Rare (SR)': '094–111',
    'Special Art Rare (SAR)': '112–117',
    'Mega Ultra Rare (MUR)': '118',
  },
  aboutParagraphs: [
    'Abyss Eye, 拡張パック「アビスアイ」, is a Japanese Pokémon TCG expansion in the Mega Evolution series (ポケモンカードゲーム MEGA), released May 22, 2026, with set code M5. A booster pack has 5 cards.',
    "The set has 118 cards. The 81-card main set has 69 Pokémon, including 8 Double Rare ex (Lurantis ex, Wailord ex, Mega Zeraora ex, Mega Chandelure ex, Rampardos ex, Mega Darkrai ex, Morpeko ex and Mega Excadrill ex), 10 Trainer cards and 2 Special Energy cards (Voltaic Lightning Energy and Shadowy Darkness Energy). The 37 secret rares are 12 Art Rares, 18 Super Rares (8 ex Pokémon and 10 Trainer cards), 6 Special Art Rares and one Mega Ultra Rare, a gold Mega Darkrai ex.",
    "Abyss Eye's cards were released in English as part of Pitch Black, which is larger and numbers its cards differently from the Japanese set. This page lists the Japanese set as printed, with the official English card names.",
  ],
  faq: [
    { q: 'How many cards are in Abyss Eye?', a: '118 cards: an 81-card main set (69 Pokémon, 10 Trainer cards and 2 Special Energy cards) plus 37 secret rares (12 Art Rare, 18 Super Rare, 6 Special Art Rare and 1 Mega Ultra Rare).' },
    { q: 'What is the English version of Abyss Eye?', a: 'Pitch Black. It has more cards than the Japanese set and different card numbers.' },
    { q: 'What are the chase cards?', a: "Mega Darkrai ex as the gold Mega Ultra Rare 118/081 and the Special Art Rare 114/081. The other Special Art Rares are Mega Zeraora ex, Mega Chandelure ex, Morpeko ex, Gladion's Final Battle and Gwynn." },
    { q: "What's Abyss Eye's rarity scheme?", a: 'An 8-tier scheme: Common, Uncommon, Rare, Double Rare, Art Rare, Super Rare, Special Art Rare and Mega Ultra Rare, from most common to rarest.' },
    { q: 'How many cards are in a pack?', a: '5 cards per booster pack.' },
    { q: 'When did Abyss Eye release?', a: 'May 22, 2026, in Japan.' },
    { q: 'What language are the cards in?', a: 'Japanese.' },
  ],
  metaTitle: 'Pokémon Abyss Eye (M5) Japanese Card List: All 118 Cards | EBI Collectibles',
  metaDescription:
    'All 118 cards in Abyss Eye (アビスアイ, M5), the Japanese set behind the English Pitch Black, with Mega Darkrai ex as a gold Mega Ultra Rare.',
  ogTitle: 'Pokémon Abyss Eye (M5) Japanese Card List: All 118 Cards',
  ogDescription:
    'All 118 cards in Abyss Eye (アビスアイ, M5), the Japanese set behind the English Pitch Black. Browse by Pokémon and filter by rarity.',
}

export const Route = createFileRoute('/sets/japanese/abyss-eye-m5')({
  loader: () => getBlogGuidesFor({ data: { setPath: '/sets/japanese/abyss-eye-m5' } }).catch(() => []),
  validateSearch: cardSearchValidator(/^\d{3}$/),
  head: () => buildGemSetHead(data, config),
  component: AbyssEyePage,
})

function AbyssEyePage() {
  const search = Route.useSearch()
  const navigate = useNavigate()
  const navigateToCard = React.useCallback(
    (id: string | undefined) => navigate({ to: '/sets/japanese/abyss-eye-m5', search: (prev) => ({ ...prev, card: cardSearchValue(id) }), replace: true }),
    [navigate],
  )
  return <GemSetPage raw={raw} data={data} config={config} openCardId={openCardIdFromSearch(search)} navigateToCard={navigateToCard} />
}
