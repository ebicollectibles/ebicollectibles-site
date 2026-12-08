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
  { n: '190', name: 'Bulbasaur', note: 'Art Rare · moshu' },
  { n: '191', name: 'Ivysaur', note: 'Art Rare · moshu' },
  { n: '228', name: 'Mega Venusaur ex', note: 'SAR · moshu' },
]

const SUPER: Shown[] = [
  { n: '197', name: 'Mega Charizard X ex', note: 'Super Rare' },
  { n: '211', name: 'Buddy-Buddy Poffin', note: 'Super Rare' },
  { n: '214', name: 'Mega Signal', note: 'Super Rare' },
]

const MEGA: Shown[] = [
  { n: '026', name: 'Mega Charizard X ex', note: 'Double Rare · 360 HP' },
  { n: '116', name: 'Mega Gengar ex', note: 'Double Rare · 350 HP' },
  { n: '108', name: 'Mega Lucario ex', note: 'Double Rare · 340 HP' },
  { n: '081', name: 'Mega Gardevoir ex', note: 'Double Rare · 360 HP' },
  { n: '125', name: 'Mega Sharpedo ex', note: 'Double Rare · 330 HP' },
  { n: '150', name: 'Mega Kangaskhan ex', note: 'Double Rare · 300 HP' },
]

const TRAINERS: Shown[] = [
  { n: '176', name: 'Canari', note: 'Supporter · Uncommon' },
  { n: '178', name: 'Dawn', note: 'Supporter · Uncommon' },
  { n: '169', name: 'Mega Signal', note: 'Item · Uncommon' },
]

