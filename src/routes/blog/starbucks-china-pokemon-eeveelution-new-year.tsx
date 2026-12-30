import { Zh } from '~/components/blog/Zh'
import { BlogEmailSignup } from '~/components/blog/BlogEmailSignup'
import { createFileRoute, Link } from '@tanstack/react-router'
import blogCssUrl from '~/styles/blog.css?url'
import { BLOG_POSTS, BLOG_SITE_URL, blogSeoDescription, blogSeoTitle, blogShareImage } from '~/data/blog-posts'
import { BlogPostLayout } from '~/components/blog/BlogPostLayout'
import { getBlogPostStatus } from '~/server/blog-status'
import { safeJsonLd } from '~/lib/gem-sets/head'
import { SITE_URL } from '~/lib/gem-sets/constants'

const post = BLOG_POSTS.find((p) => p.slug === 'starbucks-china-pokemon-eeveelution-new-year')!

// Content last updated.
const UPDATED = '2026-12-29T12:00:00.000Z'

/*
 * Research only, never named in the post:
 * - Owner, 2026-12-30: the cards are a Starbucks Reserve China (星巴克臻选) promo. Not found online yet.
 * - The owner's photos of the boxed notebook and of the packs (front and two backs). Everything stated about the
 *   products is the text printed on them, plus the owner's word that the box holds a notebook. No official Starbucks
 *   China or Pokémon China announcement was found as of 2026-12-29: release date, card count and how to get them are
 *   left out on purpose. Add them when Starbucks China publishes them.
 * - Pack photos come from a small source (about 300 px wide); swap in sharper ones when we have them.
 */

const SB = (file: string) => `${SITE_URL}/assets/blog/starbucks-china/${file}.webp`

const GLANCE = [
  { num: '9', label: 'Eevee and all eight evolutions' },
  { num: '2', label: 'Tasting cards seen so far' },
  { num: '1', label: 'Boxed Eevee notebook' },
]

const EEVEE_FAMILY: { en: string; zh: string }[] = [
  { en: 'Eevee', zh: '伊布' },
  { en: 'Vaporeon', zh: '水伊布' },
  { en: 'Jolteon', zh: '雷伊布' },
  { en: 'Flareon', zh: '火伊布' },
  { en: 'Espeon', zh: '太阳伊布' },
  { en: 'Umbreon', zh: '月亮伊布' },
  { en: 'Leafeon', zh: '叶伊布' },
  { en: 'Glaceon', zh: '冰伊布' },
  { en: 'Sylveon', zh: '仙子伊布' },
]

function Photo({ src, w, h, alt, caption, max = 560 }: { src: string; w: number; h: number; alt: string; caption: string; max?: number }) {
  return (
    <figure style={{ margin: '24px auto 30px', maxWidth: max, textAlign: 'center' }}>
      <img src={src} alt={alt} loading="lazy" width={w} height={h} style={{ display: 'block', width: '100%', height: 'auto', borderRadius: 10 }} />
      <figcaption className="table-note" style={{ marginTop: 8 }}>
        {caption}
      </figcaption>
    </figure>
  )
}

function PhotoPair({ items }: { items: { src: string; w: number; h: number; alt: string; caption: string }[] }) {
  return (
    <div style={{ display: 'flex', gap: 20, justifyContent: 'center', alignItems: 'flex-start', flexWrap: 'wrap', margin: '24px auto 30px' }}>
      {items.map((i) => (
        <figure key={i.src} style={{ margin: 0, flex: '1 1 260px', maxWidth: 340, textAlign: 'center' }}>
          <img src={i.src} alt={i.alt} loading="lazy" width={i.w} height={i.h} style={{ display: 'block', width: '100%', height: 'auto', borderRadius: 10 }} />
          <figcaption className="table-note" style={{ marginTop: 8 }}>
            {i.caption}
          </figcaption>
        </figure>
      ))}
    </div>
  )
}

const FAQ = [
  {
    q: 'What are the Starbucks China Eeveelution cards?',
    a: 'Tasting cards (品鉴卡) from Starbucks Reserve China (星巴克臻选), part of Starbucks China and Pokémon’s New Year wave. The packs show Eevee and all eight of its evolutions, and each pack names a coffee style, such as classic pour-over (经典手冲) or espresso (意式浓缩).',
  },
  {
    q: 'Which Pokémon are in the Starbucks China New Year wave?',
    a: 'Eevee and all eight Eeveelutions: Vaporeon, Jolteon, Flareon, Espeon, Umbreon, Leafeon, Glaceon and Sylveon.',
  },
  {
    q: 'Is there an Eevee notebook?',
    a: 'Yes. The wave includes a boxed Eevee notebook. The box carries the line 遇见无限可能 开启全新篇章, “meet endless possibilities, start a new chapter”.',
  },
  {
    q: 'Is this part of the December Starbucks China Pokémon collab?',
    a: 'It follows it. The December collab brought 11 lenticular cards, Pokémon mugs and tumblers, bags, a calendar and magnets. This New Year wave turns to Eevee and its evolutions.',
  },
]

export const Route = createFileRoute('/blog/starbucks-china-pokemon-eeveelution-new-year')({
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
      { property: 'article:modified_time', content: UPDATED.slice(0, 10) },
      { property: 'og:type', content: 'article' },
      { property: 'og:url', content: `${BLOG_SITE_URL}${post.path}` },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    links: [
      { rel: 'stylesheet', href: blogCssUrl },
      { rel: 'canonical', href: `${BLOG_SITE_URL}${post.path}` },
    ],
  }),
  component: StarbucksEeveelutionPost,
})

