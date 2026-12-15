import { Zh } from '~/components/blog/Zh'
import { createFileRoute, Link } from '@tanstack/react-router'
import blogCssUrl from '~/styles/blog.css?url'
import { BLOG_POSTS, BLOG_SITE_URL, blogSeoDescription, blogSeoTitle, blogShareImage } from '~/data/blog-posts'
import { BlogPostLayout } from '~/components/blog/BlogPostLayout'
import { BlogEmailSignup } from '~/components/blog/BlogEmailSignup'
import { ChineseExclusiveBadge } from '~/components/blog/ChineseExclusive'
import { getBlogPostStatus } from '~/server/blog-status'
import { safeJsonLd } from '~/lib/gem-sets/head'
import { SITE_URL } from '~/lib/gem-sets/constants'

const post = BLOG_POSTS.find((p) => p.slug === 'chinese-ascended-heroes-cm1c-release-news')!

// Card pictures are cut from Pokémon China's announcement (December 6, 2026).
// Card details (HP, attacks, illustrators, regulation marks) are read off the
// cards in those images. Japanese prints were checked on Japan's official card
// database (pokemon-card.com) and the official /ex/m1/, /ex/m2/ and /ex/m2a/ pages.
const cardImg = (n: string) => `${SITE_URL}/assets/blog/cm1c/${n}.webp`

type Shown = { n: string; name: string; note: string }

