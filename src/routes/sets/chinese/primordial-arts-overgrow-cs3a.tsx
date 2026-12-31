import * as React from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { getBlogGuidesFor } from '~/server/blog-status'
import { cardSearchValidator, cardSearchValue, openCardIdFromSearch } from '~/lib/gem-sets/card-search'
import rawData from '~/data/swsh-cs3a.json'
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
  "routePath": "/sets/chinese/primordial-arts-overgrow-cs3a",
  "storageKey": "swsh-cs3a-have",
  "fanIds": [
    "180",
    "178",
    "177",
    "179",
    "181"
  ],
  "fanCaption": "The set's top chase cards",
  "glow1": "rgb(70 100 170 / .30)",
  "glow2": "rgb(150 60 80 / .22)",
  "heroLede": "All 184 cards in Primordial Arts: Overgrow (CS3aC), a Simplified Chinese Sword & Shield set led by Venusaur VMAX. The main set runs 001 to 125, and 59 secret cards run above it, up to the Ultra Rares. Tap any card for a closer look.",
  "pokemonFact": "105",
  "rarityVersionLabelsOverride": {
    "Common (C)": "003–104 (mixed)",
    "Uncommon (U)": "005–125 (mixed)",
    "Rare (R)": "017–096 (mixed)",
    "Double Rare (RR)": "001–101 (mixed)",
    "Triple Rare (RRR)": "002–102 (mixed)",
    "Character Rare (CHR)": "126–129",
    "Super Rare (SR)": "130–154",
    "Character Super Rare (CSR)": "155–160",
    "Hyper Rare (HR)": "161–176",
    "Ultra Rare (UR)": "177–184"
  },
  "aboutParagraphs": [
    "Primordial Arts: Overgrow (洪荒演武 茂, set code CS3aC, printed as CS3a) is an official Simplified Chinese Pokémon TCG set from the Sword & Shield series, released in mainland China on November 17, 2023. Main expansions came in 25-card packs (6 per box) and 5-card packs sold singly, not by the box.",
    "It has 184 cards: 125 in the main set (105 Pokémon, the rest Trainers and Energy) and 59 secret cards numbered above /125. The rarities are Common, Uncommon, Rare, Double Rare, Triple Rare, Character Rare, Super Rare, Character Super Rare, Hyper Rare and Ultra Rare. Most of its cards were first printed in the Japanese Sword & Shield sets Single Strike Master (S5I), Jet-Black Spirit (S6K), Silver Lance (S6H) and Peerless Fighters (S5a).",
    "Primordial Arts: Overgrow is the English translation English-language collectors use; the set has no official English name. Card names here are the English names of the same cards."
  ],
  "faq": [
    {
      "q": "How many cards are in Primordial Arts: Overgrow?",
      "a": "184 cards: 125 in the main set plus 59 secret cards numbered above /125."
    },
    {
      "q": "What are the chase cards in Primordial Arts: Overgrow?",
      "a": "The lead chase card is Venusaur VMAX 161/125, a Hyper Rare. Venusaur, the Pokémon on the pack, prints at four rarities, and its Super Rare and Hyper Rare use art that English printed only as regular promos or not at all. Single Strike Urshifu and Shadow Rider Calyrex each have Character Super Rares and two Hyper Rares, a rainbow and an alternate art."
    },
    {
      "q": "What rarities are in Primordial Arts: Overgrow?",
      "a": "10 rarities, from most common to rarest: Common, Uncommon, Rare, Double Rare, Triple Rare, Character Rare, Super Rare, Character Super Rare, Hyper Rare and Ultra Rare."
    },
    {
      "q": "How were Primordial Arts: Overgrow packs sold?",
      "a": "25-card pack: 5 holos per pack, 6 packs per box. 5-card pack: 1 holo per pack, sold singly, not by the box."
    },
    {
      "q": "Where do the Primordial Arts: Overgrow cards come from?",
      "a": "Most of its cards were first printed in the Japanese Sword & Shield sets Single Strike Master (S5I), Jet-Black Spirit (S6K), Silver Lance (S6H) and Peerless Fighters (S5a)."
    },
    {
      "q": "When did Primordial Arts: Overgrow release?",
      "a": "November 17, 2023, in mainland China."
    },
    {
      "q": "What language are the cards in?",
      "a": "Simplified Chinese."
    }
  ],
  "metaTitle": "Pokémon Primordial Arts: Overgrow (CS3aC) Card List: All 184 Cards | EBI Collectibles",
  "metaDescription": "All 184 cards in Pokémon Primordial Arts: Overgrow (CS3aC), a Simplified Chinese Sword & Shield set led by Venusaur VMAX: every rarity and secret card.",
  "ogTitle": "Pokémon Primordial Arts: Overgrow (CS3aC) Card List: All 184 Cards",
  "ogDescription": "All 184 cards in Pokémon Primordial Arts: Overgrow (CS3aC), a Simplified Chinese Sword & Shield set led by Venusaur VMAX: every rarity and secret card.",
  "noindex": true
}


export const Route = createFileRoute('/sets/chinese/primordial-arts-overgrow-cs3a')({
  loader: () => getBlogGuidesFor({ data: { setPath: '/sets/chinese/primordial-arts-overgrow-cs3a' } }).catch(() => []),
  validateSearch: cardSearchValidator(/^\d{3}$/),
  head: () => buildGemSetHead(data, config),
  component: PrimordialArtsOvergrowCs3APage,
})

function PrimordialArtsOvergrowCs3APage() {
  const search = Route.useSearch()
  const navigate = useNavigate()
  const navigateToCard = React.useCallback(
    (id: string | undefined) => navigate({ to: '/sets/chinese/primordial-arts-overgrow-cs3a', search: (prev) => ({ ...prev, card: cardSearchValue(id) }), replace: true }),
    [navigate],
  )
  return <GemSetPage raw={raw} data={data} config={config} openCardId={openCardIdFromSearch(search)} navigateToCard={navigateToCard} />
}
