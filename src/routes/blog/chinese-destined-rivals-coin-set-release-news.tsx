import { Zh, zh } from '~/components/blog/Zh'
import { createFileRoute, Link } from '@tanstack/react-router'
import blogCssUrl from '~/styles/blog.css?url'
import { BLOG_POSTS, BLOG_SITE_URL, blogSeoDescription, blogSeoTitle, blogShareImage } from '~/data/blog-posts'
import { BlogPostLayout } from '~/components/blog/BlogPostLayout'
import { getBlogPostStatus } from '~/server/blog-status'
import { safeJsonLd } from '~/lib/gem-sets/head'
import { SITE_URL } from '~/lib/gem-sets/constants'

const post = BLOG_POSTS.find((p) => p.slug === 'chinese-destined-rivals-coin-set-release-news')!

const img = (name: string) => `${SITE_URL}/assets/blog/chinese-destined-rivals-coin-set-${name}.webp`

// Pokémon China's contents list, in its order (pokemon.cn product page 20012,
// published June 27, 2026: 共逐荣光硬币套装, released July 16, 2026).
const CONTENTS = [
  { item: 'Chasing Glory booster pack', qty: '3', note: 'Slim packs, set code CSV10C, 5 cards each' },
  { item: 'Featured holo card', qty: '1', note: 'One of 30, each printed in equal numbers' },
  { item: 'Pokémon coin', qty: '1', note: 'The same Pokémon as the featured holo, in one of 3 styles' },
]

// The 30 featured holos, read off Pokémon China's images and checked against
// src/data/csv10.json (numbers and set rarities).
const FEATURED = [
  { no: '028/222', name: "Ethan's Cyndaquil", rarity: 'C' },
  { no: '029/222', name: "Ethan's Quilava", rarity: 'C' },
  { no: '030/222', name: "Ethan's Typhlosion", rarity: 'R' },
  { no: '033/222', name: "Team Rocket's Houndour", rarity: 'C' },
  { no: '034/222', name: "Team Rocket's Houndoom", rarity: 'U' },
  { no: '048/222', name: "Misty's Magikarp", rarity: 'C' },
  { no: '049/222', name: "Misty's Gyarados", rarity: 'R' },
  { no: '080/222', name: "Iono's Wattrel", rarity: 'C' },
  { no: '081/222', name: "Iono's Kilowattrel", rarity: 'R' },
  { no: '085/222', name: "Team Rocket's Mewtwo ex", rarity: 'RR' },
  { no: '086/222', name: "Team Rocket's Wobbuffet", rarity: 'R' },
  { no: '092/222', name: "Lillie's Cutiefly", rarity: 'C' },
  { no: '093/222', name: "Lillie's Ribombee", rarity: 'U' },
  { no: '095/222', name: "Team Rocket's Mimikyu", rarity: 'U' },
  { no: '107/222', name: "Team Rocket's Larvitar", rarity: 'C' },
  { no: '108/222', name: "Team Rocket's Pupitar", rarity: 'U' },
  { no: '109/222', name: "Team Rocket's Tyranitar", rarity: 'R' },
  { no: '111/222', name: "Cynthia's Gible", rarity: 'C' },
  { no: '112/222', name: "Cynthia's Gabite", rarity: 'C' },
  { no: '113/222', name: "Cynthia's Garchomp ex", rarity: 'RR' },
  { no: '144/222', name: "N's Zorua", rarity: 'C' },
  { no: '145/222', name: "N's Zoroark ex", rarity: 'RR' },
  { no: '149/222', name: "Marnie's Morpeko", rarity: 'R' },
  { no: '150/222', name: "Arven's Maschiff", rarity: 'C' },
  { no: '151/222', name: "Arven's Mabosstiff ex", rarity: 'RR' },
  { no: '153/222', name: "Steven's Beldum", rarity: 'C' },
  { no: '154/222', name: "Steven's Metang", rarity: 'U' },
  { no: '155/222', name: "Steven's Metagross ex", rarity: 'RR' },
  { no: '186/222', name: "Hop's Wooloo", rarity: 'C' },
  { no: '187/222', name: "Hop's Dubwool", rarity: 'R' },
]

