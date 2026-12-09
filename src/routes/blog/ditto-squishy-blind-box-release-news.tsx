import { Zh, zh } from '~/components/blog/Zh'
import { BuyStrip } from '~/components/blog/BlogShop'
import { createFileRoute, Link } from '@tanstack/react-router'
import blogCssUrl from '~/styles/blog.css?url'
import { BLOG_POSTS, BLOG_SITE_URL, blogSeoDescription, blogSeoTitle, blogShareImage } from '~/data/blog-posts'
import { BlogPostLayout } from '~/components/blog/BlogPostLayout'
import { getBlogPostStatus } from '~/server/blog-status'
import { safeJsonLd } from '~/lib/gem-sets/head'
import { SITE_URL } from '~/lib/gem-sets/constants'

const post = BLOG_POSTS.find((p) => p.slug === 'ditto-squishy-blind-box-release-news')!

const img = (name: string) => `${SITE_URL}/assets/blog/ditto-squishy-${name}-v1.webp`

// The five styles, with the names HOLLY BOX prints on its own product photos.
// Ordered with the classic Ditto smile first.
const STYLES = [
  { slug: 'hips', name: 'Hands on Hips', zh: '叉腰款', look: 'The classic Ditto smile, hands on its hips' },
  { slug: 'angry', name: 'Angry', zh: '生气款', look: 'Both arms up, a flat frown' },
  { slug: 'chew', name: 'Chew Chew', zh: '嚼嚼嚼款', look: 'A wobbly, chewing mouth' },
  { slug: 'snicker', name: 'Giggling', zh: '偷笑款', look: 'Hands over a wide pink grin' },
  { slug: 'sob', name: 'Boo-Hoo', zh: '呜呜呜款', look: 'Eyes squeezed shut, a pink pout' },
]

const TOC = [
  { id: 'what-it-is', label: 'What is the Ditto squishy blind box?' },
  { id: 'styles', label: 'All 5 Ditto squishies' },
  { id: 'in-each-box', label: 'What comes in each box?' },
  { id: 'secret', label: 'Is there a secret Ditto?' },
  { id: 'single-or-display', label: 'One box or a display box?' },
  { id: 'more-ditto', label: 'More Ditto from China' },
  { id: 'faq', label: 'FAQ' },
]

// Buying options side by side, kept to what the packaging and HOLLY BOX's
// product images show.
const OPTIONS = [
  { row: 'What you get', single: '1 hexagonal blind box', display: 'A display box of 5 blind boxes' },
  { row: 'Ditto inside', single: '1 plush Ditto', display: '5 plush Ditto' },
  { row: 'Which styles', single: 'Random', display: 'Random, one per box' },
  { row: 'Best for', single: 'A small gift, or trying your luck', display: 'The best shot at a full set of five' },
]

const FAQ = [
  {
    q: 'What is the Ditto squishy blind box?',
    a: 'A blind box of small plush Ditto made to be squeezed, from HOLLY BOX, an officially licensed Pokémon toy brand in China. The Chinese name is 百变怪款毛绒随心捏摆件盲盒, roughly "Ditto plush squeeze-as-you-like figure blind box". It carries the Pokémon 30th anniversary logo.',
  },
  {
    q: 'How many Ditto squishies are there?',
    a: 'Five: Hands on Hips (叉腰款), Angry (生气款), Chew Chew (嚼嚼嚼款), Giggling (偷笑款) and Boo-Hoo (呜呜呜款). Each has its own face and pose.',
  },
  {
    q: 'Is there a secret or hidden Ditto?',
    a: 'HOLLY BOX shows five styles and does not mention a secret one. The full lineup panel on the box shows the same five.',
  },
  {
    q: 'How many Ditto come in one blind box?',
    a: 'One. Each hexagonal box holds a single plush Ditto, and you do not know which until you open it.',
  },
  {
    q: 'Does a display box have all five?',
    a: 'A display box holds five blind boxes. HOLLY BOX has not said that a display box is guaranteed to hold one of each style, so treat it as five random boxes.',
  },
  {
    q: 'Does the face change when you squeeze it?',
    a: 'No. Each Ditto has its own embroidered face, so the five styles are five different moods. You can squish it as much as you like and it goes back to shape.',
  },
  {
    q: 'Is the HOLLY BOX Ditto squishy official?',
    a: 'Yes. It is sold by HOLLY BOX’s official store in China, and the box and product images carry the Pokémon logo, the 30th anniversary logo and the Pokémon copyright line. Each Ditto also has a sewn-in Pokémon tag.',
  },
  {
    q: 'Is this the same as Funism’s Happy Ditto?',
    a: 'No. Funism’s Happy Ditto is a set of 12 small plastic figures of Ditto copying other Pokémon, three to a plastic Ditto. The HOLLY BOX line is soft plush Ditto, one per box, with no transformations.',
  },
]

