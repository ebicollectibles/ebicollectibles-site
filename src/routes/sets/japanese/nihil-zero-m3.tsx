import * as React from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { cardSearchValidator, cardSearchValue, openCardIdFromSearch } from '~/lib/gem-sets/card-search'
import rawData from '~/data/jp-nihil-zero-m3.json'
import { buildGemSetData } from '~/lib/gem-sets/buildSetData'
import { buildGemSetHead } from '~/lib/gem-sets/head'
import type { GemSetConfig, GemSetData } from '~/lib/gem-sets/types'
import { GemSetPage } from '~/components/gem-set/GemSetPage'
import { getBlogGuidesFor } from '~/server/blog-status'

// Japanese set page, listed on /sets/japanese and in the sitemap. Built on the shared Gem
// Set engine; this file only supplies the set's data and editorial config.
//
// Nihil Zero (M3), officially 拡張パック「ムニキスゼロ」 (Munikis Zero).
// "Nihil Zero" is the name most English-language card sites use; retail
// listings also use "Munikis Zero" and, after the English name of Mega
// Zygarde ex's attack ムニキスゼロ, "Nullifying Zero". Its cards were
// released in English as part of Perfect Order. The full 117-card list,
// 001-080 main set plus 37 secret rares, is from the official Japanese card
// database (product 952), and every image loads from pokemon-card.com.
// English card names are the official ones from Perfect Order.

const raw: GemSetData = { ...(rawData as GemSetData) }
const data = buildGemSetData(raw)

