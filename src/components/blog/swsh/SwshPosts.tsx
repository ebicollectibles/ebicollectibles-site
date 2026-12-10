import * as React from 'react'
import { useId } from 'react'
import { Link } from '@tanstack/react-router'
import { chunk } from '~/lib/chunk'
import { Zh } from '~/components/blog/Zh'
import { RarityAbbr, rarityFullName } from '~/components/blog/RarityAbbr'
import { RARITY_NAME } from '~/components/blog/rarityNames'
import { ChineseExclusiveBadge } from '~/components/blog/ChineseExclusive'
import { BlogPostLayout } from '~/components/blog/BlogPostLayout'
import { safeJsonLd } from '~/lib/gem-sets/head'
import { BLOG_SITE_URL, blogSeoDescription, blogSeoTitle, blogShareImage, type BlogPostSummary } from '~/data/blog-posts'
import blogCssUrl from '~/styles/blog.css?url'
import { EN_SET_NAME, type EnSet, type SwshBlogSet, type SwshCard, type SwshOdds } from '~/data/swsh-blog/types'

// Shared layout for the Simplified Chinese Sword & Shield series: a set
// overview, a card origins guide and a set guide for each booster set. Each
// set's facts live in src/data/swsh-blog/<set>.ts; this file only arranges
// them, so every set's three posts read the same way.

type Status = { live: boolean; liveAt: string | null }

/** Rarity code from "Hyper Rare (HR)" -> "HR". */
const code = (r: string) => r.match(/\(([^)]+)\)/)?.[1] ?? r

/** The order the set lists its rarities, lowest first. */
const TIER_ORDER = ['C', 'U', 'R', 'RR', 'RRR', 'A', 'K', 'S', 'CHR', 'AR', 'SR', 'SSR', 'CSR', 'SAR', 'HR', 'UR']

/** What each Simplified Chinese Sword & Shield rarity is, in English-collector terms. */
const TIER_MEANING: Record<string, string> = {
  C: 'Common',
  U: 'Uncommon',
  R: 'Rare, including holo Rares',
  RR: 'Pokémon V',
  RRR: 'Pokémon VMAX',
  A: 'Amazing Rare Pokémon, with a rainbow holo splash',
  K: 'Radiant Pokémon',
  S: 'Shiny Pokémon (the Shiny Vault cards in English)',
  SR: 'Full art Pokémon V and full art Supporters',
  SSR: 'Shiny Pokémon V and VMAX',
  HR: 'Rainbow Pokémon VMAX and rainbow Supporters',
  UR: 'Gold Items, Tools, Stadiums and Pokémon',
}

const meaning = (set: SwshBlogSet, tier: string) => set.tierMeaning?.[tier] ?? TIER_MEANING[tier] ?? ''

export function swshHead(post: BlogPostSummary, loaderData: Status | undefined) {
  return {
    meta: [
      { title: blogSeoTitle(post) },
      { name: 'robots', content: loaderData?.live ? 'index, follow' : 'noindex, nofollow' },
      { name: 'description', content: blogSeoDescription(post) },
      { property: 'og:title', content: post.title },
      { property: 'og:description', content: post.excerpt },
      { property: 'og:image', content: blogShareImage(post) },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:alt', content: post.heroAlt },
      { name: 'twitter:image', content: blogShareImage(post) },
      { name: 'twitter:image:alt', content: post.heroAlt },
      { property: 'article:published_time', content: post.date },
      ...(loaderData?.liveAt ? [{ property: 'article:modified_time', content: loaderData.liveAt.slice(0, 10) }] : []),
      { property: 'og:type', content: 'article' },
      { property: 'og:url', content: `${BLOG_SITE_URL}${post.path}` },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    links: [
      { rel: 'stylesheet', href: blogCssUrl },
      { rel: 'canonical', href: `${BLOG_SITE_URL}${post.path}` },
    ],
  }
}

type Faq = { q: string; a: string }

function JsonLd({ post, status, faq }: { post: BlogPostSummary; status: Status; faq: Faq[] }) {
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: status.liveAt?.slice(0, 10) ?? post.date,
    image: post.heroImage,
    url: `${BLOG_SITE_URL}${post.path}`,
    mainEntityOfPage: `${BLOG_SITE_URL}${post.path}`,
    author: { '@type': 'Organization', name: 'EBI Collectibles', url: BLOG_SITE_URL },
    publisher: {
      '@type': 'Organization',
      name: 'EBI Collectibles',
      url: BLOG_SITE_URL,
      logo: { '@type': 'ImageObject', url: `${BLOG_SITE_URL}/assets/ebi-logo.jpg`, width: 240, height: 240 },
    },
  }
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(articleJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }} />
    </>
  )
}

