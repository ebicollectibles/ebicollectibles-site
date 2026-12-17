import * as React from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { cardSearchValidator, cardSearchValue, openCardIdFromSearch } from '~/lib/gem-sets/card-search'
import rawData from '~/data/jp-mega-dream-ex-m2a.json'
import { buildGemSetData } from '~/lib/gem-sets/buildSetData'
import { buildGemSetHead } from '~/lib/gem-sets/head'
import type { GemSetConfig, GemSetData, RawCard } from '~/lib/gem-sets/types'
import { GemSetPage } from '~/components/gem-set/GemSetPage'
import { getBlogGuidesFor } from '~/server/blog-status'

// Japanese set page, listed on /sets/japanese and in the sitemap. Built on the shared Gem
// Set engine; this file only supplies the set's data and editorial config.
//
// MEGA Dream ex (M2a), officially ハイクラスパック「MEGAドリームex」, a
// high-class pack. The full 250-card list, 001-193 main set plus 57 secret
// rares, is from the official Japanese card database (product 950), and
// every image loads from pokemon-card.com. English card names are the
// official English ones (most from Ascended Heroes; reprints keep their
// earlier official English names).
//
// Like the Japanese 30th CELEBRATION (M6a), the main set prints no rarity
// letter on most cards: the official database rates only the 27 Double
// Rare ex among 001-193. The other 166 main-set cards are shown as "No
// Rarity Mark" rather than given a Common or Rare they do not have. The
// set introduced the Mega Attack Rare (MA), 223-232.

const sourced = rawData as GemSetData

function normalizeRarity(c: RawCard): string {
  return c.rarity ?? 'No Rarity Mark'
}

const raw: GemSetData = {
  ...sourced,
  // The unrated main-set block first, then the printed tiers from most
  // common to rarest, so Mega Ultra Rare stays the top tier.
  rarityOrder: ['No Rarity Mark', ...sourced.rarityOrder],
  cards: sourced.cards.map((c) => ({ ...c, rarity: normalizeRarity(c) })),
}
const data = buildGemSetData(raw)

