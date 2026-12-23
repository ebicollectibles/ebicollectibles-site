// Chinese Exclusive guard for social renders (added 2026-12-23 after six
// posts wrongly called reprinted cards "Chinese Exclusive").
//
// Rule: a slide set that says "Chinese Exclusive" (or "Only released in
// China") may only show cards that are on the site's verified list,
// src/data/chinese-exclusives.ts, or in EXTRA below with the blog post that
// confirms them. Anything else stops the render.
//
// Usage from a render script:
//   const guard = require('/home/user/ebicollectibles-site/.claude/skills/social-media-manager/exclusive-guard.cjs')
//   guard.check(deckName, slidesHtmlArray)   // throws on a bad claim
//   guard.isVerified('g3-1307.webp')         // false
//
// Local card image names: gN-XXXX.webp (Gem Pack Vol. N, card XXXX/..),
// rr-NNNN (Reward Round), ft-NNNN (Fearless Terastal), c151-NNNN
// (Collect 151), cm1c-NNN (Ascended Heroes). Pack shots, logos and other
// non-card images are ignored.
const fs = require('fs')
const path = require('path')

const DATA = path.resolve(__dirname, '../../../src/data/chinese-exclusives.ts')

// Exclusives the data file does not hold yet. Each needs the post that says so.
const EXTRA = {
  'cm1c-237': 'Mega Mawile ex 237/189: /blog/chinese-ascended-heroes-cm1c-release-news FAQ "Is the Mega Mawile ex SAR a Chinese Exclusive? Yes."',
}

// Local prefix -> set slug prefix in chinese-exclusives.ts
const PREFIX = { rr: 'reward-round', ft: 'fearless-terastal', c151: 'collect-151' }

function verifiedKeys() {
  const src = fs.readFileSync(DATA, 'utf8')
  const keys = new Set()
  for (const m of src.matchAll(/set: '([^']+)', number: '([0-9]+)\/[0-9]+'/g)) {
    const [, set, num] = m
    const n = String(parseInt(num, 10))
    const gem = set.match(/^gem-vol-(\d+)$/)
    if (gem) keys.add(`g${gem[1]}-${num}`) // Gem numbers keep their leading zero
    for (const [p, slug] of Object.entries(PREFIX)) if (set.startsWith(slug)) keys.add(`${p}-${n}`)
  }
  return keys
}
const KEYS = verifiedKeys()

function cardKey(file) {
  const m = path.basename(file).match(/^(g\d+|rr|ft|c151|cm1c)-0*(\d+)\.webp$/)
  if (!m) return null
  const [, p, n] = m
  if (/^g\d+$/.test(p)) return `${p}-${path.basename(file).match(/-(\d+)\./)[1]}`
  return `${p}-${n}`
}

function isVerified(file) {
  const k = cardKey(file)
  if (k === null) return true // not a card image
  return KEYS.has(k) || k in EXTRA
}

const CLAIM = /Chinese Exclusive|Only released in China|only released in China/
// Owner, 2026-12-22: "top chase not gold bozo, people chase the chinese
// exclusive". Calling a card THE chase or the top card is only allowed for a
// verified Chinese Exclusive. ("One of them" style wording is not matched.)
const CHASE = /the chase of|the top one|the top card|The chase:/i

function check(deckName, slides) {
  // Per slide: a slide that makes the claim may only show verified cards.
  // Reveal decks show the same card on every slide, so the claim slide
  // always carries the card it is about.
  const text = (h) => h.replace(/<style[^]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ')
  const problems = []
  slides.forEach((html, i) => {
    if (!CLAIM.test(text(html)) && !CHASE.test(text(html))) return
    const imgs = [...new Set([...html.matchAll(/([a-z0-9]+-[0-9]+\.webp)/g)].map((m) => m[1]))]
    const bad = imgs.filter((f) => !isVerified(f))
    if (bad.length) problems.push(`slide ${i + 1}: ${bad.join(', ')}`)
  })
  if (problems.length) {
    throw new Error(
      `EXCLUSIVE GUARD: "${deckName}" claims Chinese Exclusive or top chase next to unverified card(s) (${problems.join('; ')}). ` +
        "Check the set's card-origins post and src/data/chinese-exclusives.ts. Do not post this.",
    )
  }
}

// Caption check for scheduling: pass the caption and the card image name.
function checkCaption(caption, file) {
  if ((CLAIM.test(caption) || CHASE.test(caption)) && !isVerified(file)) {
    throw new Error(`EXCLUSIVE GUARD: caption claims Chinese Exclusive or top chase but ${file} is not verified.`)
  }
}

module.exports = { check, checkCaption, isVerified, KEYS, EXTRA }

if (require.main === module) {
  // node exclusive-guard.cjs g3-1307.webp g1-0109.webp ...
  // node exclusive-guard.cjs --caption "caption text" g3-1307.webp
  if (process.argv[2] === '--caption') {
    try { checkCaption(process.argv[3], process.argv[4]); console.log('OK caption'); process.exit(0) } catch (e) { console.log(e.message); process.exit(1) }
  }
  const files = process.argv.slice(2)
  if (!files.length) { console.log([...KEYS].sort().join(' '), Object.keys(EXTRA).join(' ')); process.exit(0) }
  let ok = true
  for (const f of files) { const v = isVerified(f); ok = ok && v; console.log(`${v ? 'OK ' : 'NO '} ${f}`) }
  process.exit(ok ? 0 : 1)
}