const config: GemSetConfig = {
  routePath: '/sets/japanese/nihil-zero-m3',
  storageKey: 'jp-m3-have',
  // Mega Zygarde ex, the Pokémon on the pack, leads: its Special Art Rare
  // in the center, its gold Mega Ultra Rare beside it, with the Mega Starmie
  // ex, Mega Clefable ex and Meowth ex Special Art Rares around them.
  fanIds: ['111', '112', '113', '117', '114'],
  fanCaption: "The set's top chase cards",
  // Zygarde green and a deep forest shade, after the set's Mega Zygarde ex.
  glow1: 'rgb(40 140 70 / .30)',
  glow2: 'rgb(20 70 50 / .25)',
  region: { label: 'Japanese', path: '/sets/japanese', listName: 'Japanese Sets' },
  heroLede:
    'All 117 cards in Nihil Zero (M3), the Japanese set behind the English Perfect Order. The 80-card main set has 66 Pokémon, 11 Trainer cards and 3 Special Energy cards. Secret rares run from 081 to 117: Art Rares, Super Rares, Special Art Rares and a gold Mega Ultra Rare Mega Zygarde ex. Tap any card for a closer look and its other printings.',
  pokemonFact: '66',
  rarityVersionLabelsOverride: {
    'Common (C)': '001–069 (mixed)',
    'Uncommon (U)': '003–077 (mixed)',
    'Rare (R)': '006–080 (mixed)',
    'Double Rare (RR)': '012–061 (mixed)',
    'Art Rare (AR)': '081–092',
    'Super Rare (SR)': '093–110',
    'Special Art Rare (SAR)': '111–116',
    'Mega Ultra Rare (MUR)': '117',
  },
  aboutParagraphs: [
    'Nihil Zero, 拡張パック「ムニキスゼロ」 (Munikis Zero), is a Japanese Pokémon TCG expansion in the Mega Evolution series (ポケモンカードゲーム MEGA), released January 23, 2026, with set code M3. The set is named after Mega Zygarde ex\'s attack ムニキスゼロ, called Nullifying Zero on the English card, and is known in English as Nihil Zero or Munikis Zero. Mega Zygarde ex is on the pack. A booster pack has 5 cards and a box has 30 packs.',
    "The set has 117 cards. The 80-card main set has 66 Pokémon, including 8 Double Rare ex (Decidueye ex, Salazzle ex, Mega Starmie ex, Mega Clefable ex, Mega Zygarde ex, Yveltal ex, Mega Skarmory ex and Meowth ex), 11 Trainer cards and 3 Special Energy cards (Growing Grass Energy, Telepathic Psychic Energy and Rocky Fighting Energy). The 37 secret rares are 12 Art Rares, 18 Super Rares (8 ex Pokémon and 10 Trainer cards), 6 Special Art Rares and one Mega Ultra Rare, a gold Mega Zygarde ex.",
    "Nihil Zero's cards were released in English as part of Perfect Order, which is larger and numbers its cards differently from the Japanese set. This page lists the Japanese set as printed, with the official English card names.",
  ],
  faq: [
    { q: 'How many cards are in Nihil Zero?', a: '117 cards: an 80-card main set (66 Pokémon, 11 Trainer cards and 3 Special Energy cards) plus 37 secret rares (12 Art Rare, 18 Super Rare, 6 Special Art Rare and 1 Mega Ultra Rare).' },
    { q: 'Is it called Nihil Zero, Munikis Zero or Nullifying Zero?', a: 'All three refer to the same set. The official Japanese name is ムニキスゼロ (Munikis Zero), taken from Mega Zygarde ex\'s attack of the same name, which is called Nullifying Zero on the English card. Nihil Zero is the English name most often used for the Japanese set. There is no official English name for the Japanese set itself; its cards were released in English in Perfect Order.' },
    { q: 'What is the English version of Nihil Zero?', a: 'Perfect Order. It has more cards than the Japanese set and different card numbers.' },
    { q: 'What are the chase cards?', a: "Mega Zygarde ex, the Pokémon on the pack, as the gold Mega Ultra Rare 117/080 and the Special Art Rare 113/080. The other Special Art Rares are Mega Starmie ex, Mega Clefable ex, Meowth ex, Rosa's Encouragement and Jacinthe." },
    { q: "What's Nihil Zero's rarity scheme?", a: 'An 8-tier scheme: Common, Uncommon, Rare, Double Rare, Art Rare, Super Rare, Special Art Rare and Mega Ultra Rare, from most common to rarest.' },
    { q: 'How many cards are in a pack?', a: '5 cards per booster pack, and 30 packs per box.' },
    { q: 'When did Nihil Zero release?', a: 'January 23, 2026, in Japan.' },
    { q: 'What language are the cards in?', a: 'Japanese.' },
  ],
  metaTitle: 'Pokémon Nihil Zero (Munikis Zero, M3) Japanese Card List: All 117 Cards | EBI Collectibles',
  metaDescription:
    'All 117 cards in Nihil Zero (ムニキスゼロ, Munikis Zero, also listed as Nullifying Zero, M3), the Japanese set behind the English Perfect Order, with Mega Zygarde ex as a gold Mega Ultra Rare.',
  ogTitle: 'Pokémon Nihil Zero (Munikis Zero, M3) Japanese Card List: All 117 Cards',
  ogDescription:
    'All 117 cards in Nihil Zero (ムニキスゼロ, Munikis Zero, M3), the Japanese set behind the English Perfect Order. Browse by Pokémon and filter by rarity.',
}

export const Route = createFileRoute('/sets/japanese/nihil-zero-m3')({
  loader: () => getBlogGuidesFor({ data: { setPath: '/sets/japanese/nihil-zero-m3' } }).catch(() => []),
  validateSearch: cardSearchValidator(/^\d{3}$/),
  head: () => buildGemSetHead(data, config),
  component: NihilZeroPage,
})

function NihilZeroPage() {
  const search = Route.useSearch()
  const navigate = useNavigate()
  const navigateToCard = React.useCallback(
    (id: string | undefined) => navigate({ to: '/sets/japanese/nihil-zero-m3', search: (prev) => ({ ...prev, card: cardSearchValue(id) }), replace: true }),
    [navigate],
  )
  return <GemSetPage raw={raw} data={data} config={config} openCardId={openCardIdFromSearch(search)} navigateToCard={navigateToCard} />
}
