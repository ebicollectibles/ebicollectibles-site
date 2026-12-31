import data from '~/data/swsh-cs2-5.json'
import { ORIGINS } from './cs2-5-origins'
import { ONE_YEAR_BINDER_AND_SLEEVES, PARTNERS_GATHERING_BOX } from './products'
import type { SwshBlogSet, SwshSetData } from './types'

// Brilliant Counterattack (CS2.5C). Release date, prices and pack contents:
// Pokémon China's product catalogue. Japanese sources: 52poke. Other
// products: Pokémon China's product catalogue.
export const CS2_5: SwshBlogSet = {
  key: 'brilliant-counterattack',
  name: 'Brilliant Counterattack',
  zh: '璀璨反击',
  code: 'CS2.5C',
  mark: 'CS2.5',
  released: '2023-09-29',
  releasedText: 'September 29, 2023',
  data: data as SwshSetData,
  mainCount: 59,
  mainPokemon: 45,
  cardListPath: '/sets/chinese/brilliant-counterattack-cs2-5',
  origins: ORIGINS,
  packs: [{ label: '6-card enhanced pack', detail: '2 holos per pack, 20 packs per box' }],
  theme:
    'It is the enhanced pack set that followed Vivid Portrayals, with Galarian Sirfetch\'d V on the pack, Togekiss VMAX and Aegislash VMAX as its rainbow Pokémon and three Amazing Rares: Celebi, Yveltal and Jirachi.',
  japaneseSources:
    'Most of its cards were first printed in the Japanese Sword & Shield sets Amazing Volt Tackle (S4), Infinity Zone (S3) and Legendary Heartbeat (S3a), and its shiny cards in Shiny Star V (S4a).',
  products: [...ONE_YEAR_BINDER_AND_SLEEVES, PARTNERS_GATHERING_BOX('two Brilliant Counterattack packs')],
  headline: ['075', '074', '073', '070', '077', '030'],
  headlineNote:
    'Togekiss VMAX and Aegislash VMAX are the rainbow Hyper Rare Pokémon, Ditto V and VMAX are the shiny Shiny Super Rares, and Beauty and Rose have rainbow Hyper Rares.',
  take:
    "Brilliant Counterattack is an enhanced pack set with two rainbow leads, Togekiss VMAX and Aegislash VMAX, and a shiny Ditto VMAX that stands out in any binder. Three more Amazing Rares, Celebi, Yveltal and Jirachi, and a Boss's Orders Super Rare round out a short, collectable list.",
  ladderNames: [
    'Togekiss V',
    'Togekiss VMAX',
    'Aegislash V',
    'Aegislash VMAX',
    'Ditto V',
    'Ditto VMAX',
    'Talonflame V',
    'Galarian Cursola V',
    "Galarian Sirfetch'd V",
    'Beauty',
    'Rose',
    "Professor's Research",
    "Boss's Orders",
    'Ball Guy',
    'Cufant',
    'Copperajah',
  ],
  tierMeaning: { UR: 'Gold Items and Tools' },
  coverPokemon: "Galarian Sirfetch'd V",
  chase: "Togekiss VMAX 075 and Aegislash VMAX 074 are the rainbow Pokémon, but the shiny Ditto VMAX 073 is the harder pull: Pokémon China's chart ranks Shiny Super Rares as rarer than Hyper Rares. Celebi, Yveltal and Jirachi are the Amazing Rares.",
  originsHook: "The shiny Ditto V and VMAX match Shining Fates Shiny Vault SV118 and SV119, and the Amazing Rare Yveltal 029 matches Shining Fates 46 rather than Vivid Voltage.",
  odds: {"order": ["C", "U", "RH", "R", "RR", "RRR", "S", "A", "SR", "HR", "SSR", "UR"], "pack": "6-card enhanced pack", "cardsPerPack": 6, "source": "pokemon.cn/tcg/product/16111"},
}
