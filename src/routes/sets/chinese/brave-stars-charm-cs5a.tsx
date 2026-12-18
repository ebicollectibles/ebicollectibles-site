import * as React from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { getBlogGuidesFor } from '~/server/blog-status'
import { cardSearchValidator, cardSearchValue, openCardIdFromSearch } from '~/lib/gem-sets/card-search'
import rawData from '~/data/swsh-cs5a.json'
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
  "routePath": "/sets/chinese/brave-stars-charm-cs5a",
  "storageKey": "swsh-cs5a-have",
  "fanIds": [
    "173",
    "171",
    "170",
    "172",
    "174"
  ],
  "fanCaption": "The set's top chase cards",
  "glow1": "rgb(70 100 170 / .30)",
  "glow2": "rgb(150 60 80 / .22)",
  "heroLede": "All 176 cards in Brave Stars: Charm (CS5aC), a Simplified Chinese Sword & Shield set led by Hisuian Typhlosion VSTAR. The main set runs 001 to 127, and 49 secret cards run above it, up to the Ultra Rares. Tap any card for a closer look.",
  "pokemonFact": "111",
  "rarityVersionLabelsOverride": {
    "Common (C)": "001–109 (mixed)",
    "Uncommon (U)": "002–127 (mixed)",
    "Rare (R)": "003–105 (mixed)",
    "Double Rare (RR)": "004–111 (mixed)",
    "Triple Rare (RRR)": "005–107 (mixed)",
    "Radiant Rare (K)": "014–092 (mixed)",
    "Art Rare (AR)": "128–130",
    "Super Rare (SR)": "131–151",
    "Special Art Rare (SAR)": "152–157",
    "Hyper Rare (HR)": "158–169",
    "Ultra Rare (UR)": "170–176"
  },
  "aboutParagraphs": [
    "Brave Stars: Charm (勇魅群星 魅, set code CS5aC, printed as CS5a) is an official Simplified Chinese Pokémon TCG set from the Sword & Shield series, released in mainland China on June 18, 2024. Main expansions came in 25-card packs (6 per box) and 5-card packs sold singly, not by the box.",
    "It has 176 cards: 127 in the main set (111 Pokémon, the rest Trainers and Energy) and 49 secret cards numbered above /127. The rarities are Common, Uncommon, Rare, Double Rare, Triple Rare, Radiant Rare, Art Rare, Super Rare, Special Art Rare, Hyper Rare and Ultra Rare. Most of its cards were first printed in the Japanese Sword & Shield sets Star Birth (S9), Battle Region (S9a), Space Juggler (S10P), Pokémon GO (S10b), Time Gazer (S10D) and Dark Phantasma (S10a).",
    "Brave Stars: Charm is the English translation English-language collectors use; the set has no official English name. Card names here are the English names of the same cards."
  ],
  "faq": [
    {
      "q": "How many cards are in Brave Stars: Charm?",
      "a": "176 cards: 127 in the main set plus 49 secret cards numbered above /127."
    },
    {
      "q": "What are the chase cards in Brave Stars: Charm?",
      "a": "The lead chase card is Hisuian Typhlosion VSTAR 161/127, a Hyper Rare. Hisuian Typhlosion, the Pokémon on the pack, has a rainbow VSTAR. Charizard V has a full art, an alternate art and a Special Art Rare, and the main set's Charmander, Charmeleon and Charizard are Chinese Exclusives."
    },
    {
      "q": "What rarities are in Brave Stars: Charm?",
      "a": "11 rarities, from most common to rarest: Common, Uncommon, Rare, Double Rare, Triple Rare, Radiant Rare, Art Rare, Super Rare, Special Art Rare, Hyper Rare and Ultra Rare."
    },
    {
      "q": "How were Brave Stars: Charm packs sold?",
      "a": "25-card pack: 5 holos per pack, 6 packs per box. 5-card pack: 1 holo per pack, sold singly, not by the box."
    },
    {
      "q": "Where do the Brave Stars: Charm cards come from?",
      "a": "Most of its cards were first printed in the Japanese Sword & Shield sets Star Birth (S9), Battle Region (S9a), Space Juggler (S10P), Pokémon GO (S10b), Time Gazer (S10D) and Dark Phantasma (S10a)."
    },
    {
      "q": "Does Brave Stars: Charm have Chinese Exclusive cards?",
      "a": "Yes, 7. They are the cards that came from the Japanese Pokémon GO set (S10b): the Simplified Chinese printing gives them new illustrations and drops the Pokémon GO logo."
    },
    {
      "q": "When did Brave Stars: Charm release?",
      "a": "June 18, 2024, in mainland China."
    },
    {
      "q": "What language are the cards in?",
      "a": "Simplified Chinese."
    }
  ],
  "metaTitle": "Pokémon Brave Stars: Charm (CS5aC) Card List: All 176 Cards | EBI Collectibles",
  "metaDescription": "All 176 cards in Pokémon Brave Stars: Charm (CS5aC), a Simplified Chinese Sword & Shield set led by Hisuian Typhlosion VSTAR: every rarity and secret card.",
  "ogTitle": "Pokémon Brave Stars: Charm (CS5aC) Card List: All 176 Cards",
  "ogDescription": "All 176 cards in Pokémon Brave Stars: Charm (CS5aC), a Simplified Chinese Sword & Shield set led by Hisuian Typhlosion VSTAR: every rarity and secret card.",
  "noindex": true
}


export const Route = createFileRoute('/sets/chinese/brave-stars-charm-cs5a')({
  loader: () => getBlogGuidesFor({ data: { setPath: '/sets/chinese/brave-stars-charm-cs5a' } }).catch(() => []),
  validateSearch: cardSearchValidator(/^\d{3}$/),
  head: () => buildGemSetHead(data, config),
  component: BraveStarsCharmCs5APage,
})

function BraveStarsCharmCs5APage() {
  const search = Route.useSearch()
  const navigate = useNavigate()
  const navigateToCard = React.useCallback(
    (id: string | undefined) => navigate({ to: '/sets/chinese/brave-stars-charm-cs5a', search: (prev) => ({ ...prev, card: cardSearchValue(id) }), replace: true }),
    [navigate],
  )
  return <GemSetPage raw={raw} data={data} config={config} openCardId={openCardIdFromSearch(search)} navigateToCard={navigateToCard} />
}
