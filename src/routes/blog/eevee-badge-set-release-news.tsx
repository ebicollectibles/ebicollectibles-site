import { BlogEmailSignup } from '~/components/blog/BlogEmailSignup'
import { Zh, zh } from '~/components/blog/Zh'
import { createFileRoute, Link } from '@tanstack/react-router'
import blogCssUrl from '~/styles/blog.css?url'
import { BLOG_POSTS, BLOG_SITE_URL, blogSeoDescription, blogSeoTitle, blogShareImage } from '~/data/blog-posts'
import { BlogPostLayout } from '~/components/blog/BlogPostLayout'
import { getBlogPostStatus } from '~/server/blog-status'
import { safeJsonLd } from '~/lib/gem-sets/head'
import { SITE_URL } from '~/lib/gem-sets/constants'

const post = BLOG_POSTS.find((p) => p.slug === 'eevee-badge-set-release-news')!

const img = (name: string) => `${SITE_URL}/assets/blog/eevee-badge-set-${name}.webp`

// Pokémon China's contents list, in its order (pokemon.cn news page 19699,
// published May 25, 2026, covering four products released June 12, 2026).
const CONTENTS = [
  { item: "Terastal Gathering booster pack", qty: "1", note: "Set code CSV9.5C, 10 cards" },
  { item: "Eevee and Friends badge", qty: "1", note: "One of 81, packed at random: 72 regular, 9 hidden" },
]

// Pokémon China: hidden 1%; regular designs equal, hidden designs equal. Per-design shares are worked out from that.
const ODDS = [
  { tier: "Regular", designs: "72", share: "99%", each: "about 1.4%, or about 1 in 73" },
  { tier: "Hidden", designs: "9", share: "1%", each: "about 0.11%, or 1 in 900" },
]

const TOC = [
  { id: "what-it-is", label: "What is the Eevee and Friends Badge Set?" },
  { id: "contents", label: "What comes inside?" },
  { id: "pack", label: "The Terastal Gathering pack" },
  { id: "badges", label: "The 81 badges" },
  { id: "odds", label: "Hidden badge odds" },
  { id: "complete", label: "How many sets to finish the badges" },
  { id: "released-with", label: "What else came out the same day" },
  { id: "faq", label: "FAQ" },
]