// Worked out from Pokémon China's ratios: 30 featured holos in equal numbers,
// Poké Ball to Master Ball 99:1 on the 25 C/U/R holos, the 2 regular coin
// styles equal, regular to hidden coins 99:1.
const ODDS = [
  { pull: 'A Double Rare ex (any of the 5)', chance: '1 in 6 bags', pct: '16.7%' },
  { pull: 'One named featured holo, for example Team Rocket’s Mewtwo ex', chance: '1 in 30 bags', pct: '3.3%' },
  { pull: 'A Master Ball holo (any of the 25)', chance: '1 in 120 bags', pct: '0.83%' },
  { pull: 'A gold hidden coin (any Pokémon)', chance: '1 in 100 bags', pct: '1%' },
  { pull: 'One named regular coin style, for example the rainbow Mewtwo coin', chance: '1 in 61 bags', pct: '1.65%' },
  { pull: 'One named gold hidden coin, for example gold Mewtwo', chance: '1 in 3,000 bags', pct: '0.033%' },
  { pull: 'One named Master Ball holo, for example Ethan’s Cyndaquil', chance: '1 in 3,000 bags', pct: '0.033%' },
]

const TOC = [
  { id: 'what-it-is', label: 'What is the Chinese Destined Rivals coin bag?' },
  { id: 'contents', label: 'What comes inside?' },
  { id: 'destined-rivals', label: 'Is it the Destined Rivals coin bag?' },
  { id: 'featured', label: 'The 30 featured holos' },
  { id: 'master-ball', label: 'Poké Ball and Master Ball holos' },
  { id: 'coins', label: 'The coins' },
  { id: 'odds', label: 'Odds per bag' },
  { id: 'packs', label: 'The three Chasing Glory packs' },
  { id: 'album', label: 'The Mewtwo coin album' },
  { id: 'released-with', label: 'What else came out the same day' },
  { id: 'faq', label: 'FAQ' },
]

const FAQ = [
  {
    q: 'What is the Chinese Destined Rivals coin bag?',
    a: 'The Chasing Glory Coin Set (共逐荣光硬币套装), an official Simplified Chinese Pokémon TCG product from Pokémon China. It is a hanging bag with 3 slim Chasing Glory packs, 1 of 30 featured holo cards and a coin of the same Pokémon. Chasing Glory is the Simplified Chinese set that matches English Destined Rivals and Journey Together, so collectors often call it the Destined Rivals coin bag.',
  },
  {
    q: 'When was the Chasing Glory Coin Set released?',
    a: 'July 16, 2026, from 10:00 in mainland China, the same day as Chasing Glory. Pokémon China announced it on June 27, 2026.',
  },
  {
    q: 'How many coins are there?',
    a: 'Thirty Pokémon, one for each featured holo, and each coin comes in 3 styles: 2 regular and 1 gold hidden. Pokémon China says the three styles share the same design and differ only in finish. That makes 60 regular coins and 30 gold hidden coins.',
  },
  {
    q: 'What are the odds of the gold hidden coin?',
    a: 'Pokémon China prints regular and hidden coins at 99 to 1, so about 1 bag in 100 has a gold coin. A gold coin of one named Pokémon, such as Mewtwo, is about 1 in 3,000 bags. These are rates for the whole print run, not a promise for any one case.',
  },
  {
    q: 'Does the coin match the card?',
    a: 'Yes. Pokémon China says the coin matches the Pokémon on the featured holo, so a bag with Team Rocket’s Mewtwo ex always has a Mewtwo coin. Which card and coin you get is random, and the bag notes that it may not hold the design shown on its cover.',
  },
  {
    q: 'Is Team Rocket’s Mewtwo ex guaranteed?',
    a: 'No. It is one of 30 featured holos printed in equal numbers, so about 1 bag in 30 has it. Five of the 30 are Double Rare ex cards: Team Rocket’s Mewtwo ex, Cynthia’s Garchomp ex, N’s Zoroark ex, Arven’s Mabosstiff ex and Steven’s Metagross ex.',
  },
  {
    q: 'What is a Master Ball holo?',
    a: 'The 25 Common, Uncommon and Rare featured holos come as either a Poké Ball pattern holo or a Master Ball pattern holo, printed at 99 to 1. So about 1 bag in 120 has a Master Ball holo.',
  },
  {
    q: 'How many bags does it take to get all 30 coins?',
    a: 'About 120 bags on average to see all 30 Pokémon at least once, worked out from the 30 equal featured holos. Every style of every coin takes far more, because each gold coin is about 1 in 3,000 bags.',
  },
  {
    q: 'Is there an album for the coins?',
    a: 'Yes. The Pokémon TCG Coin Album Chasing Glory Mewtwo (宝可梦集换式卡牌游戏硬币收藏册 共逐荣光 超梦款) released the same day. It has a Mewtwo cover and 30 coin slots, one per featured Pokémon.',
  },
  {
    q: 'Which packs are in the coin bag?',
    a: 'Three 5-card slim Chasing Glory packs (set code CSV10C), each with 1 holo.',
    links: [{ to: '/sets/chinese/chasing-glory-csv10', label: 'Chasing Glory' }],
  },
]
// Card list links shown after an FAQ answer, and added to its JSON-LD text.
type FaqLink = { to: string; label: string }
const faqLinksText = (links?: readonly FaqLink[]) =>
  links && links.length
    ? ` See the card list for ${links.map((l) => l.label).join(', ').replace(/, ([^,]*)$/, ' and $1')}.`
    : ''
