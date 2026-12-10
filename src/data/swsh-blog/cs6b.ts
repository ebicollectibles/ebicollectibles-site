import data from '~/data/swsh-cs6b.json'
import { ORIGINS } from './cs6b-origins'
import { MARINE_PRODUCTS } from './products'
import type { SwshBlogSet, SwshSetData } from './types'

// Shadow of the Blue Sea: Banish (CS6bC). Release date, prices and pack contents: Pokémon China's
// product catalogue. Packs per box, types and cover Pokémon: Bulbapedia.
// Japanese sources and Chinese Exclusives (cards marked 独): 52poke. Other
// products: Pokémon China's product catalogue.
export const CS6B: SwshBlogSet = {
  key: 'shadow-of-the-blue-sea-banish',
  name: 'Shadow of the Blue Sea: Banish',
  zh: '碧海暗影 逐',
  code: 'CS6bC',
  mark: 'CS6b',
  released: '2024-09-20',
  releasedText: 'September 20, 2024',
  data: data as SwshSetData,
  mainCount: 131,
  mainPokemon: 120,
  cardListPath: '/sets/chinese/shadow-of-the-blue-sea-banish-cs6b',
  origins: ORIGINS,
  packs: [
    { label: '5-card pack', detail: '1 holo per pack, sold as single packs, not by the box' },
    { label: '25-card pack', detail: '5 holos per pack, 6 packs per box' },
  ],
  theme:
    "It is the Water, Psychic, Fighting and Darkness half of Shadow of the Blue Sea, with Origin Forme Giratina on the pack.",
  partner: { name: 'Shadow of the Blue Sea: Roar', key: 'shadow-of-the-blue-sea-roar', cardListPath: '/sets/chinese/shadow-of-the-blue-sea-roar-cs6a' },
  japaneseSources:
    "Most of its cards were first printed in the Japanese Sword & Shield sets Lost Abyss (S11), Paradigm Trigger (S12) and Star Birth (S9).",
  products: MARINE_PRODUCTS('Banish'),
  headline: ['150', '164', '169', '158', '157', '156'],
  headlineNote:
    "Giratina, the Pok\u00e9mon on the pack, has a full art and an alternate art Giratina V and a rainbow and a gold Giratina VSTAR. Colress's Experiment prints at four rarities, up to a Special Art Rare and a rainbow.",
  take:
    "Shadow of the Blue Sea: Banish is the Origin Forme Giratina half, with Giratina V and VSTAR running from Super Rare to a gold Ultra Rare and Colress's Experiment as a Special Art Rare. Together with Roar it closes the main expansions of the series.",
  ladderNames: [
    "Giratina V",
    "Giratina VSTAR",
    "Drapion V",
    "Drapion VSTAR",
    "Aerodactyl V",
    "Aerodactyl VSTAR",
    "Dragonite V",
    "Dragonite VSTAR",
    "Whimsicott V",
    "Whimsicott VSTAR",
    "Kyurem V",
    "Kyurem VMAX",
    "Regigigas VSTAR",
    "Skuntank V",
    "Hisuian Sneasler V",
    "Hisuian Arcanine V",
    "Omastar V",
    "Pidgeot V",
    "Lapras",
    "Diancie",
    "Comfey",
    "Absol",
    "Thievul",
    "Lost Vacuum",
    "Colress's Experiment",
    "Brandon",
    "Candice",
    "Fantina",
  ],
  laterThan: 'swsh12pt5gg',
  tierMeaning: {
    RRR: 'Pokémon VMAX and VSTAR',
    AR: 'Pokémon illustration cards (Galarian Gallery in English)',
    SAR: 'Illustrated Pokémon V and VSTAR and Supporters',
    SR: 'Full art and alternate art Pokémon V, and full art Supporters',
    HR: 'Rainbow Pokémon VSTAR and VMAX, and rainbow Supporters',
    UR: "Gold Pok\u00e9mon VSTAR, Items and basic Energy",
  },
  chase: "Giratina V 150 is the alternate art to chase, the same art as English Lost Origin 186, numbered as a Super Rare. Giratina VSTAR follows as a rainbow (164) and a gold (169), and Colress's Experiment 158 is the Special Art Rare Supporter.",
  originsHook: "Giratina V 150 is the Chinese print of the Lost Origin 186 alternate art, and the rainbow Dragonite VSTAR 163 matches the English Pokémon GO set (81).",
  odds: {"order": ["C", "U", "R", "RH", "RR", "RRR", "K", "AR", "SR", "HR/SAR", "UR"], "pack": "5-card pack", "cardsPerPack": 5, "ratio": [{"tiers": ["C", "U"], "pct": 80}, {"tiers": ["R", "RH"], "pct": 13.75}, {"tiers": ["RR", "RRR", "K", "AR"], "pct": 5.5}, {"tiers": ["SR", "HR", "SAR", "UR"], "pct": 0.75}], "source": "pokemon.cn/tcg/product/15723"},
  faq: [{"q": "Where is the Chinese Giratina V alternate art?", "a": "Giratina V 150/131 in Shadow of the Blue Sea: Banish. In Chinese it is a Super Rare, with the same art as English Lost Origin 186/196. The rainbow Giratina VSTAR is 164 and the gold is 169."}],
}
