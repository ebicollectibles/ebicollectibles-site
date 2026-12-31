import { BlogEmailSignup } from '~/components/blog/BlogEmailSignup'
import { Zh, zh } from '~/components/blog/Zh'
import { BuyStrip } from '~/components/blog/BlogShop'
import { createFileRoute, Link } from '@tanstack/react-router'
import blogCssUrl from '~/styles/blog.css?url'
import { BLOG_POSTS, BLOG_SITE_URL, blogSeoDescription, blogSeoTitle, blogShareImage } from '~/data/blog-posts'
import { BlogPostLayout } from '~/components/blog/BlogPostLayout'
import { ChineseExclusiveBadge } from '~/components/blog/ChineseExclusive'
import { getBlogPostStatus } from '~/server/blog-status'
import { safeJsonLd } from '~/lib/gem-sets/head'
import { R2_IMAGE_HOST, SITE_URL } from '~/lib/gem-sets/constants'

const post = BLOG_POSTS.find((p) => p.slug === 'collect-151-gathering-release-news')!

// Collect 151 is one 192-card list released four times (Journey, Hope,
// Surprise, Gathering). This post is the Gathering release. Facts are from
// Pokémon China's announcement of June 8, 2025 (pokemon.cn/tcg/product/15486.html), the printed
// cards and our card list; Gathering's own cards match the per-release card list behind /sets/chinese/collect-151-gathering.
const cardImg = (n: string) => `${R2_IMAGE_HOST}/Chinese/Collect%20151/Cards/0${n}.webp`
const PACK = `${SITE_URL}/assets/sets/packs/collect-151-gathering.webp`

type Shown = { n: string; name: string; note: string; own?: boolean }

