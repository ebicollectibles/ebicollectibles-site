import { BlogEmailSignup } from '~/components/blog/BlogEmailSignup'
import { Zh, zh } from '~/components/blog/Zh'
import { createFileRoute, Link } from '@tanstack/react-router'
import blogCssUrl from '~/styles/blog.css?url'
import { BLOG_POSTS, BLOG_SITE_URL, blogSeoDescription, blogSeoTitle, blogShareImage } from '~/data/blog-posts'
import { BlogPostLayout } from '~/components/blog/BlogPostLayout'
import { getBlogPostStatus } from '~/server/blog-status'
import { safeJsonLd } from '~/lib/gem-sets/head'
import { SITE_URL } from '~/lib/gem-sets/constants'

const post = BLOG_POSTS.find((p) => p.slug === 'eevee-set-gift-box-release-news')!

const img = (name: string) => `${SITE_URL}/assets/blog/eevee-set-gift-box-${name}.webp`

// Pokémon China's contents list, in its order (pokemon.cn product page 19731,
// published May 25, 2026, covering the Set Gift Box and the Exclusive Gift
// Box, both released June 12, 2026).
const CONTENTS = [
  { item: 'Terastal Gathering booster pack', qty: '8', note: 'Set code CSV9.5C, 10 cards each' },
  { item: 'Themed collection binder', qty: '1', note: "Matches the box's Pokémon" },
  { item: 'Themed art card sleeves', qty: '1 set of 64', note: "Matches the box's Pokémon" },
]

const VERSIONS = ['Eevee', 'Vaporeon', 'Jolteon', 'Flareon', 'Espeon', 'Umbreon', 'Leafeon', 'Glaceon', 'Sylveon']

const TOC = [
  { id: 'what-it-is', label: 'What is the Eevee and Friends Set Gift Box?' },
  { id: 'contents', label: 'What comes inside?' },
  { id: 'versions', label: 'The nine versions' },
  { id: 'binder', label: 'The binder' },
  { id: 'sleeves', label: 'The sleeves' },
  { id: 'packs', label: 'The Terastal Gathering packs' },
  { id: 'vs-exclusive', label: 'Set Gift Box or Exclusive Gift Box?' },
  { id: 'released-with', label: 'What else came out the same day' },
  { id: 'faq', label: 'FAQ' },
]