// Pokémon China's two odds charts, one per pack size. Shares are of all
// cards printed for that pack size, grouped into the bands the chart uses.
const ODDS = [
  { band: 'Common and Uncommon (non-holo)', slim: '80.00%', jumbo: '70.00%' },
  { band: 'Poké Ball pattern holo and Rare', slim: '13.82%', jumbo: '22.11%' },
  { band: 'Double Rare, Art Rare, Item/Tool/Stadium Super Rare and Master Ball pattern holo', slim: '5.45%', jumbo: '6.89%' },
  { band: 'Pokémon/Supporter Super Rare, Special Art Rare and Mega Ultra Rare', slim: '0.73%', jumbo: '1.00%' },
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

const TOC = [
  { id: 'slim-or-jumbo', label: 'Slim or jumbo?' },
  { id: 'mega-mawile', label: 'Chinese Exclusive: Mega Mawile ex' },
  { id: 'special-art-rares', label: 'The chase: Special Art Rares' },
  { id: 'mega-ultra-rare', label: 'Gold Mega Ultra Rare' },
  { id: 'mega-evolution', label: 'Mega Evolution Pokémon ex' },
  { id: 'super-rares', label: 'Super Rares and Trainers' },
  { id: 'rarities', label: 'Every rarity, counted' },
  { id: 'parallels', label: 'Poké Ball and Master Ball holos' },
  { id: 'ascended-heroes', label: 'The Chinese Ascended Heroes?' },
  { id: 'faq', label: 'FAQ' },
]

const FAQ = [
  {
    q: 'When does the Chinese Ascended Heroes set come out?',
    a: 'January 15, 2027, from 10:00 China time, in mainland China. It is a Simplified Chinese release.',
  },
  {
    q: 'What is the difference between the slim and jumbo packs?',
    a: 'A slim pack has 5 cards: 4 non-holo and 1 holo. A jumbo pack has 20 cards: 14 non-holo and 6 holo. The card list is the same, but the jumbo pack has better published odds for every holo group.',
  },
  {
    q: 'What are the odds of pulling a Special Art Rare or better?',
    a: "Pokémon/Supporter Super Rares, Special Art Rares and Mega Ultra Rares make up 0.73% of slim-pack cards and 1.00% of jumbo-pack cards on Pokémon China's charts. That is about one in every 27 slim packs and one in every 5 jumbo packs.",
  },
  {
    q: 'Is CM1C the same as English Ascended Heroes?',
    a: 'Not exactly. Both are Mega Evolution sets with Mega Dragonite ex as the headline Pokémon, which is why collectors call CM1C the Chinese Ascended Heroes. CM1C also includes cards English players know from Mega Evolution and Phantasmal Flames, such as Mega Charizard X ex, and it has its own Chinese Exclusive, the Mega Mawile ex Special Art Rare.',
  },
  {
    q: 'How many cards are in CM1C?',
    a: '251 numbered cards: 189 in the main set and 62 secret rares. Counting the Poké Ball and Master Ball pattern holos of all 169 Commons, Uncommons and Rares, there are 589 different cards.',
  },
  {
    q: 'What is the gold card in CM1C?',
    a: 'Mega Dragonite ex 251/189, a Mega Ultra Rare (MUR) printed all in gold. It is one of 3 Mega Ultra Rares in the set.',
  },
  {
    q: 'What is the Chinese Exclusive in CM1C?',
    a: 'Mega Mawile ex 237/189, a Special Art Rare by UKUMO uiti. Pokémon China revealed it as a brand-new illustration for this set; the other cards shown come from earlier Mega Evolution releases.',
  },
  {
    q: 'What happens when a Mega Evolution Pokémon ex is Knocked Out?',
    a: 'Your opponent takes 3 Prize cards, one more than for a regular Pokémon ex. In return, Mega Evolution Pokémon ex have very high HP and strong attacks.',
  },
  {
    q: 'How many packs are in a booster box?',
    a: 'Pokémon China has not announced box sizes for CM1C yet. Chasing Glory, the last main Simplified Chinese set, came in 15-pack slim boxes and 6-pack jumbo boxes.',
  },
  {
    q: 'What is the set called in English?',
    a: 'Pokémon China calls it 超群划空, set code CM1C, and it has no official English name. Collectors call it the Chinese Ascended Heroes, after the English set it shares Mega Dragonite ex with, and shops also translate the Chinese name as Soaring Above the Rest, Soaring Through the Skies or Supreme Skies. They are all the same set.',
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
        lede="Mega Dragonite ex, the star of Ascended Heroes, flies across the packs of CM1C, the Chinese Mega Evolution set that moves Simplified Chinese into the Mega Evolution series on January 15, 2027. Inside: Mega Charizard X ex, Mega Gengar ex and Mega Lucario ex, a gold Mega Dragonite ex, and a Chinese Exclusive Mega Mawile ex Special Art Rare."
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
          The new Mega Evolution set (<Zh>超群划空</Zh>, set code CM1C) goes on sale in mainland China on Friday, January 15, 2027,
          from 10:00 China time. Pokémon China announced it on December 6 with a clear message: the Simplified Chinese game says
          goodbye to Scarlet &amp; Violet and steps into the new Mega Evolution series (<Zh>超级进化</Zh>). That means Mega Evolution
          Pokémon ex, a new gold rarity, and a set of 251 cards with two pack sizes. The cards everyone will chase are the Mega
          Dragonite ex Special Art Rare, the gold Mega Dragonite ex, and the set's Chinese Exclusive, a Mega Mawile ex Special Art Rare.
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
              <dt>Release</dt>
              <dd>January 15, 2027, from 10:00 China time</dd>
              <dt>Slim pack</dt>
              <dd>5 cards, 1 holo</dd>
              <dt>Jumbo pack</dt>
              <dd>20 cards, 6 holo</dd>
              <dt>Set size</dt>
              <dd>251 cards: 189 in the main set, 62 secret rares</dd>
              <dt>Chase cards</dt>
              <dd>Mega Dragonite ex SAR and gold MUR, Mega Mawile ex SAR</dd>
              <dt>Chinese Exclusive</dt>
              <dd>Mega Mawile ex SAR 237/189</dd>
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
          Like the last main Simplified Chinese sets, CM1C comes in two pack sizes with the same card list. The slim
          pack is the classic 5-card pack with one holo. The jumbo pack is 20 cards with six holos. Mega Dragonite is on the front of
          both, and Pokémon China publishes a separate odds chart for each.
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
          The jumbo pack wins at every holo level. The top group, where the Special Art Rares and the gold card sit, is 1.00% of jumbo
          cards against 0.73% of slim cards. With 20 cards a pack, that works out to roughly one top-group card in every 5 jumbo
          packs, against one in every 27 slim packs. If you want the Mega Dragonite ex chase cards, open jumbo. If you love ripping
          lots of small packs, slim is the classic way to do it.
        </p>
        <p>
          Box sizes have not been announced yet. For reference, Chasing Glory came in 15-pack slim boxes and 6-pack jumbo boxes; see
          our <Link to="/blog/chinese-pokemon-slim-vs-jumbo">slim vs jumbo guide</Link> for how the two compare.
        </p>

        <h2 id="mega-mawile">Chinese Exclusive: Mega Mawile ex</h2>
        <p>
          Pokémon China saved one card for a reveal of its own: a brand-new Mega Mawile ex Special Art Rare, 237/189, by UKUMO uiti.
          The rest of the set brings back cards from Japan's Mega Evolution releases, but this illustration was made for the
          Chinese set, which makes it the Chinese Exclusive.
          Mega Mawile charges down a city street with its huge jaws open, while Nickit and Gimmighoul run for cover behind it. The
          regular Mega Mawile ex 134/189 is a Double Rare with 270 HP, and its Gobble Down attack hits harder the more Prize cards you
          have already taken, which makes it a late-game finisher.
        </p>
        <ul className="card-grid cols-2">
          <li>
            <figure>
              <img src={cardImg('237')} alt="Mega Mawile ex 237/189 Special Art Rare, Chinese Mega Evolution set CM1C" loading="lazy" width={420} height={586} />
              <figcaption>
                <ChineseExclusiveBadge />
                <strong>Mega Mawile ex</strong>237/189 · SAR
              </figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img src={cardImg('134')} alt="Mega Mawile ex 134/189 Double Rare, Chinese Mega Evolution set CM1C" loading="lazy" width={420} height={586} />
              <figcaption>
                <strong>Mega Mawile ex</strong>134/189 · Double Rare
              </figcaption>
            </figure>
          </li>
        </ul>

        <h2 id="special-art-rares">The chase: Special Art Rares</h2>
        <p>
          There are 21 Special Art Rares, and the one on top of most lists will be Mega Dragonite ex 238/189 by DOM, the set's mascot
          in full colour. Lillie's Determination by satoma is the Supporter to chase.
        </p>
        <Grid cards={SAR} cols={3} />
        <p>
          Then there is a three-card picture. Bulbasaur 190/189 and Ivysaur 191/189 are Art Rares, Mega Venusaur ex 228/189 is a
          Special Art Rare, and all three are by moshu. Put them side by side and they join into one illustration, so this is a set
          you will want all three of.
        </p>
        <Grid cards={LINKED} cols={3} />

        <h2 id="mega-ultra-rare">Gold Mega Ultra Rare</h2>
        <p>
          The Mega Evolution series brings a new rarity to Simplified Chinese: the Mega Ultra Rare (MUR), printed all in gold with a
          new finish. There are 3 in the set, and Pokémon China revealed Mega Dragonite ex 251/189, illustrated by aky CG Works, as
          the last card in the set.
        </p>
        <ul className="card-grid cols-2">
          <li>
            <figure>
              <img src={cardImg('251')} alt="Gold Mega Dragonite ex 251/189 Mega Ultra Rare, Chinese Mega Evolution set CM1C" loading="lazy" width={420} height={585} />
              <figcaption>
                <strong>Mega Dragonite ex</strong>251/189 · MUR
              </figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img src={cardImg('238')} alt="Mega Dragonite ex 238/189 Special Art Rare, Chinese Mega Evolution set CM1C" loading="lazy" width={420} height={586} />
              <figcaption>
                <strong>Mega Dragonite ex</strong>238/189 · SAR
              </figcaption>
            </figure>
          </li>
        </ul>

        <h2 id="mega-evolution">Mega Evolution Pokémon ex</h2>
        <p>
          Mega Evolution is the heart of the set. A Mega Evolution Pokémon ex has very high HP and big attacks, and some have strong
          Abilities. They can be Basic or Evolution Pokémon. The catch: when one is Knocked Out, your opponent takes 3 Prize cards,
          not 2. There are 20 Double Rares, and these are some of the Mega Pokémon ex Pokémon China showed:
        </p>
        <Grid cards={MEGA} cols={3} />
        <p>
          Mega Charizard X ex discards Fire Energy for 90 damage each, and Oricorio ex 034/189 is there to power it up fast. Mega Gengar
          ex can make your opponent take one fewer Prize card when your Darkness Pokémon are Knocked Out. Mega Kangaskhan ex draws 2
          cards every turn with its Ability, and Mega Lucario ex attaches Energy from your discard pile while it hits for 130.
        </p>

        <h2 id="super-rares">Super Rares and Trainers</h2>
        <p>
          The 32 Super Rares split into two groups: 9 Items, Tools and Stadiums, which sit in a more common odds band, and 23 Pokémon and
          Supporters, which share the top band with the Special Art Rares. Mega Charizard X ex gets a full art, and Buddy-Buddy Poffin
          and Mega Signal get Super Rare Item versions.
        </p>
        <Grid cards={SUPER} cols={3} />
        <p>
          On the Trainer side, Canari, the streamer from Lumiose City, searches out up to 4 Lightning Pokémon, and Dawn grabs a Basic,
          a Stage 1 and a Stage 2 Pokémon in one go. Mega Signal finds any Mega Evolution Pokémon ex in your deck.
        </p>
        <Grid cards={TRAINERS} cols={3} />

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
          New to Chinese rarity codes? Our <Link to="/blog/chinese-pokemon-card-rarities">Chinese Pokémon card rarities guide</Link>{' '}
          explains every symbol.
        </p>

        <h2 id="parallels">Poké Ball and Master Ball holos</h2>
        <p>
          Every Common, Uncommon and Rare card, all 169 of them, also comes as a Poké Ball pattern holo and a Master Ball pattern holo.
          The card is the same, only the holo pattern changes. That adds 338 cards to a true master set, for 589 in total. The Master
          Ball versions share an odds band with the Double Rares and Art Rares, so they are a real chase of their own.
        </p>

        <h2 id="ascended-heroes">The Chinese Ascended Heroes?</h2>
        <p>
          English collectors are already calling CM1C the Chinese Ascended Heroes, and it is easy to see why. Mega Dragonite ex is the
          headline Pokémon of both, and the Mega Dragonite ex Special Art Rare and gold card are the chase in each. CM1C is a bigger
          mix, though: it also brings in cards English players know from Mega Evolution and Phantasmal Flames, such as Mega Charizard
          X ex, Mega Gardevoir ex and Mega Lucario ex, all in one Simplified Chinese set. And it has one card Ascended Heroes does not:
          the Chinese Exclusive Mega Mawile ex Special Art Rare.
        </p>

        <h2 id="mega-series">Goodbye Scarlet &amp; Violet, hello Mega</h2>
        <p>
          CM1C closes the Scarlet &amp; Violet era in Simplified Chinese, which ran from{' '}
          <Link to="/blog/eternal-birth-release-news">Eternal Birth</Link> to{' '}
          <Link to="/blog/chasing-glory-release-news">Chasing Glory</Link>. Its cards come from Japan's Mega Evolution releases,
          including Inferno X (September 26, 2025) with Mega Charizard X ex and Oricorio ex, and MEGA Dream ex (November 28, 2025)
          with Mega Dragonite ex and Canari. See where it fits in our list of{' '}
          <Link to="/blog/chinese-pokemon-sets-in-order">every Simplified Chinese set in order</Link>.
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
          Mega Evolution is the biggest change to Simplified Chinese Pokémon in years, and Pokémon China picked a fun Pokémon to lead it.
          Mega Dragonite ex in Special Art Rare and gold is the card to beat, the Chinese Exclusive Mega Mawile ex is the one to watch,
          and the jumbo pack is the better way to open on the odds. For more Pokémon from China, see our{' '}
          <Link to="/blog/chinese-exclusive-pokemon-cards">Chinese Exclusive cards guide</Link>.
        </p>
      </BlogPostLayout>
    </>
  )
}
