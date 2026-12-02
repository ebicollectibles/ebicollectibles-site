import * as React from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { getBlogGuidesFor } from '~/server/blog-status'
import { cardSearchValidator, cardSearchValue, openCardIdFromSearch } from '~/lib/gem-sets/card-search'
import rawData from '~/data/swsh-cs2a.json'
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
  "routePath": "/sets/chinese/vivid-portrayals-obsidian-cs2a",
  "storageKey": "swsh-cs2a-have",
  "fanIds": [
    "136",
    "143",
    "142",
    "135",
    "137"
  ],
  "fanCaption": "The set's top chase cards",
  "glow1": "rgb(70 100 170 / .30)",
  "glow2": "rgb(150 60 80 / .22)",
  "heroLede": "All 143 cards in Vivid Portrayals: Obsidian (CS2aC), a Simplified Chinese Sword & Shield set led by Charizard VMAX. The main set runs 001 to 115, and 28 secret cards run above it, up to the Ultra Rares. Tap any card for a closer look.",
  "pokemonFact": "101",
  "rarityVersionLabelsOverride": {
    "Common (C)": "001–100 (mixed)",
    "Uncommon (U)": "003–115 (mixed)",
    "Rare (R)": "014–109 (mixed)",
    "Double Rare (RR)": "024–091 (mixed)",
    "Triple Rare (RRR)": "025–092 (mixed)",
    "Amazing Rare (A)": "037–093 (mixed)",
    "Shiny (S)": "116–120",
    "Super Rare (SR)": "121–132",
    "Shiny Super Rare (SSR)": "133–134",
    "Hyper Rare (HR)": "135–141",
    "Ultra Rare (UR)": "142–143"
  },
  "aboutParagraphs": [
    "Vivid Portrayals: Obsidian (浓墨重彩 黎, set code CS2aC, printed as CS2a) is an official Simplified Chinese Pokémon TCG set from the Sword & Shield series, released in mainland China on August 18, 2023. Main expansions came in 5-card packs (30 per box) and 25-card packs (24 per box).",
    "It has 143 cards: 115 in the main set (101 Pokémon, the rest Trainers and Energy) and 28 secret cards numbered above /115. The rarities are Common, Uncommon, Rare, Double Rare, Triple Rare, Amazing Rare, Shiny, Super Rare, Shiny Super Rare, Hyper Rare and Ultra Rare. Most of its cards were first printed in the Japanese Sword & Shield sets Infinity Zone (S3), Legendary Heartbeat (S3a) and Amazing Volt Tackle (S4), and its shiny cards in Shiny Star V (S4a).",
    "Vivid Portrayals: Obsidian is the English translation English-language collectors use; the set has no official English name. Card names here are the English names of the same cards."
  ],
  "faq": [
    {
      "q": "How many cards are in Vivid Portrayals: Obsidian?",
      "a": "143 cards: 115 in the main set plus 28 secret cards numbered above /115."
    },
    {
      "q": "What are the chase cards in Vivid Portrayals: Obsidian?",
      "a": "The lead chase card is Charizard VMAX 134/115, a Shiny Super Rare. Charizard, the Pokémon on the pack, prints as Charizard V and VMAX in the main set and again as shiny Shiny Super Rares. Leon, Bea and Allister have rainbow Hyper Rares."
    },
    {
      "q": "What rarities are in Vivid Portrayals: Obsidian?",
      "a": "11 rarities, from most common to rarest: Common, Uncommon, Rare, Double Rare, Triple Rare, Amazing Rare, Shiny, Super Rare, Shiny Super Rare, Hyper Rare and Ultra Rare."
    },
    {
      "q": "How were Vivid Portrayals: Obsidian packs sold?",
      "a": "5-card pack: 1 holo per pack, 30 packs per box. 25-card pack: 5 holos per pack, 24 packs per box."
    },
    {
      "q": "Where do the Vivid Portrayals: Obsidian cards come from?",
      "a": "Most of its cards were first printed in the Japanese Sword & Shield sets Infinity Zone (S3), Legendary Heartbeat (S3a) and Amazing Volt Tackle (S4), and its shiny cards in Shiny Star V (S4a)."
    },
    {
      "q": "When did Vivid Portrayals: Obsidian release?",
      "a": "August 18, 2023, in mainland China."
    },
    {
      "q": "What language are the cards in?",
      "a": "Simplified Chinese."
    }
  ],
  "metaTitle": "Pokémon Vivid Portrayals: Obsidian (CS2aC) Card List: All 143 Cards | EBI Collectibles",
  "metaDescription": "All 143 cards in Pokémon Vivid Portrayals: Obsidian (CS2aC), a Simplified Chinese Sword & Shield set led by Charizard VMAX: every rarity and secret card.",
  "ogTitle": "Pokémon Vivid Portrayals: Obsidian (CS2aC) Card List: All 143 Cards",
  "ogDescription": "All 143 cards in Pokémon Vivid Portrayals: Obsidian (CS2aC), a Simplified Chinese Sword & Shield set led by Charizard VMAX: every rarity and secret card.",
  "noindex": true
}


export const Route = createFileRoute('/sets/chinese/vivid-portrayals-obsidian-cs2a')({
  loader: () => getBlogGuidesFor({ data: { setPath: '/sets/chinese/vivid-portrayals-obsidian-cs2a' } }).catch(() => []),
  validateSearch: cardSearchValidator(/^\d{3}$/),
  head: () => buildGemSetHead(data, config),
  component: VividPortrayalsObsidianCs2APage,
})

function VividPortrayalsObsidianCs2APage() {
  const search = Route.useSearch()
  const navigate = useNavigate()
  const navigateToCard = React.useCallback(
    (id: string | undefined) => navigate({ to: '/sets/chinese/vivid-portrayals-obsidian-cs2a', search: (prev) => ({ ...prev, card: cardSearchValue(id) }), replace: true }),
    [navigate],
  )
  return <GemSetPage raw={raw} data={data} config={config} openCardId={openCardIdFromSearch(search)} navigateToCard={navigateToCard} />
}