function Toc({ items }: { items: { id: string; label: string }[] }) {
  return (
    <nav className="toc" aria-label="In this guide">
      <p className="toc-title">In this guide</p>
      <ol>
        {items.map((t) => (
          <li key={t.id}>
            <a href={`#${t.id}`}>{t.label}</a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

function FaqList({ faq }: { faq: Faq[] }) {
  return (
    <div className="faq">
      {faq.map((f) => (
        <details key={f.q}>
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  )
}

function DataTable({ caption, head, rows }: { caption: string; head: string[]; rows: (string | number)[][] }) {
  const id = useId()
  return (
    <div className="table-scroll" role="group" aria-labelledby={id} tabIndex={0}>
      <table className="data-table">
        <caption id={id} className="sr-only">
          {caption}
        </caption>
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <th scope="row">{r[0]}</th>
              {r.slice(1).map((c, j) => (
                <td key={j}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const isExclusive = (set: SwshBlogSet, c: SwshCard) => (set.data.exclusiveCardNumbers ?? []).includes(c.number)

/** The set's Chinese Exclusives, in number order. */
const exclusivesOf = (set: SwshBlogSet) => set.data.cards.filter((c) => isExclusive(set, c))

/** Each Chinese Exclusive with its image, badge and the English Pokémon GO card it replaces. */
function ExclusiveList({ set }: { set: SwshBlogSet }) {
  const ex = exclusivesOf(set)
  const replaces = (c: SwshCard) => set.origins.find((o) => o[0] === c.number.slice(0, 3) && o[1] === 'cn')?.[2]
  return (
    <ul className={`card-grid cols-${ex.length >= 4 ? 4 : 3}`}>
      {ex.map((c) => (
        <li key={c.number}>
          <figure>
            <img src={c.image} alt={`${c.name} ${c.number} ${rarityFullName(c.rarity)}, Chinese Exclusive, ${set.name}`} loading="lazy" width={300} height={419} />
            <figcaption>
              <ChineseExclusiveBadge />
              <strong>{c.name}</strong>
              {c.number} · {rarityFullName(c.rarity)}
              {replaces(c) ? ` · replaces ${replaces(c)}` : ''}
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  )
}

/** The "Does <set> have Chinese Exclusives?" FAQ entry, shared by all three posts. */
function exclusiveFaq(set: SwshBlogSet, noEnglish: number): Faq {
  const ex = exclusivesOf(set)
  return {
    q: `Does ${set.name} have Chinese Exclusives?`,
    a: ex.length
      ? `Yes, ${ex.length}: ${andList(ex.map((c) => `${c.name} ${c.number.slice(0, 3)}`))}. ${set.exclusiveNote ?? ''}`.trim()
      : noEnglish
        ? `No. Every card's art was printed outside China too.`
        : `No. Every card in ${set.name} matches an English card with the same illustration.`,
  }
}

function Gallery({ set, cards, cols }: { set: SwshBlogSet; cards: SwshCard[]; cols: number }) {
  return (
    <ul className={`card-grid cols-${cols}`}>
      {cards.map((c) => (
        <li key={c.number}>
          <figure>
            <img
              src={c.image}
              alt={`${c.name} ${c.number} ${rarityFullName(c.rarity)}${isExclusive(set, c) ? ', Chinese Exclusive' : ''}, ${set.name}`}
              loading="lazy"
              width={300}
              height={419}
            />
            <figcaption>
              {isExclusive(set, c) && <ChineseExclusiveBadge />}
              <strong>{c.name}</strong>
              {c.number} · {rarityFullName(c.rarity)}
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  )
}

// ---------- shared facts, worked out from the set's card data ----------

function facts(set: SwshBlogSet) {
  const cards = set.data.cards
  const no = (c: SwshCard) => +c.number.slice(0, 3)
  const main = cards.filter((c) => no(c) <= set.mainCount)
  const secret = cards.filter((c) => no(c) > set.mainCount)
  const tiers = TIER_ORDER.map((t) => {
    const list = cards.filter((c) => code(c.rarity) === t)
    if (!list.length) return null
    const nums = list.map(no)
    const inSecret = nums.every((n) => n > set.mainCount)
    const range = inSecret ? `${String(Math.min(...nums)).padStart(3, '0')} to ${String(Math.max(...nums)).padStart(3, '0')}` : 'Main set, mixed in'
    return { tier: t, name: RARITY_NAME[t] ?? t, count: list.length, range, inSecret, cards: list }
  }).filter((t): t is NonNullable<typeof t> => t !== null)
  const reverse = cards.filter((c) => ['C', 'U', 'R'].includes(code(c.rarity))).length
  const pokemon = set.mainPokemon
  const byNo = new Map(cards.map((c) => [c.number.slice(0, 3), c]))
  return { cards, main, secret, tiers, reverse, prints: cards.length + reverse, pokemon, byNo }
}

function originStats(set: SwshBlogSet) {
  const f = facts(set)
  const rows = set.origins.map(([cn, src, en, illus]) => {
    const c = f.byNo.get(cn)!
    return { cn, src, en, illus, name: c.name, rarity: code(c.rarity), image: c.image }
  })
  const counts = (Object.keys(EN_SET_NAME) as EnSet[])
    .map((s) => ({ s, n: rows.filter((r) => r.src === s).length }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n)
  const top = counts.slice(0, 3).map((c) => c.s)
  /** Cards whose art has no English print. */
  const noEn = rows.filter((r) => r.src === 'jp')
  const ex = rows.filter((r) => r.src === 'cn')
  return { f, rows, counts, top, noEn, ex }
}

/** How a main-set rarity reads in a list: "mixes Commons, Uncommons, Rares, Pokémon V, ..." */
const MAIN_LABEL: Record<string, string> = { C: 'Commons', U: 'Uncommons', R: 'Rares', A: 'Amazing Rares', K: 'Radiant Pokémon' }
const andList = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
/** "All 6 Ultra Rares", "Both Ultra Rares", "The one Character Super Rare". */
const allOf = (n: number, name: string) => (n === 1 ? `The one ${name === 'Shiny' ? 'Shiny card' : name}` : n === 2 ? `Both ${plural(name)}` : `All ${n} ${plural(name)}`)
const p3 = (n: number) => String(n).padStart(3, '0')
const nf = (n: number) => n.toLocaleString('en-US')
/** "Hyper Rare" -> "Hyper Rares", "Shiny" -> "Shiny cards". */
// The set's star Pokémon for the opening line: its headline cards in order, Pokémon only, one per species.
const TRAINER = /('s |Energy|^(Oleana|Marnie|Leon|Nessa|Lance|Raihan|Melony|Cynthia|Irida|Adaman|Kamado|Professor|Boss|Ultra Ball))/
const baseName = (n: string) => n.replace(/ (VMAX|VSTAR|V|GX|ex)$/, '')
function stars(set: SwshBlogSet, max = 3): string[] {
  const byNo = new Map(set.data.cards.map((c) => [c.number.slice(0, 3), c]))
  const out: string[] = []
  for (const n of set.headline) {
    const c = byNo.get(n)
    if (!c || TRAINER.test(c.name) || out.some((x) => baseName(x) === baseName(c.name))) continue
    out.push(c.name)
    if (out.length === max) break
  }
  return out
}
/** Empty table cell: no card at this rarity. */
const NONE = 'None'
const ORDINAL = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth']
const plural = (name: string) => (name === 'Shiny' ? 'Shiny cards' : `${name}s`)

// ---------- Pokémon China's odds chart ----------

/** "RH" -> "random holo", "HR/SAR" -> "Hyper Rare and Special Art Rare". */
const chartName = (col: string) =>
  col
    .split('/')
    .map((t) => (t === 'RH' ? 'random holo' : (RARITY_NAME[t] ?? t)))
    .join(' and ')
const chartRank = (odds: SwshOdds, tier: string) => odds.order.findIndex((col) => col.split('/').includes(tier))
const groupName = (tiers: string[]) => andList(tiers.map((t) => (t === 'RH' ? 'random holos' : plural(RARITY_NAME[t] ?? t))))
const pct = (n: number) => `${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}%`

/** Where the secret numbering and the chart disagree: a rarity numbered after another but ranked more common. */
function oddsSurprises(set: SwshBlogSet, odds: SwshOdds) {
  const secret = facts(set).tiers.filter((t) => t.inSecret)
  const out: string[] = []
  for (let i = 0; i < secret.length; i++)
    for (let j = i + 1; j < secret.length; j++) {
      const a = secret[i]
      const b = secret[j]
      const ra = chartRank(odds, a.tier)
      const rb = chartRank(odds, b.tier)
      if (ra >= 0 && rb >= 0 && rb < ra)
        out.push(`the ${plural(b.name)} (${b.range}) are numbered after the ${plural(a.name)}, but the chart ranks them as more common`)
    }
  return out
}

/** The chart's top group as "one card in about N packs". */
function topShare(odds: SwshOdds) {
  const top = odds.ratio?.[odds.ratio.length - 1]
  if (!top) return null
  const packs = Math.round(100 / (top.pct * odds.cardsPerPack))
  return { top, packs, names: groupName(top.tiers) }
}

/** One plain answer to "did Pokémon China publish pull rates?", used by the overview and the set guide. */
function oddsAnswer(set: SwshBlogSet): string {
  const odds = set.odds
  if (!odds)
    return `We have not found an official odds chart for ${set.name}. The Pokémon China product pages we found give the cards and holos in each pack, so we do not estimate pull rates.`
  const order = andList(odds.order.map(chartName))
  const share = topShare(odds)
  if (share)
    return `Yes. Pokémon China's chart for the ${odds.pack} gives the share of all cards printed: ${odds.ratio!.map((g) => `${groupName(g.tiers)} ${pct(g.pct)}`).join(', ')}. With ${odds.cardsPerPack} cards in a pack, that top group works out to about one card in every ${share.packs} packs on average. That is an average, not a guarantee for any box.`
  return `Not as percentages. Pokémon China published a chart for the ${odds.pack} that ranks the rarities from most to least common (${order}), with the number of cards at each rarity, but it gives no pull rates.`
}

/** The odds section: the official chart as a table, where the numbering misleads, and the production share. */
function OddsSection({ set, id }: { set: SwshBlogSet; id: string }) {
  const odds = set.odds
  const f = facts(set)
  if (!odds)
    return (
      <>
        <h2 id={id}>Pull rates</h2>
        <p>{oddsAnswer(set)} The rarity table above shows how many cards each rarity has, the closest guide we can give to how hard each one is to complete.</p>
      </>
    )
  const count = (col: string) =>
    col
      .split('/')
      .map((t) => (t === 'RH' ? f.reverse : (f.tiers.find((x) => x.tier === t)?.count ?? 0)))
      .reduce((a, b) => a + b, 0)
  const surprises = oddsSurprises(set, odds)
  const share = topShare(odds)
  return (
    <>
      <h2 id={id}>Pull rates: the official chart</h2>
      <p>
        Pokémon China's odds chart for the {set.name} {odds.pack} ranks every rarity from most to least common. The random holo is the
        Commons, Uncommons and Rares again with a holo finish, so it counts the same {f.reverse} cards.
      </p>
      <DataTable
        caption={`${set.name} rarities from most to least common, from Pokémon China's chart`}
        head={['Rank', 'Rarity', 'Cards']}
        rows={odds.order.map((col, i) => [i + 1, col === 'RH' ? 'Random holo' : `${chartName(col)} (${col})`, count(col)])}
      />
      <p className="table-note">Order and card counts from Pokémon China's official chart. Rank 1 is the most common.</p>
      {surprises.length > 0 && (
        <p>
          <strong>The numbers do not follow the odds.</strong> In {set.name}, {andList(surprises)}.
        </p>
      )}
      {share && (
        <>
          <p>The chart also gives the share of all cards printed for each group of rarities:</p>
          <DataTable
            caption={`${set.name} share of cards printed by rarity group`}
            head={['Rarities', 'Share of cards printed']}
            rows={odds.ratio!.map((g) => [groupName(g.tiers).replace(/^r/, 'R'), pct(g.pct)])}
          />
          <p>
            {share.names} together are {pct(share.top.pct)} of the cards printed. With {odds.cardsPerPack} cards in a pack, that is about one of
            them in every {share.packs} packs on average. It is an average across all production, not a promise for any one box.
          </p>
        </>
      )}
    </>
  )
}

/** Shiny Vault cards per Simplified Chinese set, counted from each set's card origins (src/data/swsh-blog/*-origins.ts). */
const SHINY_VAULT_SPLIT =
  '45 in Dynamax Clash: Thunder, 32 in Dynamax Clash: Flame, 17 in Dynamax Tactics, 6 in each half of Vivid Portrayals and 4 in Brilliant Counterattack'

/** "Is there a Chinese Shiny Star V?" for the sets that carry Shiny Vault cards. */
function shinyFaq(set: SwshBlogSet): Faq[] {
  const n = set.origins.filter((o) => o[1] === 'swsh45sv').length
  if (!n) return []
  return [
    {
      q: 'Is there a Chinese Shiny Star V?',
      a: `Not as one set. The shiny cards that Japan released in Shiny Star V, and English in the Shining Fates Shiny Vault, were spread across the early Simplified Chinese Sword & Shield sets: ${SHINY_VAULT_SPLIT}. ${set.name} has ${n} of them.`,
    },
  ]
}

// ---------- set overview ----------

export function SwshOverviewPost({ set, post, status }: { set: SwshBlogSet; post: BlogPostSummary; status: Status }) {
  const f = facts(set)
  const { counts, noEn, ex } = originStats(set)
  const noTwin = noEn.length + ex.length
  const headline = set.headline.map((n) => f.byNo.get(n)!).filter(Boolean)
  const lead = headline[0]
  const topSecret = f.tiers.filter((t) => t.inSecret)
  const topTier = topSecret[topSecret.length - 1]
  // The biggest English sources: the top two, plus up to two more with at least five cards.
  const enList = counts.filter((c, i) => i < 2 || (i < 4 && c.n >= 5)).map((c) => `${EN_SET_NAME[c.s]} (${c.n})`)
  const others = counts.length - enList.length
  const faq: Faq[] = [
    { q: `When was ${set.name} released?`, a: `${set.releasedText}, in mainland China. It is a Simplified Chinese set from the Sword & Shield series.` },
    {
      q: `How many cards are in ${set.name}?`,
      a: `${f.cards.length} numbered cards: ${set.mainCount} in the main set and ${f.secret.length} secret cards numbered above ${set.mainCount}. Every Common, Uncommon and Rare also comes as a random holo, so a master set is ${f.prints} cards.`,
    },
    {
      q: `What packs was ${set.name} sold in?`,
      a: set.packs.map((p) => `${p.label}: ${p.detail}.`).join(' '),
    },
    {
      q: `Is ${set.name} the same as an English set?`,
      a: `No. Its cards match several English Sword & Shield sets, mostly ${andList([...enList, ...(others > 0 ? [`${others} other ${others === 1 ? 'source' : 'sources'}`] : [])])}. Our card origins guide lists the English twin of every card${noTwin ? ' that has one' : ''}.`,
    },
    exclusiveFaq(set, noEn.length),
    ...(set.partner
      ? [{ q: `What is the difference between ${set.name} and ${set.partner.name}?`, a: `They are the two halves of one release, out on the same day with separate card lists and their own packs. ${set.theme.replace(/^It is /, `${set.name} is `)} Our ${set.partner.name} overview covers the other half.` }]
      : []),
    { q: `Did Pokémon China publish pull rates for ${set.name}?`, a: oddsAnswer(set) },
    ...shinyFaq(set),
    ...(set.faq ?? []),
    { q: `What is ${set.name} called in Chinese?`, a: `${set.zh}, set code ${set.code} (printed on the cards as ${set.mark}). The English name is a translation; the set has no official English name.` },
  ]
  const toc = [
    { id: 'packs', label: 'How it was sold' },
    { id: 'rarities', label: 'Set size and rarities' },
    { id: 'odds', label: set.odds ? 'Pull rates: the official chart' : 'Pull rates' },
    { id: 'headline', label: 'The cards to know' },
    ...(topTier && topTier.cards.length ? [{ id: 'top-tier', label: `The ${topTier.name}s` }] : []),
    ...(ex.length ? [{ id: 'exclusives', label: 'The Chinese Exclusives' }] : []),
    { id: 'chinese-only', label: 'Random holos and the master set' },
    { id: 'origins', label: 'Where the cards come from' },
    ...(set.products.length ? [{ id: 'products', label: 'Other products with these packs' }] : []),
    ...(set.take ? [{ id: 'our-take', label: 'Our take' }] : []),
    { id: 'faq', label: 'FAQ' },
  ]
  return (
    <>
      <JsonLd post={post} status={status} faq={faq} />
      <BlogPostLayout
        updated={status.liveAt}
        wide
        post={post}
        lede={`${(() => { const st = stars(set); return st.length > 1 ? `${andList(st)} headline` : st.length ? `${st[0]} headlines` : 'Meet' })()} ${set.name} (${set.code}), released in mainland China on ${set.releasedText}. ${set.theme}`}
        cta={{
          heading: `See every ${set.name} card`,
          body: `The full card list shows all ${f.cards.length} cards with their numbers and rarities.`,
          links: [{ to: set.cardListPath, label: 'See the full card list' }],
        }}
      >
        <p>
          {set.name} (<Zh>{set.zh}</Zh>, set code {set.code}) is a Simplified Chinese Pokémon TCG set from the Sword & Shield series. It
          has {f.cards.length} cards: {set.mainCount} in the main set and {f.secret.length} secret cards. {set.japaneseSources}
        </p>
        <p>
          Our <Link to={`/blog/${set.key}-card-origins` as never}>card origins guide</Link> matches every card to its English version,
          and our <Link to={`/blog/${set.key}-set-guide` as never}>set guide</Link> shows every secret card and what a master set takes.
        </p>

        <aside className="fact-box" aria-label={`${set.name} key facts`}>
          {lead && <img src={lead.image} alt={`${lead.name} ${lead.number} ${rarityFullName(lead.rarity)}, ${set.name}`} loading="lazy" width={300} height={419} />}
          <div>
            <p className="fact-box-title">Key facts</p>
            <dl>
              <dt>Set</dt>
              <dd>
                {set.name} (<Zh>{set.zh}</Zh>)
              </dd>
              <dt>Set code</dt>
              <dd>
                {set.code} (printed {set.mark})
              </dd>
              <dt>Released</dt>
              <dd>{set.releasedText}, mainland China</dd>
              {set.packs.map((p) => (
                <React.Fragment key={p.label}>
                  <dt>{p.label}</dt>
                  <dd>{p.detail}</dd>
                </React.Fragment>
              ))}
              <dt>Set size</dt>
              <dd>
                {f.cards.length} cards: {set.mainCount} main set, {f.secret.length} secret
              </dd>
              {ex.length > 0 && (
                <>
                  <dt>Chinese Exclusives</dt>
                  <dd>{ex.length}</dd>
                </>
              )}
              <dt>Top rarities</dt>
              <dd>{topSecret.slice(-2).map((t) => t.name).reverse().join(' and ')}</dd>
              {set.partner && (
                <>
                  <dt>Other half</dt>
                  <dd>{set.partner.name}</dd>
                </>
              )}
            </dl>
          </div>
        </aside>

        <Toc items={toc} />

        <h2 id="packs">How it was sold</h2>
        <p>
          {set.packs.length === 1
            ? `Pokémon China sold ${set.name} in one pack size:`
            : `Pokémon China sold ${set.name} in ${set.packs.length} pack sizes with the same card list:`}
        </p>
        <DataTable caption={`${set.name} pack sizes`} head={['Pack', 'Contents']} rows={set.packs.map((p) => [p.label, p.detail])} />
        <p className="table-note">Pack contents from Pokémon China's product pages.</p>

        <h2 id="rarities">Set size and rarities</h2>
        <p>
          The main set runs 001 to {p3(set.mainCount)}, with {f.pokemon} Pokémon and the rest Trainers and Energy. Everything numbered above{' '}
          {set.mainCount} is a secret card.
        </p>
        <DataTable
          caption={`${set.name} rarities`}
          head={['Rarity', 'Cards', 'Numbers', 'What it is']}
          rows={f.tiers.map((t) => [`${t.name} (${t.tier})`, t.count, t.range, meaning(set, t.tier)])}
        />

        <OddsSection set={set} id="odds" />

        <h2 id="headline">The cards to know</h2>
        <p>{set.headlineNote}</p>
        <Gallery set={set} cards={headline} cols={3} />

        {topTier && topTier.cards.length > 0 && (
          <>
            <h2 id="top-tier">{allOf(topTier.count, topTier.name)}</h2>
            <p>
              The rarest cards in {set.name}, numbered {topTier.range}. Every other secret card is in our{' '}
              <Link to={`/blog/${set.key}-set-guide` as never}>set guide</Link>.
            </p>
            <Gallery set={set} cards={topTier.cards} cols={topTier.cards.length >= 4 ? 4 : 3} />
          </>
        )}

        {ex.length > 0 && (
          <>
            <h2 id="exclusives">The Chinese Exclusives</h2>
            <p>
              {ex.length === 1
                ? `${set.name} has one Chinese Exclusive, a card with art printed only in Simplified Chinese.`
                : `${set.name} has ${ex.length} Chinese Exclusives, cards with art printed only in Simplified Chinese.`}{' '}
              {set.exclusiveNote}
            </p>
            <ExclusiveList set={set} />
          </>
        )}

        <h2 id="chinese-only">Random holos and the master set</h2>
        <p>
          Every Common, Uncommon and Rare in {set.name} also comes as a random holo (<Zh>随机闪卡</Zh>): the same card and number with a holo
          finish{set.odds ? ', which Pokémon China counts as its own column on the odds chart' : ''}. That adds {f.reverse} cards, so a master set
          is {f.prints} cards in all. Our <Link to={`/blog/${set.key}-set-guide` as never}>set guide</Link> walks through it.
        </p>

        <h2 id="origins">Where the cards come from</h2>
        <p>
          {noTwin
            ? noTwin === 1
              ? `All but one card in ${set.name} has an English print with the same art`
              : `All but ${noTwin} of the cards in ${set.name} have an English print with the same art`
            : `Every card in ${set.name} has an English print with the same art`}
          , spread across several Sword & Shield sets. By card count the biggest sources
          are {others > 0 ? `${andList(enList)}, with ${others} other English ${others === 1 ? 'source' : 'sources'} supplying the rest` : andList(enList)}. The{' '}
          <Link to={`/blog/${set.key}-card-origins` as never}>card origins guide</Link> lists every card's English twin.
        </p>

        {set.products.length > 0 && (
          <>
            <h2 id="products">Other products with these packs</h2>
            <p>Pokémon China also sold these products with {set.name} cards or packs in them:</p>
            <DataTable
              caption={`Other products with ${set.name} cards or packs`}
              head={['Product', 'Released', 'What was in it']}
              rows={set.products.map((p) => [`${p.name} (${p.zh})`, p.released, p.contents])}
            />
            <p className="table-note">From Pokémon China's product catalogue.</p>
          </>
        )}

        {set.take && (
          <>
            <h2 id="our-take">Our take</h2>
            <p>{set.take}</p>
          </>
        )}

        <h2 id="faq">FAQ</h2>
        <FaqList faq={faq} />
      </BlogPostLayout>
    </>
  )
}

// ---------- card origins ----------

export function SwshOriginsPost({ set, post, status }: { set: SwshBlogSet; post: BlogPostSummary; status: Status }) {
  const { f, rows, counts, top, noEn, ex } = originStats(set)
  const noTwin = noEn.length + ex.length
  const main = rows.filter((r) => +r.cn <= set.mainCount)
  const secret = rows.filter((r) => +r.cn > set.mainCount)
  const mainTop = (Object.keys(EN_SET_NAME) as EnSet[])
    .map((s) => ({ s, n: main.filter((r) => r.src === s).length }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n)
    .slice(0, 3)
  const mainOther = main.length - mainTop.reduce((a, c) => a + c.n, 0)
  const tierRows = f.tiers.map((t) => {
    const list = rows.filter((r) => r.rarity === t.tier)
    const n = (s: EnSet) => list.filter((r) => r.src === s).length
    return [`${t.name} (${t.tier})`, ...top.map((s) => n(s)), list.filter((r) => !(top as string[]).includes(r.src)).length, list.length]
  })
  const promo = rows.filter((r) => r.src === 'swshp')
  const shiny = rows.filter((r) => r.src === 'swsh45sv').length
  const shinyAll = rows.filter((r) => r.rarity === 'S' || r.rarity === 'SSR').length
  const ORDER = Object.keys(EN_SET_NAME) as EnSet[]
  const cutoff = ORDER.indexOf(set.laterThan ?? 'swsh45sv')
  const isTg = (src: EnSet | 'jp' | 'cn') => src.endsWith('tg') || src.endsWith('gg')
  const later = rows.filter((r) => r.src !== 'jp' && r.src !== 'cn' && r.src !== 'swshp' && !isTg(r.src) && ORDER.indexOf(r.src) > cutoff)
  // Character Rares and Character Super Rares: Trainer Gallery cards in English.
  const chr = rows.filter((r) => r.rarity === 'CHR' || r.rarity === 'CSR')
  const chrTg = chr.filter((r) => r.src !== 'jp' && r.src !== 'cn' && isTg(r.src))
  const chrKinds = andList(['CHR', 'CSR'].filter((t) => chr.some((r) => r.rarity === t)).map((t) => RARITY_NAME[t]))
  const art = rows.filter((r) => r.rarity === 'AR' || r.rarity === 'SAR')
  const artBySet = [...ORDER, 'jp' as const, 'cn' as const].map((s) => ({ s, n: art.filter((r) => r.src === s).length })).filter((x) => x.n > 0)
  const chrBySet = ORDER.map((s) => ({ s, n: chrTg.filter((r) => r.src === s).length })).filter((x) => x.n > 0)
  const faq: Faq[] = [
    {
      q: `Which English set is ${set.name}?`,
      a: `There is no single one. Its ${rows.length} cards match ${counts.length} English sources, mostly ${counts
        .slice(0, 3)
        .map((c) => `${EN_SET_NAME[c.s]} (${c.n})`)
        .join(', ')}.`,
    },
    exclusiveFaq(set, noEn.length),
    ...(shiny
      ? [
          {
            q: `Where do the shiny cards come from?`,
            a:
              shinyAll === shiny
                ? `${shiny} cards, the Shiny and Shiny Super Rare cards, match the Shiny Vault of Shining Fates, the English set that collected the Japanese Shiny Star V cards.`
                : `${shiny} of the ${shinyAll} shiny cards match the Shiny Vault of Shining Fates, the English set that collected the Japanese Shiny Star V cards. The other ${shinyAll - shiny} match other English prints, listed in the secret card table.`,
          },
        ]
      : []),
    ...(promo.length
      ? [{ q: `Are any ${set.name} cards English promos?`, a: `${promo.length === 1 ? 'One' : promo.length}: ${promo.map((p) => `${p.name} ${p.cn} matches ${p.en}`).join(', ')} in the SWSH Black Star Promos.` }]
      : []),
    { q: 'How were the cards matched?', a: "By name and illustrator first, then by comparing each Chinese card's scan with the English scans. Where the same art was printed in more than one English set, we list the main expansion it first appeared in." },
  ]
  const toc = [
    { id: 'at-a-glance', label: 'At a glance' },
    { id: 'patterns', label: 'Patterns worth knowing' },
    { id: 'secret', label: `All ${secret.length} secret cards` },
    { id: 'main-set', label: `The ${main.length}-card main set` },
    { id: 'faq', label: 'FAQ' },
  ]
  return (
    <>
      <JsonLd post={post} status={status} faq={faq} />
      <BlogPostLayout
        updated={status.liveAt}
        wide
        post={post}
        lede={`${set.originsHook ?? `${set.name} collects cards from several English Sword & Shield sets.`} We matched ${noTwin ? `every ${set.name} card that has one` : `all ${rows.length} ${set.name} cards`} to the English card with the same illustration.`}
        cta={{
          heading: `See every ${set.name} card`,
          body: `The full card list shows all ${rows.length} cards with their numbers and rarities.`,
          links: [{ to: set.cardListPath, label: 'See the full card list' }],
        }}
      >
        <p>
          {set.name} (set code {set.code}) released on {set.releasedText}. It does not follow one English set: its {rows.length} cards match{' '}
          {counts.length} English sets and promos
          {noTwin ? `, and all but ${noTwin === 1 ? 'one' : noTwin} have an English twin with the same illustration` : ', and every card has an English twin with the same illustration'}. This
          guide maps every card.
        </p>
        <p>
          Our <Link to={`/blog/${set.key}-release-news` as never}>set overview</Link> covers how the set was sold, and our{' '}
          <Link to={`/blog/${set.key}-set-guide` as never}>set guide</Link> shows every secret card.
        </p>

        <Toc items={toc} />

        <h2 id="at-a-glance">At a glance</h2>
        <DataTable caption="Cards by rarity and English source" head={['Rarity', ...top.map((s) => EN_SET_NAME[s]), 'Other', 'Total']} rows={tierRows} />
        <p className="table-note">
          Rarity is the Chinese rarity. Super Rare matches the English full art Ultra Rare, Hyper Rare matches the{' '}
          {set.tierMeaning?.HR?.includes('alternate') ? 'rainbow and alternate art Secret Rares' : 'rainbow Secret Rare'}, and Ultra Rare matches the gold
          Secret Rare.
        </p>

        <h2 id="patterns">Patterns worth knowing</h2>
        {ex.length > 0 ? (
          <>
            <p>
              <strong>{ex.length === 1 ? 'One Chinese Exclusive.' : `${ex.length} Chinese Exclusives.`}</strong>{' '}
              {andList(ex.map((r) => `${r.name} ${r.cn}`))} {ex.length === 1 ? 'has' : 'have'} art printed only in Simplified Chinese.{' '}
              {set.exclusiveNote}
            </p>
            <ExclusiveList set={set} />
          </>
        ) : (
          <p>
            <strong>No Chinese Exclusives.</strong>{' '}
            {noEn.length ? "Every card's art was printed outside China too." : 'Every card matches an English card with the same art.'} Unlike the newer
            Scarlet & Violet sets, {set.name} has no cards drawn for China.
          </p>
        )}
        {noEn.length > 0 && (
          <p>
            <strong>{noEn.length === 1 ? 'One card has' : `${noEn.length} cards have`} no English print.</strong> {noEnText(noEn)}
          </p>
        )}
        {shiny > 0 && (
          <p>
            <strong>{shinyAll === shiny ? 'The shiny cards are the Shiny Vault.' : 'Most shiny cards are the Shiny Vault.'}</strong> {shiny} cards
            match the Shining Fates Shiny Vault, the English home of the Japanese Shiny Star V cards.
            {shinyAll > shiny &&
              ` The other ${shinyAll - shiny === 1 ? 'one' : shinyAll - shiny}, ${andList(
                rows.filter((r) => (r.rarity === 'S' || r.rarity === 'SSR') && r.src !== 'swsh45sv').map((r) => `${r.name} ${r.cn} (${srcName(r.src)} ${r.en})`),
              )}, ${shinyAll - shiny === 1 ? 'matches another English print' : 'match other English prints'}.`}
          </p>
        )}
        {chr.length > 0 && (
          <p>
            <strong>{chrTg.length === chr.length ? 'The Character cards are Trainer Gallery cards.' : 'Most Character cards are Trainer Gallery cards.'}</strong>{' '}
            {chr.length === 1
              ? `The one ${chrKinds} matches an English Trainer Gallery card from ${EN_SET_NAME[chrBySet[0].s]}.`
              : `${chrTg.length === chr.length ? (chr.length === 2 ? 'Both' : `All ${chr.length}`) : `${chrTg.length} of the ${chr.length}`} ${chrKinds} cards match English Trainer Gallery cards: ${andList(chrBySet.map((c) => `${c.n} from ${EN_SET_NAME[c.s]}`))}.`}
          </p>
        )}
        {art.length > 0 && (
          <p>
            <strong>Where the Art Rares come from.</strong> The {andList(['AR', 'SAR'].filter((t) => art.some((r) => r.rarity === t)).map((t) => plural(RARITY_NAME[t])))}{' '}
            match English cards: {andList(artBySet.map((c) => `${c.n} from ${srcName(c.s)}`))}.
          </p>
        )}
        {later.length > 0 && (
          <p>
            <strong>{later.length === 1 ? 'One card comes from a later English set.' : 'Some cards come from later English sets.'}</strong>{' '}
            {andList(later.map((r) => `${r.name} ${r.cn} matches ${srcName(r.src)} ${r.en}`))}.
          </p>
        )}
        {set.creditNotes && set.creditNotes.length > 0 && (
          <p>
            <strong>{set.creditNotes.length === 1 ? 'One card credits' : 'Some cards credit'} a different illustrator.</strong>{' '}
            {set.creditNotes.map((c) => `${c.name} ${c.cn} credits ${c.zhCredit}, while the English print of the same art credits ${c.enCredit}`).join('. ')}.
            The tables below show the credit printed on the Chinese card.
          </p>
        )}
        <p>
          <strong>Every English source, from most cards to fewest:</strong>
        </p>
        <DataTable caption="English sources and card counts" head={['English source', 'Cards']} rows={counts.map((c) => [EN_SET_NAME[c.s], c.n])} />

        <h2 id="secret">All {secret.length} secret cards</h2>
        <p>Every card above {set.mainCount}, with its English twin{noTwin ? ' where there is one' : ''}.</p>
        <OriginsTable list={secret} caption="Secret cards and the English card each one matches" />

        <h2 id="main-set">The {main.length}-card main set</h2>
        <p>
          {mainTop.map((c, i) => `${c.n} main-set cards match ${EN_SET_NAME[c.s]}${i < mainTop.length - 1 ? ', ' : ''}`)}
          {mainOther ? `, and ${mainOther} match other English sources.` : '.'}
        </p>
        <OriginsTable list={main} caption="Main set cards and the English card each one matches" />

        <h2 id="faq">FAQ</h2>
        <FaqList faq={faq} />
      </BlogPostLayout>
    </>
  )
}

const srcName = (src: EnSet | 'jp' | 'cn') => (src === 'jp' ? 'Japanese' : src === 'cn' ? 'Chinese Exclusive' : EN_SET_NAME[src])

function noEnText(noEn: { cn: string; en: string; name: string; rarity: string }[]) {
  return `${noEn.map((r) => `${r.name} ${r.cn} (${rarityFullName(r.rarity)})`).join(' and ')} ${noEn.length === 1 ? 'uses' : 'use'} art from ${[...new Set(noEn.map((r) => r.en))].join(' and ')}, which English never printed.`
}

function OriginsTable({ list, caption }: { list: { cn: string; src: EnSet | 'jp' | 'cn'; en: string; illus: string; name: string; rarity: string }[]; caption: string }) {
  const captionId = useId()
  return (
    <div className="table-scroll table-tall" role="group" aria-labelledby={captionId} tabIndex={0}>
      <table className="data-table origins-table">
        <caption id={captionId} className="sr-only">
          {caption}
        </caption>
        <thead>
          <tr>
            <th scope="col">No.</th>
            <th scope="col">Card</th>
            <th scope="col">English card</th>
          </tr>
        </thead>
        {chunk(list, 20).map((group, g) => (
          <tbody key={g}>
            {group.map((r) => (
              <tr key={r.cn}>
                <th scope="row">{r.cn}</th>
                <td>
                  {r.name}
                  <span className="cell-sub">
                    <RarityAbbr code={r.rarity} />
                  </span>
                </td>
                <td>
                  {r.src === 'cn' ? <ChineseExclusiveBadge /> : r.src === 'jp' ? 'No English print' : `${EN_SET_NAME[r.src]} ${r.en}`}
                  {r.src === 'jp' ? <span className="cell-sub">Source: {r.en}</span> : null}
                  {r.src === 'cn' ? <span className="cell-sub">Replaces {r.en}</span> : null}
                  {r.illus ? <span className="cell-sub">Illus. {r.illus}</span> : null}
                </td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  )
}

// ---------- set guide ----------

export function SwshGuidePost({ set, post, status }: { set: SwshBlogSet; post: BlogPostSummary; status: Status }) {
  const f = facts(set)
  const secretTiers = f.tiers.filter((t) => t.inSecret).reverse()
  const ladder = set.ladderNames
    .map((name) => ({
      name,
      nos: secretTiers
        .slice()
        .reverse()
        .map((t) => f.cards.filter((c) => c.name === name && code(c.rarity) === t.tier).map((c) => c.number.slice(0, 3)).join(', ') || NONE),
      main: f.main.filter((c) => c.name === name).map((c) => c.number.slice(0, 3)).join(', ') || NONE,
    }))
    .filter((l) => l.nos.some((n) => n !== NONE))
  // Only the secret rarities a ladder card actually prints at.
  const ladderCols = secretTiers
    .slice()
    .reverse()
    .map((t, i) => ({ t, i }))
    .filter(({ i }) => ladder.some((l) => l.nos[i] !== NONE))
  const top = secretTiers[0]
  // The two rarest secret rarities by Pokémon China's chart, rarest first (merged columns such as HR/SAR count once each).
  const rarest = set.odds
    ? secretTiers
        .filter((t) => chartRank(set.odds!, t.tier) >= 0)
        .sort((a, b) => chartRank(set.odds!, b.tier) - chartRank(set.odds!, a.tier))
        .slice(0, 2)
    : []
  const rankText = (tier: string) => {
    if (!set.odds) return ''
    const r = set.odds.order.length - chartRank(set.odds, tier)
    if (r > set.odds.order.length) return ''
    const shared = set.odds.order.find((c) => c.split('/').includes(tier))!.includes('/') ? ', a column it shares on the chart,' : ''
    return r === 1 ? ` It is the rarest column${shared} on Pokémon China's odds chart.` : ` It is the ${ORDINAL[r]} rarest column${shared} on Pokémon China's odds chart.`
  }
  const faq: Faq[] = [
    {
      q: `What are the rarest cards in ${set.name}?`,
      a: rarest.length
        ? `On Pokémon China's odds chart the two rarest columns are the ${andList(rarest.map((t) => `${t.count} ${plural(t.name)} (${t.range})`))}. The top chase cards are ${andList(stars(set))}.`
        : `By number, the ${secretTiers
            .slice(0, 2)
            .map((t) => `${t.count} ${plural(t.name)} (${t.range})`)
            .join(' and the ')}. The top chase cards are ${andList(stars(set))}.`,
    },
    {
      q: `How many cards are in a ${set.name} master set?`,
      a: `${f.prints}: the ${f.cards.length} numbered cards plus a random holo of each of the ${f.reverse} Commons, Uncommons and Rares.`,
    },
    { q: `How many secret cards are there?`, a: `${f.secret.length}, numbered ${p3(set.mainCount + 1)} to ${p3(f.cards.length)}: ${andList(secretTiers.slice().reverse().map((t) => `${t.count} ${t.count === 1 ? t.name : plural(t.name)}`))}.` },
    exclusiveFaq(set, set.origins.filter((o) => o[1] === 'jp').length),
    { q: `What are the pull rates for ${set.name}?`, a: oddsAnswer(set) },
  ]
  const toc = [
    ...(set.chase ? [{ id: 'chase', label: 'What to chase' }] : []),
    { id: 'numbering', label: 'How the numbers work' },
    ...secretTiers.map((t) => ({ id: `tier-${t.tier.toLowerCase()}`, label: allOf(t.count, t.name) })),
    ...(ladder.length ? [{ id: 'ladders', label: 'One card, several rarities' }] : []),
    ...(exclusivesOf(set).length ? [{ id: 'exclusives', label: 'The Chinese Exclusives' }] : []),
    { id: 'master-set', label: 'Chasing a master set' },
    { id: 'faq', label: 'FAQ' },
  ]
  return (
    <>
      <JsonLd post={post} status={status} faq={faq} />
      <BlogPostLayout
        updated={status.liveAt}
        wide
        post={post}
        lede={`Every secret card in ${set.name}${stars(set).length ? `, including ${andList(stars(set))},` : ''} from the ${top?.name ?? 'top'} cards down, with how the numbering works and what a ${f.prints}-card master set takes.`}
        cta={{
          heading: `Collect ${set.name}`,
          body: `Track the cards you have on the full card list.`,
          links: [{ to: set.cardListPath, label: 'See the full card list' }],
        }}
      >
        <p>
          {set.name} (<Zh>{set.zh}</Zh>, set code {set.code}) released on {set.releasedText}. It has {f.cards.length} numbered cards, and{' '}
          {f.secret.length} of them are secret cards above {set.mainCount}.{stars(set).length ? ` The cards most collectors chase here are ${andList(stars(set))}.` : ''}
        </p>
        <p>
          Our <Link to={`/blog/${set.key}-release-news` as never}>set overview</Link> covers how the set was sold, and our{' '}
          <Link to={`/blog/${set.key}-card-origins` as never}>card origins guide</Link> matches every card to its English version.
        </p>

        <Toc items={toc} />

        {set.chase && (
          <>
            <h2 id="chase">What to chase</h2>
            <p>{set.chase}</p>
          </>
        )}

        <h2 id="numbering">How the numbers work</h2>
        <p>
          Every card is numbered out of {set.mainCount}. The main set runs 001 to {p3(set.mainCount)} and mixes{' '}
          {andList(f.tiers.filter((t) => !t.inSecret).map((t) => MAIN_LABEL[t.tier] ?? meaning(set, t.tier)))} by type. Everything above{' '}
          {set.mainCount} is a secret card, grouped by rarity:
        </p>
        <DataTable caption="How the numbers work" head={['Numbers', 'Rarity', 'Cards', 'What it is']} rows={f.tiers.map((t) => [t.range, `${t.name} (${t.tier})`, t.count, meaning(set, t.tier)])} />
        {set.odds ? (
          <p>
            Rarer cards get higher numbers, but not always in odds order.{' '}
            {oddsSurprises(set, set.odds).length
              ? `In ${set.name}, ${andList(oddsSurprises(set, set.odds))}.`
              : "Here the secret numbering follows Pokémon China's chart, from the most common secret rarity to the rarest."}{' '}
            Our <Link to={`/blog/${set.key}-release-news` as never}>set overview</Link> has the full chart.
          </p>
        ) : (
          <p className="table-note">We have not found an official odds chart for this set, so this guide gives card counts, not pull rates.</p>
        )}

        {secretTiers.map((t) => (
          <React.Fragment key={t.tier}>
            <h2 id={`tier-${t.tier.toLowerCase()}`}>
              {allOf(t.count, t.name)}
            </h2>
            <p>
              Numbered {t.range}. {meaning(set, t.tier)}.{rankText(t.tier)}
            </p>
            <Gallery set={set} cards={t.cards} cols={t.cards.length > 8 ? 4 : t.cards.length >= 4 ? 4 : 3} />
          </React.Fragment>
        ))}

        {ladder.length > 0 && (
          <>
            <h2 id="ladders">One card, several rarities</h2>
            <p>Some cards print again in the secret set. These are the numbers each one prints at:</p>
            <DataTable
              caption="One card, several rarities"
              head={['Card', 'Main set', ...ladderCols.map(({ t }) => t.name)]}
              rows={ladder.map((l) => [l.name, l.main, ...ladderCols.map(({ i }) => l.nos[i])])}
            />
          </>
        )}

        {exclusivesOf(set).length > 0 && (
          <>
            <h2 id="exclusives">The Chinese Exclusives</h2>
            <p>
              {exclusivesOf(set).length === 1
                ? `One card in ${set.name} has art printed only in Simplified Chinese. It sits in the main set at its usual rarity, so it turns up in packs like any other card of that rarity.`
                : `${exclusivesOf(set).length} cards in ${set.name} have art printed only in Simplified Chinese. They sit in the main set at their usual rarity, so they turn up in packs like any other card of that rarity.`}{' '}
              {set.exclusiveNote}
            </p>
            <ExclusiveList set={set} />
          </>
        )}

        <h2 id="master-set">Chasing a master set</h2>
        <p>
          The numbered set is {nf(f.cards.length)} cards. A master set adds the random holo of all {f.reverse} Commons, Uncommons and
          Rares, for {nf(f.prints)} in total. The{' '}
          <Link to={set.cardListPath as never}>{set.name} card list</Link> shows every card and lets you track the ones you have.
        </p>

        <h2 id="faq">FAQ</h2>
        <FaqList faq={faq} />
      </BlogPostLayout>
    </>
  )
}
