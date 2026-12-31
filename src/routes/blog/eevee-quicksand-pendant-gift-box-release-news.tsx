import { BlogEmailSignup } from '~/components/blog/BlogEmailSignup'
import { Zh, zh } from '~/components/blog/Zh'
import { createFileRoute, Link } from '@tanstack/react-router'
import blogCssUrl from '~/styles/blog.css?url'
import { BLOG_POSTS, BLOG_SITE_URL, blogSeoDescription, blogSeoTitle, blogShareImage } from '~/data/blog-posts'
import { BlogPostLayout } from '~/components/blog/BlogPostLayout'
import { getBlogPostStatus } from '~/server/blog-status'
import { safeJsonLd } from '~/lib/gem-sets/head'
import { SITE_URL } from '~/lib/gem-sets/constants'

const post = BLOG_POSTS.find((p) => p.slug === 'eevee-quicksand-pendant-gift-box-release-news')!

const img = (name: string) => `${SITE_URL}/assets/blog/eevee-quicksand-pendant-${name}.webp`

// Pokémon China's contents list, in its order (pokemon.cn news page 19699,
// published May 25, 2026, covering four products released June 12, 2026).
const CONTENTS = [
  { item: "Terastal Gathering booster packs", qty: "2", note: "Set code CSV9.5C, 10 cards each" },
  { item: "Holo card", qty: "1", note: "Matches the pendant: Poké Ball pattern holo, or a Pokémon ex with a hidden pendant" },
  { item: "Quicksand card display pendant", qty: "1", note: "One of 18, packed at random: 9 regular, 9 hidden" },
]

// Pokémon China: hidden 10%; designs equal within each tier. Per-design shares are worked out from that.
const ODDS = [
  { tier: "Regular, with a Poké Ball pattern holo", designs: "9", share: "90%", each: "10%, or 1 in 10" },
  { tier: "Hidden, with a Pokémon ex holo", designs: "9", share: "10%", each: "about 1.1%, or 1 in 90" },
]

const TOC = [
  { id: "what-it-is", label: "What is the Quicksand Card Display Pendant Gift Box?" },
  { id: "contents", label: "What comes inside?" },
  { id: "pack", label: "The Terastal Gathering packs" },
  { id: "pendants", label: "The 18 pendants" },
  { id: "cards", label: "The holo cards" },
  { id: "odds", label: "Hidden pendant odds" },
  { id: "released-with", label: "What else came out the same day" },
  { id: "faq", label: "FAQ" },
]

