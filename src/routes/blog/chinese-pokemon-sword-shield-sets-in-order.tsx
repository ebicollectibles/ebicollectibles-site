import * as React from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import blogCssUrl from '~/styles/blog.css?url'
import { BLOG_POSTS, BLOG_SITE_URL, blogSeoDescription, blogSeoTitle, blogShareImage } from '~/data/blog-posts'
import { SWSH_SETS } from '~/data/swsh-blog/sets-index'
import type { SwshLine, SwshSetSummary } from '~/data/swsh-blog/sets-summary'
import { GEM_SETS } from '~/data/gem-sets-index'
import { BlogPostLayout } from '~/components/blog/BlogPostLayout'
import { getBlogPostStatus } from '~/server/blog-status'
import { safeJsonLd } from '~/lib/gem-sets/head'

const post = BLOG_POSTS.find((p) => p.slug === 'chinese-pokemon-sword-shield-sets-in-order')!

// ---------------------------------------------------------------------------
// The Sword & Shield era companion to chinese-pokemon-sets-in-order. Every
// fact on the page (dates, codes, counts, Chinese Exclusives, pack line-ups,
// the FAQ answers) is worked out from the set summaries in
// swsh-blog/sets-index.ts, which a test keeps in step with the full set files.
// ---------------------------------------------------------------------------

const LINES: Record<SwshLine, { label: string; one: string; glow1: string; glow2: string }> = {
  main: { label: 'Main expansion', one: 'main expansion half', glow1: 'rgb(250 205 60 / .20)', glow2: 'rgb(70 100 170 / .24)' },
  enhanced: { label: 'Enhanced pack set', one: 'enhanced pack set', glow1: 'rgb(194 26 118 / .18)', glow2: 'rgb(64 130 170 / .24)' },
}
const LINE_ORDER: SwshLine[] = ['main', 'enhanced']

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })
}

const num = (n: number) => n.toLocaleString('en-US')
const plural = (n: number, one: string, many = `${one}s`) => `${num(n)} ${n === 1 ? one : many}`

function joinList(items: string[]): string {
  if (items.length <= 1) return items.join('')
  if (items.length === 2) return `${items[0]} and ${items[1]}`
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
}

const nameWithCode = (s: SwshSetSummary) => `${s.name} (${s.code})`

// Oldest first; sets that share a date (the two halves of a main expansion)
// keep set-code order, so the a half comes before the b half.
const SETS = [...SWSH_SETS].sort((a, b) => a.released.localeCompare(b.released) || a.code.localeCompare(b.code, 'en', { numeric: true }))

interface Stop {
  date: string
  sets: SwshSetSummary[]
}
interface YearGroup {
  year: string
  stops: Stop[]
  count: number
}

const YEARS: YearGroup[] = []
for (const s of SETS) {
  const year = s.released.slice(0, 4)
  let group = YEARS[YEARS.length - 1]
  if (!group || group.year !== year) {
    group = { year, stops: [], count: 0 }
    YEARS.push(group)
  }
  let stop = group.stops[group.stops.length - 1]
  if (!stop || stop.date !== s.released) {
    stop = { date: s.released, sets: [] }
    group.stops.push(stop)
  }
  stop.sets.push(s)
  group.count += 1
}

const ALL_STOPS = YEARS.flatMap((y) => y.stops)
const FIRST_STOP = ALL_STOPS[0]
const LAST_STOP = ALL_STOPS[ALL_STOPS.length - 1]
const TOTAL_CARDS = SETS.reduce((n, s) => n + s.cardCount, 0)
const TOTAL_EXCLUSIVES = SETS.reduce((n, s) => n + s.exclusiveCount, 0)
const EXCLUSIVE_SETS = SETS.filter((s) => s.exclusiveCount > 0)
const ALL_EXCLUSIVES_FROM_GO = EXCLUSIVE_SETS.length > 0 && EXCLUSIVE_SETS.every((s) => s.exclusivesFromGo)
const BY_LINE = LINE_ORDER.map((key) => ({ key, ...LINES[key], sets: SETS.filter((s) => s.line === key) })).filter((l) => l.sets.length > 0)
const lineSets = (key: SwshLine) => BY_LINE.find((l) => l.key === key)?.sets ?? []
const MAIN_SETS = lineSets('main')
const ENHANCED_SETS = lineSets('enhanced')

