import * as React from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { getBlogGuidesFor } from '~/server/blog-status'
import { cardSearchValidator, cardSearchValue, openCardIdFromSearch } from '~/lib/gem-sets/card-search'
import rawData from '~/data/swsh-cs4b.json'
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
  "routePath": "/sets/chinese/nine-colors-gathering-origin-cs4b",
  "storageKey": "swsh-cs4b-have",
  "fanIds": [
    "176",
    "174",
    "173",
    "175",
    "177"
  ],
  "fanCaption": "The set's top chase cards",
  "glow1": "rgb(70 100 170 / .30)",
  "glow2": "rgb(150 60 80 / .22)",
  "heroLede": "All 177 cards in Nine Colors Gathering: Origin (CS4bC), a Simplified Chinese Sword & Shield set led by Mew VMAX. The main set runs 001 to 132, and 45 secret cards run above it, up to the Ultra Rares. Tap any card for a closer look.",
  "pokemonFact": "115",
  "rarityVersionLabelsOverride": {
    "Common (C)": "001–125 (mixed)",
    "Uncommon (U)": "006–132 (mixed)",
    "Rare (R)": "003–096 (mixed)",
    "Double Rare (RR)": "009–112 (mixed)",
    "Triple Rare (RRR)": "010–113 (mixed)",
    "Super Rare (SR)": "133–155",
    "Character Super Rare (CSR)": "156",
    "Hyper Rare (HR)": "157–172",
    "Ultra Rare (UR)": "173–177"
  },
  "aboutParagraphs": [
    "Nine Colors Gathering: Origin (九彩汇聚 源, set code CS4bC, printed as CS4b) is an official Simplified Chinese Pokémon TCG set from the Sword & Shield series, released in mainland China on March 1, 2024. Main expansions came in 25-card packs (6 per box) and 5-card packs sold singly, not by the box.",
    "It has 177 cards: 132 in the main set (115 Pokémon, the rest Trainers and Energy) and 45 secret cards numbered above /132. The rarities are Common, Uncommon, Rare, Double Rare, Triple Rare, Super Rare, Character Super Rare, Hyper Rare and Ultra Rare. Most of its cards were first printed in the Japanese Sword & Shield sets Fusion Arts (S8), Blue Sky Stream (S7R), Skyscraping Perfection (S7D) and Eevee Heroes (S6a).",
    "Nine Colors Gathering: Origin is the English translation English-language collectors use; the set has no official English name. Card names here are the English names of the same cards."
  ],
  "faq": [
    {
      "q": "How many cards are in Nine Colors Gathering: Origin?",
      "a": "177 cards: 132 in the main set plus 45 secret cards numbered above /132."
    },
    {
      "q": "What are the chase cards in Nine Colors Gathering: Origin?",
      "a": "The lead chase card is Mew VMAX 162/132, a Hyper Rare. Mew VMAX and Rayquaza VMAX each have two Hyper Rares, a rainbow and an alternate art. Mew V and Genesect V each have two Super Rares, and Rayquaza VMAX also has a Character Super Rare."
    },
    {
      "q": "What rarities are in Nine Colors Gathering: Origin?",
      "a": "9 rarities, from most common to rarest: Common, Uncommon, Rare, Double Rare, Triple Rare, Super Rare, Character Super Rare, Hyper Rare and Ultra Rare."
    },
    {
      "q": "How were Nine Colors Gathering: Origin packs sold?",
      "a": "25-card pack: 5 holos per pack, 6 packs per box. 5-card pack: 1 holo per pack, sold singly, not by the box."
    },
    {
      "q": "Where do the Nine Colors Gathering: Origin cards come from?",
      "a": "Most of its cards were first printed in the Japanese Sword & Shield sets Fusion Arts (S8), Blue Sky Stream (S7R), Skyscraping Perfection (S7D) and Eevee Heroes (S6a)."
    },
    {
      "q": "When did Nine Colors Gathering: Origin release?",
      "a": "March 1, 2024, in mainland China."
    },
    {
      "q": "What language are the cards in?",
      "a": "Simplified Chinese."
    }
  ],
  "metaTitle": "Pokémon Nine Colors Gathering: Origin (CS4bC) Card List: All 177 Cards | EBI Collectibles",
  "metaDescription": "All 177 cards in Pokémon Nine Colors Gathering: Origin (CS4bC), a Simplified Chinese Sword & Shield set led by Mew VMAX: every rarity and secret card.",
  "ogTitle": "Pokémon Nine Colors Gathering: Origin (CS4bC) Card List: All 177 Cards",
  "ogDescription": "All 177 cards in Pokémon Nine Colors Gathering: Origin (CS4bC), a Simplified Chinese Sword & Shield set led by Mew VMAX: every rarity and secret card.",
  "noindex": true
}


export const Route = createFileRoute('/sets/chinese/nine-colors-gathering-origin-cs4b')({
  loader: () => getBlogGuidesFor({ data: { setPath: '/sets/chinese/nine-colors-gathering-origin-cs4b' } }).catch(() => []),
  validateSearch: cardSearchValidator(/^\d{3}$/),
  head: () => buildGemSetHead(data, config),
  component: NineColorsGatheringOriginCs4BPage,
})

function NineColorsGatheringOriginCs4BPage() {
  const search = Route.useSearch()
  const navigate = useNavigate()
  const navigateToCard = React.useCallback(
    (id: string | undefined) => navigate({ to: '/sets/chinese/nine-colors-gathering-origin-cs4b', search: (prev) => ({ ...prev, card: cardSearchValue(id) }), replace: true }),
    [navigate],
  )
  return <GemSetPage raw={raw} data={data} config={config} openCardId={openCardIdFromSearch(search)} navigateToCard={navigateToCard} />
}