export const Route = createFileRoute('/blog/ditto-squishy-blind-box-release-news')({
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
  component: DittoSquishyReleasePost,
})

function DittoSquishyReleasePost() {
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
  const lineupJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'All 5 HOLLY BOX Ditto squishy styles',
    numberOfItems: STYLES.length,
    itemListElement: STYLES.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: `${s.name} Ditto`, image: img(s.slug) })),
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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(lineupJsonLd) }} />
      <BlogPostLayout
        updated={status.liveAt}
        wide
        post={post}
        lede="Five squishy plush Ditto, each pulling a different face, from Angry Ditto with its arms in the air to Chew Chew Ditto mid-bite. HOLLY BOX sells them as a Pokémon 30th anniversary blind box, one random Ditto to a box."
        cta={{
          heading: 'Looking for Ditto blind boxes?',
          body: 'This HOLLY BOX line is not in our shop. Funism’s Happy Ditto is, along with our other blind boxes.',
          links: [
            { to: '/products/$id', params: { id: 'pokemon-chinese-funism-ditto-palmsize-wonders-blind-box' }, label: 'See Funism Happy Ditto' },
            { to: '/shop', search: { subcategory: 'Blind Box' }, label: 'Browse blind boxes', variant: 'ghost' },
            { to: '/new-and-upcoming', label: 'New and upcoming', variant: 'ghost' },
          ],
        }}
      >
        <h2 id="what-it-is">What is the Ditto squishy blind box?</h2>
        <p>
          It is a blind box of small plush Ditto made for squeezing, from HOLLY BOX, an officially licensed Pokémon toy brand in China.
          The Chinese name is <Zh>百变怪款毛绒随心捏摆件盲盒</Zh>: a Ditto plush you can squeeze however you like (<Zh>随心捏</Zh>),
          sized to sit on a desk (<Zh>摆件</Zh>). It is on sale now at HOLLY BOX’s official store in China.
        </p>
        <p>
          There are five styles. All of them are the same lavender blob, but each one has its own embroidered face and its own pose,
          so you are really collecting Ditto’s moods. The box, the product photos and the sewn-in tag all carry the Pokémon logo, and
          the promotion carries the Pokémon 30th anniversary “Since 1996” logo too.
        </p>

        <aside className="fact-box" aria-label="Ditto squishy key facts">
          <img src={img('group')} alt="All five HOLLY BOX Ditto squishy plush styles together on a stack of boxes" loading="lazy" width={800} height={800} />
          <div>
            <p className="fact-box-title">Key facts</p>
            <dl>
              <dt>Product</dt>
              <dd>
                Ditto plush squishy figure blind box (<Zh>百变怪款毛绒随心捏摆件盲盒</Zh>)
              </dd>
              <dt>Maker</dt>
              <dd>HOLLY BOX, officially licensed</dd>
              <dt>Branding</dt>
              <dd>Pokémon 30th anniversary</dd>
              <dt>Status</dt>
              <dd>On sale now in China</dd>
              <dt>Type</dt>
              <dd>Plush blind box, made to squeeze</dd>
              <dt>Styles</dt>
              <dd>5, no secret shown by HOLLY BOX</dd>
              <dt>Per box</dt>
              <dd>1 random plush Ditto</dd>
              <dt>Display box</dt>
              <dd>5 blind boxes</dd>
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

        <h2 id="styles">All 5 Ditto squishies</h2>
        <p>
          HOLLY BOX names each style on its own product photos. In English they are {STYLES.slice(0, -1).map((s) => s.name).join(', ')} and{' '}
          {STYLES[STYLES.length - 1].name}. Hands on Hips is the one with Ditto’s classic dot eyes and long smile, the face most people
          picture. Angry is the easiest to spot on a shelf, since it is the only one with both arms in the air.
        </p>
        <ul className="card-grid cols-3">
          {STYLES.map((s) => (
            <li key={s.slug}>
              <figure>
                <img src={img(s.slug)} alt={`HOLLY BOX Ditto squishy: ${s.name} Ditto (${s.zh})`} loading="lazy" width={800} height={800} style={{ aspectRatio: '1 / 1' }} />
                <figcaption>
                  <strong>
                    {s.name} <Zh>{s.zh}</Zh>
                  </strong>
                  {s.look}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <div className="table-scroll" role="group" aria-labelledby="tbl-styles" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-styles" className="sr-only">
              The five HOLLY BOX Ditto squishy styles with their Chinese names
            </caption>
            <thead>
              <tr>
                <th scope="col">Style</th>
                <th scope="col">Chinese name</th>
                <th scope="col">Face and pose</th>
              </tr>
            </thead>
            <tbody>
              {STYLES.map((s) => (
                <tr key={s.slug}>
                  <th scope="row">{s.name}</th>
                  <td>
                    <Zh>{s.zh}</Zh>
                  </td>
                  <td>{s.look}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 id="in-each-box">What comes in each box?</h2>
        <p>
          One plush Ditto. The box is a six-sided carton printed with a big Ditto, its Chinese name <Zh>百变怪</Zh> and its Pokédex
          number, No. 0132. One side panel shows the full lineup (<Zh>全款展示</Zh>), another sells the soft plush feel. You do not
          know which Ditto you have until you open it.
        </p>
        <p>
          The Ditto itself is plush all over, with a Pokémon tag sewn into one side. It is made to be squished: HOLLY BOX sells it as a
          squeeze toy for stress relief as much as a desk ornament.
        </p>
        <figure style={{ margin: '28px auto', maxWidth: 360 }}>
          <img
            src={img('box')}
            alt="The hexagonal HOLLY BOX Ditto squishy blind box, printed with Ditto and Pokédex No. 0132"
            loading="lazy"
            width={678}
            height={857}
            style={{ width: '100%', height: 'auto' }}
          />
        </figure>

        <BuyStrip />

        <h2 id="secret">Is there a secret Ditto?</h2>
        <p>
          Not that HOLLY BOX shows. Its promotion pictures five styles and does not mention a secret or hidden one, and the lineup
          panel on the box shows the same five. Compared with blind box lines that hide a rare chase figure, that makes this one simple:
          five boxes with no repeats would finish it. The chase is just the face you like best.
        </p>

        <h2 id="single-or-display">One box or a display box?</h2>
        <p>
          HOLLY BOX also sells a whole display box (<Zh>端盒</Zh>), which holds five blind boxes. Five boxes and five styles is a neat
          match, but HOLLY BOX has not said that a display box holds one of each, so do not count on it. Treat it as five random boxes.
        </p>
        <ul className="card-grid cols-2">
          <li>
            <figure>
              <img src={img('box')} alt="One HOLLY BOX Ditto squishy blind box" loading="lazy" width={678} height={857} style={{ aspectRatio: '678 / 857', objectFit: 'contain' }} />
              <figcaption>
                <strong>One blind box</strong>1 random Ditto
              </figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img src={img('display')} alt="The HOLLY BOX Ditto squishy display box holding five blind boxes" loading="lazy" width={581} height={448} style={{ aspectRatio: '581 / 448', objectFit: 'contain' }} />
              <figcaption>
                <strong>Display box</strong>5 blind boxes
              </figcaption>
            </figure>
          </li>
        </ul>
        <div className="table-scroll" role="group" aria-labelledby="tbl-options" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-options" className="sr-only">
              One Ditto squishy blind box compared with a display box
            </caption>
            <thead>
              <tr>
                <td />
                <th scope="col">One box</th>
                <th scope="col">Display box</th>
              </tr>
            </thead>
            <tbody>
              {OPTIONS.map((o) => (
                <tr key={o.row}>
                  <th scope="row">{o.row}</th>
                  <td>{o.single}</td>
                  <td>{o.display}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 id="more-ditto">More Ditto from China</h2>
        <p>
          Ditto has had a busy year in China. Funism’s Happy Ditto went the other way from this line: 12 small plastic
          figures of Ditto copying other Pokémon, from Pikachu to Gengar, three to a plastic Ditto. Our{' '}
          <Link to="/blog/funism-ditto-palm-size-wonders-release-news">Happy Ditto post</Link> covers all 12 and what a sealed case holds.
        </p>
        <p>
          If plush is your thing, the{' '}
          <Link to="/blog/pikachu-30th-plush-keychain-release-news">30th anniversary Pikachu plush keychains</Link> come in 30 styles, and
          the <Link to="/blog/nuzzle-cheeks-plush-card-display-release-news">Nuzzle Cheeks plush blind box</Link> pairs plush with
          cards.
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
          Ditto is a blob with a face, and a soft plush blob you can squish is about as true to the Pokémon as merch gets. Five moods,
          no secret to chase, and a box small enough to finish without a fight. Boo-Hoo Ditto is our favorite.
        </p>
      </BlogPostLayout>
    </>
  )
}
