import data from '~/data/swsh-cs1-5.json'
import { ORIGINS } from './cs1-5-origins'
import { PARTNERS_GATHERING_BOX } from './products'
import type { SwshBlogSet, SwshSetData } from './types'

// Dynamax Tactics (CS1.5C). Release date, prices and pack contents:
// Pokémon China's product catalogue. Japanese counterpart: 52poke. Other
// products: Pokémon China's product catalogue.
export const CS1_5: SwshBlogSet = {
  key: 'dynamax-tactics',
  name: 'Dynamax Tactics',
  zh: '极巨攻防',
  code: 'CS1.5C',
  mark: 'CS1.5',
  released: '2023-06-28',
  releasedText: 'June 28, 2023',
  data: data as SwshSetData,
  mainCount: 55,
  mainPokemon: 41,
  cardListPath: '/sets/chinese/dynamax-tactics-cs1-5',
  origins: ORIGINS,
  packs: [{ label: '6-card enhanced pack', detail: '2 holos per pack, 20 packs per box' }],
  theme:
    'It is the enhanced pack set that followed Dynamax Clash, with Eldegoss V on the pack, Dragapult VMAX as its top chase card and four Special Energy cards: Heat Fire, Speed Lightning, Horror Psychic and Capture Energy.',
  japaneseSources:
    'Its shiny cards were first printed in the Japanese high class set Shiny Star V (S4a), and most of its other cards in the Japanese sets Explosive Walker (S2a), Rebellion Crash (S2), Shield (S1H) and Sword (S1W).',
  products: [
    {
      name: 'Pokémon Card Display Set: Pikachu',
      zh: '宝可梦卡牌展示组合 皮卡丘',
      released: 'June 28, 2023',
      contents: 'A Pikachu display frame, one Dynamax Clash: Thunder 25-card pack and one Dynamax Tactics pack',
    },
    {
      name: 'Pokémon Card Display Set: Grookey, Scorbunny and Sobble',
      zh: '宝可梦卡牌展示组合 敲音猴&炎兔儿&泪眼蜥',
      released: 'June 28, 2023',
      contents: 'A Grookey, Scorbunny and Sobble display frame, one Dynamax Clash: Flame 25-card pack and one Dynamax Tactics pack',
    },
    PARTNERS_GATHERING_BOX('two Dynamax Tactics packs'),
  ],
  headline: ['087', '085', '077', '088', '091', '096'],
  headlineNote:
    'Dragapult V and Dragapult VMAX each print at three rarities, up to the shiny and rainbow Dragapult VMAX. Oleana, Kabu and Pokémon Breeder’s Nurturing are the Supporters with rainbow Hyper Rares.',
  take:
    "Dynamax Tactics is the small one: an enhanced pack set built around Dragapult VMAX, which prints as both a rainbow Hyper Rare and a shiny card. Its four Special Energy cards made it a player set as much as a collector set, and its short card list makes a master set far easier than the main expansions.",
  ladderNames: [
    'Dragapult V',
    'Dragapult VMAX',
    'Eldegoss V',
    'Cramorant V',
    'Dhelmise V',
    'Milotic V',
    'Vikavolt V',
    'Galarian Stunfisk V',
    'Galarian Perrserker',
    'Oranguru',
    'Oleana',
    'Kabu',
    "Pokémon Breeder's Nurturing",
    'Capture Energy',
  ],
  tierMeaning: { UR: 'Gold Pokémon, Items, Tools and Energy' },
  coverPokemon: "Eldegoss V",
  chase: "Dragapult VMAX is the card to chase twice over: the rainbow Hyper Rare 087 and the shiny Shiny Super Rare 085. Eldegoss V, the Pokémon on the pack, has a shiny version at 083, and the gold Capture Energy 096 closes the set.",
  originsHook: "Its four Shiny Super Rares are not Shiny Vault cards in English: Eldegoss V, Dragapult V, Dragapult VMAX and Cramorant V match the SWSH Black Star Promos SWSH084, SWSH096, SWSH097 and SWSH086.",
  odds: {"order": ["C", "U", "RH", "R", "RR", "RRR", "S", "SR", "HR", "SSR", "UR"], "pack": "6-card enhanced pack", "cardsPerPack": 6, "source": "pokemon.cn/tcg/product/16220"},
}
