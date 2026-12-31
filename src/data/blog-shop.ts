// Which store products each blog post sells, keyed by the set part of the
// post slug (the slug minus -release-news / -set-guide / -card-origins).
// Order is display order: slim before jumbo, single box before case.
// A set with no listing (e.g. Stellar Crystal today) just has no entry and
// its posts fall back to the card list link.
const SET_PRODUCTS: Record<string, string[]> = {
  'gem-vol-2': ['pokemon-chinese-gem-volume-2-booster-box'],
  'gem-vol-3': ['pokemon-chinese-gem-volume-3-booster-box'],
  'gem-vol-4': ['pokemon-chinese-gem-volume-4-booster-box'],
  'gem-vol-5': ['pokemon-chinese-gem-volume-5-booster-box'],
  'gem-vol-6': ['pokemon-chinese-gem-volume-6-booster-box'],
  'gem-vol-7': ['pokemon-chinese-gem-volume-7-booster-box'],
  '30th-celebration': ['pokemon-chinese-30th-celebration-booster-box'],
  'reward-round': ['pokemon-chinese-reward-round-booster-box'],
  'black-crystal-blaze': ['pokemon-chinese-black-crystal-blaze-booster-box', 'pokemon-chinese-black-crystal-blaze-jumbo-booster-box'],
  'true-mystery': ['pokemon-chinese-true-mystery-slim-booster-box', 'pokemon-chinese-true-mystery-jumbo-booster-box'],
  'blade-awakening': ['pokemon-chinese-blade-awakening-slim-booster-box', 'pokemon-chinese-blade-awakening-jumbo-booster-box'],
  'brilliant-fantasy': ['pokemon-chinese-brilliant-fantasy-slim-booster-box', 'pokemon-chinese-brilliant-fantasy-jumbo-booster-box'],
  'terastal-gathering': ['pokemon-chinese-terastal-gathering-booster-box'],
  'chasing-glory': ['pokemon-chinese-chasing-glory-slim-booster-box', 'pokemon-chinese-chasing-glory-jumbo-booster-box'],
  'black-bolt': ['pokemon-chinese-black-bolt-slim-booster-box', 'pokemon-chinese-black-bolt-jumbo-booster-box'],
  'white-flare': ['pokemon-chinese-white-flare-slim-booster-box', 'pokemon-chinese-white-flare-jumbo-booster-box'],
  // The paired release post. Listed after the two single sets so a product
  // page still resolves to its own set's posts first.
  'black-bolt-white-flare': [
    'pokemon-chinese-black-bolt-slim-booster-box',
    'pokemon-chinese-black-bolt-jumbo-booster-box',
    'pokemon-chinese-white-flare-slim-booster-box',
    'pokemon-chinese-white-flare-jumbo-booster-box',
  ],
  // Japanese sets, keyed by the set name without its code.
  'aura-seeker': ['pokemon-japanese-aura-seeker-m7-booster-box'],
  'team-rocket-briefcase': ['pokemon-chinese-glory-of-team-rocket-briefcase-set'],
  'funism-ditto-palm-size-wonders': [
    'pokemon-chinese-funism-ditto-palmsize-wonders-blind-box',
    'pokemon-chinese-funism-ditto-palmsize-wonders-blind-box-case',
  ],
  'ditto-squishy-blind-box': ['pokemon-chinese-hollybox-ditto-squishy-plush-blind-box'],
  'funism-first-partner-mini-figures': ['pokemon-chinese-funism-first-partner-blind-box'],
  'pikachu-30th-plush-keychain': [
    'pokemon-chinese-pikachu-30th-celebration-plush-keychain',
    'pokemon-chinese-pikachu-30th-celebration-plush-keychain-15',
    'pokemon-chinese-pikachu-30th-celebration-plush-keychain-17',
    'pokemon-chinese-pikachu-30th-celebration-plush-keychain-18',
    'pokemon-chinese-pikachu-30th-celebration-plush-keychain-22',
  ],
  'pikachu-gift-box': ['pokemon-chinese-radiant-crystal-pikachu-gift-box'],
  'day-night-gift-box': [
    'pokemon-chinese-day-night-ex-gift-box',
  ],
  'greninja-sylveon-display-set': [
    'pokemon-chinese-sylveon-ex-keychain-box',
    'pokemon-chinese-greninja-ex-keychain-box',
  ],
  'charizard-figure-box': [
    'pokemon-chinese-charizard-30th-celebration-figure-box',
  ],
  'nuzzle-cheeks-plush-card-display': [
    'pokemon-chinese-nuzzle-cheeks-plush-card-display-blind-box',
    'pokemon-chinese-nuzzle-cheeks-plush-card-display-blind-box-case',
  ],
  'eevee-gift-box': [
    'pokemon-chinese-eevees-exclusive-premium-box',
  ],
  'first-partner-30th-vol-1': [
    'pokemon-chinese-first-partner-30th-celebration-vol1',
  ],
  'first-partner-30th-vol-2': [
    'pokemon-chinese-first-partner-30th-celebration-vol2',
  ],
  'first-partner-30th-vol-3': [
    'pokemon-chinese-first-partner-30th-celebration-vol3',
  ],
  'eevee-dream-painting-figures': [
    'pokemon-chinese-eevee-friends-dream-painting-figures-espeon',
    'pokemon-chinese-eevee-friends-dream-painting-figures-flareon',
    'pokemon-chinese-eevee-friends-dream-painting-figures-blind-box',
    'pokemon-chinese-eevee-friends-dream-painting-figures-leafeon',
  ],
  'chinese-gem-pack-hit-rates': [
    'pokemon-chinese-gem-volume-7-booster-box',
    'pokemon-chinese-gem-volume-6-booster-box',
    'pokemon-chinese-gem-volume-5-booster-box',
    'pokemon-chinese-gem-volume-4-booster-box',
    'pokemon-chinese-gem-volume-3-booster-box',
    'pokemon-chinese-gem-volume-2-booster-box',
  ],
  'what-is-a-gem-pack': [
    'pokemon-chinese-gem-volume-7-booster-box',
    'pokemon-chinese-gem-volume-6-booster-box',
    'pokemon-chinese-gem-volume-5-booster-box',
    'pokemon-chinese-gem-volume-4-booster-box',
    'pokemon-chinese-gem-volume-3-booster-box',
    'pokemon-chinese-gem-volume-2-booster-box',
  ],
  'pikachu-dream-painting-figures': [
    'pokemon-chinese-pikachu-30th-celebration-figures-blind-box',
    'pokemon-chinese-pikachu-30th-celebration-figures-blind-box-case',
  ],
  // A news post, not tied to one set: keyed by its full slug. Listed last so
  // these products still resolve to their own set's posts first.
  'pokemon-30th-shanghai-gold-pikachu-cards-news': [
    'pokemon-chinese-30th-celebration-booster-box',
    'pokemon-chinese-pikachu-30th-celebration-figures-blind-box',
    'pokemon-chinese-pikachu-30th-celebration-plush-keychain',
  ],
  // News about a Starbucks China giveaway we do not sell: shows Pikachu-led
  // Simplified Chinese products instead.
  'starbucks-china-pokemon-lenticular-cards': [
    'pokemon-chinese-30th-celebration-booster-box',
    'pokemon-chinese-pikachu-30th-celebration-plush-keychain',
    'pokemon-chinese-gem-volume-7-booster-box',
  ],
  '30th-celebration-pikachu-cards-artists': [
    'pokemon-chinese-30th-celebration-booster-box',
    'pokemon-chinese-pikachu-30th-celebration-figures-blind-box',
    'pokemon-chinese-pikachu-30th-celebration-plush-keychain',
  ],
  // Evergreen explainers, keyed by their full slug, listed last so these
  // products still resolve to their own set's posts first.
  'are-chinese-pokemon-cards-real': [
    'pokemon-chinese-black-bolt-slim-booster-box',
    'pokemon-chinese-white-flare-slim-booster-box',
  ],
  'simplified-vs-traditional-chinese-pokemon-cards': [
    'pokemon-chinese-30th-celebration-booster-box',
    'pokemon-chinese-gem-volume-7-booster-box',
  ],
  'chinese-vs-english-pokemon-cards': [
    'pokemon-chinese-30th-celebration-booster-box',
    'pokemon-chinese-gem-volume-7-booster-box',
    'pokemon-chinese-chasing-glory-slim-booster-box',
  ],
  'are-chinese-pokemon-cards-tournament-legal': [
    'pokemon-chinese-blade-awakening-slim-booster-box',
    'pokemon-chinese-blade-awakening-jumbo-booster-box',
  ],
  // The slim vs jumbo guide sells every set's slim and jumbo boxes, newest set
  // first. Listed last so each box still resolves to its own set's posts.
  'chinese-pokemon-slim-vs-jumbo': [
    'pokemon-chinese-black-bolt-slim-booster-box',
    'pokemon-chinese-black-bolt-jumbo-booster-box',
    'pokemon-chinese-white-flare-slim-booster-box',
    'pokemon-chinese-white-flare-jumbo-booster-box',
    'pokemon-chinese-chasing-glory-slim-booster-box',
    'pokemon-chinese-chasing-glory-jumbo-booster-box',
    'pokemon-chinese-brilliant-fantasy-slim-booster-box',
    'pokemon-chinese-brilliant-fantasy-jumbo-booster-box',
    'pokemon-chinese-blade-awakening-slim-booster-box',
    'pokemon-chinese-blade-awakening-jumbo-booster-box',
    'pokemon-chinese-true-mystery-slim-booster-box',
    'pokemon-chinese-true-mystery-jumbo-booster-box',
    'pokemon-chinese-black-crystal-blaze-booster-box',
    'pokemon-chinese-black-crystal-blaze-jumbo-booster-box',
  ],
  // The beginner guide leads with the Gem Pack boxes, then the jumbo boxes it recommends next.
  'chinese-pokemon-cards-for-beginners': [
    'pokemon-chinese-gem-volume-4-booster-box',
    'pokemon-chinese-gem-volume-2-booster-box',
    'pokemon-chinese-gem-volume-7-booster-box',
    'pokemon-chinese-gem-volume-6-booster-box',
    'pokemon-chinese-white-flare-jumbo-booster-box',
    'pokemon-chinese-black-bolt-jumbo-booster-box',
  ],
  // The booster box guarantee guide sells the same slim and jumbo boxes.
  'chinese-booster-box-guaranteed-hits': [
    'pokemon-chinese-white-flare-jumbo-booster-box',
    'pokemon-chinese-white-flare-slim-booster-box',
    'pokemon-chinese-black-bolt-jumbo-booster-box',
    'pokemon-chinese-black-bolt-slim-booster-box',
    'pokemon-chinese-chasing-glory-jumbo-booster-box',
    'pokemon-chinese-chasing-glory-slim-booster-box',
    'pokemon-chinese-brilliant-fantasy-jumbo-booster-box',
    'pokemon-chinese-blade-awakening-jumbo-booster-box',
    'pokemon-chinese-true-mystery-jumbo-booster-box',
    'pokemon-chinese-black-crystal-blaze-jumbo-booster-box',
  ],
}

