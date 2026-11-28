import data from '~/data/swsh-cs5-5.json'
import { ORIGINS } from './cs5-5-origins'
import { ARCEUS_NOVA_BOX, GO_EXCLUSIVE_NOTE, PARTNERS_GATHERING_BOX, VARIETY_TREASURE_BOX, VSTAR_SET_BOXES } from './products'
import type { SwshBlogSet, SwshSetData } from './types'

// Overshadowed Radiance (CS5.5C). Release date, prices and pack contents:
// Pokémon China's product catalogue. Japanese sources and Chinese Exclusives
// (cards marked 独): 52poke. Other products: Pokémon China's product catalogue.
export const CS5_5: SwshBlogSet = {
  key: 'overshadowed-radiance',
  name: 'Overshadowed Radiance',
  zh: '暗影夺辉',
  code: 'CS5.5C',
  mark: 'CS5.5',
  released: '2024-08-02',
  releasedText: 'August 2, 2024',
  data: data as SwshSetData,
  mainCount: 66,
  mainPokemon: 58,
  cardListPath: '/sets/chinese/overshadowed-radiance-cs5-5',
  origins: ORIGINS,
  packs: [{ label: '6-card enhanced pack', detail: '15 yuan, 2 holos per pack, 20 packs per box (300 yuan a box)' }],
  theme:
    'It is the enhanced pack set that followed Gallant Galaxy, led by Hisuian Zoroark VSTAR, with Radiant Charizard and five Chinese Exclusives, among them the Squirtle line and Radiant Blastoise.',
  japaneseSources:
    'Most of its cards were first printed in the Japanese Sword & Shield sets Dark Phantasma (S10a), Time Gazer (S10D) and Battle Region (S9a).',
  products: [
    {
      name: 'Card Display Sets: Hisuian Typhlosion and Lucario',
      zh: '卡牌展示组合 洗翠火暴兽 / 路卡利欧',
      released: 'August 2, 2024',
      contents: 'A display frame, one Gallant Galaxy 25-card pack and one Overshadowed Radiance pack',
    },
    ARCEUS_NOVA_BOX,
    VSTAR_SET_BOXES,
    VARIETY_TREASURE_BOX('Overshadowed Radiance'),
    PARTNERS_GATHERING_BOX('two Overshadowed Radiance packs'),
  ],
  headline: ['077', '083', '087', '007', '015', '080'],
  headlineNote:
    'Hisuian Zoroark VSTAR prints at four rarities, up to a Special Art Rare, a rainbow and a gold card. Radiant Charizard matches the English Crown Zenith card, while Radiant Blastoise is a Chinese Exclusive.',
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
}
