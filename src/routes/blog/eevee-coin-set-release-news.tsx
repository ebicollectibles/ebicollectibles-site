import { BlogEmailSignup } from '~/components/blog/BlogEmailSignup'
import { Zh, zh } from '~/components/blog/Zh'
import { createFileRoute, Link } from '@tanstack/react-router'
import blogCssUrl from '~/styles/blog.css?url'
import { BLOG_POSTS, BLOG_SITE_URL, blogSeoDescription, blogSeoTitle, blogShareImage } from '~/data/blog-posts'
import { BlogPostLayout } from '~/components/blog/BlogPostLayout'
import { getBlogPostStatus } from '~/server/blog-status'
import { safeJsonLd } from '~/lib/gem-sets/head'
import { SITE_URL } from '~/lib/gem-sets/constants'

const post = BLOG_POSTS.find((p) => p.slug === 'eevee-coin-set-release-news')!

const img = (name: string) => `${SITE_URL}/assets/blog/eevee-coin-set-${name}.webp`

// Pokémon China's contents list, in its order (pokemon.cn news page 19699,
// published May 25, 2026, covering four products released June 12, 2026).
const CONTENTS = [
  { item: "Terastal Gathering booster pack", qty: "1", note: "Set code CSV9.5C, 10 cards" },
  { item: "Holo card", qty: "1", note: "The same Pokémon as the version" },
  { item: "Pokémon coin", qty: "1", note: "The same Pokémon as the version, one of 10 designs" },
]

// Pokémon China: hidden coin 1%, the nine regular designs equal. Per-design shares below are worked out from that.
const ODDS = [
  { tier: "Regular", designs: "9 per Pokémon", share: "99%", each: "11%, or about 1 in 9" },
  { tier: "Gold hidden", designs: "1 per Pokémon", share: "1%", each: "1%, or 1 in 100" },
]

const TOC = [
  { id: "what-it-is", label: "What is the Eevee and Friends Coin Set?" },
  { id: "contents", label: "What comes inside?" },
  { id: "pack", label: "The Terastal Gathering pack" },
  { id: "versions", label: "The nine versions" },
  { id: "cards", label: "The holo cards" },
  { id: "coins", label: "The coins" },
  { id: "odds", label: "Hidden coin odds" },
  { id: "complete", label: "How many sets for a full coin run" },
  { id: "released-with", label: "What else came out the same day" },
  { id: "faq", label: "FAQ" },
]