function Grid({ cards, cols }: { cards: Shown[]; cols: number }) {
  return (
    <ul className={`card-grid cols-${cols}`}>
      {cards.map((c) => (
        <li key={c.n}>
          <figure>
            <img src={cardImg(c.n)} alt={`${c.name} ${c.n}/151, Collect 151`} loading="lazy" width={300} height={418} />
            <figcaption>
              {c.own && <ChineseExclusiveBadge />}
              <strong>{c.name}</strong>
              {c.n}/151 · {c.note}
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  )
}

// This release's own cards.
const OWN: Shown[] = [
  { n: '190', name: 'Zapdos ex', note: 'Special Art Rare · Shiburingaru', own: true },
  { n: '173', name: 'Pikachu', note: 'Art Rare · Oswaldo KATO', own: true },
]

// The top of the shared list, in every release.
const SHARED: Shown[] = [
  { n: '192', name: 'Mew ex', note: 'Ultra Rare · aky CG Works' },
  { n: '175', name: 'Charizard ex', note: 'Super Rare · PLANETA Mochizuki' },
  { n: '185', name: 'Mew ex', note: 'Super Rare · aky CG Works' },
  { n: '188', name: 'Mew ex', note: 'Shiny Super Rare · aky CG Works' },
]

// The other Pikachu Art Rares, one in each of the other releases.
const OTHER_PIKACHU: Shown[] = [
  { n: '170', name: 'Pikachu', note: 'Journey · Art Rare' },
  { n: '171', name: 'Pikachu', note: 'Hope · Art Rare' },
  { n: '172', name: 'Pikachu', note: 'Surprise · Art Rare' },
]

const BLOCKS = [
  { nos: '001 to 151', what: 'The 151 Kanto Pokémon, in Pokédex order', rarity: 'Common, Uncommon, Rare, Double Rare' },
  { nos: '152 to 169', what: 'Shiny versions of 18 main-set Pokémon', rarity: 'Shiny' },
  { nos: '170 to 173', what: 'Pikachu, one per release', rarity: 'Art Rare' },
  { nos: '174 to 185', what: 'Full arts of the 12 Pokémon ex', rarity: 'Super Rare' },
  { nos: '186 to 188', what: 'Shiny full arts of Wigglytuff ex, Alakazam ex and Mew ex', rarity: 'Shiny Super Rare' },
  { nos: '189 to 191', what: 'Alakazam ex and Mew ex (Surprise), Zapdos ex (Gathering)', rarity: 'Special Art Rare' },
  { nos: '192', what: 'Gold Mew ex', rarity: 'Ultra Rare' },
]

const TOC = [
  { id: 'what-it-is', label: 'One set, four releases' },
  { id: 'own-cards', label: "Gathering's own cards" },
  { id: 'packs', label: 'Pack sizes and boosted types' },
  { id: 'products', label: 'Products with Gathering packs' },
  { id: 'chase', label: 'The top cards in every release' },
  { id: 'set', label: 'How the set is built' },
  { id: 'faq', label: 'FAQ' },
]

const FAQ = [
  {
    q: 'When was Collect 151: Gathering released?',
    a: 'October 17, 2025, in mainland China. It is a Simplified Chinese release, and the fourth and last of the Collect 151 releases.',
  },
  {
    q: 'Which Collect 151 release has the Zapdos ex Special Art Rare?',
    a: 'Gathering. Zapdos ex 190/151 by Shiburingaru is a Gathering card.',
  },
  {
    q: 'What cards are only in Collect 151: Gathering?',
    a: 'Two: Pikachu 173/151 (Art Rare) and Zapdos ex 190/151 (Special Art Rare).',
  },
  {
    q: 'How many cards are in a Gathering pack?',
    a: 'There are two sizes: 5 cards with 1 holo, and 20 cards with 7 holos.',
  },
  {
    q: 'Which types are boosted in Collect 151: Gathering?',
    a: 'Fire, Lightning and Fighting. Pokémon China says their Poké Ball and Master Ball pattern holos turn up more often than other types in Gathering.',
  },
  {
    q: 'Is Collect 151: Gathering the same as Collect 151 Gather?',
    a: 'Yes. The set has no official English name, so shops translate 聚 differently. Gathering and Gather both mean this release, 收集啦151 聚.',
  },
]

export const Route = createFileRoute('/blog/collect-151-gathering-release-news')({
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
  component: Collect151GatheringReleasePost,
})

function Collect151GatheringReleasePost() {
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
        lede="Zapdos ex and a whole crowd of Pikachu close out Collect 151. Gathering, out October 17, 2025, has the Zapdos ex Special Art Rare and the last of the four Pikachu Art Rares, with Vulpix and Cubone joining Pikachu on the pack."
        cta={{
          heading: 'Collect 151: Gathering',
          body: 'See every card on the full card list, or read the set guide for all four releases.',
          links: [
            { to: '/sets/chinese/collect-151-gathering', label: 'See the full card list' },
            { to: '/blog/collect-151-set-guide', label: 'Read the set guide', variant: 'ghost' },
          ],
        }}
      >
        <p>
          Collect 151: Gathering (<Zh>收集啦151 聚</Zh>, set code 151C) released on October 17, 2025. Pokémon China announced it on June 8, 2025, together with Surprise. It is the fourth of four Collect 151 releases and has the same 192-card list as the others: the 151 original Kanto Pokémon in Pokédex order, then 41 secret rares.
        </p>
        <p>
          Our <Link to="/blog/collect-151-set-guide">set guide</Link> compares all four releases and shows every secret rare, and
          our <Link to="/blog/collect-151-card-origins">card origins guide</Link> matches every card to its Japanese and English
          version. The other releases have posts too: <Link to="/blog/collect-151-journey-release-news">Journey</Link>, <Link to="/blog/collect-151-hope-release-news">Hope</Link> and <Link to="/blog/collect-151-surprise-release-news">Surprise</Link>.
        </p>

        <aside className="fact-box" aria-label="Collect 151: Gathering key facts">
          <img
            src={PACK}
            alt="Collect 151: Gathering booster pack"
            loading="lazy"
            width={405}
            height={760}
            style={{ background: 'transparent', boxShadow: 'none' }}
          />
          <div>
            <p className="fact-box-title">Key facts</p>
            <dl>
              <dt>Release</dt>
              <dd>
                Collect 151: Gathering (<Zh>收集啦151 聚</Zh>), release 4 of 4
              </dd>
              <dt>Set code</dt>
              <dd>151C</dd>
              <dt>Released</dt>
              <dd>October 17, 2025</dd>
              <dt>Packs</dt>
              <dd>5 cards with 1 holo, or 20 cards with 7 holos</dd>
              <dt>Set size</dt>
              <dd>192 cards: 151 in the main set, 41 secret rares</dd>
              <dt>Its own cards</dt>
              <dd>Zapdos ex 190/151 (Special Art Rare), Pikachu 173/151 (Art Rare)</dd>
              <dt>Boosted holo types</dt>
              <dd>Fire, Lightning and Fighting</dd>
            </dl>
          </div>
        </aside>

        <nav className="toc" aria-label="In this article">
          <p className="toc-title">In this article</p>
          <ol>
            {TOC.map((t) => (
              <li key={t.id}>
                <a href={`#${t.id}`}>{t.label}</a>
              </li>
            ))}
          </ol>
        </nav>

        <h2 id="what-it-is">One set, four releases</h2>
        <p>
          Collect 151 is one set that Pokémon China released in four parts: Journey in January 2025, Hope in April, Surprise in July
          and Gathering in October. All four use the same 192-card list, so the main set, the Shiny cards, the Super Rares and the
          gold Mew ex can come from any of them. What changes is the pack art, a few cards found in only one release, and which types
          of Poké Ball and Master Ball pattern holos turn up more often.
        </p>
        <p>
          Gathering is the fourth release. Pokémon China says the Vulpix, Pikachu and Cubone on its pack hint at the boosted Fire,
          Lightning and Fighting pattern holos.
        </p>

        <h2 id="own-cards">Gathering's own cards</h2>
        <p>
          Gathering has two cards of its own. Pikachu 173/151 is an Art Rare by Oswaldo KATO, and the last of the four. Pokémon China describes it as a crowd of Pikachu playing together in a sunny forest, with Cubone and Vulpix joining in. Zapdos ex 190/151 by Shiburingaru is the third of the set's Special Art Rares, after the two in Surprise.
        </p>
        <Grid cards={OWN} cols={2} />
        <p>
          Our card lists mark each release's own cards with the Chinese Exclusive label, since you will only find them in that
          release. The Pikachu Art Rare is new art. The Zapdos ex Special Art Rare reuses Japanese art: it is the English 151 Special Illustration Rare 202/165. Our <Link to="/blog/collect-151-card-origins">card origins guide</Link> matches every card. The other three Pikachu Art Rares are in the other releases:
        </p>
        <Grid cards={OTHER_PIKACHU} cols={3} />

        <h2 id="packs">Pack sizes and boosted types</h2>
        <p>
          Gathering comes in two sizes: a 5-card pack with 1 holo and a 20-card pack with 7 holos. Pokémon China has not published an odds chart for Collect 151.
        </p>
        <h3>More Fire, Lightning and Fighting pattern holos</h3>
        <p>
          Pokémon China says Fire, Lightning and Fighting Pokémon turn up more often than other types among Gathering's Poké Ball pattern and Master Ball pattern holos. The cover hints at it: Vulpix is Fire, Pikachu is Lightning and Cubone is Fighting.
        </p>

        <BuyStrip />

        <h2 id="products">Products with Gathering packs</h2>
        <p>Pokémon China announced these products with Gathering packs inside:</p>
        <ul>
          <li>
            <strong>Collect 151 coin sets: Gathering (<Zh>收集啦151硬币套装 聚</Zh>):</strong> 139 versions, one for each Pokémon that is not an ex. Each has a Poké Ball pattern holo of its Pokémon (1 in 100 is the Master Ball pattern instead), a coin of the same Pokémon and three 5-card Gathering packs. The regular coins come in three colors, for Fire, Lightning and Fighting, and 1 in 100 is the hidden version.
          </li>
          <li>
            <strong>Collect 151 ex coin sets: Gathering (<Zh>收集啦151硬币套装ex 聚</Zh>):</strong> 12 versions, one for each Pokémon ex. Each has a holo of its Pokémon ex (1 in 100 is a special illustration version instead), a coin, three 5-card Gathering packs and one 20-card Gathering pack.
          </li>
        </ul>
        <p>
          The coins fill the <strong>Collect 151 coin display frame</strong> (<Zh>收集啦151 硬币收藏艺术展示框</Zh>), a 75.5 cm square
          metal frame in black or white with 151 slots in Pokédex order, which went on order at Pokémon card gyms with Surprise.
        </p>

        <h2 id="chase">The top cards in every release</h2>
        <p>
          These are part of the shared list, so they can come from Gathering packs or any other Collect 151 release. The gold Mew ex
          192/151 is the top card of the set, and Charizard ex comes as a Super Rare full art.
        </p>
        <Grid cards={SHARED} cols={4} />

        <h2 id="set">How the set is built</h2>
        <p>
          Every card has one number out of 151. For the main set, the number is the Pokédex number, so Bulbasaur is 001 and Mew ex is
          151. There are no Trainer or Energy cards. The main set has 63 Commons, 51 Uncommons, 25 Rares and 12 Double Rare ex, and
          everything above 151 is a secret rare.
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-1" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-1" className="sr-only">How Collect 151 is numbered</caption>
            <thead>
              <tr>
                <th scope="col">Numbers</th>
                <th scope="col">What they are</th>
                <th scope="col">Rarity</th>
              </tr>
            </thead>
            <tbody>
              {BLOCKS.map((b) => (
                <tr key={b.nos}>
                  <th scope="row">{b.nos}</th>
                  <td>{b.what}</td>
                  <td>{b.rarity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          The <Link to="/sets/chinese/collect-151-gathering">Collect 151: Gathering card list</Link> shows every card. For where Collect 151
          sits among the other Chinese sets, see <Link to="/blog/chinese-pokemon-sets-in-order">Chinese Pokémon sets in order</Link>.
        </p>

        <h2 id="faq">FAQ</h2>
        <div className="faq">
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{zh(f.a)}</p>
            </details>
          ))}
        </div>

        <h2 id="our-take">Our take</h2>
        <p>
          Gathering finishes the set. Open it for the Zapdos ex Special Art Rare, the last Pikachu Art Rare and Fire,
          Lightning and Fighting pattern holos. With Gathering out, all four Pikachu Art Rares and all three Special Art Rares are in
          circulation, so a full Collect 151 master set is finally possible. How close is yours? Want to hear about the next release?{' '}
          <a href="#release-alerts">Get email alerts for new releases</a>.
        </p>
        <h2 id="release-alerts">New release alerts</h2>
        <BlogEmailSignup
          heading="Get email alerts for new releases"
          body="Leave your email and we will let you know about new Pokémon China releases like this one."
          source="blog-collect-151-gathering"
          doneText="You're on the list."
        />
      </BlogPostLayout>
    </>
  )
}