function Grid({ cards, cols }: { cards: Shown[]; cols: number }) {
  return (
    <ul className={`card-grid cols-${cols}`}>
      {cards.map((c) => (
        <li key={c.n}>
          <figure>
            <img src={cardImg(c.n)} alt={`${c.name} ${c.n}/189, Chinese Ascended Heroes (CM1C)`} loading="lazy" width={420} height={586} />
            <figcaption>
              <strong>{c.name}</strong>
              {c.n}/189 · {c.note}
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  )
}

const SAR: Shown[] = [
  { n: '238', name: 'Mega Dragonite ex', note: 'SAR · DOM' },
  { n: '237', name: 'Mega Mawile ex', note: 'SAR · UKUMO uiti' },
  { n: '248', name: "Lillie's Determination", note: 'SAR · satoma' },
]

const LINKED: Shown[] = [
  { n: '190', name: 'Bulbasaur', note: 'Art Rare · mashu' },
  { n: '191', name: 'Ivysaur', note: 'Art Rare · mashu' },
  { n: '228', name: 'Mega Venusaur ex', note: 'SAR · mashu' },
]

const SUPER: Shown[] = [
  { n: '197', name: 'Mega Charizard X ex', note: 'Super Rare · takuyoa' },
  { n: '211', name: 'Buddy-Buddy Poffin', note: 'Super Rare · AYUMI ODASHIMA' },
  { n: '214', name: 'Mega Signal', note: 'Super Rare · inose yukie' },
]

const MEGA: Shown[] = [
  { n: '026', name: 'Mega Charizard X ex', note: 'Double Rare · 360 HP' },
  { n: '116', name: 'Mega Gengar ex', note: 'Double Rare · 350 HP' },
  { n: '108', name: 'Mega Lucario ex', note: 'Double Rare · 340 HP' },
  { n: '081', name: 'Mega Gardevoir ex', note: 'Double Rare · 360 HP' },
  { n: '125', name: 'Mega Sharpedo ex', note: 'Double Rare · 330 HP' },
  { n: '150', name: 'Mega Kangaskhan ex', note: 'Double Rare · 300 HP' },
]

const PARTNERS: Shown[] = [
  { n: '034', name: 'Oricorio ex', note: 'Double Rare · 190 HP' },
  { n: '008', name: 'Meganium', note: 'Rare · 160 HP' },
  { n: '074', name: 'Alakazam', note: 'Rare · 140 HP' },
]

const TRAINERS: Shown[] = [
  { n: '176', name: 'Canari', note: 'Supporter · Uncommon' },
  { n: '178', name: 'Dawn', note: 'Supporter · Uncommon' },
  { n: '169', name: 'Mega Signal', note: 'Item · Uncommon' },
]

const MORE_TRAINERS: Shown[] = [
  { n: '165', name: 'Premium Power Pro', note: 'Item · Uncommon' },
  { n: '184', name: 'Forest of Vitality', note: 'Stadium · Uncommon' },
  { n: '187', name: 'Mystery Garden', note: 'Stadium · Uncommon' },
]

// Pokémon China's two odds charts, one per pack size. Shares are of all
// cards printed for that pack size, grouped into the bands the chart uses.
const ODDS = [
  { band: 'Common and Uncommon (non-holo)', slim: '80.00%', jumbo: '70.00%' },
  { band: 'Poké Ball pattern holo and Rare', slim: '13.82%', jumbo: '22.11%' },
  { band: 'Double Rare, Art Rare, Item/Tool/Stadium Super Rare and Master Ball pattern holo', slim: '5.45%', jumbo: '6.89%' },
  { band: 'Pokémon/Supporter Super Rare, Special Art Rare and Mega Ultra Rare', slim: '0.73%', jumbo: '1.00%' },
]

// Share of print x cards per pack (5 slim, 20 jumbo). Slim: 3.65%, 27.25%,
// 69.10% of packs. Jumbo: 0.20, 1.38 and 4.42 cards per pack.
const PER_PACK = [
  { band: 'Pokémon/Supporter Super Rare, Special Art Rare or Mega Ultra Rare', slim: 'about 1 in 27 packs', jumbo: 'about 1 in 5 packs' },
  { band: 'Double Rare, Art Rare, Item/Tool/Stadium Super Rare or Master Ball holo', slim: 'about 1 in 4 packs', jumbo: 'about 1.4 per pack' },
  { band: 'Poké Ball holo or Rare', slim: 'about 7 in 10 packs', jumbo: 'about 4.4 per pack' },
]

const RARITIES = [
  { r: 'Common (C)', n: 76 },
  { r: 'Uncommon (U)', n: 69 },
  { r: 'Rare (R)', n: 24 },
  { r: 'Double Rare (RR)', n: 20 },
  { r: 'Art Rare (AR)', n: 6 },
  { r: 'Super Rare (SR): Items, Tools and Stadiums', n: 9 },
  { r: 'Super Rare (SR): Pokémon and Supporters', n: 23 },
  { r: 'Special Art Rare (SAR)', n: 21 },
  { r: 'Mega Ultra Rare (MUR)', n: 3 },
]

// Every card Pokémon China showed in the December 6 announcement, in number order.
const REVEALED = [
  { n: '008', name: 'Meganium', r: 'Rare', ill: 'Yoriyuki Ikegami' },
  { n: '026', name: 'Mega Charizard X ex', r: 'Double Rare', ill: 'takuyoa' },
  { n: '034', name: 'Oricorio ex', r: 'Double Rare', ill: 'akagi' },
  { n: '073', name: 'Kadabra', r: 'Uncommon', ill: 'Saboteri' },
  { n: '074', name: 'Alakazam', r: 'Rare', ill: 'Bun Toujo' },
  { n: '081', name: 'Mega Gardevoir ex', r: 'Double Rare', ill: 'takuyoa' },
  { n: '108', name: 'Mega Lucario ex', r: 'Double Rare', ill: '5ban Graphics' },
  { n: '116', name: 'Mega Gengar ex', r: 'Double Rare', ill: '5ban Graphics' },
  { n: '125', name: 'Mega Sharpedo ex', r: 'Double Rare', ill: '5ban Graphics' },
  { n: '134', name: 'Mega Mawile ex', r: 'Double Rare', ill: 'aky CG Works' },
  { n: '150', name: 'Mega Kangaskhan ex', r: 'Double Rare', ill: '5ban Graphics' },
  { n: '165', name: 'Premium Power Pro', r: 'Uncommon', ill: 'Toyste Beach' },
  { n: '169', name: 'Mega Signal', r: 'Uncommon', ill: 'inose yukie' },
  { n: '176', name: 'Canari', r: 'Uncommon', ill: 'Naoki Saito' },
  { n: '178', name: 'Dawn', r: 'Uncommon', ill: 'Yuu Nishida' },
  { n: '184', name: 'Forest of Vitality', r: 'Uncommon', ill: 'AYUMI ODASHIMA' },
  { n: '187', name: 'Mystery Garden', r: 'Uncommon', ill: 'AYUMI ODASHIMA' },
  { n: '190', name: 'Bulbasaur', r: 'Art Rare', ill: 'mashu' },
  { n: '191', name: 'Ivysaur', r: 'Art Rare', ill: 'mashu' },
  { n: '197', name: 'Mega Charizard X ex', r: 'Super Rare', ill: 'takuyoa' },
  { n: '211', name: 'Buddy-Buddy Poffin', r: 'Super Rare', ill: 'AYUMI ODASHIMA' },
  { n: '214', name: 'Mega Signal', r: 'Super Rare', ill: 'inose yukie' },
  { n: '228', name: 'Mega Venusaur ex', r: 'Special Art Rare', ill: 'mashu' },
  { n: '237', name: 'Mega Mawile ex', r: 'Special Art Rare', ill: 'UKUMO uiti', exclusive: true },
  { n: '238', name: 'Mega Dragonite ex', r: 'Special Art Rare', ill: 'DOM' },
  { n: '248', name: "Lillie's Determination", r: 'Special Art Rare', ill: 'satoma' },
  { n: '251', name: 'Mega Dragonite ex', r: 'Mega Ultra Rare', ill: 'aky CG Works' },
]

// Japanese releases on pokemon-card.com; English sets and dates on pokemon.com.
const SOURCES = [
  {
    jp: 'Mega Brave',
    date: 'August 1, 2025',
    cards: "Mega Lucario ex, Mega Mawile ex (Double Rare), Mega Venusaur ex SAR with Bulbasaur and Ivysaur, Lillie's Determination, Premium Power Pro",
    en: 'Mega Evolution (September 26, 2025)',
  },
  {
    jp: 'Mega Symphonia',
    date: 'August 1, 2025',
    cards: 'Mega Gardevoir ex, Mega Kangaskhan ex, Meganium, Alakazam, Buddy-Buddy Poffin and Mega Signal Super Rares, Forest of Vitality, Mystery Garden',
    en: 'Mega Evolution (September 26, 2025)',
  },
  {
    jp: 'Inferno X',
    date: 'September 26, 2025',
    cards: 'Mega Charizard X ex (Double Rare and Super Rare), Oricorio ex, Mega Sharpedo ex, Dawn',
    en: 'Phantasmal Flames (November 14, 2025)',
  },
  {
    jp: 'MEGA Dream ex',
    date: 'November 28, 2025',
    cards: 'Mega Dragonite ex SAR and gold MUR, Mega Gengar ex, Canari',
    en: 'Ascended Heroes (January 30, 2026)',
  },
]

const TOC = [
  { id: 'slim-or-jumbo', label: 'Slim or jumbo? Odds per pack' },
  { id: 'mega-mawile', label: 'Chinese Exclusive: Mega Mawile ex SAR' },
  { id: 'special-art-rares', label: 'The chase: Special Art Rares' },
  { id: 'mega-ultra-rare', label: 'Gold Mega Dragonite ex' },
  { id: 'mega-evolution', label: 'Mega Evolution Pokémon ex' },
  { id: 'super-rares', label: 'Super Rares and Trainers' },
  { id: 'rarities', label: 'Every rarity, counted' },
  { id: 'card-list', label: 'Every card revealed so far' },
  { id: 'parallels', label: 'Poké Ball and Master Ball holos' },
  { id: 'ascended-heroes', label: 'The Chinese Ascended Heroes?' },
  { id: 'japanese-sets', label: 'Which Japanese sets are in CM1C?' },
  { id: 'winning-partners', label: 'Winning Partners boxes, out the same day' },
  { id: 'faq', label: 'FAQ' },
]

const FAQ = [
  {
    q: 'When does the Chinese Ascended Heroes set come out?',
    a: 'Friday, January 15, 2027, from 10:00 China time, in mainland China. That is 9:00 p.m. Eastern and 6:00 p.m. Pacific on Thursday, January 14 in North America. It is a Simplified Chinese release.',
  },
  {
    q: 'What is the difference between the slim and jumbo packs?',
    a: 'A slim pack has 5 cards: 4 non-holo and 1 holo. A jumbo pack has 20 cards: 14 non-holo and 6 holo. The card list is the same, but the jumbo pack has better published odds for every holo group.',
  },
  {
    q: 'What are the odds of pulling a Special Art Rare or better?',
    a: "Pokémon/Supporter Super Rares, Special Art Rares and Mega Ultra Rares make up 0.73% of slim-pack cards and 1.00% of jumbo-pack cards on Pokémon China's charts. That is about one in every 27 slim packs and one in every 5 jumbo packs. Pokémon China does not give separate odds for single cards such as the Mega Mawile ex SAR.",
  },
  {
    q: 'Is the Mega Mawile ex SAR a Chinese Exclusive?',
    a: "Yes. Pokémon China revealed Mega Mawile ex 237/189 as a brand-new Special Art Rare illustration by UKUMO uiti. Japan's official card database lists only two Mega Mawile ex cards, a Double Rare and a Super Rare from Mega Brave, both by aky CG Works.",
  },
  {
    q: 'Is CM1C the same as English Ascended Heroes?',
    a: 'Not exactly. Both are Mega Evolution sets built around Mega Dragonite ex, which is why collectors call CM1C the Chinese Ascended Heroes. CM1C also includes cards English players know from Mega Evolution and Phantasmal Flames, such as Mega Charizard X ex, Mega Lucario ex and Mega Gardevoir ex, and it has its own Chinese Exclusive, the Mega Mawile ex Special Art Rare.',
  },
  {
    q: 'Which Japanese sets are in CM1C?',
    a: 'The cards Pokémon China has shown come from four Japanese releases: Mega Brave and Mega Symphonia (August 1, 2025), Inferno X (September 26, 2025) and MEGA Dream ex (November 28, 2025). The Mega Mawile ex Special Art Rare is the one card shown that has no Japanese print.',
  },
  {
    q: 'How many cards are in CM1C?',
    a: '251 numbered cards: 189 in the main set and 62 secret rares. Counting the Poké Ball and Master Ball pattern holos of all 169 Commons, Uncommons and Rares, there are 589 different cards.',
  },
  {
    q: 'What is the gold card in CM1C?',
    a: 'Mega Dragonite ex 251/189, a Mega Ultra Rare (MUR) printed all in gold, illustrated by aky CG Works. It is one of 3 Mega Ultra Rares in the set, and the only one Pokémon China has shown so far.',
  },
  {
    q: 'What happens when a Mega Evolution Pokémon ex is Knocked Out?',
    a: 'Your opponent takes 3 Prize cards, one more than for a regular Pokémon ex. In return, Mega Evolution Pokémon ex have very high HP and strong attacks.',
  },
  {
    q: 'How many packs are in a booster box?',
    a: 'Pokémon China has not announced box sizes for CM1C yet. For reference, Chasing Glory (July 2026) came in 15-pack slim boxes and 6-pack jumbo boxes.',
  },
  {
    q: 'Can I play CM1C cards in tournaments?',
    a: 'In mainland China, yes: events for the Simplified Chinese game use Simplified Chinese cards. Elsewhere it depends on the event. Chinese is not on the Play! Pokémon Tournament Handbook list of legal languages, and local organizers set their own rules.',
  },
  {
    q: 'What is the set called in English?',
    a: 'Pokémon China calls it 超群划空, set code CM1C, and it has no official English name. The tagline on the announcement, 超越极限，划破长空, means roughly "break past the limit, cut across the sky." Collectors call it the Chinese Ascended Heroes, after the English set it shares Mega Dragonite ex with, and you will also see it translated as Soaring Above the Rest, Soaring Through the Skies, Supreme Skies or Mega Sky Streak. They are all the same set.',
  },
]

export const Route = createFileRoute('/blog/chinese-ascended-heroes-cm1c-release-news')({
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
  component: ChineseAscendedHeroesReleasePost,
})

function ChineseAscendedHeroesReleasePost() {
  const status = Route.useLoaderData()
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
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(articleJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }} />
      <BlogPostLayout
        updated={status.liveAt}
        wide
        post={post}
        lede="Mega Dragonite ex is the face of CM1C, the Simplified Chinese Mega Evolution set collectors are calling the Chinese Ascended Heroes. Mega Charizard X ex, Mega Gengar ex, Mega Lucario ex and Mega Gardevoir ex come with it, along with a gold Mega Dragonite ex and a Mega Mawile ex Special Art Rare drawn for the Chinese set alone. It lands on January 15, 2027."
        cta={{
          heading: 'More new releases',
          body: 'See what is new and what is coming up at EBI Collectibles.',
          links: [
            { to: '/new-and-upcoming', label: 'See new and upcoming releases' },
            { to: '/blog', label: 'Read more release news', variant: 'ghost' },
          ],
        }}
      >
        <p>
          Pokémon China announced <Zh>超群划空</Zh> (set code CM1C) on December 6, and it is a turning point: the Simplified
          Chinese game leaves Scarlet &amp; Violet behind and moves into the Mega Evolution series (<Zh>超级进化</Zh>). It goes on
          sale in mainland China on Friday, January 15, 2027, from 10:00 China time, which is 9:00 p.m. Eastern and 6:00 p.m.
          Pacific on Thursday, January 14. You get 251 cards, two pack sizes, a new gold rarity, and three cards worth planning a
          budget around: the Mega Dragonite ex Special Art Rare, the gold Mega Dragonite ex, and the Chinese Exclusive Mega Mawile ex.
        </p>

        <aside className="fact-box" aria-label="CM1C key facts">
          <img src={cardImg('pack-slim')} alt="CM1C 5-card booster pack with Mega Dragonite on the front" loading="lazy" width={420} height={848} />
          <div>
            <p className="fact-box-title">Key facts</p>
            <dl>
              <dt>Set</dt>
              <dd>
                <Zh>超群划空</Zh> (no official English name)
              </dd>
              <dt>Set code</dt>
              <dd>CM1C</dd>
              <dt>Series</dt>
              <dd>Mega Evolution</dd>
              <dt>Announced</dt>
              <dd>December 6, 2026, by Pokémon China</dd>
              <dt>Release</dt>
              <dd>January 15, 2027, from 10:00 China time</dd>
              <dt>Slim pack</dt>
              <dd>5 cards, 1 holo</dd>
              <dt>Jumbo pack</dt>
              <dd>20 cards, 6 holo</dd>
              <dt>Box sizes</dt>
              <dd>Not announced yet</dd>
              <dt>Set size</dt>
              <dd>251 cards: 189 in the main set, 62 secret rares</dd>
              <dt>Chase cards</dt>
              <dd>Mega Dragonite ex SAR and gold MUR, Mega Mawile ex SAR</dd>
              <dt>Chinese Exclusive</dt>
              <dd>Mega Mawile ex SAR 237/189</dd>
              <dt>Regulation mark</dt>
              <dd>I on most cards shown</dd>
            </dl>
          </div>
        </aside>

        <nav className="toc" aria-label="In this guide">
          <p className="toc-title">In this guide</p>
          <ol>
            {TOC.map((t) => (
              <li key={t.id}>
                <a href={`#${t.id}`}>{t.label}</a>
              </li>
            ))}
          </ol>
        </nav>

        <h2 id="slim-or-jumbo">Slim or jumbo?</h2>
        <p>
          Like the last main Simplified Chinese sets, CM1C comes in two pack sizes with the same card list. The turquoise slim pack is
          the classic 5 cards with one holo. The black jumbo pack is 20 cards with six holos. Mega Dragonite is on the front of both,
          and Pokémon China publishes a separate odds chart for each.
        </p>
        <ul className="card-grid cols-2">
          <li>
            <figure>
              <img src={cardImg('pack-slim')} alt="CM1C slim pack, 5 cards" loading="lazy" width={420} height={848} />
              <figcaption>
                <strong>Slim pack</strong>5 cards · 1 holo
              </figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img src={cardImg('pack-jumbo')} alt="CM1C jumbo pack, 20 cards" loading="lazy" width={420} height={817} />
              <figcaption>
                <strong>Jumbo pack</strong>20 cards · 6 holo
              </figcaption>
            </figure>
          </li>
        </ul>
        <div className="table-scroll" role="group" aria-labelledby="tbl-odds" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-odds" className="sr-only">
              CM1C odds by pack size
            </caption>
            <thead>
              <tr>
                <th scope="col">Share of print</th>
                <th scope="col">Slim</th>
                <th scope="col">Jumbo</th>
              </tr>
            </thead>
            <tbody>
              {ODDS.map((o) => (
                <tr key={o.band}>
                  <th scope="row">{o.band}</th>
                  <td>{o.slim}</td>
                  <td>{o.jumbo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="table-note">From Pokémon China's odds chart for each pack size.</p>
        <p>
          Those percentages are shares of every card printed, which is hard to picture at the counter. Multiply by the cards in a
          pack and you get what one pack gives you on average:
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-pack" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-pack" className="sr-only">
              CM1C hits per pack, on average
            </caption>
            <thead>
              <tr>
                <th scope="col">On average</th>
                <th scope="col">Slim</th>
                <th scope="col">Jumbo</th>
              </tr>
            </thead>
            <tbody>
              {PER_PACK.map((o) => (
                <tr key={o.band}>
                  <th scope="row">{o.band}</th>
                  <td>{o.slim}</td>
                  <td>{o.jumbo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="table-note">Worked out from Pokémon China's charts. Averages over many packs, not a guarantee for any one pack.</p>
        <p>
          The jumbo pack wins at every holo level. Card for card, it gives you about 37% more from the top group, where the Special
          Art Rares and the gold card sit (1.00% against 0.73%), and about 26% more from the middle group of Double Rares, Art Rares, Item Super Rares and Master Ball holos. If
          you want the Mega Dragonite ex chase cards, open jumbo. If you love ripping lots of small packs, slim is the classic way to
          do it.
        </p>
        <p>
          Box sizes have not been announced yet. For reference, Chasing Glory came in 15-pack slim boxes and 6-pack jumbo boxes; see
          our <Link to="/blog/chinese-pokemon-slim-vs-jumbo">slim vs jumbo guide</Link> for how the two compare.
        </p>

        <h2 id="mega-mawile">Chinese Exclusive: Mega Mawile ex</h2>
        <p>
          Every main Scarlet &amp; Violet set in Simplified Chinese since Fearless Terastal carried at least one Chinese Exclusive,
          from Brock's Scouting in <Link to="/blog/chasing-glory-release-news">Chasing Glory</Link> to N's Plan and Hilda in{' '}
          <Link to="/blog/black-bolt-white-flare-release-news">Black Bolt and White Flare</Link>. The Mega era keeps the habit. CM1C's
          is Mega Mawile ex 237/189, a Special Art Rare by UKUMO uiti that Pokémon China presented as a brand-new illustration. Japan's
          official card database lists only two Mega Mawile ex cards, a Double Rare and a Super Rare from Mega Brave, so this is not a
          card Japanese collectors can pull.
        </p>
        <p>
          The art is pure fun. Mega Mawile charges down a city street with its huge jaws wide open, while Nickit and Gimmighoul
          bolt for cover behind it. In play it is a Basic Metal Pokémon with 270 HP. Gobble Down does 80 damage for each Prize card
          you have taken, so it gets scarier the closer you are to winning, and its second attack hits for 260, dropping to 30 if your
          opponent's Active Pokémon already has damage counters on it. The regular Mega Mawile ex 134/189 is a Double Rare by aky CG
          Works with the same attacks.
        </p>
        <ul className="card-grid cols-2">
          <li>
            <figure>
              <img src={cardImg('237')} alt="Mega Mawile ex 237/189 Special Art Rare, Chinese Exclusive in Chinese Ascended Heroes CM1C" loading="lazy" width={420} height={586} />
              <figcaption>
                <ChineseExclusiveBadge />
                <strong>Mega Mawile ex</strong>237/189 · SAR · UKUMO uiti
              </figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img src={cardImg('134')} alt="Mega Mawile ex 134/189 Double Rare, Chinese Ascended Heroes CM1C" loading="lazy" width={420} height={586} />
              <figcaption>
                <strong>Mega Mawile ex</strong>134/189 · Double Rare · aky CG Works
              </figcaption>
            </figure>
          </li>
        </ul>
        <p>
          Pokémon China does not publish odds for single cards. Mega Mawile ex sits in the top group with the other 20 Special Art
          Rares, 23 Pokémon and Supporter Super Rares and 3 Mega Ultra Rares. See every past one in our{' '}
          <Link to="/blog/chinese-exclusive-pokemon-cards">Chinese Exclusive cards guide</Link>.
        </p>

        <h2 id="special-art-rares">The chase: Special Art Rares</h2>
        <p>
          There are 21 Special Art Rares, and Pokémon China has shown four. The one on top of most want lists is Mega Dragonite ex
          238/189 by DOM, the set's mascot in full colour, the same illustration Japan got in MEGA Dream ex. It is a Stage 2 Dragon
          Pokémon with 370 HP, an Ability that swaps your Active Pokémon with one on your Bench once a turn, and a 330-damage attack
          that discards 2 Energy. Lillie's Determination by satoma is the Supporter to chase.
        </p>
        <Grid cards={SAR} cols={3} />
        <p>
          Then there is a three-card picture. Bulbasaur 190/189 and Ivysaur 191/189 are Art Rares, Mega Venusaur ex 228/189 is a
          Special Art Rare, and all three are by mashu. Line them up in order and they join into one jungle scene, so this is a trio
          you will want complete. Japan had the same three cards in Mega Brave.
        </p>
        <Grid cards={LINKED} cols={3} />

        <h2 id="mega-ultra-rare">Gold Mega Dragonite ex</h2>
        <p>
          The Mega Evolution series brings a new rarity to Simplified Chinese: the Mega Ultra Rare (MUR), printed all in gold with a
          new finish. There are 3 in the set. Pokémon China has shown one, Mega Dragonite ex 251/189 by aky CG Works, the last
          numbered card in the set and the gold version of the Mega Dragonite ex in MEGA Dream ex. Pair it with the Special Art Rare
          and you have the two cards this set will be remembered for.
        </p>
        <ul className="card-grid cols-2">
          <li>
            <figure>
              <img src={cardImg('251')} alt="Gold Mega Dragonite ex 251/189 Mega Ultra Rare, Chinese Ascended Heroes CM1C" loading="lazy" width={420} height={585} />
              <figcaption>
                <strong>Mega Dragonite ex</strong>251/189 · MUR · aky CG Works
              </figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img src={cardImg('238')} alt="Mega Dragonite ex 238/189 Special Art Rare, Chinese Ascended Heroes CM1C" loading="lazy" width={420} height={586} />
              <figcaption>
                <strong>Mega Dragonite ex</strong>238/189 · SAR · DOM
              </figcaption>
            </figure>
          </li>
        </ul>

        <h2 id="mega-evolution">Mega Evolution Pokémon ex</h2>
        <p>
          Pokémon China sums up Mega Evolution as evolution beyond its limit: when a Trainer and Pokémon share a deep bond, the
          Trainer's Key Stone resonates with the Mega Stone the Pokémon holds. The Pokémon changes form, and some even change type. On
          the cards, Mega Evolution Pokémon ex have very high HP and big attacks, some have strong Abilities, and they can be Basic or
          Evolution Pokémon. The catch: when one is Knocked Out, your opponent takes 3 Prize cards, not 2. There are 20 Double Rares,
          and these are the Mega Pokémon ex Pokémon China showed:
        </p>
        <Grid cards={MEGA} cols={3} />
        <p>
          Mega Charizard X ex discards any amount of Fire Energy from your Pokémon for 90 damage each. Mega Gengar ex is a Darkness
          Pokémon whose Ability makes your opponent take one fewer Prize card when one of your Darkness Pokémon is Knocked Out by an
          attack from a Pokémon ex. Mega Lucario ex attaches up to 3 Basic Fighting Energy from your discard pile to your Bench while
          it hits for 130. Mega Gardevoir ex does 50 damage for every Psychic Energy on all your Pokémon. Mega Sharpedo ex hits for 120
          plus 150 more once it has damage counters on it, and Mega Kangaskhan ex draws 2 cards every turn from the Active Spot.
        </p>
        <p>
          The supporting cast matters too. Oricorio ex 034/189 attaches Basic Fire Energy from your hand to your Benched Fire Pokémon as
          often as you like while you have a Fire Mega Evolution Pokémon ex in play, which is exactly what Mega Charizard X ex wants.
          Meganium makes each Basic Grass Energy count as two, and Alakazam draws 3 cards when you evolve into it.
        </p>
        <Grid cards={PARTNERS} cols={3} />

        <h2 id="super-rares">Super Rares and Trainers</h2>
        <p>
          The 32 Super Rares split into two groups: 9 Items, Tools and Stadiums, which sit in a more common odds band, and 23 Pokémon and
          Supporters, which share the top band with the Special Art Rares. Mega Charizard X ex gets a full art, and Buddy-Buddy Poffin
          and Mega Signal get Super Rare Item versions. Look at the corner of the Poffin: it carries regulation mark H, while the other
          cards Pokémon China showed carry I.
        </p>
        <Grid cards={SUPER} cols={3} />
        <p>
          On the Trainer side, Canari, the streamer from Lumiose City, searches out up to 4 Lightning Pokémon, and Dawn grabs a Basic,
          a Stage 1 and a Stage 2 Pokémon in one go. Mega Signal finds any Mega Evolution Pokémon ex in your deck.
        </p>
        <Grid cards={TRAINERS} cols={3} />
        <p>
          Premium Power Pro adds 30 damage to your Fighting Pokémon's attacks for the turn, a natural fit with Mega Lucario ex. Forest
          of Vitality lets Grass Pokémon evolve on the turn they are played (except on a player's first turn), and Mystery Garden lets each player, once a turn, discard an Energy
          from their hand to draw until their hand matches the number of Psychic Pokémon they have in play.
        </p>
        <Grid cards={MORE_TRAINERS} cols={3} />

        <h2 id="rarities">Every rarity, counted</h2>
        <div className="table-scroll" role="group" aria-labelledby="tbl-rar" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-rar" className="sr-only">
              CM1C cards by rarity
            </caption>
            <thead>
              <tr>
                <th scope="col">Rarity</th>
                <th scope="col">Cards</th>
              </tr>
            </thead>
            <tbody>
              {RARITIES.map((r) => (
                <tr key={r.r}>
                  <th scope="row">{r.r}</th>
                  <td>{r.n}</td>
                </tr>
              ))}
              <tr>
                <th scope="row">Total</th>
                <td>251</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="table-note">From Pokémon China's rarity chart. Main set 001 to 189, secret rares 190 to 251.</p>
        <p>
          One difference from Japan: MEGA Dream ex had a Mega Attack Rare tier, and CM1C's chart has none. The top of the set is
          Special Art Rares and gold Mega Ultra Rares. New to Chinese rarity codes? Our{' '}
          <Link to="/blog/chinese-pokemon-card-rarities">Chinese Pokémon card rarities guide</Link> explains every symbol.
        </p>

        <h2 id="card-list">Every card revealed so far</h2>
        <p>
          The full card list is not out yet. These are the 27 cards Pokémon China showed in its announcement, with the illustrator
          printed on each card. Names are English translations of the Simplified Chinese names.
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-list" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-list" className="sr-only">
              CM1C cards revealed by Pokémon China
            </caption>
            <thead>
              <tr>
                <th scope="col">No.</th>
                <th scope="col">Card</th>
                <th scope="col">Rarity</th>
                <th scope="col">Illustrator</th>
              </tr>
            </thead>
            <tbody>
              {REVEALED.map((c) => (
                <tr key={c.n}>
                  <td>{c.n}/189</td>
                  <th scope="row">
                    {c.name}
                    {c.exclusive ? ' (Chinese Exclusive)' : ''}
                  </th>
                  <td>{c.r}</td>
                  <td>{c.ill}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="table-note">From Pokémon China's December 6 announcement.</p>

        <h2 id="parallels">Poké Ball and Master Ball holos</h2>
        <p>
          Every Common, Uncommon and Rare card, all 169 of them, also comes as a Poké Ball pattern holo and a Master Ball pattern holo.
          The card is the same, only the holo pattern changes. That adds 338 cards to a true master set, for 589 in total. The Master
          Ball versions share an odds band with the Double Rares and Art Rares, so they are a real chase of their own.
        </p>

        <h2 id="ascended-heroes">The Chinese Ascended Heroes?</h2>
        <p>
          English collectors already call CM1C the Chinese Ascended Heroes, and it is easy to see why. Ascended Heroes, out in English
          on January 30, 2026 with over 290 cards, is built around Mega Dragonite ex, and so is CM1C: Mega Dragonite on the packs, a
          Mega Dragonite ex Special Art Rare and a gold one at the top. CM1C is a different mix, though. At 251 cards it is smaller,
          and it also brings in cards English players know from Mega Evolution and Phantasmal Flames, such as Mega Charizard X ex,
          Mega Gardevoir ex and Mega Lucario ex, all in one Simplified Chinese set. And it has one card Ascended Heroes does not: the
          Chinese Exclusive Mega Mawile ex Special Art Rare.
        </p>

        <h2 id="japanese-sets">Which Japanese sets are in CM1C?</h2>
        <p>
          CM1C opens the Mega Evolution era in Simplified Chinese, after a Scarlet &amp; Violet run that went from{' '}
          <Link to="/blog/eternal-birth-release-news">Eternal Birth</Link> to{' '}
          <Link to="/blog/black-bolt-white-flare-release-news">Black Bolt and White Flare</Link>. It is not a translation of one Japanese set. The cards Pokémon China has shown pull from four Japanese releases, which map onto three English ones:
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-jp" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-jp" className="sr-only">
              Japanese sets in CM1C
            </caption>
            <thead>
              <tr>
                <th scope="col">Japanese set</th>
                <th scope="col">Out in Japan</th>
                <th scope="col">Seen in CM1C</th>
                <th scope="col">English set</th>
              </tr>
            </thead>
            <tbody>
              {SOURCES.map((s) => (
                <tr key={s.jp}>
                  <th scope="row">{s.jp}</th>
                  <td>{s.date}</td>
                  <td>{s.cards}</td>
                  <td>{s.en}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="table-note">Japanese sets from the official Japanese Pokémon Card Game site; English sets from pokemon.com.</p>
        <p>
          Mega Mawile ex is the exception: the Special Art Rare has no Japanese print. To match CM1C to the English sets you already
          know, see our <Link to="/blog/chinese-pokemon-set-english-equivalents">Chinese set English equivalents</Link> and{' '}
          <Link to="/blog/chinese-pokemon-sets-in-order">every Simplified Chinese set in order</Link>.
        </p>

        <h2 id="winning-partners">Winning Partners boxes, out the same day</h2>
        <p>
          Pokémon China is also releasing its Winning Partners boxes (<Zh>决胜拍档</Zh>) on January 15, 2027, with CM1C packs inside. Each
          box adds a new 2-card theme pack of Trainer’s Pokémon cards, with Special Art Rares of Team Rocket’s Mewtwo ex and Iono’s Bellibolt
          ex, plus display frames, sleeves or metal magnets from 14 Trainer and partner pairs. Our{' '}
          <Link to="/blog/chinese-winning-partners-gift-boxes-release-news">Winning Partners boxes post</Link> covers all three.
        </p>

        <h2 id="faq">FAQ</h2>
        <div className="faq">
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>

        <h2 id="news-signup">Pokémon China release news</h2>
        <p>Join our email list to get Pokémon China news like this.</p>
        <BlogEmailSignup heading="Get Pokémon China news" body="Join our email list." source="blog-chinese-ascended-heroes-cm1c" doneText="You're on the list." />

        <h2 id="our-take">Our take</h2>
        <p>
          Mega Evolution is the biggest change to Simplified Chinese Pokémon in years, and Pokémon China picked the right Pokémon to
          carry it. Mega Dragonite ex in Special Art Rare and gold is the card to beat. Mega Mawile ex is the one you cannot pull in Japan,
          and the card that gives CM1C its own identity. On the odds, jumbo is the smarter rip. Want to know
          whether Chinese cards are worth it? Start with{' '}
          <Link to="/blog/chinese-vs-english-pokemon-cards">Chinese vs English Pokémon cards</Link>.
        </p>
      </BlogPostLayout>
    </>
  )
}
