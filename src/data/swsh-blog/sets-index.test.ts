import { describe, expect, it } from 'vitest'
import { CS1A } from './cs1a'
import { CS1B } from './cs1b'
import { CS1_5 } from './cs1-5'
import { CS2A } from './cs2a'
import { CS2B } from './cs2b'
import { CS2_5 } from './cs2-5'
import { CS3A } from './cs3a'
import { CS3B } from './cs3b'
import { CS3_5 } from './cs3-5'
import { CS4A } from './cs4a'
import { CS4B } from './cs4b'
import { CS4_5 } from './cs4-5'
import { CS5A } from './cs5a'
import { CS5B } from './cs5b'
import { CS5_5 } from './cs5-5'
import { CS6A } from './cs6a'
import { CS6B } from './cs6b'
import { CS6_5 } from './cs6-5'
import { SWSH_SETS } from './sets-index'
import { summarizeSwshSet } from './sets-summary'
import { BLOG_POSTS } from '../blog-posts'

// sets-index.ts is a small copy of facts from the full set files, so the
// "sets in order" post does not have to load every card list. This keeps it
// honest: any change to a set file must be carried into sets-index.ts.
const ALL_SWSH_SETS = [CS1A, CS1B, CS1_5, CS2A, CS2B, CS2_5, CS3A, CS3B, CS3_5, CS4A, CS4B, CS4_5, CS5A, CS5B, CS5_5, CS6A, CS6B, CS6_5]

describe('Sword & Shield set summaries', () => {
  it('match the set files', () => {
    expect(SWSH_SETS).toEqual(ALL_SWSH_SETS.map(summarizeSwshSet))
  })
  it('agree with each card list on the release date', () => {
    expect(ALL_SWSH_SETS.filter((s) => s.data.releaseDate !== s.released).map((s) => s.key)).toEqual([])
  })
  it('have all three posts for every set', () => {
    const slugs = new Set(BLOG_POSTS.map((p) => p.slug as string))
    const missing = SWSH_SETS.flatMap((s) => ['release-news', 'card-origins', 'set-guide'].map((t) => `${s.key}-${t}`)).filter((slug) => !slugs.has(slug))
    expect(missing).toEqual([])
  })
})