function StarbucksEeveelutionPost() {
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: UPDATED.slice(0, 10),
    image: [post.heroImage],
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
        updated={UPDATED}
        wide
        post={post}
        lede="Starbucks China and Pokémon follow their December collab with a New Year wave built around Eevee and all eight of its evolutions: Eeveelution tasting cards from Starbucks Reserve in gold packs, and a boxed Eevee notebook. It is a mainland China release."
        cta={{
          heading: 'Starbucks China Pokémon at EBI Collectibles',
          body: 'We carry pieces from Starbucks China’s Pokémon collab, a range Starbucks released only in mainland China.',
          links: [
            { to: '/products/$id', params: { id: 'pokemon-chinese-starbucks-eevee-straw-tumbler' }, label: 'Shop the Eevee tumbler' },
            { to: '/products/$id', params: { id: 'pokemon-chinese-starbucks-lenticular-cards' }, label: 'Shop the Starbucks cards', variant: 'ghost' },
          ],
        }}
      >
        <p>
          <strong>CHINA, December 29, 2026:</strong> Starbucks China and Pokémon (<Zh>星巴克 x 宝可梦</Zh>) have a new wave for the New
          Year, and this time it is all about Eevee. The packs and the box show Eevee with Vaporeon, Jolteon, Flareon, Espeon, Umbreon,
          Leafeon, Glaceon and Sylveon. The two pieces are Eeveelution tasting cards from Starbucks Reserve (<Zh>星巴克臻选</Zh>), Starbucks’ premium coffee line, and an Eevee notebook.
        </p>
        <p>
          <strong>
            Want to hear about the next Pokémon China release? <a href="#release-alerts">Get email alerts for new releases</a>.
          </strong>
        </p>

        <ul className="stat-row gold-glance" aria-label="The Starbucks China Eeveelution New Year wave at a glance">
          {GLANCE.map((g) => (
            <li key={g.label} className="stat">
              <div className="stat-num">{g.num}</div>
              <div className="stat-label">{g.label}</div>
            </li>
          ))}
        </ul>

        <h2 id="cards">The Eeveelution tasting cards</h2>
        <p>
          The cards come in gold foil packs. The front shows all nine Pokémon around the line <Zh>遇见新年无限可能</Zh>, &ldquo;meet the New
          Year’s endless possibilities&rdquo;, with the Starbucks and Pokémon logos.
        </p>
        <Photo
          src={SB('eevee-pack-front-v1')}
          w={300}
          h={452}
          max={300}
          alt="The front of a Starbucks China Eeveelution card pack, with the Starbucks and Pokémon logos"
          caption="The pack front."
        />
        <p>
          The back reads <Zh>伙伴集结!! 解锁无限风味</Zh>, &ldquo;partners, assemble! Unlock endless flavours&rdquo;, and names the card
          inside. Each one is a Starbucks Reserve tasting card (<Zh>品鉴卡</Zh>) for a coffee style. The two we have seen are classic pour-over
          (<Zh>经典手冲</Zh>) and espresso (<Zh>意式浓缩</Zh>).
        </p>
        <PhotoPair
          items={[
            { src: SB('eevee-pack-back-pour-over-v1'), w: 300, h: 440, alt: 'The back of a Starbucks China Eeveelution pack labelled classic pour-over tasting card', caption: 'Classic pour-over tasting card.' },
            { src: SB('eevee-pack-back-espresso-v1'), w: 310, h: 460, alt: 'The back of a Starbucks China Eeveelution pack labelled espresso tasting card', caption: 'Espresso tasting card.' },
          ]}
        />

        <h2 id="notebook">The Eevee notebook</h2>
        <p>
          The second piece is a boxed Eevee notebook. The box front shows the whole Eevee family under the line{' '}
          <Zh>遇见无限可能 开启全新篇章</Zh>, &ldquo;meet endless possibilities, start a new chapter&rdquo;.
        </p>
        <Photo
          src={SB('eevee-notebook-box-v1')}
          w={745}
          h={890}
          max={480}
          alt="The Starbucks China Pokémon Eevee notebook in its box"
          caption="The Eevee notebook in its box."
        />

        <h2 id="pokemon">All nine Pokémon</h2>
        <div className="table-scroll" role="group" aria-labelledby="tbl-eevee" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-eevee" className="sr-only">
              Eevee and its evolutions in English and Chinese
            </caption>
            <thead>
              <tr>
                <th scope="col">Pokémon</th>
                <th scope="col">Chinese name</th>
              </tr>
            </thead>
            <tbody>
              {EEVEE_FAMILY.map((p) => (
                <tr key={p.en}>
                  <td>{p.en}</td>
                  <td>
                    <Zh>{p.zh}</Zh>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 id="december-collab">After the December collab</h2>
        <p>
          The New Year wave follows Starbucks China’s December Pokémon collab, which gave away 11 lenticular cards with drinks. Every
          design is in our <Link to="/blog/starbucks-china-pokemon-lenticular-cards">Starbucks China lenticular cards post</Link>.
        </p>

        <h2 id="release-alerts">New release alerts</h2>
        <BlogEmailSignup
          heading="Get email alerts for new releases"
          body="Leave your email and we will let you know about new Pokémon China releases like this one."
          source="blog-starbucks-china-pokemon-eeveelution-new-year"
          doneText="You're on the list."
        />

        <h2 id="faq">FAQ</h2>
        <div className="faq">
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </BlogPostLayout>
    </>
  )
}
