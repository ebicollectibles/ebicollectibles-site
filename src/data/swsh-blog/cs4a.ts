import data from '~/data/swsh-cs4a.json'
import { ORIGINS } from './cs4a-origins'
import { POLYCHROMATIC_PRODUCTS } from './products'
import type { SwshBlogSet, SwshSetData } from './types'

// Nine Colors Gathering: Friends (CS4aC). Release date, prices and pack contents: Pokémon China's
// product catalogue. Packs per box, battle styles and cover Pokémon:
// Bulbapedia. Japanese sources: 52poke. Other products: Pokémon China's
// product catalogue.
export const CS4A: SwshBlogSet = {
  key: 'nine-colors-gathering-friends',
  name: 'Nine Colors Gathering: Friends',
  zh: '九彩汇聚 朋',
  code: 'CS4aC',
  mark: 'CS4a',
  released: '2024-03-01',
  releasedText: 'March 1, 2024',
  data: data as SwshSetData,
  mainCount: 132,
  mainPokemon: 117,
  cardListPath: '/sets/chinese/nine-colors-gathering-friends-cs4a',
  origins: ORIGINS,
  packs: [
    { label: '5-card pack', detail: '1 holo per pack, sold as single packs, not by the box' },
    { label: '25-card pack', detail: '5 holos per pack, 6 packs per box' },
  ],
  theme:
    'It is the Eevee half of Nine Colors Gathering, with the Eeveelutions on the pack and all eight Eeveelutions as Pokémon V and VMAX, each Eeveelution V with two Super Rares.',
  partner: { name: 'Nine Colors Gathering: Origin', key: 'nine-colors-gathering-origin', cardListPath: '/sets/chinese/nine-colors-gathering-origin-cs4b' },
  japaneseSources:
    'Most of its cards were first printed in the Japanese Sword & Shield sets Eevee Heroes (S6a), Skyscraping Perfection (S7D), Fusion Arts (S8) and Blue Sky Stream (S7R).',
  products: POLYCHROMATIC_PRODUCTS('Friends'),
  headline: ['173', '171', '166', '168', '163', '172'],
  headlineNote:
    'Umbreon VMAX, Sylveon VMAX, Leafeon VMAX and Glaceon VMAX each have two Hyper Rares, a rainbow and an alternate art, and Umbreon and Sylveon also have Character Super Rares.',
  take:
    "Nine Colors Gathering: Friends is the Eevee set. All eight Eeveelutions appear as Pokémon V and VMAX, each Eeveelution V has two Super Rares, and Umbreon, Sylveon, Leafeon and Glaceon VMAX each come as a rainbow and an alternate art, the Umbreon VMAX alternate art at the very top. If you collect Eeveelutions in Chinese, this is the set to start with.",
  ladderNames: [
    'Umbreon V',
    'Umbreon VMAX',
    'Sylveon V',
    'Sylveon VMAX',
    'Espeon V',
    'Espeon VMAX',
    'Leafeon V',
    'Leafeon VMAX',
    'Glaceon V',
    'Glaceon VMAX',
    'Flareon V',
    'Flareon VMAX',
    'Vaporeon V',
    'Vaporeon VMAX',
    'Jolteon V',
    'Jolteon VMAX',
    'Duraludon V',
    'Duraludon VMAX',
    'Tsareena V',
    'Crabominable V',
    'Medicham V',
    'Raihan',
    'Shauna',
    'Schoolgirl',
    'Gordie',
    'Copycat',
  ],
  creditNotes: [
    { cn: '089', name: 'Garbodor', zhCredit: 'sui', enCredit: 'Misa Tsutsui' },
  ],
  laterThan: 'swsh8',
  tierMeaning: {
    CSR: 'Pokémon V and VMAX shown with a Trainer (Trainer Gallery in English)',
    SR: 'Full art and alternate art Pokémon V, and full art Supporters',
    HR: 'Rainbow and alternate art Pokémon VMAX, and rainbow Supporters',
    UR: 'Gold Tools, Stadiums and basic Energy',
  },
  chase: "Umbreon VMAX 173 is the card: the alternate art English collectors call Moonbreon (Evolving Skies 215), printed here as a Hyper Rare. Umbreon V has its alternate art at 152, and Sylveon 171, Leafeon 166, Glaceon 168 and Espeon 169 have alternate art VMAX too.",
  originsHook: "94 cards match Evolving Skies, the English set that carried the Japanese Eevee Heroes cards, and the Umbreon VMAX alternate art 173 is the Chinese print of Evolving Skies 215.",
  faq: [{"q": "Is Nine Colors Gathering: Friends the Chinese Eevee Heroes?", "a": "It is the closest match. It has all eight Eeveelutions as Pokémon V and VMAX, the alternate art Umbreon, Sylveon, Leafeon and Glaceon VMAX, and 94 cards that match English Evolving Skies, the set that brought the Japanese Eevee Heroes cards to English. It also mixes in cards from Fusion Strike and other sets, so it is not a straight copy."}, {"q": "Where is the Chinese Moonbreon?", "a": "Umbreon VMAX 173/132 in Nine Colors Gathering: Friends, a Hyper Rare with the same art as the English Evolving Skies 215/203 alternate art. The rainbow Umbreon VMAX is 172, and the Umbreon V alternate art is the Super Rare 152."}],
}