// A release post that covers more than one set. Each set's own page and
// product pages link to it alongside that set's guide and origins posts.
const SHARED_RELEASE_POST: Record<string, string> = {
  'black-bolt': 'black-bolt-white-flare-release-news',
  'white-flare': 'black-bolt-white-flare-release-news',
}

// Releases that share one card list, and so one set guide and one card
// origins post. Each release keeps its own release post.
const SHARED_GUIDE_KEY: Record<string, string> = {
  'collect-151-journey': 'collect-151',
  'collect-151-hope': 'collect-151',
  'collect-151-surprise': 'collect-151',
  'collect-151-gathering': 'collect-151',
}

/** Slugs of the posts about one set key, in display order: release news, set guide, card origins. */
export function blogPostSlugsForSetKey(key: string): string[] {
  const guide = SHARED_GUIDE_KEY[key] ?? key
  return [SHARED_RELEASE_POST[key] ?? `${key}-release-news`, `${guide}-set-guide`, `${guide}-card-origins`]
}

export function blogShopProductIds(slug: string): string[] {
  return SET_PRODUCTS[slug.replace(/-(release-news|set-guide|card-origins)$/, '')] ?? []
}

/** The set key ('gem-vol-7', 'chasing-glory') for a set page path like /sets/chinese/chasing-glory-csv10. */
// Japanese set pages whose posts and products are wired up, by page slug.
// Listed one by one because a Japanese set can share its name (and so its
// key) with a Chinese set, such as 30th Celebration.
const JAPANESE_SET_KEYS: Record<string, string> = {
  'aura-seeker-m7': 'aura-seeker',
}

