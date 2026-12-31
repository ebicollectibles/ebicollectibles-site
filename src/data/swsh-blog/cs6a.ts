import data from '~/data/swsh-cs6a.json'
import { ORIGINS } from './cs6a-origins'
import { MARINE_PRODUCTS } from './products'
import type { SwshBlogSet, SwshSetData } from './types'

// Shadow of the Blue Sea: Roar (CS6aC). Release date, prices and pack contents: Pokémon China's
// product catalogue. Packs per box, types and cover Pokémon: Bulbapedia.
// Japanese sources and Chinese Exclusives (cards marked 独): 52poke. Other
// products: Pokémon China's product catalogue.
export const CS6A: SwshBlogSet = {
  key: 'shadow-of-the-blue-sea-roar',
  name: 'Shadow of the Blue Sea: Roar',
  zh: '碧海暗影 啸',
  code: 'CS6aC',
  mark: 'CS6a',
  released: '2024-09-20',
  releasedText: 'September 20, 2024',
  data: data as SwshSetData,
  mainCount: 131,
  mainPokemon: 119,
  cardListPath: '/sets/chinese/shadow-of-the-blue-sea-roar-cs6a',
  origins: ORIGINS,
  packs: [
    { label: '5-card pack', detail: '1 holo per pack, sold as single packs, not by the box' },
    { label: '25-card pack', detail: '5 holos per pack, 6 packs per box' },
  ],
  theme:
    "It is the Grass, Fire, Lightning and Metal half of Shadow of the Blue Sea, with Lugia on the pack, and its Zapdos is a Chinese Exclusive.",
  partner: { name: 'Shadow of the Blue Sea: Banish', key: 'shadow-of-the-blue-sea-banish', cardListPath: '/sets/chinese/shadow-of-the-blue-sea-banish-cs6b' },
  japaneseSources:
    "Most of its cards were first printed in the Japanese Sword & Shield sets Paradigm Trigger (S12), Lost Abyss (S11) and Incandescent Arcana (S11a).",
  products: MARINE_PRODUCTS('Roar'),
  headline: ['146', '161', '167', '156', '154', '157'],
  headlineNote:
    "Lugia, the Pok\u00e9mon on the pack, has a full art and an alternate art Lugia V and a rainbow and a gold Lugia VSTAR. Entei V, Raikou V and Zamazenta V are Special Art Rares.",
  take:
    "Shadow of the Blue Sea: Roar is the Lugia half of the last main Sword & Shield expansion in Chinese. Lugia V and VSTAR run from Super Rare to a gold Ultra Rare, Raikou V leads the Special Art Rares, and its Zapdos is a Chinese Exclusive.",
  ladderNames: [
    "Lugia V",
    "Lugia VSTAR",
    "Hisuian Lilligant V",
    "Hisuian Lilligant VSTAR",
    "Magnezone V",
    "Magnezone VSTAR",
    "Regieleki V",
    "Regieleki VMAX",
    "Beedrill V",
    "Galarian Perrserker V",
    "Entei V",
    "Raikou V",
    "Zamazenta V",
    "Simisear VSTAR",
    "Reshiram V",
    "Magearna V",
    "Ho-Oh V",
    "Magmortar",
    "Electivire",
    "Miltank",
    "Volo",
    "Serena",
    "Thorton",
    "Wallace",
    "Miss Fortune Sisters",
  ],
  exclusiveNote:
    'It is the card that came from the Japanese Pokémon GO set (S10b): the Simplified Chinese printing gives it a new illustration and drops the Pokémon GO logo.',
  laterThan: 'swsh12pt5gg',
  tierMeaning: {
    RRR: 'Pokémon VMAX and VSTAR',
    AR: 'Pokémon illustration cards (Galarian Gallery in English)',
    SAR: 'Illustrated Pokémon V and VSTAR and Supporters',
    SR: 'Full art and alternate art Pokémon V, and full art Supporters',
    HR: 'Rainbow Pokémon VSTAR and VMAX, and rainbow Supporters',
    UR: "Gold Pok\u00e9mon VSTAR and basic Energy",
  },
  chase: "Lugia V 146 is the card: the alternate art English collectors know as Silver Tempest 186, numbered here as a Super Rare. Lugia VSTAR follows as a rainbow (161) and a gold (167), and Raikou V 156 leads the Special Art Rares.",
  originsHook: "Lugia V 146 is the Chinese print of the Silver Tempest 186 alternate art, and all four Special Art Rares, Entei V, Simisear VSTAR, Raikou V and Zamazenta V, match the Crown Zenith Galarian Gallery.",
  faq: [{"q": "Where is the Chinese Lugia V alternate art?", "a": "Lugia V 146/131 in Shadow of the Blue Sea: Roar. In Chinese it is a Super Rare, with the same art as English Silver Tempest 186/195. The rainbow Lugia VSTAR is 161 and the gold is 167."}],
}