const FAQ = [
  {
    q: "What is the Chinese Quicksand Card Display Pendant Gift Box?",
    a: "An official Simplified Chinese Pokémon TCG product from Pokémon China. Its Chinese name is 伊布“们”的流沙卡牌展示挂件礼盒. Each box holds two Terastal Gathering packs, one holo card and one random glitter sand card display pendant of Eevee or one of its eight evolutions.",
  },
  {
    q: "When was the pendant gift box released?",
    a: "June 12, 2026, in mainland China, the same day as Terastal Gathering.",
  },
  {
    q: "How many pendants are there?",
    a: "18: 9 regular pendants and 9 hidden pendants, one of each for Eevee and its eight evolutions. The hidden pendants show the Pokémon Terastallized.",
  },
  {
    q: "What are the odds of a hidden pendant?",
    a: "Pokémon China gives the hidden pendant rate as 10%, so about 1 box in 10. Any one hidden design is about 1 in 90. It is a rate for the whole print run, so one case of boxes can have more or fewer.",
  },
  {
    q: "Which holo card comes with the pendant?",
    a: "It matches the pendant. A regular pendant comes with a Poké Ball pattern holo of the same Pokémon, and a hidden pendant comes with that Pokémon’s Pokémon ex holo.",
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

export const Route = createFileRoute('/blog/eevee-quicksand-pendant-gift-box-release-news')({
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
  component: PostPendant,
})

function PostPendant() {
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
    name: "What comes in the Chinese Eevee and Friends Quicksand Card Display Pendant Gift Box",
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
        lede="Eevee, Umbreon, Sylveon and the rest of the Eevee family hang in glitter sand card frames: 18 pendants, one at random in every box with two Terastal Gathering packs and a holo card. Land one of the 9 hidden, Terastallized pendants, about 1 box in 10, and the holo card is that Pokémon's ex. Pokémon China released it on June 12, 2026."
        cta={{
          heading: 'Shop Terastal Gathering',
          body: "Each pendant box holds two Terastal Gathering packs. A full booster box holds 10.",
          links: [
            { to: '/products/$id', params: { id: 'pokemon-chinese-terastal-gathering-booster-box' }, label: 'Terastal Gathering booster box' },
            { to: '/products/$id', params: { id: 'pokemon-chinese-eevees-exclusive-premium-box' }, label: 'Eevee and Friends gift box', variant: 'ghost' },
            { to: '/sets/chinese/terastal-gathering-csv9-5', label: 'See the Terastal Gathering card list', variant: 'ghost' },
          ],
        }}
      >
        <h2 id="what-it-is">What is the Quicksand Card Display Pendant Gift Box?</h2>
        <p>
          It is an official Simplified Chinese Pokémon TCG product from Pokémon China, released on June 12, 2026. Its Chinese name is <Zh>伊布“们”的流沙卡牌展示挂件礼盒</Zh>, the Eevee and Friends Quicksand Card Display Pendant Gift Box.
        </p>
        <p>
          Each box holds two Terastal Gathering packs, one holo card and one pendant, a card display frame you can hang, packed at random from 18 designs. One side of the pendant shows Eevee or one of its evolutions, and a layer of glitter sand inside the acrylic moves when you tilt it.
        </p>

        <aside className="fact-box" aria-label="Eevee and Friends Quicksand Card Display Pendant Gift Box key facts">
          {/* Same box image as in the contents section below, where it is described, so this copy is decorative */}
          <img src={img('box')} alt="Eevee and Friends Quicksand Card Display Pendant Gift Box" loading="lazy" width={647} height={888} />
          <div>
            <p className="fact-box-title">Key facts</p>
            <dl>
              <dt>Product</dt>
              <dd>Eevee and Friends Quicksand Card Display Pendant Gift Box (<Zh>伊布“们”的流沙卡牌展示挂件礼盒</Zh>)</dd>
              <dt>Released</dt>
              <dd>June 12, 2026</dd>
              <dt>Packs</dt>
              <dd>2 Terastal Gathering packs, 10 cards each</dd>
              <dt>Pendant</dt>
              <dd>1 of 18: 9 regular, 9 hidden</dd>
              <dt>Holo card</dt>
              <dd>Matches the pendant: Poké Ball pattern holo, or a Pokémon ex with a hidden pendant</dd>
              <dt>Hidden odds</dt>
              <dd>10%</dd>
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
              Contents of the Eevee and Friends Quicksand Card Display Pendant Gift Box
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
          <img src={img('box')} alt="The Eevee and Friends Quicksand Card Display Pendant Gift Box, from Pokémon China's product image" loading="lazy" width={647} height={888} style={{ width: '100%', height: 'auto' }} />
          <figcaption>The Quicksand Card Display Pendant Gift Box, from Pokémon China’s product image. Pokémon China notes its images are design renders.</figcaption>
        </figure>

        <h2 id="pack">The Terastal Gathering packs</h2>
        <p>
          Every box has two Terastal Gathering packs. Terastal Gathering (<Zh>太晶盛聚</Zh>, set code CSV9.5C) released the same day. Its
          packs hold 10 cards, three or four of them holo. Our <Link to="/blog/terastal-gathering-release-news">Terastal Gathering release
          post</Link> covers the set, the <Link to="/blog/terastal-gathering-set-guide">set guide</Link> covers its rarities and chase
          cards, and the <Link to="/sets/chinese/terastal-gathering-csv9-5">card list</Link> has every card.
        </p>

        <h2 id="pendants">The 18 pendants</h2>
        <p>
          Each box has one pendant, packed at random. The 9 regular pendants, made in equal numbers, show Eevee and its eight evolutions, with glitter sand in the acrylic layer.
        </p>
        <figure style={{ margin: '28px auto', maxWidth: 820 }}>
          <img src={img('regular')} alt="The 9 regular quicksand pendants, front and back, from Pokémon China's product image" loading="lazy" width={1400} height={905} style={{ width: '100%', height: 'auto' }} />
          <figcaption>The 9 regular pendants, front and back.</figcaption>
        </figure>
        <p>
          The 9 hidden pendants, also made in equal numbers, show the Eevee family Terastallized, with crystal crowns on their heads.
        </p>
        <figure style={{ margin: '28px auto', maxWidth: 820 }}>
          <img src={img('hidden')} alt="The 9 hidden quicksand pendants, front and back, from Pokémon China's product image" loading="lazy" width={1400} height={905} style={{ width: '100%', height: 'auto' }} />
          <figcaption>The 9 hidden pendants, front and back.</figcaption>
        </figure>
        <h2 id="cards">The holo cards</h2>
        <p>
          The holo card in the box matches the pendant. A regular pendant comes with a Poké Ball pattern holo of the same Pokémon. A hidden pendant comes with that Pokémon’s Pokémon ex holo instead.
        </p>
        <figure style={{ margin: '28px auto', maxWidth: 700 }}>
          <img src={img('cards-regular')} alt="The Poké Ball pattern holo cards, from Pokémon China's product image" loading="lazy" width={1100} height={1537} style={{ width: '100%', height: 'auto' }} />
          <figcaption>The Poké Ball pattern holos that come with regular pendants.</figcaption>
        </figure>
        <figure style={{ margin: '28px auto', maxWidth: 700 }}>
          <img src={img('cards-ex')} alt="The Pokémon ex holo cards, from Pokémon China's product image" loading="lazy" width={1100} height={1537} style={{ width: '100%', height: 'auto' }} />
          <figcaption>The Pokémon ex holos that come with hidden pendants.</figcaption>
        </figure>

        <h2 id="odds">Hidden pendant odds</h2>
        <p>Pokémon China gives the hidden pendant rate as 10%, with the 9 regular designs equal and the 9 hidden designs equal. Worked out per box:</p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-odds" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-odds" className="sr-only">
              Eevee and Friends Quicksand Card Display Pendant Gift Box odds by tier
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
          Worked out from the printed 10% hidden rate. It describes the whole print run, so a case of boxes can have more or fewer hidden pendants.
        </p>
        <p>
          Over several boxes the hidden rate adds up quickly: about a 41% chance of at least one hidden pendant in 5 boxes and 65% in
          10. You cannot pick the Pokémon, so seeing all 9 regular pendants takes about 28 boxes on average, and all 9 hidden ones far
          more. If you want one Pokémon in particular, a single is the sure route.
        </p>

        <h2 id="released-with">What else came out the same day</h2>
        <p>These Eevee products, all with Terastal Gathering packs, came out on June 12, 2026, too:</p>
        <ul>
          <li>
            <strong>Eevee and Friends Coin Set.</strong> 1 Terastal Gathering pack, a holo card and one of 10 coins for each Pokémon. See our <Link to="/blog/eevee-coin-set-release-news">Eevee and Friends Coin Set post</Link>.
          </li>
          <li>
            <strong>Eevee and Friends Collection Goods Gift Box.</strong> 2 packs, a damage counter box and a metal magnet. See our <Link to="/blog/eevee-collection-gift-box-release-news">Eevee and Friends Collection Goods Gift Box post</Link>.
          </li>
          <li>
            <strong>Eevee and Friends Badge Set.</strong> 1 pack and one of 81 badges. See our <Link to="/blog/eevee-badge-set-release-news">Eevee and Friends Badge Set post</Link>.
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
          The display piece of the four: a hanging card frame with moving glitter sand, two packs and a holo card. A hidden pendant, about 1 box in 10, also upgrades the card to a Pokémon ex. Which Terastal Eevee would you hope for? Want to hear about the next Eevee release?{' '}
          <a href="#release-alerts">Get email alerts for new releases</a>.
        </p>
        <h2 id="release-alerts">New release alerts</h2>
        <BlogEmailSignup
          heading="Get email alerts for new releases"
          body="Leave your email and we will let you know about new Pokémon China releases like this one."
          source="blog-eevee-quicksand-pendant-gift-box"
          doneText="You're on the list."
        />
      </BlogPostLayout>
    </>
  )
}