export function blogSetKeyForSetPath(path: string): string | null {
  const jp = path.match(/^\/sets\/japanese\/([^/?#]+)/)
  if (jp) return JAPANESE_SET_KEYS[jp[1]] ?? null
  const m = path.match(/^\/sets\/chinese\/([^/?#]+)/)
  // Scarlet & Violet pages end in -csvN, Sword & Shield pages in -csNa / -csN-5.
  return m ? m[1].replace(/-csv[0-9-]+$/, '').replace(/-cs\d[0-9a-z-]*$/, '') : null
}

/** The set key for a store product, if any blog set sells it. */
export function blogSetKeyForProduct(productId: string): string | null {
  for (const [key, ids] of Object.entries(SET_PRODUCTS)) if (ids.includes(productId)) return key
  return null
}

// Products that belong together without being the same kind of thing, such
// as a set's booster box and its accessory. Each one leads the other's
// "You may also like" row.
const COMPANION_GROUPS: string[][] = [
  // Each Gem Pack booster box with the mini binders from the same volume.
  [
    'pokemon-chinese-gem-volume-3-booster-box',
    'pokemon-chinese-gem-pack-vol3-mini-folio-gengar',
    'pokemon-chinese-gem-pack-vol3-mini-folio-meowth',
    'pokemon-chinese-gem-pack-vol3-mini-folio-cubone',
  ],
  ['pokemon-chinese-gem-volume-4-booster-box', 'pokemon-chinese-gem-pack-vol4-mini-folio-ponyta'],
  [
    'pokemon-chinese-gem-volume-5-booster-box',
    'pokemon-chinese-gem-pack-vol5-mini-folio-pikachu',
    'pokemon-chinese-gem-pack-vol5-mini-folio-floragato',
    'pokemon-chinese-gem-pack-vol5-mini-folio-crocalor',
    'pokemon-chinese-gem-pack-vol5-mini-binder-quaxwell',
  ],
  ['pokemon-chinese-gem-volume-6-booster-box', 'pokemon-chinese-gem-pack-vol6-mini-folio-applin'],
]

// Fixed suggestion rows: the listing on the left leads its row with the
// products on the right, in this order.
const DITTO_SQUISHY = 'pokemon-chinese-hollybox-ditto-squishy-plush-blind-box'
const DITTO_FUNISM = 'pokemon-chinese-funism-ditto-palmsize-wonders-blind-box'
const DITTO_STICKERS = 'pokemon-chinese-hollybox-ditto-crystal-sticker-sheets'
const COMPANION_LEADS: Record<string, string[]> = {
  // The three Ditto lines point at each other: the HOLLYBOX sticker
  // sheets, the HOLLYBOX squishy plush and the Funism blind box.
  [DITTO_STICKERS]: [DITTO_SQUISHY, DITTO_FUNISM],
  'pokemon-chinese-hollybox-ditto-crystal-sticker-sheet-ditto': [DITTO_SQUISHY, DITTO_FUNISM],
  'pokemon-chinese-hollybox-ditto-crystal-sticker-sheet-bad-at-transforming': [DITTO_SQUISHY, DITTO_FUNISM],
  [DITTO_SQUISHY]: [DITTO_FUNISM, DITTO_STICKERS],
  'pokemon-chinese-funism-ditto-palmsize-wonders': [DITTO_SQUISHY, DITTO_STICKERS],
  [DITTO_FUNISM]: [DITTO_SQUISHY, DITTO_STICKERS],
  'pokemon-chinese-funism-ditto-palmsize-wonders-blind-box-case': [DITTO_SQUISHY, DITTO_STICKERS],
}

/** Ids of the products that go with this one, for the top of its "You may also like" row. */
export function companionProductIds(productId: string): string[] {
  const leads = COMPANION_LEADS[productId]
  if (leads) return leads
  return COMPANION_GROUPS.filter((g) => g.includes(productId)).flatMap((g) => g.filter((id) => id !== productId))
}
