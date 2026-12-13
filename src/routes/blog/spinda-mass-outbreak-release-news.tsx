import { Zh, zh } from '~/components/blog/Zh'
import { BuyStrip } from '~/components/blog/BlogShop'
import { createFileRoute, Link } from '@tanstack/react-router'
import blogCssUrl from '~/styles/blog.css?url'
import { BLOG_POSTS, BLOG_SITE_URL, blogSeoDescription, blogSeoTitle, blogShareImage } from '~/data/blog-posts'
import { BlogPostLayout } from '~/components/blog/BlogPostLayout'
import { getBlogPostStatus } from '~/server/blog-status'
import { safeJsonLd } from '~/lib/gem-sets/head'
import { SITE_URL } from '~/lib/gem-sets/constants'

const post = BLOG_POSTS.find((p) => p.slug === 'spinda-mass-outbreak-release-news')!

const img = (name: string) => `${SITE_URL}/assets/blog/spinda-mass-outbreak-${name}-v1.webp`

// Sources (research only, never named in the post):
// - Pokémon China's official Weibo (Pokemon宝可梦, uid 6305628151, linked from pokemon.cn), weekly new products post of
//   2026-12-09 16:00: release 2026-12-11 10:00, the series name, where it is sold, limits and stock per store, the
//   Spinda scene photo and the products card (lineup panel).
// - Pokémon Center China's poster for the blind box (owner-supplied photo, not shown): its text only
//   (毛绒挂件冰箱贴盲盒; 内含磁铁，能磁吸，也能当挂件，两种用法).
// - pokemon.cn/play/pokedex/0327 (spot patterns), pokemon.cn/tcg/campaign/21816.html (Chengdu dojo).

// What Pokémon China's own images show, item by item. No counts beyond what is pictured.
const LINEUP = [
  { item: 'Large plush', shown: '1 on the products card', look: 'Big round head, the classic swirl eyes and a wide smile' },
  { item: 'Medium plush', shown: '2 on the products card', look: 'Different spots on each, one with an open mouth, one smiling' },
  { item: 'Plush charms on ball chains', shown: '4 on the products card', look: 'Small Spinda on red ball chains, every one spotted differently' },
  { item: 'Small Spinda with a loop', shown: 'In the official scene photo', look: 'A hanging loop on the head, spread around the scene' },
  { item: 'Green-spotted Spinda', shown: 'In the official scene photo', look: 'Green swirls in place of red, with a green bow' },
  { item: 'Plush charm fridge magnet blind box', shown: 'On Pokémon Center China’s poster', look: 'A magnet inside, so it sticks to a fridge or hangs as a charm' },
]

const TOC = [
  { id: 'what-it-is', label: 'What is Spinda Mass Outbreak?' },
  { id: 'lineup', label: 'The Spinda lineup' },
  { id: 'blind-box', label: 'The fridge magnet blind box' },
  { id: 'green-spinda', label: 'Is the green Spinda a shiny?' },
  { id: 'where-to-buy', label: 'Where it is sold' },
  { id: 'more-spinda', label: 'More Spinda from Pokémon China' },
  { id: 'faq', label: 'FAQ' },
]

// The three sales channels named in Pokémon China's post, in its order.
const CHANNELS = [
  { name: 'Official flagship store', zh: '宝可梦官方旗舰店', what: 'Pokémon’s official online store in China' },
  { name: 'Official card dojos', zh: '宝可梦官方卡牌道馆', what: 'Pokémon China’s own card and merch stores' },
  { name: 'Official pop-up stores', zh: '宝可梦官方快闪店&慢闪店', what: 'Short and longer-running official pop-ups' },
]