const FAQ = [
  {
    q: 'What is the Chinese Eevee and Friends Set Gift Box?',
    a: 'An official Simplified Chinese Pokémon TCG gift box from Pokémon China, made in nine versions, one for Eevee and each of its eight evolutions. Its Chinese name is 伊布“们”的套装礼盒. Each box holds 8 Terastal Gathering packs, a collection binder and a set of 64 sleeves for its Pokémon.',
  },
  {
    q: 'When was the Set Gift Box released?',
    a: 'June 12, 2026, in mainland China, the same day as Terastal Gathering.',
  },
  {
    q: 'What does the binder look like?',
    a: "Each binder is in its Pokémon's colour, with that Pokémon's face on the front cover and the silhouettes of all nine Eevee family Pokémon on the back. Pokémon China does not give a page or pocket count.",
  },
  {
    q: 'Is there a promo card in the Set Gift Box?',
    a: 'No. Pokémon China lists three items: 8 Terastal Gathering packs, the binder and the 64 sleeves. The Espeon ex and Umbreon ex promos come in the larger Exclusive Gift Box.',
  },
  {
    q: 'Can I choose which Pokémon I get?',
    a: 'Yes. Each of the nine versions is its own box, and the binder and sleeves inside match the Pokémon on the box. Nothing in it is packed at random apart from the cards in the packs.',
  },
  {
    q: 'How is it different from the Eevee and Friends Exclusive Gift Box?',
    a: 'The Exclusive Gift Box has 15 Terastal Gathering packs, Espeon ex and Umbreon ex promo cards and play accessories such as a playmat, a deck box, 64 sleeves and dice, but no binder. The Set Gift Box has 8 packs, a binder and 64 sleeves, in nine versions.',
  },
  {
    q: 'Which packs are in the Set Gift Box?',
    a: 'Eight 10-card Terastal Gathering packs (set code CSV9.5C).',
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

export const Route = createFileRoute('/blog/eevee-set-gift-box-release-news')({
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
  component: PostSetBox,
})

function PostSetBox() {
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
    name: "What comes in the Chinese Eevee and Friends Set Gift Box",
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
        lede="Pick your Eevee: there is a Set Gift Box for Eevee and each of its eight evolutions, from Umbreon to Sylveon, every one with 8 Terastal Gathering packs, a collection binder and 64 sleeves in that Pokémon's design. Pokémon China released all nine on June 12, 2026."
        cta={{
          heading: 'Shop Terastal Gathering',
          body: 'Each Set Gift Box holds 8 Terastal Gathering packs. A full booster box holds 10.',
          links: [
            { to: '/products/$id', params: { id: 'pokemon-chinese-terastal-gathering-booster-box' }, label: 'Terastal Gathering booster box' },
            { to: '/products/$id', params: { id: 'pokemon-chinese-eevees-exclusive-premium-box' }, label: 'Eevee and Friends Exclusive Gift Box', variant: 'ghost' },
            { to: '/sets/chinese/terastal-gathering-csv9-5', label: 'See the Terastal Gathering card list', variant: 'ghost' },
          ],
        }}
      >
        <h2 id="what-it-is">What is the Eevee and Friends Set Gift Box?</h2>
        <p>
          It is an official Simplified Chinese Pokémon TCG gift box from Pokémon China, released on June 12, 2026. Its Chinese name is <Zh>伊布“们”的套装礼盒</Zh>, the Eevee and Friends Set Gift Box.
        </p>
        <p>
          There are nine versions, one for Eevee and each of its eight evolutions. Each holds 8 Terastal Gathering packs, a collection binder and a set of 64 sleeves, all in the design of the Pokémon on the box. There is no promo card.
        </p>

        <aside className="fact-box" aria-label="Eevee and Friends Set Gift Box key facts">
          {/* Same box image as in the contents section below, where it is described, so this copy is decorative */}
          <img src={img('box')} alt="Eevee and Friends Set Gift Box" loading="lazy" width={700} height={929} />
          <div>
            <p className="fact-box-title">Key facts</p>
            <dl>
              <dt>Product</dt>
              <dd>Eevee and Friends Set Gift Box (<Zh>伊布“们”的套装礼盒</Zh>)</dd>
              <dt>Released</dt>
              <dd>June 12, 2026</dd>
              <dt>Versions</dt>
              <dd>9, one per Eevee family Pokémon</dd>
              <dt>Packs</dt>
              <dd>8 Terastal Gathering packs, 10 cards each</dd>
              <dt>Also inside</dt>
              <dd>Collection binder and 64 sleeves</dd>
              <dt>Promo card</dt>
              <dd>None</dd>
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
              Contents of the Eevee and Friends Set Gift Box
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
          <img src={img('box')} alt="The Eevee version of the Eevee and Friends Set Gift Box, from Pokémon China's product image" loading="lazy" width={700} height={929} style={{ width: '100%', height: 'auto' }} />
          <figcaption>The Eevee version, from Pokémon China’s product image. Pokémon China notes its images are design renders.</figcaption>
        </figure>

        <h2 id="versions">The nine versions</h2>
        <p>
          Each version is its own box, so you pick the Pokémon: {VERSIONS.join(', ').replace(/, ([^,]*)$/, ' and $1')}.
        </p>
        <figure style={{ margin: '28px auto', maxWidth: 640 }}>
          <img src={img('boxes')} alt="The nine versions of the Eevee and Friends Set Gift Box, from Pokémon China's product image" loading="lazy" width={1200} height={1565} style={{ width: '100%', height: 'auto' }} />
          <figcaption>The nine versions.</figcaption>
        </figure>

        <h2 id="binder">The binder</h2>
        <p>
          Each box has one themed collection binder (<Zh>主题收藏卡册</Zh>) in its Pokémon’s colour. Pokémon China says the front has that Pokémon’s face and the back has the silhouettes of all nine Eevee family Pokémon together. It does not give a page or pocket count.
        </p>
        <figure style={{ margin: '28px auto', maxWidth: 640 }}>
          <img src={img('binders')} alt="The nine Set Gift Box binders, from Pokémon China's product image" loading="lazy" width={1200} height={1565} style={{ width: '100%', height: 'auto' }} />
          <figcaption>The nine binders, in the same order as the boxes.</figcaption>
        </figure>

        <h2 id="sleeves">The sleeves</h2>
        <p>
          Each box also has one set of 64 themed art sleeves (<Zh>主题艺术卡套</Zh>), with the box’s Pokémon on the back of each sleeve.
        </p>
        <figure style={{ margin: '28px auto', maxWidth: 640 }}>
          <img src={img('sleeves')} alt="The Set Gift Box sleeve designs, from Pokémon China's product image" loading="lazy" width={1200} height={966} style={{ width: '100%', height: 'auto' }} />
          <figcaption>The sleeves for each version.</figcaption>
        </figure>

        <h2 id="packs">The Terastal Gathering packs</h2>
        <p>
          Every box has 8 Terastal Gathering packs. Terastal Gathering (<Zh>太晶盛聚</Zh>, set code CSV9.5C) released the same day, in
          10-card packs. Our <Link to="/blog/terastal-gathering-release-news">Terastal Gathering release post</Link> covers the set, the{' '}
          <Link to="/blog/terastal-gathering-set-guide">set guide</Link> covers its rarities and chase cards, and the{' '}
          <Link to="/sets/chinese/terastal-gathering-csv9-5">card list</Link> has every card.
        </p>
        <figure style={{ margin: '28px auto', maxWidth: 200 }}>
          <img src={img('pack')} alt="A Terastal Gathering booster pack, from Pokémon China's product image" loading="lazy" width={500} height={940} style={{ width: '100%', height: 'auto' }} />
          <figcaption>A Terastal Gathering pack.</figcaption>
        </figure>

        <h2 id="vs-exclusive">Set Gift Box or Exclusive Gift Box?</h2>
        <p>
          The Set Gift Box is for collecting one Pokémon: a binder and sleeves in its design, with 8 packs to start filling it. The <Link to="/blog/eevee-gift-box-release-news">Exclusive Gift Box</Link> is for playing: 15 packs, Espeon ex and Umbreon ex promos, a playmat, a deck box, sleeves, dice and markers, and no binder.
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-vs" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-vs" className="sr-only">
              Eevee and Friends Set Gift Box compared with the Exclusive Gift Box
            </caption>
            <thead>
              <tr>
                <th scope="col"></th>
                <th scope="col">Set Gift Box</th>
                <th scope="col">Exclusive Gift Box</th>
              </tr>
            </thead>
            <tbody>
              <tr><th scope="row">Versions</th><td>9</td><td>1</td></tr>
              <tr><th scope="row">Terastal Gathering packs</th><td>8</td><td>15</td></tr>
              <tr><th scope="row">Promo cards</th><td>None</td><td>Espeon ex and Umbreon ex</td></tr>
              <tr><th scope="row">Binder</th><td>Yes</td><td>No</td></tr>
              <tr><th scope="row">Sleeves</th><td>64</td><td>64</td></tr>
              <tr><th scope="row">Play accessories</th><td>None</td><td>Playmat, deck box, dice, markers and more</td></tr>
            </tbody>
          </table>
        </div>

        <h2 id="released-with">What else came out the same day</h2>
        <p>Pokémon China released several more Eevee products with Terastal Gathering packs on June 12, 2026:</p>
        <ul>
          <li>
            <strong>Eevee and Friends Exclusive Gift Box.</strong> 15 packs, Espeon ex and Umbreon ex promos and play accessories. See our <Link to="/blog/eevee-gift-box-release-news">Eevee and Friends gift box post</Link>.
          </li>
          <li>
            <strong>Eevee and Friends Coin Set.</strong> 1 pack, a holo card and a coin. See our <Link to="/blog/eevee-coin-set-release-news">Coin Set post</Link>.
          </li>
          <li>
            <strong>Eevee and Friends Collection Goods Gift Box.</strong> 2 packs, a damage counter box and a magnet. See our <Link to="/blog/eevee-collection-gift-box-release-news">Collection Goods Gift Box post</Link>.
          </li>
          <li>
            <strong>Eevee and Friends Badge Set.</strong> 1 pack and 1 of 81 badges. See our <Link to="/blog/eevee-badge-set-release-news">Badge Set post</Link>.
          </li>
          <li>
            <strong>Eevee and Friends Quicksand Card Display Pendant Gift Box.</strong> 2 packs, a holo card and 1 of 18 pendants. See our <Link to="/blog/eevee-quicksand-pendant-gift-box-release-news">Quicksand Pendant Gift Box post</Link>.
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
          The box to get if you have a favourite Eevee evolution: you choose the Pokémon, and the binder and sleeves match it. The 8 packs are a start on filling the binder. Which one is on your shelf? Want to hear about the next Eevee release?{' '}
          <a href="#release-alerts">Get email alerts for new releases</a>.
        </p>
        <h2 id="release-alerts">New release alerts</h2>
        <BlogEmailSignup
          heading="Get email alerts for new releases"
          body="Leave your email and we will let you know about new Pokémon China releases like this one."
          source="blog-eevee-set-gift-box"
          doneText="You're on the list."
        />
      </BlogPostLayout>
    </>
  )
}
