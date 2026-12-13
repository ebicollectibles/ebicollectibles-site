import { BlogEmailSignup } from '~/components/blog/BlogEmailSignup'
import { Zh, zh } from '~/components/blog/Zh'
import { createFileRoute, Link } from '@tanstack/react-router'
import blogCssUrl from '~/styles/blog.css?url'
import { BLOG_POSTS, BLOG_SITE_URL, blogSeoDescription, blogSeoTitle, blogShareImage } from '~/data/blog-posts'
import { BlogPostLayout } from '~/components/blog/BlogPostLayout'
import { getBlogPostStatus } from '~/server/blog-status'
import { safeJsonLd } from '~/lib/gem-sets/head'
import { SITE_URL } from '~/lib/gem-sets/constants'

const post = BLOG_POSTS.find((p) => p.slug === 'pokemon-30th-anniversary-fridge-magnets-china')!

const img = (name: string, v = 1) => `${SITE_URL}/assets/blog/pokemon-30th-anniversary-fridge-magnets-china-${name}-v${v}.webp`

// Sources (research only, never named in the post). Every fact is from Pokémon China's official Weibo (Pokemon宝可梦,
// uid 6305628151, linked from pokemon.cn), read through the sina.cn mirror sina.cn/news/detail/<mid>.html:
// - 5310826623534038 (2026-06-17): 30th sticker series launches Jun 19 "继冰箱贴之后" (after the fridge magnets), Rock,
//   Fighting and Steel; 2026-06-18 rule: 18 stickers per person per day, no repeated designs.
// - 5336208872834775 (2026-08-26): series name 宝可梦冰箱贴 30周年系列.
// - 5348514961032278 (09-29): Bug, Oct 2. 5351414063694957 (10-07): Psychic, Oct 9 (+ stickers Psychic, Bug, Poison).
// - 5353996077237288 (10-14 notice + image): Ghost moved to online pre-order only (capacity), Tmall flagship, Oct 16 to 18,
//   6 per user and 1 per design, shipping can take up to 360 days, more pre-orders may be added according to demand.
// - 5353996077501380 (10-14): Ghost designs, Oct 16. 5356487498268676 (10-21): Dark pre-order (card: Oct 23 to 25, Tmall).
// - 5359024208873283 (10-28): Normal pre-order (Oct 30). 5361560928914485 (11-04): Ice pre-order (Nov 6); stickers Ghost,
//   Normal, Dark. 5364097638994644 (11-11): Dragon (Nov 13). 5366634354838313 (11-18): Fairy (Nov 20).
// - 5369201268622621 (11-25): Mega Evolution & Primal Reversion pre-order (Nov 27); stickers Ice, Dragon, Fairy.
// - 5371707793342648 (12-02): Gigantamax & Eternamax pre-order (Dec 4).
// - 5374244500016276 (12-09): 宝可梦冰箱贴 30周年系列 皮卡丘集合, Dec 11; card ribbon 宝可梦官方旗舰店.
// Panels are cropped from the official products cards (no prices on the crops); photos are the 800x800 official
// photos at native size (the largest available). Earlier batches (before October) and per-type design counts come only
// from fan and reseller pages, so they are left out. Black and White puzzle magnets: pokemon.cn/tcg/product/23021.html.
// Captions stay neutral: the owner asked not to describe products from the photos.

const TOC = [
  { id: 'what-they-are', label: 'What are the Pokémon 30th fridge magnets?' },
  { id: 'every-batch', label: 'Every batch so far' },
  { id: 'pikachu', label: 'The Pikachu Collection' },
  { id: 'in-pictures', label: 'The batches in pictures' },
  { id: 'ghost', label: 'Why the Ghost types went online only' },
  { id: 'stickers', label: 'The 30th sticker series' },
  { id: 'where-to-buy', label: 'Where to buy them' },
  { id: 'puzzle-magnets', label: 'The Black and White puzzle magnets' },
  { id: 'faq', label: 'FAQ' },
]

type Batch = { date: string; batch: string; how: string; anchor?: string }

