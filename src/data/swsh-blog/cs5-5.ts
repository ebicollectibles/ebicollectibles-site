import data from '~/data/swsh-cs5-5.json'
import { ORIGINS } from './cs5-5-origins'
import { ARCEUS_NOVA_BOX, GO_EXCLUSIVE_NOTE, PARTNERS_GATHERING_BOX, VARIETY_TREASURE_BOX, VSTAR_SET_BOXES } from './products'
import type { SwshBlogSet, SwshSetData } from './types'

// Shadow of Glory (CS5.5C). Release date, prices and pack contents:
// Pokémon China's product catalogue. Japanese sources and Chinese Exclusives
// (cards marked 独): 52poke. Other products: Pokémon China's product catalogue.
export const CS5_5: SwshBlogSet = {
  key: 'shadow-of-glory',
  name: 'Shadow of Glory',
  zh: '暗影夺辉',
  code: 'CS5.5C',
  mark: 'CS5.5',
  released: '2024-08-02',
  releasedText: 'August 2, 2024',
  data: data as SwshSetData,
  mainCount: 66,
  mainPokemon: 58,
  cardListPath: '/sets/chinese/shadow-of-glory-cs5-5',
  origins: ORIGINS,
  packs: [{ label: '6-card enhanced pack', detail: '2 holos per pack, 20 packs per box' }],
  theme:
    'It is the enhanced pack set that followed Brave Stars, with Hisuian Zoroark on the pack and its VSTAR at four rarities, plus Radiant Charizard and five Chinese Exclusives, among them the Squirtle line and Radiant Blastoise.',
  japaneseSources:
    'Most of its cards were first printed in the Japanese Sword & Shield sets Dark Phantasma (S10a), Time Gazer (S10D) and Battle Region (S9a).',
  products: [
    {
      name: 'Card Display Sets: Hisuian Typhlosion and Lucario',
      zh: '卡牌展示组合 洗翠火暴兽 / 路卡利欧',
      released: 'August 2, 2024',
      contents: 'A display frame, one Brave Stars 25-card pack and one Shadow of Glory pack',
    },
    ARCEUS_NOVA_BOX,
    VSTAR_SET_BOXES,
    VARIETY_TREASURE_BOX('Shadow of Glory'),
    PARTNERS_GATHERING_BOX('two Shadow of Glory packs'),
  ],
  headline: ['077', '083', '087', '007', '015', '080'],
  headlineNote:
    'Hisuian Zoroark VSTAR prints at four rarities, up to a Special Art Rare, a rainbow and a gold card. Radiant Charizard matches the English Crown Zenith card, while Radiant Blastoise is a Chinese Exclusive.',
  take:
    "Shadow of Glory is Hisuian Zoroark's set: its VSTAR prints as a Special Art Rare, a rainbow Hyper Rare and a gold Ultra Rare. Radiant Charizard is here too, and five Chinese Exclusives, among them the Squirtle line and Radiant Blastoise, give it art you will not find in English.",
  ladderNames: [
    'Hisuian Zoroark V',
    'Hisuian Zoroark VSTAR',
    'Hisuian Decidueye V',
    'Hisuian Decidueye VSTAR',
    'Hisuian Goodra V',
    'Hisuian Goodra VSTAR',
    'Hisuian Electrode V',
    'Virizion V',
    'Luxray V',
    'Jirachi V',
    'Grant',
    "Cheren's Care",
    'Roxanne',
  ],
  exclusiveNote: GO_EXCLUSIVE_NOTE,
  laterThan: 'swsh12pt5gg',
  tierMeaning: {
    RRR: 'Pokémon VSTAR',
    SAR: 'Illustrated Pokémon VSTAR and Supporters',
    SR: 'Full art Pokémon V and full art Supporters',
    HR: 'Rainbow Pokémon VSTAR and rainbow Supporters',
    UR: 'Gold Pokémon VSTAR, Items and Stadiums',
  },
  chase: "Hisuian Zoroark VSTAR is the set: Special Art Rare 077, rainbow 083 and gold 087. Radiant Charizard 007 is the Radiant Rare to find, and Radiant Blastoise 015 is a Chinese Exclusive with art English never printed.",
  originsHook: "Jirachi V 036 has no English print: its art comes from the Japanese set Time Gazer. Radiant Charizard 007 matches English Crown Zenith 20, and five Pokémon GO cards were redrawn for China.",
  odds: {"order": ["C", "U", "RH", "R", "RR", "RRR", "K", "SR", "HR/SAR", "UR"], "pack": "6-card enhanced pack", "cardsPerPack": 6, "ratio": [{"tiers": ["C", "U"], "pct": 66.67}, {"tiers": ["RH", "R"], "pct": 24.72}, {"tiers": ["RR", "RRR", "K"], "pct": 7.69}, {"tiers": ["SR", "HR", "SAR", "UR"], "pct": 0.92}], "source": "pokemon.cn/tcg/product/15772"},
}
