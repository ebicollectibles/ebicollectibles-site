import * as React from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { getBlogGuidesFor } from '~/server/blog-status'
import { cardSearchValidator, cardSearchValue, openCardIdFromSearch } from '~/lib/gem-sets/card-search'
import rawData from '~/data/swsh-cs6a.json'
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
  "routePath": "/sets/chinese/shadow-of-the-blue-sea-roar-cs6a",
  "storageKey": "swsh-cs6a-have",
  "fanIds": [
    "158",
    "168",
    "167",
    "169",
    "159"
  ],
  "fanCaption": "The set's top chase cards",
  "glow1": "rgb(70 100 170 / .30)",
  "glow2": "rgb(150 60 80 / .22)",
  "heroLede": "All 169 cards in Shadow of the Blue Sea: Roar (CS6aC), a Simplified Chinese Sword & Shield set led by Lugia V. The main set runs 001 to 131, and 38 secret cards run above it, up to the Ultra Rares. Tap any card for a closer look.",
  "pokemonFact": "119",
  "rarityVersionLabelsOverride": {
    "Common (C)": "002–128 (mixed)",
    "Uncommon (U)": "004–131 (mixed)",
    "Rare (R)": "011–124 (mixed)",
    "Double Rare (RR)": "001–104 (mixed)",
    "Triple Rare (RRR)": "020–103 (mixed)",
    "Radiant Rare (K)": "027–086 (mixed)",
    "Art Rare (AR)": "132–134",
    "Super Rare (SR)": "135–153",
    "Special Art Rare (SAR)": "154–157",
    "Hyper Rare (HR)": "158–166",
    "Ultra Rare (UR)": "167–169"
  },
  "aboutParagraphs": [
    "Shadow of the Blue Sea: Roar (碧海暗影 啸, set code CS6aC, printed as CS6a) is an official Simplified Chinese Pokémon TCG set from the Sword & Shield series, released in mainland China on September 20, 2024. Main expansions came in 25-card packs (6 per box) and 5-card packs sold singly, not by the box.",
    "It has 169 cards: 131 in the main set (119 Pokémon, the rest Trainers and Energy) and 38 secret cards numbered above /131. The rarities are Common, Uncommon, Rare, Double Rare, Triple Rare, Radiant Rare, Art Rare, Super Rare, Special Art Rare, Hyper Rare and Ultra Rare. Most of its cards were first printed in the Japanese Sword & Shield sets Paradigm Trigger (S12), Lost Abyss (S11) and Incandescent Arcana (S11a).",
    "Shadow of the Blue Sea: Roar is the English translation English-language collectors use; the set has no official English name. Card names here are the English names of the same cards."
  ],
  "faq": [
    {
      "q": "How many cards are in Shadow of the Blue Sea: Roar?",
      "a": "169 cards: 131 in the main set plus 38 secret cards numbered above /131."
    },
    {
      "q": "What are the chase cards in Shadow of the Blue Sea: Roar?",
      "a": "The lead chase card is Lugia V 146/131, a Super Rare. Lugia, the Pokémon on the pack, has a full art and an alternate art Lugia V and a rainbow and a gold Lugia VSTAR. Entei V, Raikou V and Zamazenta V are Special Art Rares."
    },
    {
      "q": "What rarities are in Shadow of the Blue Sea: Roar?",
      "a": "11 rarities, from most common to rarest: Common, Uncommon, Rare, Double Rare, Triple Rare, Radiant Rare, Art Rare, Super Rare, Special Art Rare, Hyper Rare and Ultra Rare."
    },
    {
      "q": "How were Shadow of the Blue Sea: Roar packs sold?",
      "a": "25-card pack: 5 holos per pack, 6 packs per box. 5-card pack: 1 holo per pack, sold singly, not by the box."
    },
    {
      "q": "Where do the Shadow of the Blue Sea: Roar cards come from?",
      "a": "Most of its cards were first printed in the Japanese Sword & Shield sets Paradigm Trigger (S12), Lost Abyss (S11) and Incandescent Arcana (S11a)."
    },
    {
      "q": "Does Shadow of the Blue Sea: Roar have Chinese Exclusive cards?",
      "a": "Yes, 1. It is the card that came from the Japanese Pokémon GO set (S10b): the Simplified Chinese printing gives it a new illustration and drops the Pokémon GO logo."
    },
    {
      "q": "When did Shadow of the Blue Sea: Roar release?",
      "a": "September 20, 2024, in mainland China."
    },
    {
      "q": "What language are the cards in?",
      "a": "Simplified Chinese."
    }
  ],
  "metaTitle": "Pokémon Shadow of the Blue Sea: Roar (CS6aC) Card List: All 169 Cards | EBI Collectibles",
  "metaDescription": "All 169 cards in Pokémon Shadow of the Blue Sea: Roar (CS6aC), a Simplified Chinese Sword & Shield set led by Lugia V: every rarity and secret card.",
  "ogTitle": "Pokémon Shadow of the Blue Sea: Roar (CS6aC) Card List: All 169 Cards",
  "ogDescription": "All 169 cards in Pokémon Shadow of the Blue Sea: Roar (CS6aC), a Simplified Chinese Sword & Shield set led by Lugia V: every rarity and secret card.",
  "noindex": true
}


export const Route = createFileRoute('/sets/chinese/shadow-of-the-blue-sea-roar-cs6a')({
  loader: () => getBlogGuidesFor({ data: { setPath: '/sets/chinese/shadow-of-the-blue-sea-roar-cs6a' } }).catch(() => []),
  validateSearch: cardSearchValidator(/^\d{3}$/),
  head: () => buildGemSetHead(data, config),
  component: ShadowOfTheBlueSeaRoarCs6APage,
})

function ShadowOfTheBlueSeaRoarCs6APage() {
  const search = Route.useSearch()
  const navigate = useNavigate()
  const navigateToCard = React.useCallback(
    (id: string | undefined) => navigate({ to: '/sets/chinese/shadow-of-the-blue-sea-roar-cs6a', search: (prev) => ({ ...prev, card: cardSearchValue(id) }), replace: true }),
    [navigate],
  )
  return <GemSetPage raw={raw} data={data} config={config} openCardId={openCardIdFromSearch(search)} navigateToCard={navigateToCard} />
}
