import * as React from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { cardSearchValidator, cardSearchValue, openCardIdFromSearch } from '~/lib/gem-sets/card-search'
import rawData from '~/data/jp-mega-brave-m1l.json'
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
// Mega Brave (M1L), officially 拡張パック「メガブレイブ」. Its cards, together
// with those of its sister set Mega Symphonia (M1S), were released in English
// as Mega Evolution. The full 92-card list, 001-063 main set plus 29 secret
// rares, is from the official Japanese card database (product 944), and every
// image loads from pokemon-card.com. English card names are the official ones
// from Mega Evolution.

const raw: GemSetData = { ...(rawData as GemSetData) }
const data = buildGemSetData(raw)

const config: GemSetConfig = {
  routePath: '/sets/japanese/mega-brave-m1l',
  storageKey: 'jp-m1l-have',
  // Mega Lucario ex, the set's Mega Ultra Rare, leads: its Special Art Rare
  // in the center, its gold Mega Ultra Rare beside it, with the Mega Venusaur
  // ex, Mega Absol ex and Lillie's Determination Special Art Rares around them.
  fanIds: ['087', '089', '088', '092', '091'],
  fanCaption: "The set's top chase cards",
  // Lucario blue and a warm red, after the set's Mega Lucario ex.
  glow1: 'rgb(50 90 170 / .30)',
  glow2: 'rgb(170 60 40 / .22)',
  region: { label: 'Japanese', path: '/sets/japanese', listName: 'Japanese Sets' },
  noindex: true,
  heroLede:
    'All 92 cards in Mega Brave (M1L), one of the two Japanese sets behind the English Mega Evolution. The 63-card main set has 56 Pokémon and 7 Trainer cards. Secret rares run from 064 to 092: Art Rares, Super Rares, Special Art Rares and a gold Mega Ultra Rare Mega Lucario ex. Tap any card for a closer look and its other printings.',
  pokemonFact: '56',
  rarityVersionLabelsOverride: {
    'Common (C)': '001–055 (mixed)',
    'Uncommon (U)': '005–063 (mixed)',
    'Rare (R)': '017–047 (mixed)',
    'Double Rare (RR)': '003–046 (mixed)',
    'Art Rare (AR)': '064–075',
    'Super Rare (SR)': '076–086',
    'Special Art Rare (SAR)': '087–091',
    'Mega Ultra Rare (MUR)': '092',
  },
  aboutParagraphs: [
    'Mega Brave, 拡張パック「メガブレイブ」, is a Japanese Pokémon TCG expansion in the Mega Evolution series (ポケモンカードゲーム MEGA), released August 1, 2025, with set code M1L. It released on the same day as its sister set Mega Symphonia (M1S). A booster pack has 5 cards.',
    "The set has 92 cards. The 63-card main set has 56 Pokémon, including 5 Double Rare ex (Mega Venusaur ex, Mega Camerupt ex, Mega Lucario ex, Mega Absol ex and Mega Mawile ex), and 7 Trainer cards (Iron Defender, Premium Power Pro, Fighting Gong, Repel, Lt. Surge's Bargain, Lillie's Determination and Risky Ruins). The 29 secret rares are 12 Art Rares, 11 Super Rares (5 ex Pokémon and 6 Trainer cards), 5 Special Art Rares and one Mega Ultra Rare, a gold Mega Lucario ex.",
    "Mega Brave's cards were released in English as part of Mega Evolution, together with the cards from Mega Symphonia, so the English set is larger and its card numbers differ from the Japanese ones. This page lists the Japanese set as printed, with the official English card names.",
  ],
  faq: [
    { q: 'How many cards are in Mega Brave?', a: '92 cards: a 63-card main set (56 Pokémon and 7 Trainer cards) plus 29 secret rares (12 Art Rare, 11 Super Rare, 5 Special Art Rare and 1 Mega Ultra Rare).' },
    { q: 'What is the English version of Mega Brave?', a: 'Mega Evolution. It combines the cards from Mega Brave and its sister set Mega Symphonia, so it has more cards than the Japanese set and different card numbers.' },
    { q: 'What are the chase cards?', a: "Mega Lucario ex as the gold Mega Ultra Rare 092/063 and the Special Art Rare 088/063. The other Special Art Rares are Mega Venusaur ex, Mega Absol ex, Lt. Surge's Bargain and Lillie's Determination." },
    { q: "What's Mega Brave's rarity scheme?", a: 'An 8-tier scheme: Common, Uncommon, Rare, Double Rare, Art Rare, Super Rare, Special Art Rare and Mega Ultra Rare, from most common to rarest.' },
    { q: 'How many cards are in a pack?', a: '5 cards per booster pack.' },
    { q: 'When did Mega Brave release?', a: 'August 1, 2025, in Japan, on the same day as Mega Symphonia.' },
    { q: 'What language are the cards in?', a: 'Japanese.' },
  ],
  metaTitle: 'Pokémon Mega Brave (M1L) Japanese Card List: All 92 Cards | EBI Collectibles',
  metaDescription:
    'All 92 cards in Mega Brave (メガブレイブ, M1L), one of the two Japanese sets behind the English Mega Evolution, with Mega Lucario ex as a gold Mega Ultra Rare.',
  ogTitle: 'Pokémon Mega Brave (M1L) Japanese Card List: All 92 Cards',
  ogDescription:
    'All 92 cards in Mega Brave (メガブレイブ, M1L), one of the two Japanese sets behind the English Mega Evolution. Browse by Pokémon and filter by rarity.',
}

export const Route = createFileRoute('/sets/japanese/mega-brave-m1l')({
  loader: () => getBlogGuidesFor({ data: { setPath: '/sets/japanese/mega-brave-m1l' } }).catch(() => []),
  validateSearch: cardSearchValidator(/^\d{3}$/),
  head: () => buildGemSetHead(data, config),
  component: MegaBravePage,
})

function MegaBravePage() {
  const search = Route.useSearch()
  const navigate = useNavigate()
  const navigateToCard = React.useCallback(
    (id: string | undefined) => navigate({ to: '/sets/japanese/mega-brave-m1l', search: (prev) => ({ ...prev, card: cardSearchValue(id) }), replace: true }),
    [navigate],
  )
  return <GemSetPage raw={raw} data={data} config={config} openCardId={openCardIdFromSearch(search)} navigateToCard={navigateToCard} />
}
