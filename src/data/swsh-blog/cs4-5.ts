import data from '~/data/swsh-cs4-5.json'
import { ORIGINS } from './cs4-5-origins'
import { PARTNERS_GATHERING_BOX, VARIETY_TREASURE_BOX } from './products'
import type { SwshBlogSet, SwshSetData } from './types'

// Final Flame Dance (CS4.5C). Release date, prices and pack contents:
// Pokémon China's product catalogue. Japanese sources: 52poke. Other
// products: Pokémon China's product catalogue.
export const CS4_5: SwshBlogSet = {
  key: 'final-flame-dance',
  name: 'Final Flame Dance',
  zh: '终末炎舞',
  code: 'CS4.5C',
  mark: 'CS4.5',
  released: '2024-04-26',
  releasedText: 'April 26, 2024',
  data: data as SwshSetData,
  mainCount: 63,
  mainPokemon: 47,
  cardListPath: '/sets/chinese/final-flame-dance-cs4-5',
  origins: ORIGINS,
  packs: [{ label: '6-card enhanced pack', detail: '2 holos per pack, 20 packs per box' }],
  theme:
    'It is the enhanced pack set that followed Nine Colors Gathering, with Volcarona V on the pack, Inteleon VMAX and Garbodor VMAX as its Hyper Rare Pokémon and alternate art Super Rares of Dragonite V and Noivern V.',
  japaneseSources:
    'Most of its cards were first printed in the Japanese Sword & Shield sets Skyscraping Perfection (S7D) and Blue Sky Stream (S7R).',
  products: [
    { name: 'Pokémon Card Display Sets: Umbreon and Mew', zh: '宝可梦卡牌展示组合 月亮伊布 / 梦幻', released: 'April 26, 2024', contents: 'A display frame, one Nine Colors Gathering 25-card pack and one Final Flame Dance pack' },
    { name: 'Eevee Advanced Gift Boxes (Vaporeon, Jolteon and Flareon)', zh: '伊布进阶礼盒', released: 'April 26, 2024', contents: 'Eevee promo cards and accessories, Nine Colors Gathering packs and two Final Flame Dance packs' },
    { name: 'Trainer Collection Gift Box', zh: '训练家收藏礼盒', released: 'May 17, 2024', contents: 'Trainer promo cards, two Nine Colors Gathering 5-card packs and one Final Flame Dance pack' },
    { name: 'Irida and Adaman Set Gift Box', zh: '珠贝&刚石套装礼盒', released: 'June 18, 2024', contents: 'Irida and Adaman special illustration holos and accessories, three each of the Brave Stars Charm and Brave 25-card packs, and three Final Flame Dance packs' },
    VARIETY_TREASURE_BOX('Final Flame Dance'),
    PARTNERS_GATHERING_BOX('two Final Flame Dance packs'),
  ],
  headline: ['079', '069', '071', '078', '080', '076'],
  headlineNote:
    'Inteleon VMAX (an alternate art) and Garbodor VMAX (a rainbow) are the Hyper Rare Pokémon, Dragonite V and Noivern V each have a full art and an alternate art Super Rare, and Mimikyu V and VMAX are the Character Super Rares.',
  take:
    "Final Flame Dance is the enhanced pack set that followed Nine Colors Gathering. Inteleon VMAX leads as a Hyper Rare, and its alternate art Super Rares of Dragonite V and Noivern V, plus a Character Super Rare Mimikyu VMAX, are the cards worth looking for.",
  ladderNames: ['Inteleon VMAX', 'Garbodor V', 'Garbodor VMAX', 'Mimikyu V', 'Mimikyu VMAX', 'Dragonite V', 'Noivern V', 'Volcarona V', 'Suicune V', 'Aroma Lady', "Acerola's Premonition", "Adventurer's Discovery", 'Café Master', 'Gloria'],
  laterThan: 'swsh8',
  tierMeaning: {
    HR: 'Rainbow and alternate art Pokémon VMAX, and rainbow Supporters',
    CSR: 'Pokémon V and VMAX shown with a Trainer (Trainer Gallery in English)',
    SR: 'Full art and alternate art Pokémon V, and full art Supporters',
    UR: 'Gold Items',
  },
  coverPokemon: "Volcarona V",
  chase: "Dragonite V 069 is the alternate art to chase, the same art as English Evolving Skies 192, and Noivern V 071 (Evolving Skies 196) is the other. Inteleon VMAX 079 is an alternate art Hyper Rare from Fusion Strike (266), and Volcarona V, the Pokémon on the pack, has a full art at 064.",
  originsHook: "Its two alternate art Super Rares, Dragonite V 069 and Noivern V 071, are the Chinese prints of Evolving Skies 192 and 196, and its Mimikyu Character Super Rares match the Brilliant Stars Trainer Gallery.",
}
