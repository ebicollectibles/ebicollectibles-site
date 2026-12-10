import data from '~/data/swsh-cs2b.json'
import { ORIGINS } from './cs2b-origins'
import { ONE_YEAR_BINDER_AND_SLEEVES, ONE_YEAR_BOX, PARTNERS_GATHERING_BOX } from './products'
import type { SwshBlogSet, SwshSetData } from './types'

// Vivid Portrayals: Indigo (CS2bC). Release date, prices, pack contents and
// types: Pokémon China's product catalogue. Packs per box and cover Pokémon:
// Bulbapedia. Japanese sources: 52poke. Other products: Pokémon China's
// product catalogue.
export const CS2B: SwshBlogSet = {
  key: 'vivid-portrayals-indigo',
  name: 'Vivid Portrayals: Indigo',
  zh: '浓墨重彩 靛',
  code: 'CS2bC',
  mark: 'CS2b',
  released: '2023-08-18',
  releasedText: 'August 18, 2023',
  data: data as SwshSetData,
  mainCount: 115,
  mainPokemon: 102,
  cardListPath: '/sets/chinese/vivid-portrayals-indigo-cs2b',
  origins: ORIGINS,
  packs: [
    { label: '5-card pack', detail: '1 holo per pack, 30 packs per box' },
    { label: '25-card pack', detail: '5 holos per pack, 24 packs per box' },
  ],
  theme:
    'It is the Water, Lightning, Psychic and Darkness half of Vivid Portrayals, with Eternatus on the pack and three Amazing Rares: Kyogre, Raikou and Zacian.',
  partner: { name: 'Vivid Portrayals: Obsidian', key: 'vivid-portrayals-obsidian', cardListPath: '/sets/chinese/vivid-portrayals-obsidian-cs2a' },
  japaneseSources:
    'Most of its cards were first printed in the Japanese Sword & Shield sets Infinity Zone (S3), Amazing Volt Tackle (S4) and Legendary Heartbeat (S3a), and its shiny cards in Shiny Star V (S4a).',
  products: [
    ONE_YEAR_BOX('Vivid Portrayals: Indigo'),
    ...ONE_YEAR_BINDER_AND_SLEEVES,
    PARTNERS_GATHERING_BOX('one Vivid Portrayals: Indigo 25-card pack'),
  ],
  headline: ['138', '129', '134', '141', '071', '006'],
  headlineNote:
    'Eternatus, the Pokémon on the pack, prints at four rarities, up to the rainbow Eternatus VMAX. Crobat V and VMAX are the shiny Shiny Super Rares, and Piers, Opal and Nessa have rainbow Hyper Rares.',
  take:
    "Vivid Portrayals: Indigo is the Eternatus half, with a rainbow Eternatus VMAX at the top and a shiny Crobat VMAX and Nessa among its secret cards. Like Obsidian, it has three Amazing Rares, here Kyogre, Raikou and Zacian, with their rainbow-splash art.",
  ladderNames: [
    'Eternatus V',
    'Eternatus VMAX',
    'Crobat V',
    'Crobat VMAX',
    'Galarian Darmanitan V',
    'Galarian Darmanitan VMAX',
    'Drednaw V',
    'Drednaw VMAX',
    'Alcremie V',
    'Alcremie VMAX',
    'Ampharos V',
    'Alakazam V',
    'Drapion V',
    'Piers',
    'Opal',
    'Nessa',
  ],
  tierMeaning: { UR: 'Gold Tools' },
  chase: "Eternatus VMAX 138, the Pokémon on the pack as a rainbow Hyper Rare, leads, and the shiny Crobat V and VMAX at 133 and 134 are the Shiny Super Rares. Nessa 141, Opal 140 and Piers 139 are the rainbow Supporters.",
  originsHook: "The shiny Crobat V and VMAX are not Shiny Vault cards in English: they match the SWSH Black Star Promos SWSH098 and SWSH099.",
  odds: {"order": ["C", "U", "R", "RH", "RR", "RRR", "S", "A", "SR", "HR", "SSR", "UR"], "pack": "5-card and 25-card packs", "cardsPerPack": 5, "source": "pokemon.cn/tcg/product/16170 and 16174"},
}
