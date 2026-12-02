import * as React from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { getBlogGuidesFor } from '~/server/blog-status'
import { cardSearchValidator, cardSearchValue, openCardIdFromSearch } from '~/lib/gem-sets/card-search'
import rawData from '~/data/swsh-cs2-5.json'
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
  "routePath": "/sets/chinese/brilliant-counterattack-cs2-5",
  "storageKey": "swsh-cs2-5-have",
  "fanIds": [
    "075",
    "079",
    "078",
    "074",
    "076"
  ],
  "fanCaption": "The set's top chase cards",
  "glow1": "rgb(70 100 170 / .30)",
  "glow2": "rgb(150 60 80 / .22)",
  "heroLede": "All 79 cards in Brilliant Counterattack (CS2.5C), a Simplified Chinese Sword & Shield set led by Togekiss VMAX. The main set runs 001 to 059, and 20 secret cards run above it, up to the Ultra Rares. Tap any card for a closer look.",
  "pokemonFact": "45",
  "rarityVersionLabelsOverride": {
    "Common (C)": "002–052 (mixed)",
    "Uncommon (U)": "004–059 (mixed)",
    "Rare (R)": "008–041 (mixed)",
    "Double Rare (RR)": "009–044 (mixed)",
    "Triple Rare (RRR)": "035–045 (mixed)",
    "Amazing Rare (A)": "001–030 (mixed)",
    "Shiny (S)": "060–061",
    "Super Rare (SR)": "062–071",
    "Shiny Super Rare (SSR)": "072–073",
    "Hyper Rare (HR)": "074–077",
    "Ultra Rare (UR)": "078–079"
  },
  "aboutParagraphs": [
    "Brilliant Counterattack (璀璨反击, set code CS2.5C, printed as CS2.5) is an official Simplified Chinese Pokémon TCG set from the Sword & Shield series, released in mainland China on September 29, 2023. Enhanced packs have 6 cards each, 20 packs per box.",
    "It has 79 cards: 59 in the main set (45 Pokémon, the rest Trainers and Energy) and 20 secret cards numbered above /59. The rarities are Common, Uncommon, Rare, Double Rare, Triple Rare, Amazing Rare, Shiny, Super Rare, Shiny Super Rare, Hyper Rare and Ultra Rare. Most of its cards were first printed in the Japanese Sword & Shield sets Amazing Volt Tackle (S4), Infinity Zone (S3) and Legendary Heartbeat (S3a), and its shiny cards in Shiny Star V (S4a).",
    "Brilliant Counterattack is the English translation English-language collectors use; the set has no official English name. Card names here are the English names of the same cards."
  ],
  "faq": [
    {
      "q": "How many cards are in Brilliant Counterattack?",
      "a": "79 cards: 59 in the main set plus 20 secret cards numbered above /59."
    },
    {
      "q": "What are the chase cards in Brilliant Counterattack?",
      "a": "The lead chase card is Togekiss VMAX 075/059, a Hyper Rare. Togekiss VMAX and Aegislash VMAX are the rainbow Hyper Rare Pokémon, Ditto V and VMAX are the shiny Shiny Super Rares, and Beauty and Rose have rainbow Hyper Rares."
    },
    {
      "q": "What rarities are in Brilliant Counterattack?",
      "a": "11 rarities, from most common to rarest: Common, Uncommon, Rare, Double Rare, Triple Rare, Amazing Rare, Shiny, Super Rare, Shiny Super Rare, Hyper Rare and Ultra Rare."
    },
    {
      "q": "How were Brilliant Counterattack packs sold?",
      "a": "6-card enhanced pack: 2 holos per pack, 20 packs per box."
    },
    {
      "q": "Where do the Brilliant Counterattack cards come from?",
      "a": "Most of its cards were first printed in the Japanese Sword & Shield sets Amazing Volt Tackle (S4), Infinity Zone (S3) and Legendary Heartbeat (S3a), and its shiny cards in Shiny Star V (S4a)."
    },
    {
      "q": "When did Brilliant Counterattack release?",
      "a": "September 29, 2023, in mainland China."
    },
    {
      "q": "What language are the cards in?",
      "a": "Simplified Chinese."
    }
  ],
  "metaTitle": "Pokémon Brilliant Counterattack (CS2.5C) Card List: All 79 Cards | EBI Collectibles",
  "metaDescription": "All 79 cards in Pokémon Brilliant Counterattack (CS2.5C), a Simplified Chinese Sword & Shield set led by Togekiss VMAX: every rarity and secret card.",
  "ogTitle": "Pokémon Brilliant Counterattack (CS2.5C) Card List: All 79 Cards",
  "ogDescription": "All 79 cards in Pokémon Brilliant Counterattack (CS2.5C), a Simplified Chinese Sword & Shield set led by Togekiss VMAX: every rarity and secret card.",
  "noindex": true
}


export const Route = createFileRoute('/sets/chinese/brilliant-counterattack-cs2-5')({
  loader: () => getBlogGuidesFor({ data: { setPath: '/sets/chinese/brilliant-counterattack-cs2-5' } }).catch(() => []),
  validateSearch: cardSearchValidator(/^\d{3}$/),
  head: () => buildGemSetHead(data, config),
  component: BrilliantCounterattackCs25Page,
})

function BrilliantCounterattackCs25Page() {
  const search = Route.useSearch()
  const navigate = useNavigate()
  const navigateToCard = React.useCallback(
    (id: string | undefined) => navigate({ to: '/sets/chinese/brilliant-counterattack-cs2-5', search: (prev) => ({ ...prev, card: cardSearchValue(id) }), replace: true }),
    [navigate],
  )
  return <GemSetPage raw={raw} data={data} config={config} openCardId={openCardIdFromSearch(search)} navigateToCard={navigateToCard} />
}
