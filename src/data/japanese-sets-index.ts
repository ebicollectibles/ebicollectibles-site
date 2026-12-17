// Japanese set card lists, shown on /sets/japanese and in the sitemap.
// `draft: true` keeps a set out of both (its own page should then also set
// noindex in its config).

export interface JapaneseSetSummary {
  slug: string
  path: string // e.g. '/sets/japanese/aura-seeker'
  name: string // English name used by English-language sites
  nameJa: string // official Japanese name
  series: string
  code: string // the set's own code, matching its data file
  cardCount: number
  releaseDate: string
  tagline: string
  heroImage: string
  heroAlt: string
  packImage?: { src: string; w: number; h: number }
  glow1: string
  glow2: string
  draft: boolean
}

export const JAPANESE_SETS: JapaneseSetSummary[] = [
  {
    slug: 'mega-brave-m1l',
    path: '/sets/japanese/mega-brave-m1l',
    name: 'Mega Brave',
    nameJa: '拡張パック「メガブレイブ」',
    series: 'Japanese Mega Evolution',
    code: 'M1L',
    // 63-card main set plus 29 secret rares (064-092).
    cardCount: 92,
    releaseDate: '2025-08-01',
    tagline: 'Mega Lucario ex, and one of the two Japanese sets behind Mega Evolution',
    heroImage: 'https://www.pokemon-card.com/assets/images/card_images/large/M1L/048445_P_MRUKARIOEX.jpg',
    heroAlt: 'Mega Lucario ex 088/063, Special Art Rare',
    packImage: { src: '/assets/sets/packs/jp-mega-brave-m1l.webp', w: 376, h: 760 },
    glow1: 'rgb(50 90 170 / .30)',
    glow2: 'rgb(170 60 40 / .22)',
    draft: false,
  },
  {
    slug: 'mega-symphonia-m1s',
    path: '/sets/japanese/mega-symphonia-m1s',
    name: 'Mega Symphonia',
    nameJa: '拡張パック「メガシンフォニア」',
    series: 'Japanese Mega Evolution',
    code: 'M1S',
    // 63-card main set plus 29 secret rares (064-092).
    cardCount: 92,
    releaseDate: '2025-08-01',
    tagline: 'Mega Gardevoir ex, and the sister set to Mega Brave behind Mega Evolution',
    heroImage: 'https://www.pokemon-card.com/assets/images/card_images/large/M1S/048473_P_MSANAITOEX.jpg',
    heroAlt: 'Mega Gardevoir ex 087/063, Special Art Rare',
    packImage: { src: '/assets/sets/packs/jp-mega-symphonia-m1s.webp', w: 376, h: 760 },
    glow1: 'rgb(200 50 140 / .30)',
    glow2: 'rgb(40 140 90 / .22)',
    draft: false,
  },
  {
    slug: 'inferno-x-m2',
    path: '/sets/japanese/inferno-x-m2',
    name: 'Inferno X',
    nameJa: '拡張パック「インフェルノX」',
    series: 'Japanese Mega Evolution',
    code: 'M2',
    // 80-card main set plus 36 secret rares (081-116).
    cardCount: 116,
    releaseDate: '2025-09-26',
    tagline: 'Mega Charizard X ex, and the Japanese set behind Phantasmal Flames',
    heroImage: 'https://www.pokemon-card.com/assets/images/card_images/large/M2/048516_P_MRIZADONXEX.jpg',
    heroAlt: 'Mega Charizard X ex 110/080, Special Art Rare',
    packImage: { src: '/assets/sets/packs/jp-inferno-x-m2.webp', w: 376, h: 760 },
    glow1: 'rgb(40 90 200 / .30)',
    glow2: 'rgb(220 90 30 / .22)',
    draft: false,
  },
  {
    slug: 'mega-dream-ex-m2a',
    path: '/sets/japanese/mega-dream-ex-m2a',
    name: 'MEGA Dream ex',
    nameJa: 'ハイクラスパック「MEGAドリームex」',
    series: 'Japanese Mega Evolution',
    code: 'M2a',
    // 193-card main set plus 57 secret rares (194-250).
    cardCount: 250,
    releaseDate: '2025-11-28',
    tagline: 'Mega Dragonite ex leads a 250-card high-class pack with the first Mega Attack Rares',
    heroImage: 'https://www.pokemon-card.com/assets/images/card_images/large/M2a/050006_P_MKAIRIXYUEX.jpg',
    heroAlt: 'Mega Dragonite ex 246/193, Special Art Rare',
    packImage: { src: '/assets/sets/packs/jp-mega-dream-ex-m2a.webp', w: 376, h: 760 },
    glow1: 'rgb(220 180 40 / .30)',
    glow2: 'rgb(120 160 40 / .22)',
    draft: false,
  },
  {
    slug: 'nihil-zero-m3',
    path: '/sets/japanese/nihil-zero-m3',
    name: 'Nihil Zero',
    nameJa: '拡張パック「ムニキスゼロ」',
    series: 'Japanese Mega Evolution',
    code: 'M3',
    // 80-card main set plus 37 secret rares (081-117).
    cardCount: 117,
    releaseDate: '2026-01-23',
    tagline: 'Mega Zygarde ex, and the Japanese set (Munikis Zero) behind Perfect Order',
    heroImage: 'https://www.pokemon-card.com/assets/images/card_images/large/M3/050080_P_MJIGARUDEEX.jpg',
    heroAlt: 'Mega Zygarde ex 113/080, Special Art Rare',
    packImage: { src: '/assets/sets/packs/jp-nihil-zero-m3.webp', w: 376, h: 760 },
    glow1: 'rgb(40 140 70 / .30)',
    glow2: 'rgb(20 70 50 / .25)',
    draft: false,
  },
  {
    slug: 'ninja-spinner-m4',
    path: '/sets/japanese/ninja-spinner-m4',
    name: 'Ninja Spinner',
    nameJa: '拡張パック「ニンジャスピナー」',
    series: 'Japanese Mega Evolution',
    code: 'M4',
    // 83-card main set plus 37 secret rares (084-120).
    cardCount: 120,
    releaseDate: '2026-03-13',
    tagline: 'Mega Greninja ex, and the Japanese set behind Chaos Rising',
    heroImage: 'https://www.pokemon-card.com/assets/images/card_images/large/M4/050213_P_MGEKKOUGAEX.jpg',
    heroAlt: 'Mega Greninja ex 114/083, Special Art Rare',
    packImage: { src: '/assets/sets/packs/jp-ninja-spinner-m4.webp', w: 376, h: 760 },
    glow1: 'rgb(40 110 170 / .30)',
    glow2: 'rgb(150 40 90 / .22)',
    draft: false,
  },
  {
    slug: 'abyss-eye-m5',
    path: '/sets/japanese/abyss-eye-m5',
    name: 'Abyss Eye',
    nameJa: '拡張パック「アビスアイ」',
    series: 'Japanese Mega Evolution',
    code: 'M5',
    // 81-card main set plus 37 secret rares (082-118).
    cardCount: 118,
    releaseDate: '2026-05-22',
    tagline: 'Mega Darkrai ex, and the Japanese set behind Pitch Black',
    heroImage: 'https://www.pokemon-card.com/assets/images/card_images/large/M5/050334_P_MDAKURAIEX.jpg',
    heroAlt: 'Mega Darkrai ex 114/081, Special Art Rare',
    packImage: { src: '/assets/sets/packs/jp-abyss-eye-m5.webp', w: 376, h: 760 },
    glow1: 'rgb(90 40 120 / .30)',
    glow2: 'rgb(160 30 50 / .22)',
    draft: false,
  },
  {
    slug: 'storm-emeralda-m6',
    path: '/sets/japanese/storm-emeralda-m6',
    name: 'Storm Emeralda',
    nameJa: '拡張パック「ストームエメラルダ」',
    series: 'Japanese Mega Evolution',
    code: 'M6',
    cardCount: 113,
    releaseDate: '2026-07-31',
    tagline: 'Mega Rayquaza ex, and the Japanese set behind Delta Reign',
    heroImage: 'https://www.pokemon-card.com/assets/images/card_images/large/M6/050551_P_MREKKUUZAIEKKUSU.jpg',
    heroAlt: 'Mega Rayquaza ex 110/076, Special Art Rare',
    packImage: { src: '/assets/sets/packs/jp-storm-emeralda-m6.webp', w: 376, h: 760 },
    glow1: 'rgb(28 120 82 / .30)',
    glow2: 'rgb(70 150 170 / .24)',
    draft: false,
  },
  {
    slug: '30th-celebration-m6a',
    path: '/sets/japanese/30th-celebration-m6a',
    name: '30th Celebration',
    nameJa: 'ポケモンカードゲーム MEGA 拡張パック「30th CELEBRATION」',
    series: 'Japanese Mega Evolution',
    code: 'M6a',
    cardCount: 173,
    releaseDate: '2026-09-16',
    tagline: '30 different Pikachu, 30 classic reprints and 2 Futuristic Rares',
    heroImage: 'https://www.pokemon-card.com/assets/images/card_images/large/M6a/050956_P_PIKACHIXYUUIEKKUSU.jpg',
    heroAlt: 'Pikachu ex 126/103, Special Art Rare',
    packImage: { src: '/assets/sets/packs/jp-30th-celebration-m6a.webp', w: 376, h: 760 },
    glow1: 'rgb(222 185 97 / .30)',
    glow2: 'rgb(90 45 5 / .25)',
    draft: false,
  },
  {
    slug: 'aura-seeker-m7',
    path: '/sets/japanese/aura-seeker-m7',
    name: 'Aura Seeker',
    nameJa: '拡張パック「ハドウシーカー」',
    series: 'Japanese Mega Evolution',
    code: 'M7',
    // 78-card main set plus 36 secret rares (079-114).
    cardCount: 114,
    releaseDate: '2026-11-27',
    tagline: 'Mega Lucario Z ex leads, with a gold Mega Ultra Rare',
    heroImage: '/assets/sets/cards/jp-m7/110.webp',
    heroAlt: 'Mega Lucario Z ex 110/078, Special Art Rare',
    packImage: { src: '/assets/sets/packs/jp-aura-seeker-m7.webp', w: 376, h: 760 },
    glow1: 'rgb(40 90 180 / .30)',
    glow2: 'rgb(60 40 120 / .25)',
    draft: false,
  },
]

/** Sets that are switched on: listed and in the sitemap. */
export const LIVE_JAPANESE_SETS = JAPANESE_SETS.filter((s) => !s.draft)