// The main expansions, as the two-part sets they were sold as.
const FAMILIES = [...new Set(MAIN_SETS.map((s) => s.family))].map((family) => ({ family, halves: MAIN_SETS.filter((s) => s.family === family) }))
const FAMILIES_SAME_DAY = FAMILIES.every((f) => f.halves.length === 2 && f.halves[0].released === f.halves[1].released)
const EXAMPLE_FAMILY = FAMILIES.find((f) => f.halves.length === 2)

// A line's pack line-up, when every set in it was sold the same way.
const sharedPacks = (sets: SwshSetSummary[]) => {
  const first = JSON.stringify(sets[0]?.packs ?? [])
  return sets.length > 0 && sets.every((s) => JSON.stringify(s.packs) === first) ? sets[0].packs : null
}
const MAIN_PACKS = sharedPacks(MAIN_SETS)
const ENHANCED_PACKS = sharedPacks(ENHANCED_SETS)
const packSentence = (packs: string[]) =>
  joinList(
    packs.map((p) => {
      const [label, detail] = p.split(': ')
      return detail ? `${label}s (${detail})` : `${label}s`
    }),
  )

// The Scarlet & Violet era timeline starts where this one ends.
const SV_START = [...GEM_SETS].map((s) => s.releaseDate).sort()[0]
const SV_AFTER = SV_START !== undefined && SV_START > LAST_STOP.date

const stopNames = (stop: Stop) => joinList(stop.sets.map(nameWithCode))
const codeNumber = (s: SwshSetSummary) => s.code.replace(/^CS/, '').replace(/C$/, '')
const CODE_RANGE = `${SETS[0].mark} to ${SETS[SETS.length - 1].mark}`
// The main expansion an enhanced pack set follows: CS1.5C follows CS1aC and CS1bC.
const followsFamily = (s: SwshSetSummary) => MAIN_SETS.find((m) => codeNumber(m).replace(/[ab]$/, '') === codeNumber(s).replace(/\.5$/, ''))?.family
const EVERY_EXPANSION_FOLLOWED =
  FAMILIES.length > 0 &&
  FAMILIES.every((f) =>
    ENHANCED_SETS.some((e) => followsFamily(e) === f.family && f.halves.every((h) => h.released < e.released)),
  )
const ENHANCED_SMALLER = ENHANCED_SETS.length > 0 && MAIN_SETS.length > 0 && Math.max(...ENHANCED_SETS.map((s) => s.cardCount)) < Math.min(...MAIN_SETS.map((s) => s.cardCount))

type FaqLink = { to: string; before: string; label: string; after: string }
const SV_LINK: FaqLink = { to: '/blog/chinese-pokemon-sets-in-order', before: 'They are in our ', label: 'Scarlet & Violet era timeline', after: '.' }

