import * as React from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { getBlogGuidesFor } from '~/server/blog-status'
import { cardSearchValidator, cardSearchValue, openCardIdFromSearch } from '~/lib/gem-sets/card-search'
import rawData from '~/data/swsh-cs5-5.json'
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
  "routePath": "/sets/chinese/shadow-of-glory-cs5-5",
  "storageKey": "swsh-cs5-5-have",
  "fanIds": [
    "081",
    "088",
    "087",
    "089",
    "082"
  ],
  "fanCaption": "The set's top chase cards",
  "glow1": "rgb(70 100 170 / .30)",
  "glow2": "rgb(150 60 80 / .22)",
  "heroLede": "All 89 cards in Shadow of Glory (CS5.5C), a Simplified Chinese Sword & Shield set led by Hisuian Zoroark VSTAR. The main set runs 001 to 066, and 23 secret cards run above it, up to the Ultra Rares. Tap any card for a closer look.",
  "pokemonFact": "58",
  "rarityVersionLabelsOverride": {
    "Common (C)": "001–048 (mixed)",
    "Uncommon (U)": "002–066 (mixed)",
    "Rare (R)": "008–056 (mixed)",
    "Double Rare (RR)": "003–057 (mixed)",
    "Triple Rare (RRR)": "050–058 (mixed)",
    "Radiant Rare (K)": "007–015 (mixed)",
    "Super Rare (SR)": "067–076",
    "Special Art Rare (SAR)": "077–080",
    "Hyper Rare (HR)": "081–086",
    "Ultra Rare (UR)": "087–089"
  },
  "aboutParagraphs": [
    "Shadow of Glory (暗影夺辉, set code CS5.5C, printed as CS5.5) is an official Simplified Chinese Pokémon TCG set from the Sword & Shield series, released in mainland China on August 2, 2024. Enhanced packs have 6 cards each, 20 packs per box.",
    "It has 89 cards: 66 in the main set (58 Pokémon, the rest Trainers and Energy) and 23 secret cards numbered above /66. The rarities are Common, Uncommon, Rare, Double Rare, Triple Rare, Radiant Rare, Super Rare, Special Art Rare, Hyper Rare and Ultra Rare. Most of its cards were first printed in the Japanese Sword & Shield sets Dark Phantasma (S10a), Time Gazer (S10D) and Battle Region (S9a).",
    "Shadow of Glory is the English translation English-language collectors use; the set has no official English name. Card names here are the English names of the same cards."
  ],
  "faq": [
    {
      "q": "How many cards are in Shadow of Glory?",
      "a": "89 cards: 66 in the main set plus 23 secret cards numbered above /66."
    },
    {
      "q": "What are the chase cards in Shadow of Glory?",
      "a": "The lead chase card is Hisuian Zoroark VSTAR 077/066, a Special Art Rare. Hisuian Zoroark VSTAR prints at four rarities, up to a Special Art Rare, a rainbow and a gold card. Radiant Charizard matches the English Crown Zenith card, while Radiant Blastoise is a Chinese Exclusive."
    },
    {
      "q": "What rarities are in Shadow of Glory?",
      "a": "10 rarities, from most common to rarest: Common, Uncommon, Rare, Double Rare, Triple Rare, Radiant Rare, Super Rare, Special Art Rare, Hyper Rare and Ultra Rare."
    },
    {
      "q": "How were Shadow of Glory packs sold?",
      "a": "6-card enhanced pack: 2 holos per pack, 20 packs per box."
    },
    {
      "q": "Where do the Shadow of Glory cards come from?",
      "a": "Most of its cards were first printed in the Japanese Sword & Shield sets Dark Phantasma (S10a), Time Gazer (S10D) and Battle Region (S9a)."
    },
    {
      "q": "Does Shadow of Glory have Chinese Exclusive cards?",
      "a": "Yes, 5. They are the cards that came from the Japanese Pokémon GO set (S10b): the Simplified Chinese printing gives them new illustrations and drops the Pokémon GO logo."
    },
    {
      "q": "When did Shadow of Glory release?",
      "a": "August 2, 2024, in mainland China."
    },
    {
      "q": "What language are the cards in?",
      "a": "Simplified Chinese."
    }
  ],
  "metaTitle": "Pokémon Shadow of Glory (CS5.5C) Card List: All 89 Cards | EBI Collectibles",
  "metaDescription": "All 89 cards in Pokémon Shadow of Glory (CS5.5C), a Simplified Chinese Sword & Shield set led by Hisuian Zoroark VSTAR: every rarity and secret card.",
  "ogTitle": "Pokémon Shadow of Glory (CS5.5C) Card List: All 89 Cards",
  "ogDescription": "All 89 cards in Pokémon Shadow of Glory (CS5.5C), a Simplified Chinese Sword & Shield set led by Hisuian Zoroark VSTAR: every rarity and secret card.",
  "noindex": true
}


export const Route = createFileRoute('/sets/chinese/shadow-of-glory-cs5-5')({
  loader: () => getBlogGuidesFor({ data: { setPath: '/sets/chinese/shadow-of-glory-cs5-5' } }).catch(() => []),
  validateSearch: cardSearchValidator(/^\d{3}$/),
  head: () => buildGemSetHead(data, config),
  component: ShadowOfGloryCs55Page,
})

function ShadowOfGloryCs55Page() {
  const search = Route.useSearch()
  const navigate = useNavigate()
  const navigateToCard = React.useCallback(
    (id: string | undefined) => navigate({ to: '/sets/chinese/shadow-of-glory-cs5-5', search: (prev) => ({ ...prev, card: cardSearchValue(id) }), replace: true }),
    [navigate],
  )
  return <GemSetPage raw={raw} data={data} config={config} openCardId={openCardIdFromSearch(search)} navigateToCard={navigateToCard} />
}