const FAQ = [
  {
    q: 'What is Spinda Mass Outbreak?',
    a: 'A Pokémon Center China merch series built around Spinda. The Chinese name is 晃晃斑大量出现, "Spinda Mass Outbreak", after the mass outbreaks of one Pokémon in the games. Pokémon China describes it as Spinda with different spot patterns. It includes plush, plush charms and a plush charm fridge magnet blind box.',
  },
  {
    q: 'When did the Spinda Mass Outbreak series come out?',
    a: 'December 11, 2026, at 10:00 China time. Pokémon China announced it on its official Weibo on December 9.',
  },
  {
    q: 'Where is Spinda Mass Outbreak sold?',
    a: 'At Pokémon’s official flagship store (宝可梦官方旗舰店), the official card dojos (宝可梦官方卡牌道馆) and the official pop-up stores (宝可梦官方快闪店&慢闪店) in China. Pokémon China says purchase limits, how items are sold and stock depend on each store.',
  },
  {
    q: 'What is the Spinda fridge magnet blind box?',
    a: 'Pokémon Center China’s poster calls it a plush charm fridge magnet blind box (毛绒挂件冰箱贴盲盒). Its text says there is a magnet inside, so the plush can stick to a fridge or be hung as a charm: two ways to use it.',
  },
  {
    q: 'Is the green Spinda a shiny or a secret?',
    a: 'Pokémon Center China has not said. The green-spotted Spinda with a green bow appears in the official photo, but no official post calls it shiny or secret, and no odds have been published.',
  },
  {
    q: 'How many Spinda designs are there?',
    a: 'Pokémon Center China has not given a number. Its products card shows one large plush, two medium plush and four plush charms, each with different spots, and its scene photo shows more small Spinda, including the green one.',
  },
  {
    q: 'Why does every Spinda look different?',
    a: 'That is Spinda’s whole thing. Pokémon China’s official Pokédex says every Spinda’s spot pattern is different (每一只身上的斑点花纹都不同), and the series leans into it with a different pattern on each plush.',
  },
  {
    q: 'Is the Spinda Mass Outbreak series official?',
    a: 'Yes. It is a Pokémon Center China series, announced by Pokémon China’s official Weibo, and the images carry the Pokémon logo, the Pokémon Center logo and the Pokémon copyright line.',
  },
]

export const Route = createFileRoute('/blog/spinda-mass-outbreak-release-news')({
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
  component: SpindaMassOutbreakPost,
})