const FAQ: { q: string; a: string; link?: FaqLink }[] = [
  {
    q: 'What is the earliest Simplified Chinese Pokémon set of the Sword & Shield era?',
    a: `The Sword & Shield era releases start on ${formatDate(FIRST_STOP.date)}. ${
      FIRST_STOP.sets.length === 1 ? `The set released that day was ${stopNames(FIRST_STOP)}.` : `${plural(FIRST_STOP.sets.length, 'set')} came out that day: ${stopNames(FIRST_STOP)}.`
    }`,
  },
  {
    q: 'How many Simplified Chinese Sword & Shield sets are there?',
    a: `This timeline has ${plural(SETS.length, 'set')}, released from ${formatDate(FIRST_STOP.date)} to ${formatDate(LAST_STOP.date)}: ${plural(
      MAIN_SETS.length,
      'main expansion half',
      'main expansion halves',
    )} (${plural(FAMILIES.length, 'two-part expansion')}) and ${plural(ENHANCED_SETS.length, 'enhanced pack set')}. Together they hold ${num(TOTAL_CARDS)} cards.`,
  },
  {
    q: 'What is the last Simplified Chinese Sword & Shield set?',
    a: `The last on this timeline ${LAST_STOP.sets.length === 1 ? 'is' : 'are'} ${stopNames(LAST_STOP)}, released on ${formatDate(LAST_STOP.date)}.${
      SV_AFTER ? ` The Scarlet & Violet era Simplified Chinese releases follow, from ${formatDate(SV_START)}.` : ''
    }`,
    ...(SV_AFTER ? { link: SV_LINK } : {}),
  },
  ...(EXAMPLE_FAMILY && FAMILIES_SAME_DAY
    ? [
        {
          q: 'Why do the main sets come in two halves?',
          a: `Each numbered main expansion came out as two sets on the same day, each with its own card list and set code ending in a or b. ${EXAMPLE_FAMILY.family}, for example, is ${joinList(
            EXAMPLE_FAMILY.halves.map(nameWithCode),
          )}.${MAIN_PACKS ? ` Every half was sold in ${packSentence(MAIN_PACKS)}.` : ''}`,
        },
      ]
    : []),
  ...(ENHANCED_SETS.length > 0
    ? [
        {
          q: 'What is an enhanced pack set?',
          a: `A ${ENHANCED_SMALLER ? 'smaller ' : ''}set that came out after a main expansion, with a set code ending in .5, such as ${nameWithCode(ENHANCED_SETS[0])}${
            followsFamily(ENHANCED_SETS[0]) ? `, which followed ${followsFamily(ENHANCED_SETS[0])}` : ''
          }.${ENHANCED_PACKS ? ` Each one was sold in ${packSentence(ENHANCED_PACKS)}.` : ''} There ${
            ENHANCED_SETS.length === 1 ? 'is one' : `are ${num(ENHANCED_SETS.length)}`
          } on this timeline${
            ENHANCED_SMALLER
              ? `, with ${num(Math.min(...ENHANCED_SETS.map((s) => s.cardCount)))} to ${num(Math.max(...ENHANCED_SETS.map((s) => s.cardCount)))} cards each`
              : ''
          }.`,
        },
      ]
    : []),
  {
    q: 'Do the Sword & Shield sets have Chinese Exclusives?',
    a:
      TOTAL_EXCLUSIVES === 0
        ? 'None of the sets on this timeline has a Chinese Exclusive.'
        : `${plural(EXCLUSIVE_SETS.length, 'set')} ${EXCLUSIVE_SETS.length === 1 ? 'has' : 'have'} them, ${plural(TOTAL_EXCLUSIVES, 'card')} in all: ${joinList(
            EXCLUSIVE_SETS.map((s) => `${s.name} (${num(s.exclusiveCount)})`),
          )}.${
            ALL_EXCLUSIVES_FROM_GO
              ? ` All ${num(TOTAL_EXCLUSIVES)} are cards from the Japanese Pokémon GO set (S10b): the Simplified Chinese printing gives them new illustrations and drops the Pokémon GO logo.`
              : ''
          }`,
    link: { to: '/blog/chinese-exclusive-pokemon-cards', before: 'The newer sets’ exclusives are in ', label: 'every Chinese Exclusive Pokémon card', after: '.' },
  },
  {
    q: 'Are the Scarlet & Violet era sets included?',
    a: `No. This timeline covers the Sword & Shield era sets only, from ${formatDate(FIRST_STOP.date)} to ${formatDate(LAST_STOP.date)}.`,
    link: SV_LINK,
  },
  {
    q: 'Where can I find the card list for each set?',
    a: 'Every entry on the timeline links to its full card list, and to the set overview, card origins and set guide for that set.',
  },
]

export const Route = createFileRoute('/blog/chinese-pokemon-sword-shield-sets-in-order')({
  loader: () => getBlogPostStatus({ data: post.slug }),
  head: ({ loaderData }) => ({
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
  }),
  component: SwordShieldTimelinePost,
})

function SetCard({ set, side }: { set: SwshSetSummary; side: 'left' | 'right' }) {
  const line = LINES[set.line]
  return (
    <li className={`tl-card is-${side}`} style={{ '--g1': line.glow1, '--g2': line.glow2 } as React.CSSProperties}>
      <img
        className="tl-card-img"
        src={set.image}
        alt={`${set.imageCard}, ${set.name}`}
        loading="lazy"
        decoding="async"
        width={300}
        height={419}
      />
      <div className="tl-card-body">
        <p className="tl-card-kind">
          <span>{line.label}</span>
          <span className="tl-code">{set.code}</span>
        </p>
        <h3 id={`set-${set.key}`}>{set.name}</h3>
        <p className="tl-card-facts">
          <span>{plural(set.cardCount, 'card')}</span>
          {set.exclusiveCount > 0 && <span className="tl-ce">{plural(set.exclusiveCount, 'Chinese Exclusive')}</span>}
        </p>
        <p className="tl-card-tagline">{set.tagline}</p>
        <Link to={set.cardListPath as never} className="tl-card-link">
          See the full card list
          <span className="tl-sr"> for {set.name}</span>
          <span aria-hidden="true">→</span>
        </Link>
        <p className="tl-card-more">
          <Link to={`/blog/${set.key}-release-news` as never}>
            Set overview<span className="tl-sr">: {set.name}</span>
          </Link>
          <Link to={`/blog/${set.key}-card-origins` as never}>
            Card origins<span className="tl-sr">: {set.name}</span>
          </Link>
          <Link to={`/blog/${set.key}-set-guide` as never}>
            Set guide<span className="tl-sr">: {set.name}</span>
          </Link>
        </p>
      </div>
    </li>
  )
}

