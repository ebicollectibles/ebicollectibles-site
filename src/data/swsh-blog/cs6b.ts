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
    { label: '5-card pack', detail: '1 holo per pack, 30 packs per box' },
    { label: '25-card pack', detail: '5 holos per pack, 24 packs per box' },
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
}