const config: GemSetConfig = {
  routePath: '/sets/japanese/mega-dream-ex-m2a',
  storageKey: 'jp-m2a-have',
  // Mega Dragonite ex, the Pokémon on the pack, leads: its Special Art Rare
  // in the center, its gold Mega Ultra Rare beside it, with the Team
  // Rocket's Mewtwo ex, Mega Gengar ex and Pikachu ex Special Art Rares
  // around them.
  fanIds: ['237', '240', '246', '250', '234'],
  fanCaption: "The set's top chase cards",
  // Dragonite gold and the pack's lime green.
  glow1: 'rgb(220 180 40 / .30)',
  glow2: 'rgb(120 160 40 / .22)',
  region: { label: 'Japanese', path: '/sets/japanese', listName: 'Japanese Sets' },
  heroLede:
    'All 250 cards in MEGA Dream ex (M2a), the Japanese high-class pack of the Mega Evolution series. The 193-card main set has 145 Pokémon, 45 Trainer cards and 3 Special Energy. Secret rares run from 194 to 250: Art Rares, Super Rares, the first Mega Attack Rares, Special Art Rares and a gold Mega Ultra Rare Mega Dragonite ex. Tap any card for a closer look and its other printings.',
  pokemonFact: '145',
  rarityVersionLabelsOverride: {
    'No Rarity Mark': '001–193 (mixed)',
    'Double Rare (RR)': '003–145 (mixed)',
    'Art Rare (AR)': '194–213',
    'Super Rare (SR)': '214–222',
    'Mega Attack Rare (MA)': '223–232',
    'Special Art Rare (SAR)': '233–249',
    'Mega Ultra Rare (MUR)': '250',
  },
  aboutParagraphs: [
    'MEGA Dream ex, ハイクラスパック「MEGAドリームex」, is a Japanese Pokémon TCG high-class pack in the Mega Evolution series (ポケモンカードゲーム MEGA), released November 28, 2025, with set code M2a. Mega Dragonite ex is on the pack. A pack has 10 cards, and every pack has at least one Pokémon ex or Mega Evolution ex. Alongside new Mega Evolution ex cards, it reprints strong cards that have done well at events.',
    "The set has 250 cards. The 193-card main set has 145 Pokémon, including 27 Double Rare ex such as Mega Dragonite ex, Mega Froslass ex, Mega Eelektross ex, Mega Gardevoir ex, Mega Lucario ex, Mega Hawlucha ex, Mega Scrafty ex, Team Rocket's Mewtwo ex and Pikachu ex, 45 Trainer cards and 3 Special Energy (Ignition Energy, Prism Energy and Team Rocket's Energy). In the main set, the official card database gives a rarity only to the 27 Double Rare ex; the other 166 main-set cards have no rarity, so they are listed here as No Rarity Mark.",
    "The 57 secret rares are 20 Art Rares, 9 Super Rare Trainer cards, 10 Mega Attack Rares (a rarity that debuted in this set, one for each of 10 Mega Evolution ex), 17 Special Art Rares (14 Pokémon ex and 3 Supporters) and one Mega Ultra Rare, a gold Mega Dragonite ex. Many of its cards were released in English in Ascended Heroes, which numbers its cards differently. This page lists the Japanese set as printed, with the official English card names.",
  ],
  faq: [
    { q: 'How many cards are in MEGA Dream ex?', a: '250 cards: a 193-card main set (145 Pokémon, 45 Trainer cards and 3 Special Energy) plus 57 secret rares (20 Art Rare, 9 Super Rare, 10 Mega Attack Rare, 17 Special Art Rare and 1 Mega Ultra Rare).' },
    { q: 'What is a Mega Attack Rare (MA)?', a: 'A rarity that debuted in MEGA Dream ex, numbered 223 to 232. There is one for each of 10 Mega Evolution ex: Mega Charizard X ex, Mega Froslass ex, Mega Eelektross ex, Mega Gardevoir ex, Mega Diancie ex, Mega Lucario ex, Mega Hawlucha ex, Mega Gengar ex, Mega Scrafty ex and Mega Dragonite ex.' },
    { q: 'What are the chase cards?', a: "Mega Dragonite ex, the Pokémon on the pack, as the gold Mega Ultra Rare 250/193, the Special Art Rare 246/193 and the Mega Attack Rare 232/193. Among the 17 Special Art Rares are Team Rocket's Mewtwo ex, Mega Gengar ex, Pikachu ex, Iono's Bellibolt ex, N's Zoroark ex and Marnie's Grimmsnarl ex." },
    { q: "What's MEGA Dream ex's rarity scheme?", a: 'The rated tiers are Double Rare, Art Rare, Super Rare, Mega Attack Rare, Special Art Rare and Mega Ultra Rare, from most common to rarest. The other 166 main-set cards have no rarity.' },
    { q: 'How many cards are in a pack?', a: '10 cards per pack, with at least one Pokémon ex or Mega Evolution ex in every pack.' },
    { q: 'What is the English version of MEGA Dream ex?', a: 'Many of its cards were released in English in Ascended Heroes, which has its own card list and numbering.' },
    { q: 'When did MEGA Dream ex release?', a: 'November 28, 2025, in Japan.' },
    { q: 'What language are the cards in?', a: 'Japanese.' },
  ],
  metaTitle: 'Pokémon MEGA Dream ex (M2a) Japanese Card List: All 250 Cards | EBI Collectibles',
  metaDescription:
    'All 250 cards in MEGA Dream ex (MEGAドリームex, M2a), the Japanese high-class pack with the first Mega Attack Rares and Mega Dragonite ex as a gold Mega Ultra Rare.',
  ogTitle: 'Pokémon MEGA Dream ex (M2a) Japanese Card List: All 250 Cards',
  ogDescription:
    'All 250 cards in MEGA Dream ex (MEGAドリームex, M2a), the Japanese high-class pack of the Mega Evolution series. Browse by Pokémon and filter by rarity.',
}

export const Route = createFileRoute('/sets/japanese/mega-dream-ex-m2a')({
  loader: () => getBlogGuidesFor({ data: { setPath: '/sets/japanese/mega-dream-ex-m2a' } }).catch(() => []),
  validateSearch: cardSearchValidator(/^\d{3}$/),
  head: () => buildGemSetHead(data, config),
  component: MegaDreamExPage,
})

function MegaDreamExPage() {
  const search = Route.useSearch()
  const navigate = useNavigate()
  const navigateToCard = React.useCallback(
    (id: string | undefined) => navigate({ to: '/sets/japanese/mega-dream-ex-m2a', search: (prev) => ({ ...prev, card: cardSearchValue(id) }), replace: true }),
    [navigate],
  )
  return <GemSetPage raw={raw} data={data} config={config} openCardId={openCardIdFromSearch(search)} navigateToCard={navigateToCard} />
}
