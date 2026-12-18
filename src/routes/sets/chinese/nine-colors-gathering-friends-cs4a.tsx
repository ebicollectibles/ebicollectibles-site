import * as React from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { getBlogGuidesFor } from '~/server/blog-status'
import { cardSearchValidator, cardSearchValue, openCardIdFromSearch } from '~/lib/gem-sets/card-search'
import rawData from '~/data/swsh-cs4a.json'
import { buildGemSetData } from '~/lib/gem-sets/buildSetData'
import { buildGemSetHead } from '~/lib/gem-sets/head'
import type { GemSetConfig, GemSetData } from '~/lib/gem-sets/types'
import { GemSetPage } from '~/components/gem-set/GemSetPage'

// HIDDEN DRAFT. Simplified Chinese Sword & Shield set list, reachable by
// direct URL only: noindex, not in the sets index, not in the sitemap.
// Card list, numbers and rarities: the official Pokémon China card
// database (mirrored by duanxr/PTCG-CHS-Datasets), checked card by card
// against Bulbapedia; the rarity disagreements were settled by the rarity
// mark printed on the card. English names: Bulbapedia, with Pokémon
// names cross-checked against PokeAPI. Card images: the official 300x419
// scans from that mirror, hosted on R2, for development review only (the
// mirror's licence is non-commercial; settle images before going public).

const raw: GemSetData = { ...(rawData as GemSetData) }
const data = buildGemSetData(raw)

const config: GemSetConfig = {
  "routePath": "/sets/chinese/nine-colors-gathering-friends-cs4a",
  "storageKey": "swsh-cs4a-have",
  "fanIds": [
    "184",
    "182",
    "181",
    "183",
    "165"
  ],
  "fanCaption": "The set's top chase cards",
  "glow1": "rgb(70 100 170 / .30)",
  "glow2": "rgb(150 60 80 / .22)",
  "heroLede": "All 184 cards in Nine Colors Gathering: Friends (CS4aC), a Simplified Chinese Sword & Shield set led by Umbreon VMAX. The main set runs 001 to 132, and 52 secret cards run above it, up to the Ultra Rares. Tap any card for a closer look.",
  "pokemonFact": "117",
  "rarityVersionLabelsOverride": {
    "Common (C)": "001–129 (mixed)",
    "Uncommon (U)": "004–132 (mixed)",
    "Rare (R)": "003–117 (mixed)",
    "Double Rare (RR)": "008–106 (mixed)",
    "Triple Rare (RRR)": "009–107 (mixed)",
    "Super Rare (SR)": "133–159",
    "Character Super Rare (CSR)": "160–164",
    "Hyper Rare (HR)": "165–180",
    "Ultra Rare (UR)": "181–184"
  },
  "aboutParagraphs": [
    "Nine Colors Gathering: Friends (九彩汇聚 朋, set code CS4aC, printed as CS4a) is an official Simplified Chinese Pokémon TCG set from the Sword & Shield series, released in mainland China on March 1, 2024. Main expansions came in 25-card packs (6 per box) and 5-card packs sold singly, not by the box.",
    "It has 184 cards: 132 in the main set (117 Pokémon, the rest Trainers and Energy) and 52 secret cards numbered above /132. The rarities are Common, Uncommon, Rare, Double Rare, Triple Rare, Super Rare, Character Super Rare, Hyper Rare and Ultra Rare. Most of its cards were first printed in the Japanese Sword & Shield sets Eevee Heroes (S6a), Skyscraping Perfection (S7D), Fusion Arts (S8) and Blue Sky Stream (S7R).",
    "Nine Colors Gathering: Friends is the English translation English-language collectors use; the set has no official English name. Card names here are the English names of the same cards."
  ],
  "faq": [
    {
      "q": "How many cards are in Nine Colors Gathering: Friends?",
      "a": "184 cards: 132 in the main set plus 52 secret cards numbered above /132."
    },
    {
      "q": "What are the chase cards in Nine Colors Gathering: Friends?",
      "a": "The lead chase card is Umbreon VMAX 173/132, a Hyper Rare. Umbreon VMAX, Sylveon VMAX, Leafeon VMAX and Glaceon VMAX each have two Hyper Rares, a rainbow and an alternate art, and Umbreon and Sylveon also have Character Super Rares."
    },
    {
      "q": "What rarities are in Nine Colors Gathering: Friends?",
      "a": "9 rarities, from most common to rarest: Common, Uncommon, Rare, Double Rare, Triple Rare, Super Rare, Character Super Rare, Hyper Rare and Ultra Rare."
    },
    {
      "q": "How were Nine Colors Gathering: Friends packs sold?",
      "a": "25-card pack: 5 holos per pack, 6 packs per box. 5-card pack: 1 holo per pack, sold singly, not by the box."
    },
    {
      "q": "Where do the Nine Colors Gathering: Friends cards come from?",
      "a": "Most of its cards were first printed in the Japanese Sword & Shield sets Eevee Heroes (S6a), Skyscraping Perfection (S7D), Fusion Arts (S8) and Blue Sky Stream (S7R)."
    },
    {
      "q": "When did Nine Colors Gathering: Friends release?",
      "a": "March 1, 2024, in mainland China."
    },
    {
      "q": "What language are the cards in?",
      "a": "Simplified Chinese."
    }
  ],
  "metaTitle": "Pokémon Nine Colors Gathering: Friends (CS4aC) Card List: All 184 Cards | EBI Collectibles",
  "metaDescription": "All 184 cards in Pokémon Nine Colors Gathering: Friends (CS4aC), a Simplified Chinese Sword & Shield set led by Umbreon VMAX: every rarity and secret card.",
  "ogTitle": "Pokémon Nine Colors Gathering: Friends (CS4aC) Card List: All 184 Cards",
  "ogDescription": "All 184 cards in Pokémon Nine Colors Gathering: Friends (CS4aC), a Simplified Chinese Sword & Shield set led by Umbreon VMAX: every rarity and secret card.",
  "noindex": true
}


export const Route = createFileRoute('/sets/chinese/nine-colors-gathering-friends-cs4a')({
  loader: () => getBlogGuidesFor({ data: { setPath: '/sets/chinese/nine-colors-gathering-friends-cs4a' } }).catch(() => []),
  validateSearch: cardSearchValidator(/^\d{3}$/),
  head: () => buildGemSetHead(data, config),
  component: NineColorsGatheringFriendsCs4APage,
})

function NineColorsGatheringFriendsCs4APage() {
  const search = Route.useSearch()
  const navigate = useNavigate()
  const navigateToCard = React.useCallback(
    (id: string | undefined) => navigate({ to: '/sets/chinese/nine-colors-gathering-friends-cs4a', search: (prev) => ({ ...prev, card: cardSearchValue(id) }), replace: true }),
    [navigate],
  )
  return <GemSetPage raw={raw} data={data} config={config} openCardId={openCardIdFromSearch(search)} navigateToCard={navigateToCard} />
}
