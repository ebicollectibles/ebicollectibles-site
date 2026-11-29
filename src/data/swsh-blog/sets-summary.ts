import type { SwshBlogSet } from './types'

// One small record per Simplified Chinese Sword & Shield booster set, for the
// "sets in order" post. The full set files (swsh-blog/<set>.ts and their card
// JSON) are large, so the post reads the summaries in sets-index.ts instead.
// That file is produced by summarizeSwshSet() below, and sets-index.test.ts
// checks it still matches the set files, so a date or count changed there
// cannot drift from the post.

export type SwshLine = 'main' | 'enhanced'

export interface SwshSetSummary {
  /** Blog slug stem; the set's posts are <key>-release-news, -card-origins and -set-guide. */
  key: string
  name: string
  zh: string
  /** Official database code, e.g. CS1aC. */
  code: string
  /** Expansion mark printed on the card, e.g. CS1a. */
  mark: string
  /** ISO release date. */
  released: string
  cardCount: number
  /** Cards numbered up to this are the main set; the rest are secret cards. */
  mainCount: number
  exclusiveCount: number
  /** True when the set file explains its Chinese Exclusives as the re-drawn Pokémon GO (S10b) cards. */
  exclusivesFromGo: boolean
  /** Main expansion (CSxa / CSxb, a two-part set) or enhanced pack set (CSx.5). */
  line: SwshLine
  /** The two-part main set this half belongs to, e.g. "Dynamax Clash". */
  family: string
  cardListPath: string
  /** How the packs were sold, e.g. "5-card pack: 1 holo per pack, 30 packs per box". */
  packs: string[]
  /** First sentence of the set file's theme, as a caption. */
  tagline: string
  /** The set's lead card (first headline card): its image and a short description. */
  image: string
  imageCard: string
}

/** First sentence of the theme, without its leading "It is", so it reads as a caption. */
const caption = (s: string) => {
  const m = s.match(/^.*?[.!?](?=\s|$)/)
  const first = (m ? m[0] : s).trim()
  return first.replace(/^It is (\w)/, (_, c: string) => c.toUpperCase())
}

export function summarizeSwshSet(set: SwshBlogSet): SwshSetSummary {
  const lead = set.data.cards.find((c) => c.number.startsWith(`${set.headline[0]}/`))
  if (!lead) throw new Error(`${set.key}: headline card ${set.headline[0]} not in the card list`)
  const rarity = lead.rarity.replace(/\s*\([^)]*\)\s*$/, '')
  const line: SwshLine = /^CS\d+\.5C$/.test(set.code) ? 'enhanced' : 'main'
  return {
    key: set.key,
    name: set.name,
    zh: set.zh,
    code: set.code,
    mark: set.mark,
    released: set.released,
    cardCount: set.data.cardCount,
    mainCount: set.mainCount,
    exclusiveCount: set.data.exclusiveCardNumbers?.length ?? 0,
    exclusivesFromGo: /Pokémon GO set \(S10b\)/.test(set.exclusiveNote ?? ''),
    line,
    family: line === 'main' ? set.name.replace(/:.*$/, '') : set.name,
    cardListPath: set.cardListPath,
    packs: set.packs.map((p) => `${p.label}: ${p.detail}`),
    tagline: caption(set.theme),
    image: lead.image,
    imageCard: `${lead.name} ${rarity}`,
  }
}
