import { createFileRoute, Link } from '@tanstack/react-router'
import blogCssUrl from '~/styles/blog.css?url'
import { BLOG_POSTS, BLOG_SITE_URL, blogSeoDescription, blogSeoTitle, blogShareImage } from '~/data/blog-posts'
import { GEM_SETS } from '~/data/gem-sets-index'
import { BlogPostLayout } from '~/components/blog/BlogPostLayout'
import { BuyStrip } from '~/components/blog/BlogShop'
import { Zh, zh } from '~/components/blog/Zh'
import { getBlogPostStatus } from '~/server/blog-status'
import { safeJsonLd } from '~/lib/gem-sets/head'
import { R2_IMAGE_HOST, SITE_URL } from '~/lib/gem-sets/constants'

const post = BLOG_POSTS.find((p) => p.slug === 'chinese-pokemon-cards-for-beginners')!

// Every pack and odds figure on this page is the same one our Gem Pack and
// slim vs jumbo guides use (Pokémon China's product pages and odds charts,
// plus the box sizes we sell). The Gem volume list comes from the set registry.
const VOLS = GEM_SETS.filter((s) => /^CBB\d+C$/.test(s.code)).sort((a, b) => a.releaseDate.localeCompare(b.releaseDate))
const LATEST = VOLS[VOLS.length - 1]
const volNo = (code: string) => Number(code.replace(/^CBB/, '').replace(/C$/, ''))
const LAUNCH = 'October 28, 2022'

const CHASE: Record<number, string> = {
  1: 'Sprigatito with Liko',
  2: 'Eevee',
  3: 'Gengar',
  4: 'Ponyta',
  5: 'Captain Pikachu',
  6: 'Applin',
  7: "Misty's Psyduck",
}

const pack = (slug: string) => `${SITE_URL}/assets/sets/packs/${slug}.webp`
const cardImg = (vol: number, id: string) => `${R2_IMAGE_HOST}/Chinese/Gem%20${vol}/Cards/${id}.webp`

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })
}

const TOC = [
  { id: 'short-answer', label: 'The short answer' },
  { id: 'what-they-are', label: 'What Chinese Pokémon cards are' },
  { id: 'three-products', label: 'The three boxes to know' },
  { id: 'start-with-gem', label: 'Why we say start with a Gem Pack' },
  { id: 'which-gem', label: 'Which Gem Pack volume first' },
  { id: 'slim-jumbo', label: 'When a slim or jumbo box makes more sense' },
  { id: 'first-pulls', label: 'Reading your first pulls' },
  { id: 'real', label: 'Real or fake: a beginner checklist' },
  { id: 'play-grade', label: 'Playing, grading and keeping them' },
  { id: 'mistakes', label: 'Five beginner mistakes to skip' },
  { id: 'glossary', label: 'Words you will see' },
  { id: 'faq', label: 'FAQ' },
]

