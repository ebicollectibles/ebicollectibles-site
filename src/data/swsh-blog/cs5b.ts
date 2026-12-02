import data from '~/data/swsh-cs5b.json'
import { ORIGINS } from './cs5b-origins'
import { GALLANT_PRODUCTS, GO_EXCLUSIVE_NOTE } from './products'
import type { SwshBlogSet, SwshSetData } from './types'

// Brave Stars: Brave (CS5bC). Release date, prices and pack contents: Pokémon China's
// product catalogue. Packs per box, types and cover Pokémon: Bulbapedia.
// Japanese sources and Chinese Exclusives (cards marked 独): 52poke. Other
// products: Pokémon China's product catalogue.
export const CS5B: SwshBlogSet = {
  key: 'brave-stars-brave',
  name: 'Brave Stars: Brave',
  zh: '勇魅群星 勇',
  code: 'CS5bC',
  mark: 'CS5b',
  released: '2024-06-18',
  releasedText: 'June 18, 2024',
  data: data as SwshSetData,
  mainCount: 128,
  mainPokemon: 113,
  cardListPath: '/sets/chinese/brave-stars-brave-cs5b',
  origins: ORIGINS,
  packs: [
    { label: '5-card pack', detail: '1 holo per pack, 30 packs per box' },
    { label: '25-card pack', detail: '5 holos per pack, 24 packs per box' },
  ],
  theme:
    "It is the Grass, Water, Fighting and Metal half of Brave Stars, with Lucario on the pack. It has Pok\u00e9mon VSTAR, Radiant Pok\u00e9mon and Art Rares, and seven Chinese Exclusives, among them the Bulbasaur line and Radiant Venusaur.",
  partner: { name: 'Brave Stars: Charm', key: 'brave-stars-charm', cardListPath: '/sets/chinese/brave-stars-charm-cs5a' },
  japaneseSources:
    "Most of its cards were first printed in the Japanese Sword & Shield sets Star Birth (S9), Space Juggler (S10P), Time Gazer (S10D), Battle Region (S9a), Dark Phantasma (S10a) and Pok\u00e9mon GO (S10b).",
  products: GALLANT_PRODUCTS('Brave'),
  headline: ['158', '163', '156', '157', '173', '004'],
  headlineNote:
    "Lucario, the Pok\u00e9mon on the pack, has a Special Art Rare and a rainbow VSTAR. Origin Forme Palkia and Dialga each have gold VSTARs, and Radiant Venusaur is one of the Chinese Exclusives.",
  take:
    "Brave Stars: Brave is the Lucario half, with Lucario VSTAR as both a Special Art Rare and a rainbow Hyper Rare, and Suicune V and Lumineon V Special Art Rares behind it. Like Charm, it has seven Chinese Exclusives, cards with art printed only in Simplified Chinese.",
  ladderNames: [
    "Lucario V",
    "Lucario VSTAR",
    "Origin Forme Palkia V",
    "Origin Forme Palkia VSTAR",
    "Origin Forme Dialga V",
    "Origin Forme Dialga VSTAR",
    "Shaymin V",
    "Shaymin VSTAR",
    "Serperior V",
    "Serperior VSTAR",
    "Kleavor V",
    "Kleavor VSTAR",
    "Machamp V",
    "Machamp VMAX",
    "Melmetal V",
    "Melmetal VMAX",
    "Lumineon V",
    "Suicune V",
    "Starmie V",
    "Gallade V",
    "Conkeldurr V",
    "Slaking V",
    "Oranguru V",
    "Irida",
    "Iscan",
    "Adaman",
    "Choy",
    "Roseanne's Backup",
  ],
  exclusiveNote: GO_EXCLUSIVE_NOTE,
  laterThan: 'swsh12pt5gg',
  tierMeaning: {
    RRR: 'Pokémon VMAX and VSTAR',
    AR: 'Pokémon illustration cards (Galarian Gallery in English)',
    SAR: 'Illustrated Pokémon V, VSTAR and VMAX and Supporters',
    SR: 'Full art and alternate art Pokémon V, and full art Supporters',
    HR: 'Rainbow Pokémon VSTAR and VMAX, and rainbow Supporters',
    UR: "Gold Pok\u00e9mon VSTAR, Items, Tools and Stadiums",
  },
}