// Dates are the day each batch went on sale or opened for pre-order, from Pokémon China's weekly new products posts.
const BATCHES: Batch[] = [
  { date: 'October 2, 2026', batch: 'Bug', how: 'New in stores and online' },
  { date: 'October 9, 2026', batch: 'Psychic', how: 'New in stores and online' },
  { date: 'October 16, 2026', batch: 'Ghost', how: 'Online pre-order only', anchor: 'ghost' },
  { date: 'October 23, 2026', batch: 'Dark', how: 'Online pre-order' },
  { date: 'October 30, 2026', batch: 'Normal', how: 'Online pre-order' },
  { date: 'November 6, 2026', batch: 'Ice', how: 'Online pre-order' },
  { date: 'November 13, 2026', batch: 'Dragon', how: 'Online pre-order' },
  { date: 'November 20, 2026', batch: 'Fairy', how: 'Online pre-order' },
  { date: 'November 27, 2026', batch: 'Mega Evolution and Primal Reversion', how: 'Online pre-order' },
  { date: 'December 4, 2026', batch: 'Gigantamax and Eternamax', how: 'Online pre-order' },
  { date: 'December 11, 2026', batch: 'Pikachu Collection', how: 'New, marked for Pokémon’s official flagship store', anchor: 'pikachu' },
]

const PHOTOS = [
  { slug: 'photo-bug', label: 'Bug' },
  { slug: 'photo-psychic', label: 'Psychic' },
  { slug: 'photo-ghost', label: 'Ghost' },
  { slug: 'photo-dark', label: 'Dark' },
  { slug: 'photo-dragon', label: 'Dragon' },
  { slug: 'photo-fairy', label: 'Fairy' },
  { slug: 'photo-mega', label: 'Mega Evolution and Primal Reversion' },
  { slug: 'photo-gigantamax', label: 'Gigantamax and Eternamax' },
  { slug: 'photo-pikachu', label: 'Pikachu Collection' },
]

const FAQ = [
  {
    q: 'What are the Pokémon 30th anniversary fridge magnets?',
    a: 'A Pokémon Center China series for Pokémon’s 30th anniversary, officially called 宝可梦冰箱贴 30周年系列 (Pokémon fridge magnets, 30th anniversary series). It comes out in batches, mostly one Pokémon type at a time, and is sold at Pokémon’s official stores in China.',
  },
  {
    q: 'Is Pikachu in the 30th fridge magnet series?',
    a: 'Yes. The Pikachu Collection (皮卡丘集合) went on sale on December 11, 2026. Pokémon China announced it as the Pikachu Collection making its grand entrance.',
  },
  {
    q: 'Which types are out so far?',
    a: 'Since October 2026 Pokémon China has released Bug, Psychic, Ghost, Dark, Normal, Ice, Dragon and Fairy, then a Mega Evolution and Primal Reversion batch, a Gigantamax and Eternamax batch and the Pikachu Collection. The series was already on sale before October.',
  },
  {
    q: 'Are the 30th fridge magnets blind boxes?',
    a: 'Pokémon China has not called them blind boxes. Its pre-order rule for the Ghost types counted purchases by design, one of each design and six in all, so buyers chose the designs they wanted.',
  },
  {
    q: 'Why were the Ghost magnets online only?',
    a: 'Pokémon China said the series had been so popular that production could not keep up, so the Ghost types were sold by online pre-order only, on the official flagship store, with a limit of six per person and one of each design. It warned that pre-orders could take up to 360 days to ship.',
  },
  {
    q: 'How many magnets are in each type?',
    a: 'Pokémon China has not published a count for any batch. Each products card notes that it shows only part of the range.',
  },
  {
    q: 'Will every Pokémon get a magnet?',
    a: 'Pokémon China has not said how far the series will go or which batch comes next.',
  },
  {
    q: 'Where are the 30th fridge magnets sold?',
    a: 'At Pokémon’s official stores in China: the official flagship store online (宝可梦官方旗舰店), the official card dojos (宝可梦官方卡牌道馆) and the official pop-up stores. Recent batches have been sold by online pre-order.',
  },
  {
    q: 'Can I buy the 30th fridge magnets outside China?',
    a: 'Pokémon has not announced the series anywhere else. Fans outside China usually order from the official online flagship store through a shopping agent or parcel forwarder.',
  },
  {
    q: 'What is the 30th sticker series?',
    a: 'A companion series of 30th anniversary stickers, also released type by type. Pokémon China launched it on June 19, 2026, after the fridge magnets, starting with Rock, Fighting and Steel.',
  },
  {
    q: 'Are the Black and White puzzle magnets part of the 30th series?',
    a: 'No. They are a Pokémon TCG product from November 6, 2026: each set has one Black Bolt or White Flare booster pack and one random puzzle magnet.',
  },
]

export const Route = createFileRoute('/blog/pokemon-30th-anniversary-fridge-magnets-china')({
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
  component: FridgeMagnets30thPost,
})