const FAQ = [
  {
    q: 'What is the best Chinese Pokémon product for a beginner?',
    a: 'A Gem Pack booster box. Every pack has 4 holo cards, and one of them is always Rare (★) or better, so every pack you open has a hit. An 18-pack box of Vol. 4, 5, 6 or 7 averages about 1.3 full art cards.',
  },
  {
    q: 'Do Chinese Pokémon packs have guaranteed hits?',
    a: 'Gem Packs do: every pack has one card that is Rare (★) or better. Regular slim and jumbo packs guarantee holos (1 in a slim pack, 6 in a jumbo pack), but not a Double Rare or better. No Chinese box promises a full art or a Special Art Rare.',
  },
  {
    q: 'Are Chinese Pokémon cards real?',
    a: `Yes. Simplified Chinese Pokémon cards are an official version of the Pokémon Trading Card Game, made for mainland China and on sale there since ${LAUNCH}. Fakes exist in every language, so buy sealed product from a seller you trust.`,
  },
  {
    q: 'Are Chinese Pokémon cards worth it for a beginner?',
    a: 'For opening and collecting, yes: Chinese packs are built around holo cards, and Gem Packs have no non-holo cards at all. They include Chinese Exclusives, art printed only in Simplified Chinese. If you want to play at Play! Pokémon events outside China, English cards are the better choice.',
  },
  {
    q: 'What is the difference between a Gem Pack and a regular Chinese booster pack?',
    a: 'A Gem Pack has 4 cards, all holo, with one Rare or better guaranteed. A regular Chinese expansion pack comes in two sizes: a 5-card slim pack with 1 holo, or a 20-card jumbo pack with 6 holos (7 in Black Bolt and White Flare). Gem Packs are made for collecting; regular packs have the full playable set.',
  },
  {
    q: 'Should a beginner buy a slim or a jumbo box?',
    a: 'Jumbo, if you want the best odds per box: a jumbo box averages about 1.2 Super Rares or better against about 0.55 in a slim box. Slim, if you want more packs to open: 15 against 6.',
  },
  {
    q: 'Which Gem Pack volume should I start with?',
    a: `Any volume from 4 to ${volNo(LATEST.code)} if you want every full art to be a Pokémon, since their three-star cards are all Pokémon full arts. Pick the volume whose chase card you like best: Ponyta (Vol. 4), Captain Pikachu (Vol. 5), Applin (Vol. 6) or Misty's Psyduck (Vol. 7).`,
  },
  {
    q: 'Can you play with Chinese Pokémon cards?',
    a: 'Regular Chinese expansion cards are playable in mainland China. At Play! Pokémon Championship Series events, Chinese is not on the list of legal languages apart from a few exceptions. Pokémon China says Gem Packs on their own cannot be used to play.',
  },
  {
    q: 'How do I read a Chinese Pokémon card?',
    a: 'Look at the bottom left corner. It has the set code (CSV for main sets, CBB for Gem Packs), the card number and the rarity mark: letters such as RR or SAR on regular cards, symbols such as ★ and ★★★ on Gem Pack cards.',
  },
  {
    q: 'Are Simplified and Traditional Chinese cards the same?',
    a: 'No. Simplified Chinese cards are made for mainland China and print 宝可梦. Traditional Chinese cards are made for Taiwan, Hong Kong and Macau and print 寶可夢. They are separate official versions with different sets.',
  },
]

export const Route = createFileRoute('/blog/chinese-pokemon-cards-for-beginners')({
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
  component: BeginnersGuidePost,
})

