import { BlogEmailSignup } from '~/components/blog/BlogEmailSignup'
import { Zh, zh } from '~/components/blog/Zh'
import { createFileRoute, Link } from '@tanstack/react-router'
import blogCssUrl from '~/styles/blog.css?url'
import { BLOG_POSTS, BLOG_SITE_URL, blogSeoDescription, blogSeoTitle, blogShareImage } from '~/data/blog-posts'
import { BlogPostLayout } from '~/components/blog/BlogPostLayout'
import { getBlogPostStatus } from '~/server/blog-status'
import { safeJsonLd } from '~/lib/gem-sets/head'
import { SITE_URL } from '~/lib/gem-sets/constants'

const post = BLOG_POSTS.find((p) => p.slug === 'eevee-collection-gift-box-release-news')!

const img = (name: string) => `${SITE_URL}/assets/blog/eevee-collection-gift-box-${name}.webp`

// Pokémon China's contents list, in its order (pokemon.cn news page 19699,
// published May 25, 2026, covering four products released June 12, 2026).
const CONTENTS = [
  { item: "Terastal Gathering booster packs", qty: "2", note: "Set code CSV9.5C, 10 cards each" },
  { item: "Damage counter storage box", qty: "1", note: "Matches the version, regular, hidden or super hidden" },
  { item: "Metal magnet", qty: "1", note: "Matches the version and the storage box" },
]

// Pokémon China: hidden 7.5%, super hidden 2.5%. Regular is the rest.
const ODDS = [
  { tier: "Regular", designs: "1 per Pokémon", share: "90%", each: "90%" },
  { tier: "Hidden", designs: "1 per Pokémon", share: "7.5%", each: "7.5%, or about 1 in 13" },
  { tier: "Super hidden", designs: "1 per Pokémon", share: "2.5%", each: "2.5%, or 1 in 40" },
]

const TOC = [
  { id: "what-it-is", label: "What is the Collection Goods Gift Box?" },
  { id: "contents", label: "What comes inside?" },
  { id: "pack", label: "The Terastal Gathering packs" },
  { id: "versions", label: "The nine versions" },
  { id: "goods", label: "The damage counter boxes and magnets" },
  { id: "odds", label: "Hidden and super hidden odds" },
  { id: "released-with", label: "What else came out the same day" },
  { id: "faq", label: "FAQ" },
]

