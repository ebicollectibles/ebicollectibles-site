import * as React from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { getBlogGuidesFor } from '~/server/blog-status'
import { cardSearchValidator, cardSearchValue, openCardIdFromSearch } from '~/lib/gem-sets/card-search'
import rawData from '~/data/swsh-cs4-5.json'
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
  "routePath": "/sets/chinese/final-flame-dance-cs4-5",
  "storageKey": "swsh-cs4-5-have",
  "fanIds": [
    "080",
    "083",
    "082",
    "079",
    "081"
  ],
  "fanCaption": "The set's top chase cards",
  "glow1": "rgb(70 100 170 / .30)",
  "glow2": "rgb(150 60 80 / .22)",
  "heroLede": "All 83 cards in Final Flame Dance (CS4.5C), a Simplified Chinese Sword & Shield set led by Inteleon VMAX. The main set runs 001 to 063, and 20 secret cards run above it, up to the Ultra Rares. Tap any card for a closer look.",
  "pokemonFact": "47",
  "rarityVersionLabelsOverride": {
    "Common (C)": "005–047 (mixed)",
    "Uncommon (U)": "004–063 (mixed)",
    "Rare (R)": "001–040 (mixed)",
    "Double Rare (RR)": "003–039 (mixed)",
    "Triple Rare (RRR)": "015–033 (mixed)",
    "Super Rare (SR)": "064–076",
    "Character Super Rare (CSR)": "077–078",
    "Hyper Rare (HR)": "079–081",
    "Ultra Rare (UR)": "082–083"
  },
  "aboutParagraphs": [
    "Final Flame Dance (终末炎舞, set code CS4.5C, printed as CS4.5) is an official Simplified Chinese Pokémon TCG set from the Sword & Shield series, released in mainland China on April 26, 2024. Enhanced packs have 6 cards each, 20 packs per box.",
    "It has 83 cards: 63 in the main set (47 Pokémon, the rest Trainers and Energy) and 20 secret cards numbered above /63. The rarities are Common, Uncommon, Rare, Double Rare, Triple Rare, Super Rare, Character Super Rare, Hyper Rare and Ultra Rare. Most of its cards were first printed in the Japanese Sword & Shield sets Skyscraping Perfection (S7D) and Blue Sky Stream (S7R).",
    "Final Flame Dance is the English translation English-language collectors use; the set has no official English name. Card names here are the English names of the same cards."
  ],
  "faq": [
    {
      "q": "How many cards are in Final Flame Dance?",
      "a": "83 cards: 63 in the main set plus 20 secret cards numbered above /63."
    },
    {
      "q": "What are the chase cards in Final Flame Dance?",
      "a": "The lead chase card is Inteleon VMAX 079/063, a Hyper Rare. Inteleon VMAX (an alternate art) and Garbodor VMAX (a rainbow) are the Hyper Rare Pokémon, Dragonite V and Noivern V each have a full art and an alternate art Super Rare, and Mimikyu V and VMAX are the Character Super Rares."
    },
    {
      "q": "What rarities are in Final Flame Dance?",
      "a": "9 rarities, from most common to rarest: Common, Uncommon, Rare, Double Rare, Triple Rare, Super Rare, Character Super Rare, Hyper Rare and Ultra Rare."
    },
    {
      "q": "How were Final Flame Dance packs sold?",
      "a": "6-card enhanced pack: 2 holos per pack, 20 packs per box."
    },
    {
      "q": "Where do the Final Flame Dance cards come from?",
      "a": "Most of its cards were first printed in the Japanese Sword & Shield sets Skyscraping Perfection (S7D) and Blue Sky Stream (S7R)."
    },
    {
      "q": "When did Final Flame Dance release?",
      "a": "April 26, 2024, in mainland China."
    },
    {
      "q": "What language are the cards in?",
      "a": "Simplified Chinese."
    }
  ],
  "metaTitle": "Pokémon Final Flame Dance (CS4.5C) Card List: All 83 Cards | EBI Collectibles",
  "metaDescription": "All 83 cards in Pokémon Final Flame Dance (CS4.5C), a Simplified Chinese Sword & Shield set led by Inteleon VMAX: every rarity and secret card.",
  "ogTitle": "Pokémon Final Flame Dance (CS4.5C) Card List: All 83 Cards",
  "ogDescription": "All 83 cards in Pokémon Final Flame Dance (CS4.5C), a Simplified Chinese Sword & Shield set led by Inteleon VMAX: every rarity and secret card.",
  "noindex": true
}


export const Route = createFileRoute('/sets/chinese/final-flame-dance-cs4-5')({
  loader: () => getBlogGuidesFor({ data: { setPath: '/sets/chinese/final-flame-dance-cs4-5' } }).catch(() => []),
  validateSearch: cardSearchValidator(/^\d{3}$/),
  head: () => buildGemSetHead(data, config),
  component: FinalFlameDanceCs45Page,
})

function FinalFlameDanceCs45Page() {
  const search = Route.useSearch()
  const navigate = useNavigate()
  const navigateToCard = React.useCallback(
    (id: string | undefined) => navigate({ to: '/sets/chinese/final-flame-dance-cs4-5', search: (prev) => ({ ...prev, card: cardSearchValue(id) }), replace: true }),
    [navigate],
  )
  return <GemSetPage raw={raw} data={data} config={config} openCardId={openCardIdFromSearch(search)} navigateToCard={navigateToCard} />
}