function SpindaMassOutbreakPost() {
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
    name: 'Pokémon Center China Spinda Mass Outbreak lineup',
    numberOfItems: LINEUP.length,
    itemListElement: LINEUP.map((l, i) => ({ '@type': 'ListItem', position: i + 1, name: `Spinda ${l.item.toLowerCase()}` })),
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
        lede="A crowd of Spinda plush, each one wearing different spots, and one green-spotted Spinda hiding among them. Pokémon Center China’s Spinda Mass Outbreak series came out on December 11, 2026, with plush, plush charms and a fridge magnet blind box."
        cta={{
          heading: 'Looking for Chinese Pokémon merch?',
          body: 'The Spinda Mass Outbreak series is not in our shop. See what is coming next, or browse the Chinese Pokémon products we stock.',
          links: [
            { to: '/new-and-upcoming', label: 'New and upcoming' },
            { to: '/shop', search: { category: 'Chinese Pokémon Products' }, label: 'All Chinese products', variant: 'ghost' },
          ],
        }}
      >
        <h2 id="what-it-is">What is Spinda Mass Outbreak?</h2>
        <p>
          It is a Pokémon Center China series built around Spinda, the Spot Panda Pokémon. The Chinese name is{' '}
          <Zh>晃晃斑大量出现</Zh>, “Spinda Mass Outbreak”, a nod to the mass outbreaks in the games where one Pokémon turns up
          everywhere at once. Pokémon China’s official Weibo announced it on December 9 as a series of Spinda with different spot
          patterns, and it went on sale on December 11, 2026, at 10:00.
        </p>
        <p>
          The idea fits Spinda perfectly. Pokémon China’s official Pokédex says every Spinda’s spot pattern is different (
          <Zh>每一只身上的斑点花纹都不同</Zh>), so the series gives each plush its own spots and its own face. The official photo
          even slips in a green-spotted Spinda with a green bow among the red ones.
        </p>

        <aside className="fact-box" aria-label="Spinda Mass Outbreak key facts">
          <img
            src={img('scene')}
            alt="Pokémon Center China's Spinda Mass Outbreak series: a large Spinda plush surrounded by smaller Spinda plush with different spots, including a green-spotted Spinda"
            loading="lazy"
            width={800}
            height={800}
          />
          <div>
            <p className="fact-box-title">Key facts</p>
            <dl>
              <dt>Series</dt>
              <dd>
                Spinda Mass Outbreak (<Zh>晃晃斑大量出现</Zh>)
              </dd>
              <dt>From</dt>
              <dd>Pokémon Center China</dd>
              <dt>Release</dt>
              <dd>December 11, 2026, 10:00 China time</dd>
              <dt>Pokémon</dt>
              <dd>Spinda, each with different spots</dd>
              <dt>Shown</dt>
              <dd>Plush in two sizes, plush charms, a fridge magnet blind box</dd>
              <dt>Look for</dt>
              <dd>A green-spotted Spinda with a green bow</dd>
              <dt>Sold at</dt>
              <dd>Official flagship store, card dojos and pop-up stores in China</dd>
              <dt>Limits</dt>
              <dd>Set by each store</dd>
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

        <h2 id="lineup">The Spinda lineup</h2>
        <p>
          Pokémon China’s products card for the series shows one large Spinda plush, two medium plush and four small plush charms on
          red ball chains. No two have the same spots: the medium pair alone has one Spinda with an open mouth and one with a calm
          smile. The scene photo adds more small Spinda with hanging loops on their heads, and the green-spotted one.
        </p>
        <figure style={{ margin: '28px auto', maxWidth: 446 }}>
          <img
            src={img('lineup')}
            alt="Pokémon Center China's Spinda Mass Outbreak products: one large Spinda plush, two medium Spinda plush and four Spinda plush charms on ball chains"
            loading="lazy"
            width={446}
            height={424}
            style={{ width: '100%', height: 'auto', borderRadius: 12 }}
          />
        </figure>
        <div className="table-scroll" role="group" aria-labelledby="tbl-lineup" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-lineup" className="sr-only">
              The Spinda Mass Outbreak items shown in Pokémon Center China's official images
            </caption>
            <thead>
              <tr>
                <th scope="col">Item</th>
                <th scope="col">Where it is shown</th>
                <th scope="col">What to look for</th>
              </tr>
            </thead>
            <tbody>
              {LINEUP.map((l) => (
                <tr key={l.item}>
                  <th scope="row">{l.item}</th>
                  <td>{l.shown}</td>
                  <td>{l.look}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Pokémon China’s post says it shows only part of the range, so treat the table as what the official images picture, not a
          complete checklist.
        </p>

        <h2 id="blind-box">The fridge magnet blind box</h2>
        <p>
          The blind box gets its own poster from Pokémon Center China. Its name is <Zh>毛绒挂件冰箱贴盲盒</Zh>: a plush charm
          fridge magnet blind box. The poster spells out the trick in one line: there is a magnet inside, so the Spinda sticks to a
          fridge, or you can hang it as a charm (<Zh>内含磁铁，能磁吸，也能当挂件，两种用法</Zh>). Two ways to use it.
        </p>
        <p>
          As with any blind box, you do not see which Spinda you have until you open it. That suits a Pokémon whose spots are never
          the same twice. Pokémon Center China has not published how many designs the blind box has.
        </p>

        <BuyStrip />

        <h2 id="green-spinda">Is the green Spinda a shiny?</h2>
        <p>
          It is the one everybody notices: a Spinda with green swirls instead of red, wearing a green bow, sitting among the red
          ones in the official photo. In the games, a shiny Spinda has green spots, so collectors read it that way. But Pokémon Center China
          has not called it shiny or secret, has not said which item it belongs to, and has not published odds. For now it is simply
          the green-spotted Spinda in the official photo.
        </p>

        <h2 id="where-to-buy">Where it is sold</h2>
        <p>
          Pokémon China’s post names three places to buy the series in China. It also says that purchase limits, how items are sold
          and stock depend on each store. If something sells out fast, Pokémon China says more may be sold later or opened for
          pre-order.
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-channels" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-channels" className="sr-only">
              Where Pokémon China sells the Spinda Mass Outbreak series
            </caption>
            <thead>
              <tr>
                <th scope="col">Where</th>
                <th scope="col">Chinese name</th>
                <th scope="col">What it is</th>
              </tr>
            </thead>
            <tbody>
              {CHANNELS.map((c) => (
                <tr key={c.name}>
                  <th scope="row">{c.name}</th>
                  <td>
                    <Zh>{c.zh}</Zh>
                  </td>
                  <td>{c.what}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 id="more-spinda">More Spinda from Pokémon China</h2>
        <p>
          Spinda already has a home in China. Pokémon’s official card dojo in Chengdu, in the Wuhou district, carries Spinda’s name
          in Pokémon China’s store list. When it began its trial opening on May 15, 2026, its opening event gave out a Spinda promo
          card: 30,000 cards, one per person, from May 15 to July 14.
        </p>
        <p>
          Pokémon China has kept the plush coming in the 30th anniversary year. The{' '}
          <Link to="/blog/pikachu-30th-plush-keychain-release-news">30th anniversary Pikachu plush keychains</Link> come in 30 styles
          you pick from, and the <Link to="/blog/pokemon-30th-shanghai-gold-pikachu-cards-news">30th Shanghai finale</Link> brought its own event
          merch. For more blind boxes built on one Pokémon, see{' '}
          <Link to="/blog/funism-ditto-palm-size-wonders-release-news">Funism’s Happy Ditto</Link> and the{' '}
          <Link to="/blog/ditto-squishy-blind-box-release-news">Ditto squishy blind box</Link>.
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
          Spinda is the one Pokémon where no two are alike, and a whole outbreak of plush with different spots is the right way to do
          it. The fridge magnet blind box is the clever piece: fridge or bag, your pick. And that green-spotted Spinda is going to be
          the one everybody wants.
        </p>
      </BlogPostLayout>
    </>
  )
}
