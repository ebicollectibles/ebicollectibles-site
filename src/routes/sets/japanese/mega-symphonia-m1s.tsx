import * as React from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { cardSearchValidator, cardSearchValue, openCardIdFromSearch } from '~/lib/gem-sets/card-search'
import rawData from '~/data/jp-mega-symphonia-m1s.json'
import { buildGemSetData } from '~/lib/gem-sets/buildSetData'
import { buildGemSetHead } from '~/lib/gem-sets/head'
import type { GemSetConfig, GemSetData } from '~/lib/gem-sets/types'
import { GemSetPage } from '~/components/gem-set/GemSetPage'
import { getBlogGuidesFor } from '~/server/blog-status'

// Japanese set page, listed on /sets/japanese and in the sitemap. Built on the shared Gem
// Set engine; this file only supplies the set's data and editorial config.
//
// Mega Symphonia (M1S), officially 拡張パック「メガシンフォニア」. Its cards,
// together with those of its sister set Mega Brave (M1L), were released in
// English as Mega Evolution. The full 92-card list, 001-063 main set plus 29
// secret rares, is from the official Japanese card database (product 945),
// and every image loads from pokemon-card.com. English card names are the
// official ones from Mega Evolution.

const raw: GemSetData = { ...(rawData as GemSetData) }
const data = buildGemSetData(raw)

const config: GemSetConfig = {
  routePath: '/sets/japanese/mega-symphonia-m1s',
  storageKey: 'jp-m1s-have',
  // Mega Gardevoir ex, the Pokémon on the pack, leads: its Special Art Rare
  // in the center, its gold Mega Ultra Rare beside it, with the Mega Latias
  // ex, Mega Kangaskhan ex and Wally's Compassion Special Art Rares around them.
  fanIds: ['088', '089', '087', '092', '091'],
  fanCaption: "The set's top chase cards",
  // Gardevoir pink and a soft green, after the set's Mega Gardevoir ex.
  glow1: 'rgb(200 50 140 / .30)',
  glow2: 'rgb(40 140 90 / .22)',
  region: { label: 'Japanese', path: '/sets/japanese', listName: 'Japanese Sets' },
  heroLede:
    'All 92 cards in Mega Symphonia (M1S), one of the two Japanese sets behind the English Mega Evolution. The 63-card main set has 56 Pokémon and 7 Trainer cards. Secret rares run from 064 to 092: Art Rares, Super Rares, Special Art Rares and a gold Mega Ultra Rare Mega Gardevoir ex. Tap any card for a closer look and its other printings.',
  pokemonFact: '56',
  rarityVersionLabelsOverride: {
    'Common (C)': '001–056 (mixed)',
    'Uncommon (U)': '002–063 (mixed)',
    'Rare (R)': '005–046 (mixed)',
    'Double Rare (RR)': '018–051 (mixed)',
    'Art Rare (AR)': '064–075',
    'Super Rare (SR)': '076–086',
    'Special Art Rare (SAR)': '087–091',
    'Mega Ultra Rare (MUR)': '092',
  },
  aboutParagraphs: [
    'Mega Symphonia, 拡張パック「メガシンフォニア」, is a Japanese Pokémon TCG expansion in the Mega Evolution series (ポケモンカードゲーム MEGA), released August 1, 2025, with set code M1S. It released on the same day as its sister set Mega Brave (M1L). Mega Gardevoir ex is on the pack. A booster pack has 5 cards.',
    "The set has 92 cards. The 63-card main set has 56 Pokémon, including 5 Double Rare ex (Mega Abomasnow ex, Mega Manectric ex, Mega Gardevoir ex, Mega Latias ex and Mega Kangaskhan ex), and 7 Trainer cards (Strange Timepiece, Mega Signal, Acerola's Mischief, Wally's Compassion, Forest of Vitality, Surfing Beach and Mystery Garden). The 29 secret rares are 12 Art Rares, 11 Super Rares (5 ex Pokémon and 6 Trainer cards), 5 Special Art Rares and one Mega Ultra Rare, a gold Mega Gardevoir ex.",
    "Mega Symphonia's cards were released in English as part of Mega Evolution, together with the cards from Mega Brave, so the English set is larger and its card numbers differ from the Japanese ones. This page lists the Japanese set as printed, with the official English card names.",
  ],
  faq: [
    { q: 'How many cards are in Mega Symphonia?', a: '92 cards: a 63-card main set (56 Pokémon and 7 Trainer cards) plus 29 secret rares (12 Art Rare, 11 Super Rare, 5 Special Art Rare and 1 Mega Ultra Rare).' },
    { q: 'What is the English version of Mega Symphonia?', a: 'Mega Evolution. It combines the cards from Mega Symphonia and its sister set Mega Brave, so it has more cards than the Japanese set and different card numbers.' },
    { q: 'What are the chase cards?', a: "Mega Gardevoir ex, the Pokémon on the pack, as the gold Mega Ultra Rare 092/063 and the Special Art Rare 087/063. The other Special Art Rares are Mega Latias ex, Mega Kangaskhan ex, Acerola's Mischief and Wally's Compassion." },
    { q: "What's Mega Symphonia's rarity scheme?", a: 'An 8-tier scheme: Common, Uncommon, Rare, Double Rare, Art Rare, Super Rare, Special Art Rare and Mega Ultra Rare, from most common to rarest.' },
    { q: 'How many cards are in a pack?', a: '5 cards per booster pack.' },
    { q: 'When did Mega Symphonia release?', a: 'August 1, 2025, in Japan, on the same day as Mega Brave.' },
    { q: 'What language are the cards in?', a: 'Japanese.' },
  ],
  metaTitle: 'Pokémon Mega Symphonia (M1S) Japanese Card List: All 92 Cards | EBI Collectibles',
  metaDescription:
    'All 92 cards in Mega Symphonia (メガシンフォニア, M1S), one of the two Japanese sets behind the English Mega Evolution, with Mega Gardevoir ex as a gold Mega Ultra Rare.',
  ogTitle: 'Pokémon Mega Symphonia (M1S) Japanese Card List: All 92 Cards',
  ogDescription:
    'All 92 cards in Mega Symphonia (メガシンフォニア, M1S), one of the two Japanese sets behind the English Mega Evolution. Browse by Pokémon and filter by rarity.',
}

export const Route = createFileRoute('/sets/japanese/mega-symphonia-m1s')({
  loader: () => getBlogGuidesFor({ data: { setPath: '/sets/japanese/mega-symphonia-m1s' } }).catch(() => []),
  validateSearch: cardSearchValidator(/^\d{3}$/),
  head: () => buildGemSetHead(data, config),
  component: MegaSymphoniaPage,
})

function MegaSymphoniaPage() {
  const search = Route.useSearch()
  const navigate = useNavigate()
  const navigateToCard = React.useCallback(
    (id: string | undefined) => navigate({ to: '/sets/japanese/mega-symphonia-m1s', search: (prev) => ({ ...prev, card: cardSearchValue(id) }), replace: true }),
    [navigate],
  )
  return <GemSetPage raw={raw} data={data} config={config} openCardId={openCardIdFromSearch(search)} navigateToCard={navigateToCard} />
}