function BeginnersGuidePost() {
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
        post={post}
        lede="New to Chinese Pokémon cards? Start with a Gem Pack box. Every Gem Pack has 4 holo cards and a guaranteed Rare or better, so every pack has a hit, and chase full arts like Misty's Psyduck, Captain Pikachu and Applin exist only in Chinese."
        cta={{
          heading: 'Open your first Chinese box',
          body: 'Gem Pack boxes: 18 packs, every card holo, a hit in every pack.',
          links: [
            { to: '/products/$id', params: { id: 'pokemon-chinese-gem-volume-4-booster-box' }, label: 'Shop Gem Pack Vol. 4' },
            { to: '/shop', search: { category: 'Chinese Pokémon Products' }, label: 'All Chinese products', variant: 'ghost' },
          ],
        }}
      >
        <p>
          Chinese Pokémon cards are the official Simplified Chinese version of the Pokémon Trading Card Game. They look like the cards
          you know, but they come in their own sets, their own pack sizes and with some art you will never find in English. That makes
          the first box confusing to pick. We sell these cards, and below is the box we put in a beginner&rsquo;s hands first, why,
          and what to do with the cards once they are out of the pack.
        </p>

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

        <h2 id="short-answer">The short answer</h2>
        <ul>
          <li>
            <strong>They are official.</strong> Simplified Chinese Pokémon cards are made for mainland China and have been on sale there
            since {LAUNCH}.
          </li>
          <li>
            <strong>Start with a Gem Pack box.</strong> 4 cards a pack, all holo, and one card in every pack is Rare (★) or better. No
            empty packs, and about 1.3 full arts per box on average in Vols. 4 to {volNo(LATEST.code)}.
          </li>
          <li>
            <strong>Move to a jumbo box</strong> when you want Pokémon ex, Special Art Rares and the full playable set. A jumbo box
            averages about 1.2 Super Rares or better.
          </li>
          <li>
            <strong>Read the bottom left corner</strong> of every card: set code, card number and rarity mark tell you exactly what you
            pulled.
          </li>
          <li>
            <strong>Buy sealed, from a seller you trust,</strong> and check pulls against the official card list.
          </li>
        </ul>

        <h2 id="what-they-are">What Chinese Pokémon cards are</h2>
        <p>
          Pokémon China (<Zh>宝可梦</Zh>, Pokémon in Simplified Chinese) launched the Simplified Chinese Pokémon Trading Card Game on{' '}
          {LAUNCH}, with Sun &amp; Moon era products. It is now on its Scarlet &amp; Violet era sets, and it has its own release
          schedule, so a Chinese set rarely matches one English set card for card. Our{' '}
          <Link to="/blog/chinese-pokemon-set-english-equivalents">English equivalents guide</Link> shows which English sets each
          Chinese set draws from, and <Link to="/blog/chinese-vs-english-pokemon-cards">Chinese vs English Pokémon cards</Link> covers
          every other difference.
        </p>
        <p>Three things set them apart from English cards:</p>
        <ul>
          <li>
            <strong>Different products.</strong> Main expansions come in slim and jumbo packs, and there is a collector line, the Gem
            Packs, that has no English version at all.
          </li>
          <li>
            <strong>Chinese Exclusives.</strong> Some cards carry art printed only in Simplified Chinese. They are the cards Chinese
            collectors hunt for. See <Link to="/blog/chinese-exclusive-pokemon-cards">every Chinese Exclusive, set by set</Link>.
          </li>
          <li>
            <strong>Japanese-style rarity marks.</strong> Rarities are printed as letter codes (C, U, R, RR, AR, SR, SAR, UR) and
            Gem Packs use symbols (●, ◆, ★, ★★, ★★★).
          </li>
        </ul>
        <p>
          Simplified is not the same as Traditional Chinese. Traditional Chinese cards are a separate official version for Taiwan, Hong
          Kong and Macau, with their own sets. The quickest tell is how Pokémon is written: <Zh>宝可梦</Zh> on Simplified,{' '}
          <span lang="zh-Hant">寶可夢</span> on Traditional. More in our{' '}
          <Link to="/blog/simplified-vs-traditional-chinese-pokemon-cards">Simplified vs Traditional guide</Link>.
        </p>

        <h2 id="three-products">The three boxes to know</h2>
        <p>Almost every beginner question comes down to which of these three boxes to buy:</p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-boxes" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-boxes" className="sr-only">
              The three main Simplified Chinese booster boxes compared
            </caption>
            <thead>
              <tr>
                <th scope="col"></th>
                <th scope="col">Gem Pack box</th>
                <th scope="col">Slim box</th>
                <th scope="col">Jumbo box</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Cards per pack</th>
                <td>4</td>
                <td>5</td>
                <td>20</td>
              </tr>
              <tr>
                <th scope="row">Holos per pack</th>
                <td>4 (every card)</td>
                <td>1</td>
                <td>6 (7 in Black Bolt and White Flare)</td>
              </tr>
              <tr>
                <th scope="row">Packs per box</th>
                <td>18</td>
                <td>15</td>
                <td>6</td>
              </tr>
              <tr>
                <th scope="row">Guaranteed in every pack</th>
                <td>One Rare (★) or better</td>
                <td>One holo</td>
                <td>Six holos</td>
              </tr>
              <tr>
                <th scope="row">Top cards per box (average)</th>
                <td>About 1.3 three-star cards (all full arts in Vols. 4 to {volNo(LATEST.code)})</td>
                <td>About 0.55 Super Rares or better</td>
                <td>About 1.2 Super Rares or better</td>
              </tr>
              <tr>
                <th scope="row">Playable</th>
                <td>Collector line</td>
                <td>Yes, in mainland China</td>
                <td>Yes, in mainland China</td>
              </tr>
              <tr>
                <th scope="row">Best for</th>
                <td>First box, a hit every pack</td>
                <td>Lots of packs to open</td>
                <td>Pokémon ex and Special Art Rares</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="table-note">
          Pack contents and odds from Pokémon China&rsquo;s product pages and odds charts. Box sizes are the boxes we sell: Gem Pack Vol. 3
          to Vol. {volNo(LATEST.code)} hold 18 packs (Vols. 1 and 2 hold 15). Averages, not promises: cards are packed at random.
        </p>
        <ul className="card-grid cols-3">
          <li>
            <figure>
              <img src={pack('gem-vol-4')} alt="Gem Pack Vol. 4 booster pack with Ponyta on the front" loading="lazy" width={418} height={760} style={{ aspectRatio: '418/760', background: 'none', boxShadow: 'none' }} />
              <figcaption>
                <strong>Gem Pack</strong>4 cards, all holo
              </figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img src={`${SITE_URL}/assets/blog/chasing-glory-slim-pack.webp`} alt="Chasing Glory slim pack, 5 cards" loading="lazy" width={600} height={1128} style={{ aspectRatio: '600/1128', background: 'none', boxShadow: 'none' }} />
              <figcaption>
                <strong>Slim pack</strong>5 cards, 1 holo
              </figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img src={`${SITE_URL}/assets/blog/chasing-glory-jumbo-pack.webp`} alt="Chasing Glory jumbo pack, 20 cards" loading="lazy" width={600} height={1197} style={{ aspectRatio: '600/1197', background: 'none', boxShadow: 'none' }} />
              <figcaption>
                <strong>Jumbo pack</strong>20 cards, 6 holos
              </figcaption>
            </figure>
          </li>
        </ul>

        <h2 id="start-with-gem">Why we say start with a Gem Pack</h2>
        <p>
          A Gem Pack (<Zh>宝石包</Zh>) is Pokémon China&rsquo;s collector pack: 4 cards, every one a holo, and one card in every pack is
          Rare (★) or better. That guarantee is the reason we hand a Gem Pack box to anyone opening Chinese cards for the first time.
        </p>
        <ul>
          <li>
            <strong>A hit in every pack.</strong> Every pack has its Rare-or-better card: a Rare (★), a Double Rare (★★) or the
            three-star Triple Rare (★★★), where the full arts live. There is no such thing as a dud Gem Pack.
          </li>
          <li>
            <strong>No bulk.</strong> All 72 cards in an 18-pack box are holo. You will not end up with a stack of non-holo commons.
          </li>
          <li>
            <strong>Full arts are within reach.</strong> A three-star card turns up in about 1 pack in 14 in Vols. 3 to{' '}
            {volNo(LATEST.code)}, about 1.3 per box on average.
          </li>
          <li>
            <strong>Easy to follow.</strong> In Vols. 4 to {volNo(LATEST.code)}, each Pokémon comes in seven versions, from a common holo to a full art, and the card number
            tells you which one you have. Once you know the pattern, you can sort a box in minutes.
          </li>
          <li>
            <strong>A chase card with a story.</strong> Every volume has a Chinese Exclusive full art, art that exists only in
            Simplified Chinese.
          </li>
        </ul>
        <p>
          <strong>The honest catch:</strong> a Gem Pack box does not promise a full art; 1.3 is an average, and some boxes have none.
          And Gem Packs are a collector line: Pokémon China says a Gem Pack on its own cannot be used to play. If you want to build a
          deck, start with a jumbo box instead. The full odds are in our{' '}
          <Link to="/blog/chinese-gem-pack-hit-rates">Gem Pack hit rates guide</Link>, and the basics in{' '}
          <Link to="/blog/what-is-a-gem-pack">what is a Gem Pack</Link>.
        </p>
        <BuyStrip />

        <h2 id="which-gem">Which Gem Pack volume first</h2>
        <p>
          There are {VOLS.length} volumes so far. Pick by the chase card you would most like to pull. In Vols. 4 to {volNo(LATEST.code)}{' '}
          every three-star card is a Pokémon full art; in Vols. 1 to 3 some three-star cards are Energy or Trainer cards.
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-vols" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-vols" className="sr-only">
              Every Gem Pack volume with its release date and Chinese Exclusive chase card
            </caption>
            <thead>
              <tr>
                <th scope="col">Volume</th>
                <th scope="col">Released</th>
                <th scope="col">Chase card</th>
                <th scope="col">Guide</th>
              </tr>
            </thead>
            <tbody>
              {[...VOLS].reverse().map((v) => {
                const n = volNo(v.code)
                return (
                  <tr key={v.code}>
                    <th scope="row">
                      <Link to={v.path}>Gem Pack Vol. {n}</Link>
                    </th>
                    <td>{formatDate(v.releaseDate)}</td>
                    <td>{CHASE[n]}</td>
                    <td>
                      <Link to={`/blog/gem-vol-${n}-set-guide` as never}>Set guide</Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <ul className="card-grid cols-4">
          {[
            { vol: 4, id: '0107', name: 'Ponyta', no: '0107/07' },
            { vol: 5, id: '0107', name: 'Captain Pikachu', no: '0107/07' },
            { vol: 6, id: '1907', name: 'Applin', no: '1907/07' },
            { vol: 7, id: '0307', name: "Misty's Psyduck", no: '0307/07' },
          ].map((c) => (
            <li key={c.vol}>
              <figure>
                <img src={cardImg(c.vol, c.id)} alt={`${c.name} ${c.no}, Chinese Exclusive full art, Gem Pack Vol. ${c.vol}`} loading="lazy" width={300} height={419} />
                <figcaption>
                  <strong>{c.name}</strong>
                  Vol. {c.vol} · {c.no}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>

        <h2 id="slim-jumbo">When a slim or jumbo box makes more sense</h2>
        <p>Gem Packs are the easiest start, but go straight to a main expansion box if you:</p>
        <ul>
          <li>
            <strong>Want Pokémon ex and Special Art Rares.</strong> The big chase cards of the Scarlet &amp; Violet era are in the main
            expansions, not the Gem Packs.
          </li>
          <li>
            <strong>Want to play.</strong> Main expansion cards are the playable set in mainland China.
          </li>
          <li>
            <strong>Follow an English set.</strong> Black Bolt and White Flare, for example, bring the Unova sets to Chinese with all 156
            Unova Pokémon.
          </li>
        </ul>
        <p>
          Between the two sizes, a jumbo box gives better odds per box (about 1.2 Super Rares or better, against about 0.55 in a slim
          box) and a slim box gives more packs to open (15 against 6). Same card list either way, and no box guarantees a top card:
          our <Link to="/blog/chinese-booster-box-guaranteed-hits">guaranteed hits guide</Link> shows how often a box has none. Our{' '}
          <Link to="/blog/chinese-pokemon-slim-vs-jumbo">slim vs jumbo guide</Link> has the full comparison, and{' '}
          <Link to="/blog/chinese-pokemon-sets-in-order">every Chinese set in order</Link> shows what each set is.
        </p>

        <h2 id="first-pulls">Reading your first pulls</h2>
        <p>
          You do not need to read Chinese. Everything you need is in the bottom left corner of the card: the set code, the card number
          and the rarity mark.
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-read" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-read" className="sr-only">
              What the marks in the bottom left corner of a Chinese Pokémon card mean
            </caption>
            <thead>
              <tr>
                <th scope="col">You see</th>
                <th scope="col">It means</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">CSV2C, CSV10C</th>
                <td>A main Scarlet &amp; Violet expansion. CSV2C is Miracle Journey.</td>
              </tr>
              <tr>
                <th scope="row">CBB6C</th>
                <td>A Gem Pack. CBB6C is Gem Pack Vol. 6.</td>
              </tr>
              <tr>
                <th scope="row">054/128</th>
                <td>Card 54 of a 128-card main set. A number above the second figure, such as 163/128, is a secret rare.</td>
              </tr>
              <tr>
                <th scope="row">C, U, R, RR</th>
                <td>Common, Uncommon, Rare, Double Rare (the Pokémon ex)</td>
              </tr>
              <tr>
                <th scope="row">AR, SR, SAR, UR</th>
                <td>Art Rare, Super Rare, Special Art Rare and gold Ultra Rare: the secret rares, rarest last</td>
              </tr>
              <tr>
                <th scope="row">● ◆ ★ ★★ ★★★</th>
                <td>Gem Pack rarities, from Common to the Triple Rare full art</td>
              </tr>
              <tr>
                <th scope="row">1907/07</th>
                <td>A Gem Pack number: Pokémon 19, version 07 of 7, the full art</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Our <Link to="/blog/how-to-read-chinese-pokemon-cards">how to read a Chinese card</Link> guide labels a real card part by part,
          and our <Link to="/blog/chinese-pokemon-card-rarities">rarity guide</Link> explains every mark. To check any pull, open its set
          on our <Link to="/sets/chinese">Chinese card lists</Link> and find the number.
        </p>

        <h2 id="real">Real or fake: a beginner checklist</h2>
        <p>Simplified Chinese cards are official, but fakes exist in every language. Before you buy or after you open:</p>
        <ul>
          <li>
            <strong>Buy sealed product from a seller you trust.</strong> Sealed boxes from an established shop are the safest start.
          </li>
          <li>
            <strong>Check the number against the card list.</strong> The set code, card number and rarity mark should match the
            official card list for that set exactly. A number that does not exist in the set is a red flag.
          </li>
          <li>
            <strong>Check the language.</strong> Simplified Chinese cards print <Zh>宝可梦</Zh>. A card with <span lang="zh-Hant">寶可夢</span>{' '}
            is Traditional Chinese: real, but a different version.
          </li>
          <li>
            <strong>Look for the embossed logo on holos.</strong> Pokémon China says every Simplified Chinese holo card carries a
            Pokémon logo in its lower left corner, pressed in with a special embossing process. Tilt the card under a light to see it.
          </li>
          <li>
            <strong>Compare with a card you trust.</strong> Fonts, the holo pattern and the card back should match a card from the same
            set.
          </li>
          <li>
            <strong>Be wary of loose packs and too-good prices.</strong> Fakes are most often sold loose or far below the going rate.
          </li>
        </ul>
        <p>
          More in our <Link to="/blog/are-chinese-pokemon-cards-real">are Chinese Pokémon cards real</Link> guide.
        </p>

        <h2 id="play-grade">Playing, grading and keeping them</h2>
        <ul>
          <li>
            <strong>Playing.</strong> Main expansion cards are playable in mainland China. At Play! Pokémon Championship Series events,
            Chinese is not on the list of legal languages, apart from a few exceptions. See{' '}
            <Link to="/blog/are-chinese-pokemon-cards-tournament-legal">are Chinese cards tournament legal</Link>.
          </li>
          <li>
            <strong>Grading.</strong> Simplified Chinese cards are official cards, but check that your grading company lists the set
            before you send cards in.
          </li>
          <li>
            <strong>Keeping them.</strong> Sleeve your hits as soon as they come out of the pack. Holo surfaces scratch easily, and in a
            Gem Pack every card is a holo.
          </li>
        </ul>

        <h2 id="mistakes">Five beginner mistakes to skip</h2>
        <ol>
          <li>
            <strong>Mixing up Simplified and Traditional.</strong> They are different versions with different sets. Check for{' '}
            <Zh>宝可梦</Zh>.
          </li>
          <li>
            <strong>Expecting a full art in every Gem Pack box.</strong> The guarantee is one Rare or better per pack, not a full art
            per box.
          </li>
          <li>
            <strong>Buying a Gem Pack box to build a deck.</strong> Gem Packs are a collector line. For a deck, open a jumbo box.
          </li>
          <li>
            <strong>Assuming a Chinese set is an English set.</strong> Chinese sets mix cards from several English sets and add Chinese
            Exclusives.
          </li>
          <li>
            <strong>Throwing out the commons.</strong> In Gem Packs, even the commons are holo, and each Pokémon&rsquo;s seven versions
            make a satisfying set to complete.
          </li>
        </ol>

        <h2 id="glossary">Words you will see</h2>
        <div className="table-scroll" role="group" aria-labelledby="tbl-words" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-words" className="sr-only">
              Terms Chinese Pokémon collectors use
            </caption>
            <thead>
              <tr>
                <th scope="col">Word</th>
                <th scope="col">What it means</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Simplified Chinese (SC)</th>
                <td>The version of the game made for mainland China</td>
              </tr>
              <tr>
                <th scope="row">Gem Pack (Gem Vol., 宝石包)</th>
                <td>Pokémon China&rsquo;s 4-card, all-holo collector pack</td>
              </tr>
              <tr>
                <th scope="row">Slim / jumbo</th>
                <td>The 5-card and 20-card pack sizes of a main expansion</td>
              </tr>
              <tr>
                <th scope="row">Hit</th>
                <td>A card worth pulling: in a Gem Pack, the Rare-or-better card every pack has</td>
              </tr>
              <tr>
                <th scope="row">Full art</th>
                <td>A card whose art fills the whole card; the ★★★ tier in a Gem Pack</td>
              </tr>
              <tr>
                <th scope="row">Chinese Exclusive</th>
                <td>A card with art printed only in Simplified Chinese</td>
              </tr>
              <tr>
                <th scope="row">Secret rare</th>
                <td>A card numbered above the main set, such as 163/128</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2 id="faq">FAQ</h2>
        <div className="faq">
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{zh(f.a)}</p>
            </details>
          ))}
        </div>
      </BlogPostLayout>
    </>
  )
}
