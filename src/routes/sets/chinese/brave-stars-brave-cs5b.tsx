import * as React from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { getBlogGuidesFor } from '~/server/blog-status'
import { cardSearchValidator, cardSearchValue, openCardIdFromSearch } from '~/lib/gem-sets/card-search'
import rawData from '~/data/swsh-cs5b.json'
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
  "routePath": "/sets/chinese/brave-stars-brave-cs5b",
  "storageKey": "swsh-cs5b-have",
  "fanIds": [
    "175",
    "173",
    "172",
    "174",
    "176"
  ],
  "fanCaption": "The set's top chase cards",
  "glow1": "rgb(70 100 170 / .30)",
  "glow2": "rgb(150 60 80 / .22)",
  "heroLede": "All 178 cards in Brave Stars: Brave (CS5bC), a Simplified Chinese Sword & Shield set led by Lucario VSTAR. The main set runs 001 to 128, and 50 secret cards run above it, up to the Ultra Rares. Tap any card for a closer look.",
  "pokemonFact": "113",
  "rarityVersionLabelsOverride": {
    "Common (C)": "001–126 (mixed)",
    "Uncommon (U)": "002–128 (mixed)",
    "Rare (R)": "003–123 (mixed)",
    "Double Rare (RR)": "030–113 (mixed)",
    "Triple Rare (RRR)": "031–104 (mixed)",
    "Radiant Rare (K)": "004–088 (mixed)",
    "Art Rare (AR)": "129–132",
    "Super Rare (SR)": "133–155",
    "Special Art Rare (SAR)": "156–158",
    "Hyper Rare (HR)": "159–171",
    "Ultra Rare (UR)": "172–178"
  },
  "aboutParagraphs": [
    "Brave Stars: Brave (勇魅群星 勇, set code CS5bC, printed as CS5b) is an official Simplified Chinese Pokémon TCG set from the Sword & Shield series, released in mainland China on June 18, 2024. Main expansions came in 25-card packs (6 per box) and 5-card packs sold singly, not by the box.",
    "It has 178 cards: 128 in the main set (113 Pokémon, the rest Trainers and Energy) and 50 secret cards numbered above /128. The rarities are Common, Uncommon, Rare, Double Rare, Triple Rare, Radiant Rare, Art Rare, Super Rare, Special Art Rare, Hyper Rare and Ultra Rare. Most of its cards were first printed in the Japanese Sword & Shield sets Star Birth (S9), Space Juggler (S10P), Time Gazer (S10D), Battle Region (S9a), Dark Phantasma (S10a) and Pokémon GO (S10b).",
    "Brave Stars: Brave is the English translation English-language collectors use; the set has no official English name. Card names here are the English names of the same cards."
  ],
  "faq": [
    {
      "q": "How many cards are in Brave Stars: Brave?",
      "a": "178 cards: 128 in the main set plus 50 secret cards numbered above /128."
    },
    {
      "q": "What are the chase cards in Brave Stars: Brave?",
      "a": "The lead chase card is Lucario VSTAR 158/128, a Special Art Rare. Lucario, the Pokémon on the pack, has a Special Art Rare and a rainbow VSTAR. Origin Forme Palkia and Dialga each have gold VSTARs, and Radiant Venusaur is one of the Chinese Exclusives."
    },
    {
      "q": "What rarities are in Brave Stars: Brave?",
      "a": "11 rarities, from most common to rarest: Common, Uncommon, Rare, Double Rare, Triple Rare, Radiant Rare, Art Rare, Super Rare, Special Art Rare, Hyper Rare and Ultra Rare."
    },
    {
      "q": "How were Brave Stars: Brave packs sold?",
      "a": "25-card pack: 5 holos per pack, 6 packs per box. 5-card pack: 1 holo per pack, sold singly, not by the box."
    },
    {
      "q": "Where do the Brave Stars: Brave cards come from?",
      "a": "Most of its cards were first printed in the Japanese Sword & Shield sets Star Birth (S9), Space Juggler (S10P), Time Gazer (S10D), Battle Region (S9a), Dark Phantasma (S10a) and Pokémon GO (S10b)."
    },
    {
      "q": "Does Brave Stars: Brave have Chinese Exclusive cards?",
      "a": "Yes, 7. They are the cards that came from the Japanese Pokémon GO set (S10b): the Simplified Chinese printing gives them new illustrations and drops the Pokémon GO logo."
    },
    {
      "q": "When did Brave Stars: Brave release?",
      "a": "June 18, 2024, in mainland China."
    },
    {
      "q": "What language are the cards in?",
      "a": "Simplified Chinese."
    }
  ],
  "metaTitle": "Pokémon Brave Stars: Brave (CS5bC) Card List: All 178 Cards | EBI Collectibles",
  "metaDescription": "All 178 cards in Pokémon Brave Stars: Brave (CS5bC), a Simplified Chinese Sword & Shield set led by Lucario VSTAR: every rarity and secret card.",
  "ogTitle": "Pokémon Brave Stars: Brave (CS5bC) Card List: All 178 Cards",
  "ogDescription": "All 178 cards in Pokémon Brave Stars: Brave (CS5bC), a Simplified Chinese Sword & Shield set led by Lucario VSTAR: every rarity and secret card.",
  "noindex": true
}


export const Route = createFileRoute('/sets/chinese/brave-stars-brave-cs5b')({
  loader: () => getBlogGuidesFor({ data: { setPath: '/sets/chinese/brave-stars-brave-cs5b' } }).catch(() => []),
  validateSearch: cardSearchValidator(/^\d{3}$/),
  head: () => buildGemSetHead(data, config),
  component: BraveStarsBraveCs5BPage,
})

function BraveStarsBraveCs5BPage() {
  const search = Route.useSearch()
  const navigate = useNavigate()
  const navigateToCard = React.useCallback(
    (id: string | undefined) => navigate({ to: '/sets/chinese/brave-stars-brave-cs5b', search: (prev) => ({ ...prev, card: cardSearchValue(id) }), replace: true }),
    [navigate],
  )
  return <GemSetPage raw={raw} data={data} config={config} openCardId={openCardIdFromSearch(search)} navigateToCard={navigateToCard} />
}