const FAQ = [
  {
    q: "What is the Chinese Eevee and Friends Badge Set?",
    a: "An official Simplified Chinese Pokémon TCG product from Pokémon China. Its Chinese name is 伊布“们”的徽章套装. Each set holds one Terastal Gathering pack and one random badge of Eevee or one of its eight evolutions.",
  },
  {
    q: "When was the Badge Set released?",
    a: "June 12, 2026, in mainland China, the same day as Terastal Gathering.",
  },
  {
    q: "How many badges are there to collect?",
    a: "81: 72 regular badges, eight for each of the nine Pokémon, and 9 hidden badges, one for each. Every set has one badge, packed at random.",
  },
  {
    q: "What are the odds of a hidden badge?",
    a: "Pokémon China gives the hidden badge rate as 1%, so about 1 set in 100 has a hidden badge, and any one hidden design is about 1 in 900. It is a rate for the whole print run, so one case of sets can have more or fewer.",
  },
  {
    q: "Can I choose which Pokémon I get?",
    a: "No. Unlike the Coin Set and the Collection Goods Gift Box, the Badge Set has one version and the badge is random across all 81 designs.",
  },
  {
    q: "Which pack is in the Badge Set?",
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

export const Route = createFileRoute('/blog/eevee-badge-set-release-news')({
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
  component: PostBadge,
})

function PostBadge() {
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
    name: "What comes in the Chinese Eevee and Friends Badge Set",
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
        lede="81 badges of Eevee, Umbreon, Sylveon and the rest of the family, 9 of them hidden, and one comes in every set with a Terastal Gathering pack. Pokémon China released the badge set on June 12, 2026; here are all the designs and the official 1% hidden rate."
        cta={{
          heading: 'Shop Terastal Gathering',
          body: "Each badge set holds one Terastal Gathering pack. A full booster box holds 10.",
          links: [
            { to: '/products/$id', params: { id: 'pokemon-chinese-terastal-gathering-booster-box' }, label: 'Terastal Gathering booster box' },
            { to: '/products/$id', params: { id: 'pokemon-chinese-eevees-exclusive-premium-box' }, label: 'Eevee and Friends gift box', variant: 'ghost' },
            { to: '/sets/chinese/terastal-gathering-csv9-5', label: 'See the Terastal Gathering card list', variant: 'ghost' },
          ],
        }}
      >
        <h2 id="what-it-is">What is the Eevee and Friends Badge Set?</h2>
        <p>
          It is an official Simplified Chinese Pokémon TCG product from Pokémon China, released on June 12, 2026. Its Chinese name is <Zh>伊布“们”的徽章套装</Zh>, the Eevee and Friends Badge Set.
        </p>
        <p>
          Each set holds one Terastal Gathering pack and one badge, packed at random from 81 designs of Eevee and its eight evolutions: 72 regular and 9 hidden. Unlike the coin set and the collection goods box, there is only one version, so the Pokémon on your badge is random too.
        </p>

        <aside className="fact-box" aria-label="Eevee and Friends Badge Set key facts">
          {/* Same box image as in the contents section below, where it is described, so this copy is decorative */}
          <img src={img('box')} alt="Eevee and Friends Badge Set" loading="lazy" width={604} height={1280} />
          <div>
            <p className="fact-box-title">Key facts</p>
            <dl>
              <dt>Product</dt>
              <dd>Eevee and Friends Badge Set (<Zh>伊布“们”的徽章套装</Zh>)</dd>
              <dt>Released</dt>
              <dd>June 12, 2026</dd>
              <dt>Pack</dt>
              <dd>1 Terastal Gathering pack, 10 cards</dd>
              <dt>Badge</dt>
              <dd>1 of 81: 72 regular, 9 hidden</dd>
              <dt>Hidden odds</dt>
              <dd>1%</dd>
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
        <p>Two items, going by Pokémon China’s own contents list:</p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-contents" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-contents" className="sr-only">
              Contents of the Eevee and Friends Badge Set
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
          <img src={img('box')} alt="The Eevee and Friends Badge Set, from Pokémon China's product image" loading="lazy" width={604} height={1280} style={{ width: '100%', height: 'auto' }} />
          <figcaption>The Eevee and Friends Badge Set, from Pokémon China’s product image. Pokémon China notes its images are design renders.</figcaption>
        </figure>

        <h2 id="pack">The Terastal Gathering pack</h2>
        <p>
          Every set has one Terastal Gathering pack. Terastal Gathering (<Zh>太晶盛聚</Zh>, set code CSV9.5C) released the same day. Its
          packs hold 10 cards, three or four of them holo. Our <Link to="/blog/terastal-gathering-release-news">Terastal Gathering release
          post</Link> covers the set, the <Link to="/blog/terastal-gathering-set-guide">set guide</Link> covers its rarities and chase
          cards, and the <Link to="/sets/chinese/terastal-gathering-csv9-5">card list</Link> has every card.
        </p>

        <h2 id="badges">The 81 badges</h2>
        <p>
          Every set has one badge, packed at random. Pokémon China says the 72 regular badges are made in equal numbers and each shows the Eevee family in a different moment, some asleep, some running, some tilting their heads. There are eight for each of the nine Pokémon.
        </p>
        <figure style={{ margin: '28px auto', maxWidth: 820 }}>
          <img src={img('badges')} alt="The 72 regular Eevee and Friends badges, from Pokémon China's product image" loading="lazy" width={1400} height={1577} style={{ width: '100%', height: 'auto' }} />
          <figcaption>The 72 regular badges.</figcaption>
        </figure>
        <p>
          The 9 hidden badges, also made in equal numbers, are one for each Pokémon.
        </p>
        <figure style={{ margin: '28px auto', maxWidth: 820 }}>
          <img src={img('hidden')} alt="The 9 hidden Eevee and Friends badges, from Pokémon China's product image" loading="lazy" width={1400} height={147} style={{ width: '100%', height: 'auto' }} />
          <figcaption>The 9 hidden badges.</figcaption>
        </figure>

        <h2 id="odds">Hidden badge odds</h2>
        <p>Pokémon China gives the hidden badge rate as 1%, with the 72 regular designs equal and the 9 hidden designs equal. Worked out per set:</p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-odds" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-odds" className="sr-only">
              Eevee and Friends Badge Set odds by tier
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
          Worked out from the printed 1% hidden rate, read as the chance of any hidden badge. It describes the whole print run, so a case of sets can have more or fewer hidden badges.
        </p>

        <h2 id="complete">How many sets to finish the badges</h2>
        <p>
          With 72 regular designs printed in equal numbers and no way to pick your Pokémon, finishing the regular badges takes about
          354 sets on average, worked out from the printed rate. The first badges come quickly and the last few take the longest. A
          hidden badge turns up about once in every 100 sets, and all 9 hidden badges would take thousands, so trade or buy singles for
          those.
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-sets" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-sets" className="sr-only">
              Chance of at least one hidden badge by number of Eevee and Friends Badge Sets opened
            </caption>
            <thead>
              <tr>
                <th scope="col">Sets opened</th>
                <th scope="col">At least one hidden badge</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">1</th>
                <td>1%</td>
              </tr>
              <tr>
                <th scope="row">10</th>
                <td>about 10%</td>
              </tr>
              <tr>
                <th scope="row">50</th>
                <td>about 39%</td>
              </tr>
              <tr>
                <th scope="row">100</th>
                <td>about 63%</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="table-note">
          Both figures use the printed 1% rate and assume each design is printed equally, as Pokémon China says.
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
          The big collecting job of the four: 72 regular badges and 9 hidden, with no way to pick your Pokémon. One set is a pack and a surprise badge; a full run of the 72 regular badges takes about 354 sets on average. Which Eevee badge would you keep? Want to hear about the
          next Eevee release? <a href="#release-alerts">Get email alerts for new releases</a>.
        </p>
        <h2 id="release-alerts">New release alerts</h2>
        <BlogEmailSignup
          heading="Get email alerts for new releases"
          body="Leave your email and we will let you know about new Pokémon China releases like this one."
          source="blog-eevee-badge-set"
          doneText="You're on the list."
        />
      </BlogPostLayout>
    </>
  )
}
