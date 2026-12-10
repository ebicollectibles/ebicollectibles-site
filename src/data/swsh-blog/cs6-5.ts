import data from '~/data/swsh-cs6-5.json'
import { ORIGINS } from './cs6-5-origins'
import { PARTNERS_GATHERING_BOX, VARIETY_TREASURE_BOX } from './products'
import type { SwshBlogSet, SwshSetData } from './types'

// Victory Stars (CS6.5C). Release date, prices and pack contents: Pokémon
// China's product catalogue. Japanese sources and Chinese Exclusives (cards
// marked 独): 52poke. Other products: Pokémon China's product catalogue.
export const CS6_5: SwshBlogSet = {
  key: 'victory-stars',
  name: 'Victory Stars',
  zh: '胜象星引',
  code: 'CS6.5C',
  mark: 'CS6.5',
  released: '2024-11-15',
  releasedText: 'November 15, 2024',
  data: data as SwshSetData,
  mainCount: 72,
  mainPokemon: 61,
  cardListPath: '/sets/chinese/victory-stars-cs6-5',
  origins: ORIGINS,
  packs: [{ label: '6-card enhanced pack', detail: '2 holos per pack, 20 packs per box' }],
  theme:
    'It is the enhanced pack set that followed Shadow of the Blue Sea and closed the Sword & Shield series in Simplified Chinese, with Unown on the pack, Hatterene VMAX as its Special Art Rare Pokémon, rainbow Regidrago, Unown and Alolan Vulpix VSTAR, and one Chinese Exclusive, Articuno.',
  japaneseSources:
    'Most of its cards were first printed in the Japanese Sword & Shield sets Incandescent Arcana (S11a), Paradigm Trigger (S12) and Lost Abyss (S11).',
  products: [
    {
      name: 'Card Display Sets: Lugia and Giratina',
      zh: '卡牌展示组合 洛奇亚 / 骑拉帝纳',
      released: 'November 15, 2024',
      contents: 'A display frame, one Shadow of the Blue Sea 25-card pack and one Victory Stars pack',
    },
    VARIETY_TREASURE_BOX('Victory Stars'),
    PARTNERS_GATHERING_BOX('two Victory Stars packs'),
  ],
  headline: ['085', '082', '091', '089', '087', '015'],
  headlineNote:
    "Hatterene VMAX is the Special Art Rare Pokémon, Regidrago V has a full art and an alternate art, and Gardenia's Vigor prints at four rarities, up to a Special Art Rare and a rainbow. Articuno is the Chinese Exclusive.",
  take:
    "Victory Stars is the last Sword & Shield set in Simplified Chinese before Scarlet & Violet took over in January 2025. Unown is on the pack, a Hatterene VMAX Special Art Rare sits at the top, and Regidrago and Alolan Vulpix VSTAR are among its rainbow cards. One Chinese Exclusive and a short card list make it a neat set to finish.",
  ladderNames: [
    'Regidrago V',
    'Regidrago VSTAR',
    'Unown V',
    'Unown VSTAR',
    'Alolan Vulpix V',
    'Alolan Vulpix VSTAR',
    'Hatterene VMAX',
    'Rotom V',
    'Alolan Exeggutor V',
    'Chesnaught V',
    'Delphox V',
    "Gardenia's Vigor",
    'Lance',
    'Raihan',
    'Melony',
    'Trekking Shoes',
    'Collapsed Stadium',
    'V Guard Energy',
  ],
  exclusiveNote:
    'It is the card that came from the Japanese Pokémon GO set (S10b): the Simplified Chinese printing gives it a new illustration and drops the Pokémon GO logo.',
  laterThan: 'swsh12pt5gg',
  tierMeaning: {
    RRR: 'Pokémon VMAX and VSTAR',
    SAR: 'Illustrated Pokémon VMAX and Supporters',
    SR: 'Full art and alternate art Pokémon V, and full art Supporters',
    HR: 'Rainbow Pokémon VSTAR and rainbow Supporters',
    UR: 'Gold Items, Stadiums and Energy',
  },
  coverPokemon: "Unown",
  chase: "Unown, the Pokémon on the pack, has a rainbow VSTAR at 090, and Hatterene VMAX 085 is the Special Art Rare Pokémon. Regidrago VSTAR 091 and Alolan Vulpix VSTAR 089 are the other rainbows, and Articuno 015 is the Chinese Exclusive.",
  originsHook: "46 cards match Silver Tempest, and the four Special Art Rares, Hatterene VMAX, Raihan, Gardenia's Vigor and Melony, match the Crown Zenith Galarian Gallery.",
  odds: {"order": ["C", "U", "RH", "R", "RR", "RRR", "K", "SR", "HR/SAR", "UR"], "pack": "6-card enhanced pack", "cardsPerPack": 6, "ratio": [{"tiers": ["C", "U"], "pct": 66.67}, {"tiers": ["RH", "R"], "pct": 24.79}, {"tiers": ["RR", "RRR", "K"], "pct": 7.71}, {"tiers": ["SR", "HR", "SAR", "UR"], "pct": 0.83}], "source": "pokemon.cn/tcg/product/15667"},
}
