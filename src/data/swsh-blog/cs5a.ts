import data from '~/data/swsh-cs5a.json'
import { ORIGINS } from './cs5a-origins'
import { GALLANT_PRODUCTS, GO_EXCLUSIVE_NOTE } from './products'
import type { SwshBlogSet, SwshSetData } from './types'

// Brave Stars: Charm (CS5aC). Release date, prices and pack contents: Pokémon China's
// product catalogue. Packs per box, types and cover Pokémon: Bulbapedia.
// Japanese sources and Chinese Exclusives (cards marked 独): 52poke. Other
// products: Pokémon China's product catalogue.
export const CS5A: SwshBlogSet = {
  key: 'brave-stars-charm',
  name: 'Brave Stars: Charm',
  zh: '勇魅群星 魅',
  code: 'CS5aC',
  mark: 'CS5a',
  released: '2024-06-18',
  releasedText: 'June 18, 2024',
  data: data as SwshSetData,
  mainCount: 127,
  mainPokemon: 111,
  cardListPath: '/sets/chinese/brave-stars-charm-cs5a',
  origins: ORIGINS,
  packs: [
    { label: '5-card pack', detail: '1 holo per pack, sold as single packs, not by the box' },
    { label: '25-card pack', detail: '5 holos per pack, 6 packs per box' },
  ],
  theme:
    "It is the Fire, Lightning, Psychic and Darkness half of Brave Stars, with Hisuian Typhlosion on the pack. It has Pok\u00e9mon VSTAR, Radiant Pok\u00e9mon and Art Rares, and seven Chinese Exclusives, among them the Charmander line.",
  partner: { name: 'Brave Stars: Brave', key: 'brave-stars-brave', cardListPath: '/sets/chinese/brave-stars-brave-cs5b' },
  japaneseSources:
    "Most of its cards were first printed in the Japanese Sword & Shield sets Star Birth (S9), Battle Region (S9a), Space Juggler (S10P), Pok\u00e9mon GO (S10b), Time Gazer (S10D) and Dark Phantasma (S10a).",
  products: GALLANT_PRODUCTS('Charm'),
  headline: ['161', '152', '158', '157', '172', '003'],
  headlineNote:
    "Hisuian Typhlosion, the Pok\u00e9mon on the pack, has a rainbow VSTAR. Charizard V has a full art, an alternate art and a Special Art Rare, and the main set's Charmander, Charmeleon and Charizard are Chinese Exclusives.",
  take:
    "Brave Stars: Charm has Pokémon VSTAR, Radiant Pokémon and Art Rares, with Hisuian Typhlosion on the pack. Charizard V and VSTAR and a Cynthia's Ambition Special Art Rare lead the chase, and its seven Chinese Exclusives make it one of the most distinctive Sword & Shield sets in Chinese.",
  ladderNames: [
    "Charizard V",
    "Charizard VSTAR",
    "Hisuian Typhlosion V",
    "Hisuian Typhlosion VSTAR",
    "Mewtwo V",
    "Mewtwo VSTAR",
    "Arceus V",
    "Arceus VSTAR",
    "Hisuian Samurott V",
    "Hisuian Samurott VSTAR",
    "Heatran V",
    "Heatran VMAX",
    "Zeraora VMAX",
    "Deoxys VMAX",
    "Mawile V",
    "Mawile VSTAR",
    "Honchkrow V",
    "Raichu V",
    "Enamorus V",
    "Flygon V",
    "Garchomp V",
    "Wyrdeer V",
    "Cynthia's Ambition",
    "Cyllene",
    "Kamado",
    "Arezu",
    "Zisu",
  ],
  exclusiveNote: GO_EXCLUSIVE_NOTE,
  laterThan: 'swsh12pt5gg',
  tierMeaning: {
    RRR: 'Pokémon VMAX and VSTAR',
    AR: 'Pokémon illustration cards (Galarian Gallery in English)',
    SAR: 'Illustrated Pokémon V, VSTAR and VMAX and Supporters',
    SR: 'Full art and alternate art Pokémon V, and full art Supporters',
    HR: 'Rainbow Pokémon VSTAR and VMAX, and rainbow Supporters',
    UR: "Gold Pok\u00e9mon VSTAR, Items, Stadiums and Energy",
  },
  chase: "Charizard V 152 is the Special Art Rare to chase, the same art as the English promo SWSH260, and Charizard VSTAR 158 is its rainbow. Cynthia's Ambition 157 is the Supporter Special Art Rare, and the gold Arceus VSTAR 172 sits near the top.",
  originsHook: "Seven cards have no English twin: the Pokémon GO cards that the Simplified Chinese printing redrew, the Charmander line among them. The Charizard V Special Art Rare 152 matches the English promo SWSH260 rather than a set card.",
  odds: {"order": ["C", "U", "R", "RH", "RR", "RRR", "K", "AR", "SR", "HR/SAR", "UR"], "pack": "5-card pack", "cardsPerPack": 5, "ratio": [{"tiers": ["C", "U"], "pct": 80}, {"tiers": ["R", "RH"], "pct": 13.73}, {"tiers": ["RR", "RRR", "K", "AR"], "pct": 5.51}, {"tiers": ["SR", "HR", "SAR", "UR"], "pct": 0.76}], "source": "pokemon.cn/tcg/product/15829"},
}