function FaqLinks({ links }: { links?: readonly FaqLink[] }) {
  if (!links || !links.length) return null
  return (
    <>
      {' '}See the card list for{' '}
      {links.map((l, i) => (
        <span key={l.to}>
          {i > 0 && (i === links.length - 1 ? ' and ' : ', ')}
          <Link to={l.to}>{l.label}</Link>
        </span>
      ))}
      .
    </>
  )
}

export const Route = createFileRoute('/blog/chinese-destined-rivals-coin-set-release-news')({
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
  component: PostCoinBag,
})

function PostCoinBag() {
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
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a + faqLinksText('links' in f ? f.links : undefined) } })),
  }
  const featuredJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'The 30 featured holo cards and coins in the Chinese Chasing Glory Coin Set',
    numberOfItems: FEATURED.length,
    itemListElement: FEATURED.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: `${c.name} ${c.no}` })),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(articleJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(featuredJsonLd) }} />
      <BlogPostLayout
        updated={status.liveAt}
        wide
        post={post}
        lede="Team Rocket's Mewtwo, Cynthia's Garchomp, N's Zoroark, Steven's Metagross and 26 more Pokémon each have their own coin in the Chinese Destined Rivals coin bag. Officially it is the Chasing Glory Coin Set: 3 slim Chasing Glory packs, 1 of 30 featured holos and a coin of the same Pokémon, with a gold hidden coin in about 1 bag in 100. Pokémon China released it on July 16, 2026, with Chasing Glory."
        cta={{
          heading: 'Shop Chasing Glory',
          body: 'The coin bag holds 3 slim packs. A slim box holds 15, and a jumbo box holds 6 packs of 20 cards with better odds for the top cards.',
          links: [
            { to: '/products/$id', params: { id: 'pokemon-chinese-chasing-glory-jumbo-booster-box' }, label: 'Shop the jumbo box' },
            { to: '/products/$id', params: { id: 'pokemon-chinese-chasing-glory-slim-booster-box' }, label: 'Shop the slim box', variant: 'ghost' },
            { to: '/sets/chinese/chasing-glory-csv10', label: 'See the Chasing Glory card list', variant: 'ghost' },
          ],
        }}
      >
        <h2 id="what-it-is">What is the Chinese Destined Rivals coin bag?</h2>
        <p>
          It is an official Simplified Chinese Pokémon TCG product from Pokémon China, released on July 16, 2026. Its name is <Zh>共逐荣光硬币套装</Zh>, the Chasing Glory Coin Set. It comes in a hanging bag rather than a box, which is why most collectors call it a coin bag.
        </p>
        <p>
          Each bag holds three 5-card Chasing Glory packs, one featured holo card and a coin of the same Pokémon. There are 30 featured holos, from Ethan's Cyndaquil to Team Rocket's Mewtwo ex, and every coin comes in two regular styles and one gold hidden style.
        </p>

        <aside className="fact-box" aria-label="Chasing Glory Coin Set key facts">
          {/* Same bag image as in the contents section below, where it is described, so this copy is decorative */}
          <img src={img('bag')} alt="Chasing Glory Coin Set" loading="lazy" width={700} height={1389} />
          <div>
            <p className="fact-box-title">Key facts</p>
            <dl>
              <dt>Product</dt>
              <dd>Chasing Glory Coin Set (<Zh>共逐荣光硬币套装</Zh>)</dd>
              <dt>Released</dt>
              <dd>July 16, 2026</dd>
              <dt>Packs</dt>
              <dd>3 slim Chasing Glory packs (CSV10C), 5 cards each</dd>
              <dt>Featured holo</dt>
              <dd>1 of 30: 5 Double Rare ex cards and 25 Common, Uncommon and Rare holos</dd>
              <dt>Coin</dt>
              <dd>Matches the holo's Pokémon. 3 styles: 2 regular, 1 gold hidden at 1 in 100</dd>
              <dt>Album</dt>
              <dd>Mewtwo coin album, 30 slots, sold separately</dd>
              <dt>Language</dt>
              <dd>Simplified Chinese</dd>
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

        <h2 id="contents">What comes inside?</h2>
        <p>Three items, going by Pokémon China's own contents list:</p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-contents" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-contents" className="sr-only">
              Contents of the Chasing Glory Coin Set
            </caption>
            <thead>
              <tr>
                <th scope="col">Item</th>
                <th scope="col">Quantity</th>
                <th scope="col">Details</th>
              </tr>
            </thead>
            <tbody>
              {CONTENTS.map((c) => (
                <tr key={c.item}>
                  <th scope="row">{c.item}</th>
                  <td>{c.qty}</td>
                  <td>{c.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          The card and the coin are random. The bag itself says it may not hold the design shown on its cover, so a Mewtwo coin on the front does not mean a Mewtwo coin inside.
        </p>
        <figure style={{ margin: '28px auto', maxWidth: 320 }}>
          <img src={img('bag')} alt="The Chasing Glory Coin Set bag: Mewtwo and Giovanni with N, Zoroark, Cynthia and Garchomp on the front, a Mewtwo coin and three slim packs pictured at the bottom, and the Chinese name 共逐荣光 硬币套装" loading="lazy" width={700} height={1389} style={{ width: '100%', height: 'auto' }} />
          <figcaption>The coin bag, from Pokémon China's product image. Pokémon China notes its images are design renders.</figcaption>
        </figure>

        <h2 id="destined-rivals">Is it the Destined Rivals coin bag?</h2>
        <p>
          Yes, as far as English collectors are concerned. There is no Simplified Chinese set called Destined Rivals. The matching set is Chasing Glory (<Zh>共逐荣光</Zh>, CSV10C), which carries the Trainer's Pokémon illustrations of English Destined Rivals and Journey Together. Every featured holo in the bag is a Trainer's Pokémon card from Chasing Glory, Team Rocket's Mewtwo ex among them.
        </p>
        <p>
          Our <Link to="/blog/chasing-glory-card-origins">Chasing Glory card origins post</Link> shows which English set each illustration comes from.
        </p>

        <h2 id="featured">The 30 featured holos</h2>
        <p>
          Pokémon China prints the 30 featured holos in equal numbers. Five are Double Rare ex cards, and 25 are Common, Uncommon and Rare Pokémon in Poké Ball or Master Ball holo versions. Ten Trainers are covered: Ethan, Misty, Iono, Lillie, Cynthia, N, Marnie, Arven, Steven and Hop, plus Team Rocket with eight cards.
        </p>
        <figure style={{ margin: '28px auto', maxWidth: 900 }}>
          <img src={img('featured-rr')} alt="The five Double Rare featured holos side by side: Team Rocket's Mewtwo ex, Cynthia's Garchomp ex, N's Zoroark ex, Arven's Mabosstiff ex and Steven's Metagross ex" loading="lazy" width={1400} height={386} style={{ width: '100%', height: 'auto' }} />
          <figcaption>The five Double Rare ex cards, 1 bag in 6 between them.</figcaption>
        </figure>
        <div className="table-scroll" role="group" aria-labelledby="tbl-featured" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-featured" className="sr-only">
              The 30 featured holo cards in the Chasing Glory Coin Set
            </caption>
            <thead>
              <tr>
                <th scope="col">No.</th>
                <th scope="col">Card</th>
                <th scope="col">Rarity</th>
                <th scope="col">Holo in the bag</th>
              </tr>
            </thead>
            <tbody>
              {FEATURED.map((c) => (
                <tr key={c.no}>
                  <td>{c.no}</td>
                  <th scope="row">{c.name}</th>
                  <td>{c.rarity}</td>
                  <td>{c.rarity === 'RR' ? 'Double Rare holo' : 'Poké Ball or Master Ball holo'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="table-note">
          Numbers and rarities as printed in Chasing Glory. The coin in each bag is the Pokémon on its featured holo.
        </p>
        <figure style={{ margin: '28px auto', maxWidth: 900 }}>
          <img src={img('featured-holos')} alt="The 25 Common, Uncommon and Rare featured holos in a five by five grid, from Ethan's Cyndaquil to Hop's Dubwool, each with a Poké Ball pattern" loading="lazy" width={1000} height={1397} style={{ width: '100%', height: 'auto' }} />
          <figcaption>The 25 Poké Ball pattern featured holos.</figcaption>
        </figure>

        <h2 id="master-ball">Poké Ball and Master Ball holos</h2>
        <p>
          The 25 Common, Uncommon and Rare featured holos come in two patterns: a Poké Ball pattern holo and a Master Ball pattern holo. Pokémon China prints them at 99 to 1, so about 1 bag in 120 has a Master Ball holo, and a Master Ball version of one named card is about 1 bag in 3,000. The five Double Rare ex cards have no Master Ball version in the bag.
        </p>
        <figure style={{ margin: '28px auto', maxWidth: 520 }}>
          <img src={img('poke-ball-master-ball')} alt="Ethan's Cyndaquil twice: on the left with the Poké Ball pattern holo, on the right with the Master Ball pattern holo" loading="lazy" width={900} height={600} style={{ width: '100%', height: 'auto' }} />
          <figcaption>Ethan's Cyndaquil, Poké Ball pattern (left) and Master Ball pattern (right).</figcaption>
        </figure>

        <h2 id="coins">The coins</h2>
        <p>
          Each bag has one coin, and it always matches the Pokémon on the featured holo. With 30 featured holos, that is 30 Pokémon, and each has three coin styles. Pokémon China says the styles share the same design and differ only in finish: two regular styles printed in equal numbers, and a hidden coin that shines gold.
        </p>
        <figure style={{ margin: '28px auto', maxWidth: 620 }}>
          <img src={img('mewtwo-coins')} alt="The three Mewtwo coins side by side: a rainbow regular coin, a purple regular coin and the gold hidden coin" loading="lazy" width={980} height={300} style={{ width: '100%', height: 'auto' }} />
          <figcaption>Mewtwo's three coin styles: two regular, one gold hidden.</figcaption>
        </figure>
        <ul className="card-grid cols-2">
          <li>
            <figure>
              <img src={img('coins-rainbow')} alt="The 30 regular coins in a rainbow finish, in a six by five grid from Cyndaquil to Dubwool" loading="lazy" width={1000} height={852} />
              <figcaption>
                <strong>Regular, rainbow finish</strong>30 coins
              </figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img src={img('coins-colour')} alt="The 30 regular coins in coloured finishes, red, blue, yellow, purple, orange, teal and silver, from Cyndaquil to Dubwool" loading="lazy" width={1000} height={852} />
              <figcaption>
                <strong>Regular, coloured finish</strong>30 coins
              </figcaption>
            </figure>
          </li>
        </ul>
        <figure style={{ margin: '28px auto', maxWidth: 560 }}>
          <img src={`${SITE_URL}/assets/blog/chasing-glory-gold-coins.webp`} alt="The 30 gold hidden coins in a six by five grid, from Cyndaquil to Dubwool" loading="lazy" width={900} height={769} style={{ width: '100%', height: 'auto' }} />
          <figcaption>The 30 gold hidden coins, about 1 in 100 bags.</figcaption>
        </figure>

        <h2 id="odds">Odds per bag</h2>
        <p>
          Pokémon China publishes the ratios: 30 featured holos in equal numbers, Poké Ball to Master Ball holos at 99 to 1, the two regular coin styles equal, and regular to hidden coins at 99 to 1. Worked out per bag:
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-odds" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-odds" className="sr-only">
              Chasing Glory Coin Set odds per bag
            </caption>
            <thead>
              <tr>
                <th scope="col">Pull</th>
                <th scope="col">About</th>
                <th scope="col">Chance per bag</th>
              </tr>
            </thead>
            <tbody>
              {ODDS.map((o) => (
                <tr key={o.pull}>
                  <th scope="row">{o.pull}</th>
                  <td>{o.chance}</td>
                  <td>{o.pct}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="table-note">
          Worked out from Pokémon China's printed ratios. They describe the whole print run, so a case of bags can have more or fewer of any pull.
        </p>
        <p>
          Seeing all 30 Pokémon at least once takes about 120 bags on average, because the last few featured holos are the slow ones. A full run of every coin style is a much longer chase: each of the 30 gold coins is about 1 bag in 3,000.
        </p>

        <h2 id="packs">The three Chasing Glory packs</h2>
        <p>
          Every bag has three slim Chasing Glory packs of 5 cards, each with 1 holo. Super Rares, Special Art Rares and Ultra Rares make up 0.73% of slim-pack cards, about one in every 27 slim packs, so roughly 1 bag in 9 has one on top of the featured holo. The chase cards include the gold Team Rocket's Mewtwo ex Ultra Rare and the Chinese Exclusive Brock's Scouting Special Art Rare.
        </p>
        <p>
          Our <Link to="/blog/chasing-glory-release-news">Chasing Glory release post</Link> covers the set, the{' '}
          <Link to="/blog/chasing-glory-set-guide">set guide</Link> covers its rarities, odds and chase cards, and the{' '}
          <Link to="/sets/chinese/chasing-glory-csv10">card list</Link> has every card. For chase cards, a jumbo box is the better buy: 6 packs of 20 cards, with better odds per card than slim packs.
        </p>

        <h2 id="album">The Mewtwo coin album</h2>
        <p>
          Pokémon China released a coin album the same day: the Pokémon TCG Coin Album Chasing Glory Mewtwo (<Zh>宝可梦集换式卡牌游戏硬币收藏册 共逐荣光 超梦款</Zh>). It has a Mewtwo cover and 30 coin slots, one per featured Pokémon. Pokémon China lists it as paper and EVA with a built-in magnet, made to carry coins out to trade with friends. It is sold on its own, not inside the bag.
        </p>
        <figure style={{ margin: '28px auto', maxWidth: 520 }}>
          <img src={img('album')} alt="The Mewtwo coin album, front and back: a white cover with a Mewtwo emblem and POKÉMON COIN ALBUM on a purple band, and a back with the Pokémon TCG type symbols in a ring" loading="lazy" width={971} height={800} style={{ width: '100%', height: 'auto' }} />
          <figcaption>The Mewtwo coin album, front and back.</figcaption>
        </figure>

        <h2 id="released-with">What else came out the same day</h2>
        <p>Pokémon China released these products on July 16, 2026, with Chasing Glory:</p>
        <ul>
          <li>
            <strong>Chasing Glory booster boxes.</strong> Slim boxes of 15 five-card packs and jumbo boxes of 6 twenty-card packs. See the{' '}
            <Link to="/blog/chasing-glory-release-news">Chasing Glory release post</Link>.
          </li>
          <li>
            <strong>The Team Rocket briefcase.</strong> A Team Rocket's Mewtwo ex promo, a box of 6 Chasing Glory packs and a briefcase. See our{' '}
            <Link to="/blog/team-rocket-briefcase-release-news">Team Rocket briefcase post</Link>.
          </li>
          <li>
            <strong>Lillie and N battle set boxes.</strong> 6 Chasing Glory packs and play accessories in each Trainer's design. See our{' '}
            <Link to="/blog/lillie-n-battle-box-release-news">Lillie and N battle box post</Link>.
          </li>
          <li>
            <strong>The Mewtwo coin album.</strong> 30 slots for the coins from this bag, covered above.
          </li>
        </ul>
        <p>
          Pokémon China has made coin sets for other releases too. Our <Link to="/blog/eevee-coin-set-release-news">Eevee and Friends Coin Set post</Link> covers the one released with Terastal Gathering.
        </p>

        <h2 id="faq">FAQ</h2>
        <div className="faq">
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>
                {zh(f.a)}
                <FaqLinks links={'links' in f ? f.links : undefined} />
              </p>
            </details>
          ))}
        </div>

        <h2 id="our-take">Our take</h2>
        <p>
          The coin bag is the small way into Chasing Glory: three packs, a guaranteed holo of a Trainer's Pokémon and a coin to match. Team Rocket's Mewtwo ex is the card most people will hope for, at 1 bag in 30. The gold coins are the real long shot, and with 30 Pokémon and three styles each, the Mewtwo album gives completists plenty to fill.
        </p>
      </BlogPostLayout>
    </>
  )
}
