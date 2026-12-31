import * as React from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { getBlogGuidesFor } from '~/server/blog-status'
import { cardSearchValidator, cardSearchValue, openCardIdFromSearch } from '~/lib/gem-sets/card-search'
import rawData from '~/data/swsh-cs3b.json'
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
  "routePath": "/sets/chinese/primordial-arts-torrent-cs3b",
  "storageKey": "swsh-cs3b-have",
  "fanIds": [
    "177",
    "175",
    "174",
    "176",
    "178"
  ],
  "fanCaption": "The set's top chase cards",
  "glow1": "rgb(70 100 170 / .30)",
  "glow2": "rgb(150 60 80 / .22)",
  "heroLede": "All 179 cards in Primordial Arts: Torrent (CS3bC), a Simplified Chinese Sword & Shield set led by Blastoise VMAX. The main set runs 001 to 122, and 57 secret cards run above it, up to the Ultra Rares. Tap any card for a closer look.",
  "pokemonFact": "103",
  "rarityVersionLabelsOverride": {
    "Common (C)": "001–103 (mixed)",
    "Uncommon (U)": "005–122 (mixed)",
    "Rare (R)": "002–097 (mixed)",
    "Double Rare (RR)": "018–100 (mixed)",
    "Triple Rare (RRR)": "019–092 (mixed)",
    "Character Rare (CHR)": "123–126",
    "Super Rare (SR)": "127–149",
    "Character Super Rare (CSR)": "150–156",
    "Hyper Rare (HR)": "157–173",
    "Ultra Rare (UR)": "174–179"
  },
  "aboutParagraphs": [
    "Primordial Arts: Torrent (洪荒演武 激, set code CS3bC, printed as CS3b) is an official Simplified Chinese Pokémon TCG set from the Sword & Shield series, released in mainland China on November 17, 2023. Main expansions came in 25-card packs (6 per box) and 5-card packs sold singly, not by the box.",
    "It has 179 cards: 122 in the main set (103 Pokémon, the rest Trainers and Energy) and 57 secret cards numbered above /122. The rarities are Common, Uncommon, Rare, Double Rare, Triple Rare, Character Rare, Super Rare, Character Super Rare, Hyper Rare and Ultra Rare. Most of its cards were first printed in the Japanese Sword & Shield sets Rapid Strike Master (S5R), Silver Lance (S6H), Peerless Fighters (S5a) and Jet-Black Spirit (S6K).",
    "Primordial Arts: Torrent is the English translation English-language collectors use; the set has no official English name. Card names here are the English names of the same cards."
  ],
  "faq": [
    {
      "q": "How many cards are in Primordial Arts: Torrent?",
      "a": "179 cards: 122 in the main set plus 57 secret cards numbered above /122."
    },
    {
      "q": "What are the chase cards in Primordial Arts: Torrent?",
      "a": "The lead chase card is Blastoise VMAX 160/122, a Hyper Rare. Blastoise, the Pokémon on the pack, prints at four rarities, and its Super Rare and Hyper Rare use art that English printed only as regular promos or not at all. Rapid Strike Urshifu and Ice Rider Calyrex each have Character Super Rares and two Hyper Rares, a rainbow and an alternate art."
    },
    {
      "q": "What rarities are in Primordial Arts: Torrent?",
      "a": "10 rarities, from most common to rarest: Common, Uncommon, Rare, Double Rare, Triple Rare, Character Rare, Super Rare, Character Super Rare, Hyper Rare and Ultra Rare."
    },
    {
      "q": "How were Primordial Arts: Torrent packs sold?",
      "a": "25-card pack: 5 holos per pack, 6 packs per box. 5-card pack: 1 holo per pack, sold singly, not by the box."
    },
    {
      "q": "Where do the Primordial Arts: Torrent cards come from?",
      "a": "Most of its cards were first printed in the Japanese Sword & Shield sets Rapid Strike Master (S5R), Silver Lance (S6H), Peerless Fighters (S5a) and Jet-Black Spirit (S6K)."
    },
    {
      "q": "When did Primordial Arts: Torrent release?",
      "a": "November 17, 2023, in mainland China."
    },
    {
      "q": "What language are the cards in?",
      "a": "Simplified Chinese."
    }
  ],
  "metaTitle": "Pokémon Primordial Arts: Torrent (CS3bC) Card List: All 179 Cards | EBI Collectibles",
  "metaDescription": "All 179 cards in Pokémon Primordial Arts: Torrent (CS3bC), a Simplified Chinese Sword & Shield set led by Blastoise VMAX: every rarity and secret card.",
  "ogTitle": "Pokémon Primordial Arts: Torrent (CS3bC) Card List: All 179 Cards",
  "ogDescription": "All 179 cards in Pokémon Primordial Arts: Torrent (CS3bC), a Simplified Chinese Sword & Shield set led by Blastoise VMAX: every rarity and secret card.",
  "noindex": true
}


export const Route = createFileRoute('/sets/chinese/primordial-arts-torrent-cs3b')({
  loader: () => getBlogGuidesFor({ data: { setPath: '/sets/chinese/primordial-arts-torrent-cs3b' } }).catch(() => []),
  validateSearch: cardSearchValidator(/^\d{3}$/),
  head: () => buildGemSetHead(data, config),
  component: PrimordialArtsTorrentCs3BPage,
})

function PrimordialArtsTorrentCs3BPage() {
  const search = Route.useSearch()
  const navigate = useNavigate()
  const navigateToCard = React.useCallback(
    (id: string | undefined) => navigate({ to: '/sets/chinese/primordial-arts-torrent-cs3b', search: (prev) => ({ ...prev, card: cardSearchValue(id) }), replace: true }),
    [navigate],
  )
  return <GemSetPage raw={raw} data={data} config={config} openCardId={openCardIdFromSearch(search)} navigateToCard={navigateToCard} />
}