const FAQ = [
  {
    q: "What is the Chinese Eevee and Friends Coin Set?",
    a: "An official Simplified Chinese Pokémon TCG product from Pokémon China. Its Chinese name is 伊布“们”的硬币套装. Each set holds one Terastal Gathering pack, a holo card and a coin, in nine versions, one for each of Eevee and its eight evolutions.",
  },
  {
    q: "When was the Coin Set released?",
    a: "June 12, 2026, in mainland China, the same day as Terastal Gathering.",
  },
  {
    q: "How many coin designs are there?",
    a: "Ten for each Pokémon: nine regular designs, each made in equal numbers, and one gold hidden coin. Across all nine versions that is 81 regular coins and 9 gold hidden coins.",
  },
  {
    q: "What are the odds of the gold hidden coin?",
    a: "Pokémon China gives the hidden coin rate as 1%, so about 1 set in 100. It is a rate for the whole print run, so one case of sets can have more or fewer.",
  },
  {
    q: "Is the holo card random?",
    a: "No. Pokémon China says the holo card matches the version, so each version always has a holo card of its own Pokémon.",
  },
  {
    q: "Which pack is in the Coin Set?",
    a: "One 10-card Terastal Gathering pack (set code CSV9.5C).",
    links: [{ to: '/sets/chinese/terastal-gathering-csv9-5', label: 'Terastal Gathering' }],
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

export const Route = createFileRoute('/blog/eevee-coin-set-release-news')({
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
  component: PostCoin,
})

function PostCoin() {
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
  const contentsJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: "What comes in the Chinese Eevee and Friends Coin Set",
    numberOfItems: CONTENTS.length,
    itemListElement: CONTENTS.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: `${c.qty} x ${c.item}` })),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(articleJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(contentsJsonLd) }} />
      <BlogPostLayout
        updated={status.liveAt}
        wide
        post={post}
        lede="Eevee, Umbreon, Sylveon and the rest of the Eevee family each get their own coin set: one Terastal Gathering pack, a matching holo card and a coin, with a 1% chance of a gold hidden coin. Pokémon China released all nine versions on June 12, 2026, alongside Terastal Gathering."
        cta={{
          heading: 'Shop the Eevee coin sets',
          body: "We stock the Eevee and Friends Coin Set. Each one holds a Terastal Gathering pack, and a full booster box holds 10.",
          links: [
            { to: '/products/$id', params: { id: 'pokemon-chinese-terastal-gathering-eevee-coin-sets' }, label: 'Shop the Eevee coin sets' },
            { to: '/products/$id', params: { id: 'pokemon-chinese-terastal-gathering-booster-box' }, label: 'Terastal Gathering booster box', variant: 'ghost' },
            { to: '/products/$id', params: { id: 'pokemon-chinese-eevees-exclusive-premium-box' }, label: 'Eevee and Friends gift box', variant: 'ghost' },
            { to: '/sets/chinese/terastal-gathering-csv9-5', label: 'See the Terastal Gathering card list', variant: 'ghost' },
          ],
        }}
      >
        <h2 id="what-it-is">What is the Eevee and Friends Coin Set?</h2>
        <p>
          It is an official Simplified Chinese Pokémon TCG product from Pokémon China, released on June 12, 2026. Pokémon China lists it as the Scarlet &amp; Violet Coin Set (<Zh>硬币套装</Zh>) and presents it as <Zh>伊布“们”的硬币套装</Zh>, the Eevee and Friends Coin Set. The <Zh>“们”</Zh> turns Eevee into a group: Eevee and its eight evolutions.
        </p>
        <p>
          There are nine versions, one each for Eevee, Vaporeon, Jolteon, Flareon, Espeon, Umbreon, Leafeon, Glaceon and Sylveon. Each holds one Terastal Gathering pack, a holo card of its Pokémon and a coin of the same Pokémon.
        </p>

        <aside className="fact-box" aria-label="Eevee and Friends Coin Set key facts">
          {/* Same box image as in the contents section below, where it is described, so this copy is decorative */}
          <img src={img('box')} alt="Eevee and Friends Coin Set" loading="lazy" width={700} height={1486} />
          <div>
            <p className="fact-box-title">Key facts</p>
            <dl>
              <dt>Product</dt>
              <dd>Eevee and Friends Coin Set (<Zh>伊布“们”的硬币套装</Zh>)</dd>
              <dt>Released</dt>
              <dd>June 12, 2026</dd>
              <dt>Versions</dt>
              <dd>9: Eevee, Vaporeon, Jolteon, Flareon, Espeon, Umbreon, Leafeon, Glaceon and Sylveon</dd>
              <dt>Pack</dt>
              <dd>1 Terastal Gathering pack, 10 cards</dd>
              <dt>Holo card</dt>
              <dd>1, of the version’s Pokémon</dd>
              <dt>Coin</dt>
              <dd>1 of 10 designs for that Pokémon: 9 regular, 1 gold hidden</dd>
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
        <p>Three items, going by Pokémon China’s own contents list:</p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-contents" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-contents" className="sr-only">
              Contents of the Eevee and Friends Coin Set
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
        <figure style={{ margin: '28px auto', maxWidth: 300 }}>
          <img src={img('box')} alt="The Eevee version of the Eevee and Friends Coin Set, from Pokémon China's product image" loading="lazy" width={700} height={1486} style={{ width: '100%', height: 'auto' }} />
          <figcaption>The Eevee version, from Pokémon China’s product image. Pokémon China notes its images are design renders.</figcaption>
        </figure>

        <h2 id="pack">The Terastal Gathering pack</h2>
        <p>
          Every version has one Terastal Gathering pack. Terastal Gathering (<Zh>太晶盛聚</Zh>, set code CSV9.5C) released the same day. Its
          packs hold 10 cards, three or four of them holo. Our <Link to="/blog/terastal-gathering-release-news">Terastal Gathering release
          post</Link> covers the set, the <Link to="/blog/terastal-gathering-set-guide">set guide</Link> covers its rarities and chase
          cards, and the <Link to="/sets/chinese/terastal-gathering-csv9-5">card list</Link> has every card.
        </p>

        <h2 id="versions">The nine versions</h2>
        <p>
          One version for each of Eevee, Vaporeon, Jolteon, Flareon, Espeon, Umbreon, Leafeon, Glaceon and Sylveon. The coin and the holo card always match the version’s Pokémon, so you pick the Pokémon when you buy. Only the coin design inside is random.
        </p>
        <figure style={{ margin: '28px auto', maxWidth: 560 }}>
          <img src={img('versions')} alt="The nine versions of the Eevee and Friends Coin Set, from Pokémon China's product image" loading="lazy" width={1400} height={2916} style={{ width: '100%', height: 'auto' }} />
          <figcaption>The nine versions.</figcaption>
        </figure>
        <h2 id="cards">The holo cards</h2>
        <p>
          Each set has one holo card of the version’s Pokémon. Pokémon China says the card matches the version, so the Eevee set always has the Eevee card.
        </p>
        <figure style={{ margin: '28px auto', maxWidth: 560 }}>
          <img src={img('cards')} alt="The Coin Set holo cards for Eevee and its eight evolutions, from Pokémon China's product image" loading="lazy" width={1100} height={1537} style={{ width: '100%', height: 'auto' }} />
          <figcaption>One holo card per version.</figcaption>
        </figure>
        <h2 id="coins">The coins</h2>
        <p>
          Each Pokémon has 10 coin designs. Nine are regular, each made in equal numbers. The tenth is a hidden coin, which Pokémon China describes as shining with a gold light.
        </p>
        <figure style={{ margin: '28px auto', maxWidth: 560 }}>
          <img src={img('coins')} alt="The regular coins for Eevee and its eight evolutions, from Pokémon China's product image" loading="lazy" width={1100} height={1208} style={{ width: '100%', height: 'auto' }} />
          <figcaption>The regular coins, nine for each Pokémon.</figcaption>
        </figure>
        <figure style={{ margin: '28px auto', maxWidth: 820 }}>
          <img src={img('hidden-coins')} alt="The gold hidden coins for Eevee and its eight evolutions, from Pokémon China's product image" loading="lazy" width={1400} height={137} style={{ width: '100%', height: 'auto' }} />
          <figcaption>The gold hidden coins.</figcaption>
        </figure>

        <h2 id="odds">Hidden coin odds</h2>
        <p>Pokémon China says a hidden coin turns up 1% of the time and that the nine regular designs for each Pokémon are made in equal numbers. Worked out per set:</p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-odds" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-odds" className="sr-only">
              Eevee and Friends Coin Set odds by tier
            </caption>
            <thead>
              <tr>
                <th scope="col">Tier</th>
                <th scope="col">Designs</th>
                <th scope="col">Chance per set</th>
                <th scope="col">Chance of one named design</th>
              </tr>
            </thead>
            <tbody>
              {ODDS.map((o) => (
                <tr key={o.tier}>
                  <th scope="row">{o.tier}</th>
                  <td>{o.designs}</td>
                  <td>{o.share}</td>
                  <td>{o.each}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="table-note">
          Worked out from the printed 1% hidden rate. It describes the whole print run, so a case of sets can have more or fewer hidden coins.
        </p>

        <h2 id="complete">How many sets for a full coin run</h2>
        <p>
          Because you pick the Pokémon, a coin run is per Pokémon: 9 regular coins, made in equal numbers, plus the gold one. Going by
          Pokémon China’s rates, seeing all 9 regular coins for one Pokémon takes about 26 sets on average, and the last missing coin
          is the slow one. The gold coin is separate luck: about a 10% chance in 10 sets and 63% in 100. Most collectors finish their
          favourite Pokémon with singles. Which Eevee would you build a full run for? Want to hear about the next Eevee release?{' '}
          <a href="#release-alerts">Get email alerts for new releases</a>.
        </p>

        <h2 id="released-with">What else came out the same day</h2>
        <p>These Eevee products, all with Terastal Gathering packs, came out on June 12, 2026, too:</p>
        <ul>
          <li>
            <strong>Eevee and Friends Collection Goods Gift Box.</strong> 2 packs, a damage counter box and a metal magnet. See our <Link to="/blog/eevee-collection-gift-box-release-news">Eevee and Friends Collection Goods Gift Box post</Link>.
          </li>
          <li>
            <strong>Eevee and Friends Badge Set.</strong> 1 pack and one of 81 badges. See our <Link to="/blog/eevee-badge-set-release-news">Eevee and Friends Badge Set post</Link>.
          </li>
          <li>
            <strong>Eevee and Friends Quicksand Card Display Pendant Gift Box.</strong> 2 packs, a holo card and one of 18 glitter sand pendants. See our <Link to="/blog/eevee-quicksand-pendant-gift-box-release-news">Eevee and Friends Quicksand Card Display Pendant Gift Box post</Link>.
          </li>
          <li>
            <strong>Eevee and Friends Set Gift Box.</strong> 8 Terastal Gathering packs, a binder and 64 sleeves, in nine versions. See our <Link to="/blog/eevee-set-gift-box-release-news">Eevee and Friends Set Gift Box post</Link>.
          </li>
          <li>
            <strong>Eevee and Friends Exclusive Gift Box.</strong> 15 Terastal Gathering packs, Espeon ex and Umbreon ex promos and play
            accessories. See our <Link to="/blog/eevee-gift-box-release-news">Eevee and Friends gift box post</Link>.
          </li>
          <li>
            <strong>Terastal Gathering.</strong> The booster set itself. See the{' '}
            <Link to="/blog/terastal-gathering-release-news">Terastal Gathering release post</Link>.
          </li>
        </ul>
        <p>
          The Eevee family also has its own figure line: see our{' '}
          <Link to="/blog/eevee-dream-painting-figures-release-news">Dream Painting Eevee and Friends figures post</Link> or{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-eevee-friends-dream-painting-figures-blind-box' }}>
            shop the figure blind box
          </Link>
          . Espeon ex and Umbreon ex came back as promos in the{' '}
          <Link to="/blog/day-night-gift-box-release-news">Day &amp; Night gift box</Link>, and Sylveon ex has its own keychain
          display set in our <Link to="/blog/greninja-sylveon-display-set-release-news">Greninja ex and Sylveon ex post</Link>.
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
          The easiest way into Eevee family merch: you choose your Pokémon, get one Terastal Gathering pack and a matching holo card, and the only random part is the coin. With nine regular designs per Pokémon and a 1 in 100 gold coin, a full run for even one Pokémon takes about 26 sets, and the gold coin is pure luck on top.
        </p>
        <h2 id="release-alerts">New release alerts</h2>
        <BlogEmailSignup
          heading="Get email alerts for new releases"
          body="Leave your email and we will let you know about new Pokémon China releases like this one."
          source="blog-eevee-coin-set"
          doneText="You're on the list."
        />
      </BlogPostLayout>
    </>
  )
}