function FridgeMagnets30thPost() {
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
        wide
        post={post}
        lede="Pokémon Center China has spent 2026 turning Pokémon types into fridge magnets. A new type batch lands every week or two, the Ghost types drew so much demand that they moved to online pre-order only, and on December 11 Pikachu got a batch of its own. Here is every batch so far and how collectors are getting them."
        cta={{
          heading: 'Looking for Chinese Pokémon merch?',
          body: 'The Pokémon 30th fridge magnets are not in our shop. See what is coming next, or browse the Chinese Pokémon products we stock.',
          links: [
            { to: '/new-and-upcoming', label: 'New and upcoming' },
            { to: '/shop', search: { category: 'Chinese Pokémon Products' }, label: 'All Chinese products', variant: 'ghost' },
          ],
        }}
      >
        <h2 id="what-they-are">What are the Pokémon 30th fridge magnets?</h2>
        <p>
          They are Pokémon Center China’s fridge magnets for Pokémon’s 30th anniversary. The official name is{' '}
          <Zh>宝可梦冰箱贴 30周年系列</Zh>, the Pokémon fridge magnets 30th anniversary series, and the official images carry the
          Pokémon Center brand (<Zh>宝可梦中心</Zh>). Pokémon China releases them in batches, and most batches are one Pokémon type.
          Its weekly new products posts introduce each one under the same line, “30周年，缤纷属性齐亮相！”, roughly “For the 30th, every
          colourful type takes the stage!”
        </p>
        <p>
          The series was already on sale by June 2026. When Pokémon China launched its 30th sticker series on June 19, it introduced
          the stickers as coming after the fridge magnets.
        </p>

        <aside className="fact-box" aria-label="Pokémon 30th fridge magnets key facts">
          <img
            src={img('panel-pikachu')}
            alt="The Pikachu Collection panel from Pokémon China's official products card"
            loading="lazy"
            width={485}
            height={470}
          />
          <div>
            <p className="fact-box-title">Key facts</p>
            <dl>
              <dt>Series</dt>
              <dd>
                Pokémon fridge magnets, 30th anniversary series (<Zh>宝可梦冰箱贴 30周年系列</Zh>)
              </dd>
              <dt>From</dt>
              <dd>Pokémon Center China</dd>
              <dt>Release date</dt>
              <dd>In batches through 2026; the Pikachu Collection on December 11, 2026</dd>
              <dt>Batches</dt>
              <dd>By Pokémon type, plus Mega Evolution, Gigantamax and Pikachu batches</dd>
              <dt>Sold at</dt>
              <dd>Pokémon’s official stores in China</dd>
              <dt>Companion series</dt>
              <dd>Pokémon 30th stickers, also by type</dd>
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

        <h2 id="every-batch">Every batch so far</h2>
        <p>
          These are the batches Pokémon China has announced since October 2026, with the day each one went on sale or opened for
          pre-order. Earlier batches came out before October and are not listed here.
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-batches" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-batches" className="sr-only">
              Pokémon 30th fridge magnet batches announced by Pokémon China since October 2026
            </caption>
            <thead>
              <tr>
                <th scope="col">Date (China)</th>
                <th scope="col">Batch</th>
                <th scope="col">How it was sold</th>
              </tr>
            </thead>
            <tbody>
              {BATCHES.map((b) => (
                <tr key={b.batch}>
                  <td>{b.date}</td>
                  <th scope="row">{b.anchor ? <a href={`#${b.anchor}`}>{b.batch}</a> : b.batch}</th>
                  <td>{b.how}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="table-note">From Pokémon China’s official weekly new products posts.</p>
        <p>
          Two things stand out. From the Ghost types on, every type batch has been sold by online pre-order. And the last three
          batches stepped outside the type chart, with a batch for Mega Evolution and Primal Reversion, one for Gigantamax and
          Eternamax, and one just for Pikachu.
        </p>

        <h2 id="pikachu">The Pikachu Collection</h2>
        <p>
          The Pikachu batch is officially the <Zh>宝可梦冰箱贴 30周年系列 皮卡丘集合</Zh>, the Pikachu Collection, and it went on sale on
          December 11, 2026. Pokémon China announced it with “30周年，皮卡丘集合大登场！”, roughly “For the 30th, the Pikachu Collection
          makes its grand entrance!” On the official products card, the Pikachu panel carries a ribbon for Pokémon’s official flagship store
          (<Zh>宝可梦官方旗舰店</Zh>).
        </p>
        <figure className="news-photo" style={{ maxWidth: 800 }}>
          <img
            src={img('photo-pikachu')}
            alt="Pikachu 30th anniversary fridge magnets, from Pokémon China's official post"
            loading="lazy"
            width={800}
            height={800}
          />
          <figcaption>The Pikachu Collection, from Pokémon China’s official post of December 9, 2026.</figcaption>
        </figure>
        <p>
          It went on sale the same week as Pokémon Center China’s Spinda Mass Outbreak plush and new Christmas Pikachu pieces. Our{' '}
          <Link to="/blog/pokemon-china-new-merch-december-11-2026">December 11 merch roundup</Link> covers that whole week, and the{' '}
          <Link to="/blog/spinda-mass-outbreak-release-news">Spinda Mass Outbreak post</Link> has the Spinda.
        </p>

        <h2 id="in-pictures">The batches in pictures</h2>
        <p>
          Pokémon China posts a photo with each batch. These are the official photos at full size, one for each batch since October
          that came with one. Each products card notes that it shows only part of the range, so stores can have more designs than
          the photos.
        </p>
        <ul className="card-grid cols-3">
          {PHOTOS.map((p) => (
            <li key={p.slug}>
              <figure>
                <img
                  src={img(p.slug)}
                  alt={`Pokémon 30th anniversary fridge magnets, ${p.label} batch, from Pokémon China's official post`}
                  loading="lazy"
                  width={800}
                  height={800}
                  style={{ aspectRatio: '1 / 1' }}
                />
                <figcaption>
                  <strong>{p.label}</strong>
                  From Pokémon China’s official post
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <p>
          The products cards show each batch as a panel under the series logo, with the type printed beneath it. Here are the Bug,
          Psychic and Dark panels.
        </p>
        <ul className="card-grid cols-2">
          <li>
            <figure>
              <img
                src={img('panel-bug')}
                alt="The Bug batch panel from Pokémon China's official products card"
                loading="lazy"
                width={485}
                height={470}
                style={{ aspectRatio: '485 / 470' }}
              />
              <figcaption>Bug, October 2</figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img
                src={img('panel-psychic')}
                alt="The Psychic batch panel from Pokémon China's official products card"
                loading="lazy"
                width={485}
                height={460}
                style={{ aspectRatio: '485 / 460' }}
              />
              <figcaption>Psychic, October 9</figcaption>
            </figure>
          </li>
        </ul>
        <figure className="news-photo" style={{ maxWidth: 1010 }}>
          <img
            src={img('panel-dark')}
            alt="The Dark batch panel from Pokémon China's official products card"
            loading="lazy"
            width={1010}
            height={475}
          />
          <figcaption>The Dark batch panel, from Pokémon China’s official products card for its October 23 pre-order.</figcaption>
        </figure>
        <p>
          Which type are you waiting for? Send this to the friend who has already planned out their fridge. Want to hear about the
          next release like this? <a href="#release-alerts">Get email alerts for new releases</a>.
        </p>

        <h2 id="ghost">Why the Ghost types went online only</h2>
        <p>
          On October 14, 2026, Pokémon China posted a notice about the series. It said the magnets had been so popular that production
          could not keep up with demand, so the Ghost types would be sold by online pre-order only (
          <Zh>幽灵属性冰箱贴的发售方式暂调整为仅线上预售</Zh>).
        </p>
        <p>
          The pre-order ran on Pokémon’s official flagship store, with a limit of six magnets per person and one of each design. Pokémon China warned that pre-orders could take up to 360 days to ship. It also said it would keep looking at
          adding pre-orders and other ways to buy, so that more fans could get the magnets they wanted.
        </p>
        <p>
          Every type batch since then has followed the same pattern. The Dark types opened for pre-order a week later, and Normal, Ice,
          Dragon, Fairy and the Mega Evolution and Gigantamax batches all went to online pre-order as well.
        </p>

        <h2 id="stickers">The 30th sticker series</h2>
        <p>
          The magnets have a companion series of 30th anniversary stickers (<Zh>宝可梦30周年系列贴纸</Zh>), also from Pokémon Center
          China and also released by type. Pokémon China launched it on June 19, 2026, starting with Rock, Fighting and Steel, and
          introduced it as following the fridge magnets. In its stores, each person can buy up to 18 stickers a day, with no repeated
          designs.
        </p>
        <p>The sticker batches since October have arrived in groups of three types.</p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-stickers" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-stickers" className="sr-only">
              Pokémon 30th sticker batches announced by Pokémon China
            </caption>
            <thead>
              <tr>
                <th scope="col">Date (China)</th>
                <th scope="col">Sticker types</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>June 19, 2026</td>
                <td>Rock, Fighting, Steel</td>
              </tr>
              <tr>
                <td>October 9, 2026</td>
                <td>Psychic, Bug, Poison</td>
              </tr>
              <tr>
                <td>November 6, 2026</td>
                <td>Ghost, Normal, Dark</td>
              </tr>
              <tr>
                <td>November 27, 2026</td>
                <td>Ice, Dragon, Fairy</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          On October 9 the Psychic magnets and the Psychic, Bug and Poison stickers came out together, so the two panels sit side by
          side on that week’s products card.
        </p>
        <ul className="card-grid cols-2">
          <li>
            <figure>
              <img
                src={img('panel-psychic')}
                alt="The Psychic fridge magnet panel from Pokémon China's official products card"
                loading="lazy"
                width={485}
                height={460}
                style={{ aspectRatio: '485 / 460' }}
              />
              <figcaption>Fridge magnets: Psychic</figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img
                src={img('panel-stickers-psychic')}
                alt="The 30th sticker panel for Psychic, Bug and Poison from Pokémon China's official products card"
                loading="lazy"
                width={485}
                height={460}
                style={{ aspectRatio: '485 / 460' }}
              />
              <figcaption>Stickers: Psychic, Bug, Poison</figcaption>
            </figure>
          </li>
        </ul>

        <h2 id="where-to-buy">Where to buy them</h2>
        <p>
          The 30th fridge magnets are sold at Pokémon’s official stores in China: the official online flagship store (
          <Zh>宝可梦官方旗舰店</Zh>), the official card dojos (<Zh>宝可梦官方卡牌道馆</Zh>) and the official pop-up stores. Since the
          Ghost types, new type batches have gone to online pre-order on the flagship store.
        </p>
        <p>
          Pokémon China has not called the series a blind box. Its Ghost pre-order rule counted purchases by design, one of each design
          and six in all, so buyers chose the designs they wanted.
        </p>
        <p>
          Outside China, the usual route is the official online flagship store through a shopping agent or parcel forwarder. Make sure
          the listing is Pokémon’s own store, and leave room for a long wait on pre-orders. Pokémon has not announced the series in any
          other country.
        </p>
        <p>
          For more of Pokémon China’s 30th anniversary merch, see the{' '}
          <Link to="/blog/pikachu-30th-plush-keychain-release-news">30th anniversary Pikachu plush keychains</Link>, which come in 30
          styles, and the{' '}
          <Link to="/blog/pokemon-30th-shanghai-gold-pikachu-cards-news">gold Pikachu cards and event merch from the Shanghai celebration</Link>.
        </p>

        <h2 id="puzzle-magnets">The Black and White puzzle magnets</h2>
        <p>
          Pokémon China sells a second magnet line that is easy to mix up with this one. The Black and White puzzle magnet sets (
          <Zh>黑白专题 拼图冰箱贴套装</Zh>) are a Pokémon TCG product from November 6, 2026, the day Black Bolt and White Flare came out.
          Each set holds one 5-card booster pack and one random puzzle magnet.
        </p>
        <p>
          There are 78 magnets in each version, one for each Pokémon in its set, and between them they cover Pokédex numbers 494 to
          649. The black version
          comes with Black Bolt and has Zekrom as its hidden magnet; the white version comes with White Flare and has Reshiram. Regular
          and hidden magnets are made at a ratio of 99 to 1. Pokémon China says the magnets are metal, with a background colour for each
          of 10 types, and their edges fit together like a puzzle so you can build a wall of them. The cards are in our{' '}
          <Link to="/blog/black-bolt-white-flare-release-news">Black Bolt and White Flare release news</Link>.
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
          Releasing a magnet series by type gives collectors a reason to come back every week, and the demand has clearly outrun
          the supply. The move to online pre-order after the Ghost types shows how hard these have been to get. The Pikachu Collection
          is the batch most fans will want on their fridge.
        </p>

        <h2 id="release-alerts">New release alerts</h2>
        <BlogEmailSignup
          heading="Get email alerts for new releases"
          body="Leave your email and we will let you know about new Pokémon China releases like this one."
          source="blog-pokemon-30th-anniversary-fridge-magnets-china"
          doneText="You're on the list."
        />
      </BlogPostLayout>
    </>
  )
}