function SwordShieldTimelinePost() {
  const status = Route.useLoaderData()
  const timelineRef = React.useRef<HTMLDivElement>(null)

  // Scroll-in animation, as on the Scarlet & Violet timeline: the server HTML
  // shows every card, and the hidden start state (.tl-reveal) is only added
  // once this script is watching, and never with reduced motion.
  React.useEffect(() => {
    const root = timelineRef.current
    if (!root || typeof IntersectionObserver === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cards = Array.from(root.querySelectorAll<HTMLElement>('.tl-card, .tl-date'))
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in')
            io.unobserve(e.target)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    )
    for (const c of cards) {
      if (c.getBoundingClientRect().top < window.innerHeight) c.classList.add('is-in')
      else io.observe(c)
    }
    root.classList.add('tl-reveal')
    return () => {
      io.disconnect()
      root.classList.remove('tl-reveal')
    }
  }, [])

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
    mainEntity: FAQ.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.link ? `${f.a} ${f.link.before}${f.link.label}${f.link.after}` : f.a },
    })),
  }
  const itemListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Simplified Chinese Pokémon TCG Sword & Shield sets in release order',
    itemListOrder: 'https://schema.org/ItemListOrderAscending',
    numberOfItems: SETS.length,
    itemListElement: SETS.map((s, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: nameWithCode(s),
      url: `${BLOG_SITE_URL}${s.cardListPath}`,
    })),
  }

  // Single-set dates alternate sides down the spine. The two halves of a
  // main expansion share a date and sit either side of it.
  let nextSide = 0

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(articleJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(itemListJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }} />
      <BlogPostLayout
        updated={status.liveAt}
        wide
        post={post}
        lede={`Pikachu VMAX, Charizard VMAX, Umbreon VMAX and Lugia V all came to Simplified Chinese in the Sword & Shield era: ${plural(SETS.length, 'set')} from ${formatDate(
          FIRST_STOP.date,
        )} to ${formatDate(LAST_STOP.date)}. Every one is below in release order, oldest first, with its set code, card count and full card list.`}
        cta={{
          heading: 'Explore the Chinese sets',
          body: 'See the Scarlet & Violet era sets that followed, or see what is in the shop.',
          links: [
            { to: '/blog/chinese-pokemon-sets-in-order', label: 'Scarlet & Violet era sets' },
            { to: '/shop', label: 'Visit the shop', variant: 'ghost' },
          ],
        }}
      >
        <p>
          The era opens with {stopNames(FIRST_STOP)} on {formatDate(FIRST_STOP.date)} and closes with {stopNames(LAST_STOP)} on{' '}
          {formatDate(LAST_STOP.date)}. The set codes run from {CODE_RANGE}.
          {SV_AFTER && (
            <>
              {' '}
              The Scarlet &amp; Violet era sets that followed are in our <Link to="/blog/chinese-pokemon-sets-in-order">Scarlet &amp; Violet era timeline</Link>.
            </>
          )}
        </p>
        <p>
          The sets come in {BY_LINE.length === 1 ? 'one line' : `${num(BY_LINE.length)} lines`}. Each main expansion came out as two halves on the
          same day, and those share one date marker.
          {EVERY_EXPANSION_FOLLOWED && ' An enhanced pack set came out after each expansion.'}
        </p>

        <ul className="tl-lines" aria-label="The lines on this timeline">
          {BY_LINE.map((l) => (
            <li key={l.key}>
              <strong>
                {l.label} <span className="tl-lines-n">{num(l.sets.length)}</span>
              </strong>
              {l.key === 'main' &&
                `The two halves of each of the ${num(FAMILIES.length)} numbered expansions, with codes ending in a and b, such as ${l.sets[0].code}.${
                  MAIN_PACKS ? ` Sold in ${packSentence(MAIN_PACKS)}.` : ''
                }`}
              {l.key === 'enhanced' &&
                `${ENHANCED_SMALLER ? 'Smaller sets' : 'Sets'} with codes ending in .5, such as ${l.sets[0].code}.${ENHANCED_PACKS ? ` Sold in ${packSentence(ENHANCED_PACKS)}.` : ''}`}
            </li>
          ))}
        </ul>

        <dl className="tl-summary breakout" aria-label="Timeline at a glance">
          <div>
            <dt>Sets</dt>
            <dd>{num(SETS.length)}</dd>
          </div>
          <div>
            <dt>Cards</dt>
            <dd>{num(TOTAL_CARDS)}</dd>
          </div>
          <div>
            <dt>Chinese Exclusives</dt>
            <dd>{num(TOTAL_EXCLUSIVES)}</dd>
          </div>
          <div>
            <dt>First release</dt>
            <dd className="is-date">
              <time dateTime={FIRST_STOP.date}>{formatDate(FIRST_STOP.date)}</time>
            </dd>
          </div>
          <div>
            <dt>Latest release</dt>
            <dd className="is-date">
              <time dateTime={LAST_STOP.date}>{formatDate(LAST_STOP.date)}</time>
            </dd>
          </div>
        </dl>

        <nav className="tl-jump" aria-label="Jump to year">
          <p className="toc-title">Jump to</p>
          <ul>
            {YEARS.map((y) => (
              <li key={y.year}>
                <a href={`#sets-${y.year}`}>
                  {y.year}
                  <span>{plural(y.count, 'set')}</span>
                </a>
              </li>
            ))}
            <li>
              <a href="#set-codes">Set codes</a>
            </li>
            <li>
              <a href="#faq">FAQ</a>
            </li>
          </ul>
        </nav>

        <div className="tl breakout" ref={timelineRef}>
          {YEARS.map((y) => (
            <section key={y.year} className="tl-year" aria-labelledby={`sets-${y.year}`}>
              <h2 id={`sets-${y.year}`} className="tl-year-head">
                <span className="tl-year-pill">
                  <span className="tl-year-num">{y.year}</span>
                  <span className="tl-year-sub">
                    <span className="tl-sr">: </span>
                    {plural(y.count, 'set')}
                  </span>
                </span>
              </h2>
              <ol className="tl-stops">
                {y.stops.map((stop) => {
                  const multi = stop.sets.length > 1
                  const start = nextSide
                  nextSide = multi ? 0 : (nextSide + 1) % 2
                  return (
                    <li key={stop.date} className={`tl-stop${multi ? ' is-multi' : ''}`}>
                      <p className="tl-date">
                        <span className="tl-dot" aria-hidden="true" />
                        <time dateTime={stop.date}>{formatDate(stop.date)}</time>
                        {multi && <span className="tl-date-n">{plural(stop.sets.length, 'set')}</span>}
                      </p>
                      <ul className="tl-cards">
                        {stop.sets.map((s, i) => (
                          <SetCard key={s.key} set={s} side={multi ? (i === 0 ? 'left' : 'right') : start === 0 ? 'left' : 'right'} />
                        ))}
                      </ul>
                    </li>
                  )
                })}
              </ol>
            </section>
          ))}
          <span className="tl-spine" aria-hidden="true" />
        </div>

        <h2 id="set-codes">How to read a set code</h2>
        <p>
          Every set has a short code, shown on each entry above. The code tells you which expansion a set belongs to and which part of it the set
          is. The card itself prints the code without the final C, so {SETS[0].code} appears on the card as {SETS[0].mark}.
        </p>
        <ul>
          {EXAMPLE_FAMILY && (
            <li>
              <strong>Main expansions: CS, a number, a or b, then C.</strong> The number counts up with each expansion, and a and b are its two
              halves: {joinList(EXAMPLE_FAMILY.halves.map((s) => `${s.code} is ${s.name}`))}.
            </li>
          )}
          {ENHANCED_SETS.length > 0 && (
            <li>
              <strong>Enhanced pack sets: CS, a number with .5, then C.</strong> The .5 places the set after the expansion with that number, so{' '}
              {ENHANCED_SETS[0].code} is {ENHANCED_SETS[0].name}
              {followsFamily(ENHANCED_SETS[0]) && <>, which followed {followsFamily(ENHANCED_SETS[0])}</>}.
            </li>
          )}
        </ul>

        <h2 id="faq">FAQ</h2>
        <div className="faq">
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>
                {f.a}
                {f.link && (
                  <>
                    {' '}
                    {f.link.before}
                    <Link to={f.link.to as never}>{f.link.label}</Link>
                    {f.link.after}
                  </>
                )}
              </p>
            </details>
          ))}
        </div>
      </BlogPostLayout>
    </>
  )
}