const FAQ = [
  {
    q: "What is the Chinese Eevee and Friends Collection Goods Gift Box?",
    a: "An official Simplified Chinese Pokémon TCG product from Pokémon China. Its Chinese name is 伊布“们”的收藏周边礼盒. Each box holds two Terastal Gathering packs, a damage counter storage box and a metal magnet, in nine versions, one for each of Eevee and its eight evolutions.",
  },
  {
    q: "When was the Collection Goods Gift Box released?",
    a: "June 12, 2026, in mainland China, the same day as Terastal Gathering.",
  },
  {
    q: "What are the odds of a hidden or super hidden set?",
    a: "Pokémon China gives 7.5% for a hidden set and 2.5% for a super hidden set, so about 1 box in 13 is hidden and 1 in 40 is super hidden. These are rates for the whole print run, so one case of boxes can have more or fewer.",
  },
  {
    q: "Are the damage counter box and magnet random?",
    a: "The Pokémon is not: both always show the version’s Pokémon. Whether you get the regular, hidden or super hidden design is random.",
  },
  {
    q: "How many designs are there to collect?",
    a: "27 sets: a regular, a hidden and a super hidden set for each of the nine Pokémon.",
  },
  {
    q: "Which packs are in the gift box?",
    a: "Two 10-card Terastal Gathering packs (set code CSV9.5C).",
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

export const Route = createFileRoute('/blog/eevee-collection-gift-box-release-news')({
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
  component: PostGift,
})

function PostGift() {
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
    name: "What comes in the Chinese Eevee and Friends Collection Goods Gift Box",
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
        lede="Eevee, Umbreon, Sylveon and the rest of the Eevee family each get their own Collection Goods Gift Box: two Terastal Gathering packs plus a matching damage counter box and metal magnet, with a 7.5% chance of a hidden design and 2.5% of a super hidden one. Pokémon China released all nine on June 12, 2026, alongside Terastal Gathering."
        cta={{
          heading: 'Shop Terastal Gathering',
          body: "Each gift box holds two Terastal Gathering packs. A full booster box holds 10.",
          links: [
            { to: '/products/$id', params: { id: 'pokemon-chinese-terastal-gathering-booster-box' }, label: 'Terastal Gathering booster box' },
            { to: '/products/$id', params: { id: 'pokemon-chinese-eevees-exclusive-premium-box' }, label: 'Eevee and Friends gift box', variant: 'ghost' },
            { to: '/sets/chinese/terastal-gathering-csv9-5', label: 'See the Terastal Gathering card list', variant: 'ghost' },
          ],
        }}
      >
        <h2 id="what-it-is">What is the Eevee and Friends Collection Goods Gift Box?</h2>
        <p>
          It is an official Simplified Chinese Pokémon TCG product from Pokémon China, released on June 12, 2026. Pokémon China lists it as the Scarlet &amp; Violet Collection Goods Gift Box (<Zh>收藏周边礼盒</Zh>) and presents it as <Zh>伊布“们”的收藏周边礼盒</Zh>, the Eevee and Friends Collection Goods Gift Box.
        </p>
        <p>
          There are nine versions, one each for Eevee, Vaporeon, Jolteon, Flareon, Espeon, Umbreon, Leafeon, Glaceon and Sylveon. Each holds two Terastal Gathering packs and a matching damage counter storage box and metal magnet, which come in regular, hidden and super hidden designs.
        </p>

        <aside className="fact-box" aria-label="Eevee and Friends Collection Goods Gift Box key facts">
          {/* Same box image as in the contents section below, where it is described, so this copy is decorative */}
          <img src={img('box')} alt="Eevee and Friends Collection Goods Gift Box" loading="lazy" width={700} height={1278} />
          <div>
            <p className="fact-box-title">Key facts</p>
            <dl>
              <dt>Product</dt>
              <dd>Eevee and Friends Collection Goods Gift Box (<Zh>伊布“们”的收藏周边礼盒</Zh>)</dd>
              <dt>Released</dt>
              <dd>June 12, 2026</dd>
              <dt>Versions</dt>
              <dd>9: Eevee, Vaporeon, Jolteon, Flareon, Espeon, Umbreon, Leafeon, Glaceon and Sylveon</dd>
              <dt>Packs</dt>
              <dd>2 Terastal Gathering packs, 10 cards each</dd>
              <dt>Goods</dt>
              <dd>1 damage counter box and 1 metal magnet, regular, hidden or super hidden</dd>
              <dt>Hidden odds</dt>
              <dd>Hidden 7.5%, super hidden 2.5%</dd>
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
              Contents of the Eevee and Friends Collection Goods Gift Box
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
          <img src={img('box')} alt="The Eevee version of the Eevee and Friends Collection Goods Gift Box, from Pokémon China's product image" loading="lazy" width={700} height={1278} style={{ width: '100%', height: 'auto' }} />
          <figcaption>The Eevee version, from Pokémon China’s product image. Pokémon China notes its images are design renders.</figcaption>
        </figure>

        <h2 id="pack">The Terastal Gathering packs</h2>
        <p>
          Every version has two Terastal Gathering packs. Terastal Gathering (<Zh>太晶盛聚</Zh>, set code CSV9.5C) released the same day. Its
          packs hold 10 cards, three or four of them holo. Our <Link to="/blog/terastal-gathering-release-news">Terastal Gathering release
          post</Link> covers the set, the <Link to="/blog/terastal-gathering-set-guide">set guide</Link> covers its rarities and chase
          cards, and the <Link to="/sets/chinese/terastal-gathering-csv9-5">card list</Link> has every card.
        </p>

        <h2 id="versions">The nine versions</h2>
        <p>
          One version for each of Eevee, Vaporeon, Jolteon, Flareon, Espeon, Umbreon, Leafeon, Glaceon and Sylveon. The goods inside always show the version’s Pokémon. What is random is whether you get the regular, hidden or super hidden design.
        </p>
        <figure style={{ margin: '28px auto', maxWidth: 560 }}>
          <img src={img('versions')} alt="The nine versions of the Eevee and Friends Collection Goods Gift Box, from Pokémon China's product image" loading="lazy" width={1400} height={2518} style={{ width: '100%', height: 'auto' }} />
          <figcaption>The nine versions.</figcaption>
        </figure>
        <h2 id="goods">The damage counter boxes and magnets</h2>
        <p>
          Each box holds one damage counter storage box and one metal magnet as a matching set. Every Pokémon has three designs of the set: regular, hidden and super hidden, so there are 27 in all.
        </p>
        <figure style={{ margin: '28px auto', maxWidth: 700 }}>
          <img src={img('regular')} alt="The regular damage counter box and magnet sets, from Pokémon China's product image" loading="lazy" width={1100} height={1218} style={{ width: '100%', height: 'auto' }} />
          <figcaption>The nine regular sets.</figcaption>
        </figure>
        <figure style={{ margin: '28px auto', maxWidth: 700 }}>
          <img src={img('hidden')} alt="The hidden damage counter box and magnet sets, from Pokémon China's product image" loading="lazy" width={1100} height={1215} style={{ width: '100%', height: 'auto' }} />
          <figcaption>The nine hidden sets.</figcaption>
        </figure>
        <figure style={{ margin: '28px auto', maxWidth: 700 }}>
          <img src={img('super-hidden')} alt="The super hidden damage counter box and magnet sets, from Pokémon China's product image" loading="lazy" width={1100} height={1215} style={{ width: '100%', height: 'auto' }} />
          <figcaption>The nine super hidden sets.</figcaption>
        </figure>

        <h2 id="odds">Hidden and super hidden odds</h2>
        <p>Pokémon China gives the hidden set rate as 7.5% and the super hidden rate as 2.5%, which leaves 90% for the regular set. Each box is already one Pokémon, so the odds are for the design within that Pokémon:</p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-odds" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-odds" className="sr-only">
              Eevee and Friends Collection Goods Gift Box odds by tier
            </caption>
            <thead>
              <tr>
                <th scope="col">Tier</th>
                <th scope="col">Designs</th>
                <th scope="col">Chance per box</th>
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
          From the printed 7.5% and 2.5% rates. They describe the whole print run, so a case of boxes can have more or fewer hidden sets.
        </p>
        <p>
          Chasing one Pokémon’s three designs takes patience. Counting hidden or super hidden together (10% per box), you have about
          a 65% chance of at least one in 10 boxes. The super hidden alone is about 22% in 10 boxes and 40% in 20.
        </p>

        <h2 id="released-with">What else came out the same day</h2>
        <p>These Eevee products, all with Terastal Gathering packs, came out on June 12, 2026, too:</p>
        <ul>
          <li>
            <strong>Eevee and Friends Coin Set.</strong> 1 Terastal Gathering pack, a holo card and one of 10 coins for each Pokémon. See our <Link to="/blog/eevee-coin-set-release-news">Eevee and Friends Coin Set post</Link>.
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
          The pick for players: two Terastal Gathering packs plus a damage counter box and magnet you can use at the table. The chase is the super hidden design, at 1 box in 40 for your chosen Pokémon. Which Eevee would you pick for your table? Want
          to hear about the next Eevee release? <a href="#release-alerts">Get email alerts for new releases</a>.
        </p>
        <h2 id="release-alerts">New release alerts</h2>
        <BlogEmailSignup
          heading="Get email alerts for new releases"
          body="Leave your email and we will let you know about new Pokémon China releases like this one."
          source="blog-eevee-collection-gift-box"
          doneText="You're on the list."
        />
      </BlogPostLayout>
    </>
  )
}
