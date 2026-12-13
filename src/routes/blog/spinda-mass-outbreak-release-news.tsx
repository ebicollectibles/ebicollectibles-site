import { BlogEmailSignup } from '~/components/blog/BlogEmailSignup'
import { Zh, zh } from '~/components/blog/Zh'
import { createFileRoute, Link } from '@tanstack/react-router'
import blogCssUrl from '~/styles/blog.css?url'
import { BLOG_POSTS, BLOG_SITE_URL, blogSeoDescription, blogSeoTitle, blogShareImage } from '~/data/blog-posts'
import { BlogPostLayout } from '~/components/blog/BlogPostLayout'
import { getBlogPostStatus } from '~/server/blog-status'
import { safeJsonLd } from '~/lib/gem-sets/head'
import { SITE_URL } from '~/lib/gem-sets/constants'

const post = BLOG_POSTS.find((p) => p.slug === 'spinda-mass-outbreak-release-news')!

const img = (name: string, v = 1) => `${SITE_URL}/assets/blog/spinda-mass-outbreak-${name}-v${v}.webp`

// Sources (research only, never named in the post):
// - Pokémon China's official Weibo (Pokemon宝可梦, uid 6305628151, linked from pokemon.cn), weekly new products post of
//   2026-12-09 16:00 (mirror sina.cn/news/detail/5374244500016276.html): release 2026-12-11, the series name and theme
//   (以不同花纹的晃晃斑为主题), the three official sales channels, the 800x800 Spinda scene photo
//   (wx4.sinaimg.cn/large/006SJLVRgy1ijtldorudyj30m80m842y.jpg, native size) and the 1080x1929 products card
//   (006SJLVRgy1ijusxnz3ebj30u01hlart.jpg; the Spinda panel is cropped from it, no prices on it). These are the largest
//   official images found; no official listing with more images was reachable without a login.
// - Pokémon Center China's poster for the blind box (owner-supplied photo, not shown): its text only
//   (毛绒挂件冰箱贴盲盒; 内含磁铁，能磁吸，也能当挂件，两种用法).
// - pokemon.cn/play/pokedex/0327 (Spot Panda Pokémon; staggers; every Spinda's spots differ; dodges with its wobble).
// - pokemon.cn/tcg/campaign/21816.html and the pokemon.cn shop list (Chengdu Wuhou card dojo named after Spinda, Spinda promo).
// - Pokémon Center Online Japan (checked 2026-12-13): Spinda goods there are older lines (Pokémon fit plush, What's your
//   charm point?, My Pokémon Party part); no matching Japanese series, so no Japanese specs are used.
// Close-ups cropped at full size from Pokémon China's official photo. The green one is saved for its own section.
// No pose names or descriptions: the owner asked not to describe the plush from the photos, so captions stay neutral.
const SPOTS = [
  { slug: 'spot-surprised', w: 260 },
  { slug: 'spot-grin', w: 220 },
  { slug: 'spot-head', w: 160 },
  { slug: 'spot-birdhouse', w: 180 },
  { slug: 'spot-stump', w: 160 },
  { slug: 'spot-trio', w: 265 },
  { slug: 'spot-pair', w: 170 },
  { slug: 'spot-right', w: 150 },
]

const TOC = [
  { id: 'what-it-is', label: 'What is Spinda Mass Outbreak?' },
  { id: 'why-spinda', label: 'Why Spinda works so well' },
  { id: 'lineup', label: 'What is in the series' },
  { id: 'spot-them', label: 'The official photo' },
  { id: 'blind-box', label: 'The fridge magnet blind box' },
  { id: 'green-spinda', label: 'The green Spinda' },
  { id: 'where-to-buy', label: 'Where to buy it' },
  { id: 'chengdu', label: 'Chengdu’s Spinda card dojo' },
  { id: 'faq', label: 'FAQ' },
]

const FAQ = [
  {
    q: 'Is the green Spinda a shiny?',
    a: 'Pokémon Center China has not said. In the games a shiny Spinda has green spots, so that is how most fans read it, but no official post calls this one shiny, secret or rare, and no odds have been published.',
  },
  {
    q: 'How many Spinda are in the series?',
    a: 'Pokémon Center China has not given a number or listed every product, and Pokémon China says its post shows only part of the range. The one product named in official text so far is a plush charm fridge magnet blind box.',
  },
  {
    q: 'Is Spinda Mass Outbreak a blind box?',
    a: 'At least part of it is. Pokémon Center China’s poster names a plush charm fridge magnet blind box (毛绒挂件冰箱贴盲盒) with a magnet inside, so the Spinda sticks to a fridge or hangs as a charm.',
  },
  {
    q: 'How big are the Spinda plush?',
    a: 'Pokémon Center China has not published sizes.',
  },
  {
    q: 'Can I buy Spinda Mass Outbreak outside China?',
    a: 'It is sold through Pokémon’s official stores in China, and Pokémon Center China has not announced it anywhere else. Fans outside China usually order from the official online flagship store through a shopping agent or parcel forwarder.',
  },
  {
    q: 'Is it coming to Pokémon Center Japan or the US?',
    a: 'Nothing has been announced. Pokémon Center Japan has Spinda goods of its own, but no Spinda Mass Outbreak series.',
  },
  {
    q: 'Why does every Spinda look different?',
    a: 'It is what Spinda is known for. Pokémon China’s official Pokédex says every Spinda’s spot pattern is different (每一只身上的斑点花纹都不同), and the series gives each plush its own spots.',
  },
  {
    q: 'Is the Spinda Mass Outbreak series official?',
    a: 'Yes. Pokémon China announced it on its official Weibo, and the official images carry the Pokémon logo, the Pokémon Center logo and the Pokémon copyright line.',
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
        lede="Spinda is the Pokémon whose spots are supposed to be one of a kind, and Pokémon Center China has made a whole crowd of them. Its Spinda Mass Outbreak plush series came out on December 11, 2026. Every Spinda in it has its own spot pattern, and one of the Spinda in the official photo is green."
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
          It is a Pokémon Center China plush series made entirely of Spinda. The Chinese name, <Zh>晃晃斑大量出现</Zh>, means
          “Spinda Mass Outbreak”, after the mass outbreaks in the games where one Pokémon suddenly turns up everywhere you look.
          Pokémon China introduced it on its official Weibo as a series built around Spinda with different spot patterns, and asked
          its fans which one won them over. It went on sale on December 11, 2026, at Pokémon’s official stores in China.
        </p>

        <aside className="fact-box" aria-label="Spinda Mass Outbreak key facts">
          <img
            src={img('spot-surprised')}
            alt="A Spinda plush, cropped from Pokémon China's official Spinda Mass Outbreak photo"
            loading="lazy"
            width={260}
            height={260}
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
              <dt>Out</dt>
              <dd>December 11, 2026</dd>
              <dt>Pokémon</dt>
              <dd>Spinda, each with its own spots</dd>
              <dt>Named so far</dt>
              <dd>A plush charm fridge magnet blind box</dd>
              <dt>Also seen</dt>
              <dd>A green-spotted Spinda in the official photo</dd>
              <dt>Sold at</dt>
              <dd>Pokémon’s official stores in China</dd>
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

        <h2 id="why-spinda">Why Spinda works so well</h2>
        <p>
          Pokémon China’s official Pokédex calls Spinda the Spot Panda Pokémon and gives it two lines that explain this whole series.
          The first is that every Spinda’s spot pattern is different (<Zh>每一只身上的斑点花纹都不同</Zh>). The second is that it
          totters around on unsteady feet, gets in a bad way if it has to walk for too long, and uses that same wobble to dodge
          attacks.
        </p>
        <p>
          That makes Spinda a natural fit for a series like this one, where each plush gets its own spot pattern.
        </p>

        <h2 id="lineup">What is in the series</h2>
        <p>
          Pokémon China has not listed the products in the series or said how each one is sold. The one product named in official
          text so far is the plush charm fridge magnet blind box, covered below. The products card shows the Spinda that are in the
          series, each with its own spot pattern.
        </p>
        <figure className="news-photo" style={{ maxWidth: 480 }}>
          <img
            src={img('lineup', 2)}
            alt="Pokémon Center China's Spinda Mass Outbreak products card, with the series logo"
            loading="lazy"
            width={480}
            height={460}
          />
          <figcaption>The Spinda panel from Pokémon China’s official products card, with the series logo.</figcaption>
        </figure>
        <p>
          Pokémon China says its post shows only part of the range, so more Spinda may turn up in stores.
        </p>

        <h2 id="spot-them">The official photo</h2>
        <p>
          This is the photo Pokémon China used to announce the series, at full size. One of the Spinda in it is green,
          and it is easy to miss at a glance, so see if you can find it before you scroll down.
        </p>
        <figure className="news-photo" style={{ maxWidth: 800 }}>
          <img
            src={img('scene')}
            alt="Pokémon Center China's official Spinda Mass Outbreak photo: a crowd of Spinda plush with different spot patterns, one of them green"
            loading="lazy"
            width={800}
            height={800}
          />
          <figcaption>Pokémon China’s official photo for Spinda Mass Outbreak.</figcaption>
        </figure>
        <p>
          Here are close-ups cropped from that same photo, so the spots are exactly as Pokémon Center China made them.
        </p>
        <ul className="card-grid cols-4">
          {SPOTS.map((s) => (
            <li key={s.slug}>
              <figure>
                <img
                  src={img(s.slug)}
                  alt="A Spinda plush, cropped from Pokémon China's official Spinda Mass Outbreak photo"
                  loading="lazy"
                  width={s.w}
                  height={s.w}
                  style={{ aspectRatio: '1 / 1' }}
                />
              </figure>
            </li>
          ))}
        </ul>
        <p>
          Which one is yours? If you have a friend who loves Spinda, send them this post and see which one they pick. Want to hear
          about the next release like this? <a href="#release-alerts">Get email alerts for new releases</a>.
        </p>

        <h2 id="blind-box">The fridge magnet blind box</h2>
        <p>
          Pokémon Center China gave the blind box a poster of its own. Its name is <Zh>毛绒挂件冰箱贴盲盒</Zh>, a plush charm fridge
          magnet blind box, and the poster sums it up in one line: there is a magnet inside, so the Spinda sticks to your fridge, or you
          can hang it as a charm (<Zh>内含磁铁，能磁吸，也能当挂件，两种用法</Zh>).
        </p>
        <p>
          A blind box suits Spinda better than almost any other Pokémon, because the surprise is built into the species. You find out
          which spots you got when you open it. Pokémon Center China has not said how many designs the blind box holds.
        </p>

        <h2 id="green-spinda">The green Spinda</h2>
        <p>
          Found it? Where the other Spinda have red spots, this one has green.
        </p>
        <figure className="news-photo" style={{ maxWidth: 260 }}>
          <img
            src={img('spot-green')}
            alt="The green-spotted Spinda, cropped from Pokémon China's official Spinda Mass Outbreak photo"
            loading="lazy"
            width={200}
            height={200}
          />
          <figcaption>The green-spotted Spinda, cropped from Pokémon China’s official photo.</figcaption>
        </figure>
        <p>
          In the games, a shiny Spinda has green spots, so most fans will look at this one and think shiny. Pokémon Center China has not
          called it shiny or secret, has not said which item it belongs to, and has not published any odds. Until it does, the safe way
          to describe it is the green-spotted Spinda from the official photo.
        </p>

        <h2 id="where-to-buy">Where to buy it</h2>
        <p>
          Spinda Mass Outbreak is sold at Pokémon’s official stores in China: the official online flagship store (
          <Zh>宝可梦官方旗舰店</Zh>), the official card dojos (<Zh>宝可梦官方卡牌道馆</Zh>) and the official pop-up stores. What each
          store has in stock is up to that store.
        </p>
        <p>
          Outside China, the usual route is the official online flagship store through a shopping agent or parcel forwarder. Make sure
          the listing is Pokémon’s own store. Pokémon Center
          Japan sells Spinda goods of its own, but it has not listed this series.
        </p>

        <h2 id="chengdu">Chengdu’s Spinda card dojo</h2>
        <p>
          Spinda already had a home in China before this series. Pokémon’s official card dojo in Chengdu’s Wuhou district carries
          Spinda’s name in Pokémon China’s store list, as <Zh>宝可梦官方卡牌道馆-成都 武侯（晃晃斑）</Zh>. When it opened its doors for
          a trial run on May 15, 2026, its opening event came with a Spinda promo card: 30,000 cards, one per person, from May 15 to
          July 14.
        </p>
        <p>
          The card dojos are one of the places selling Spinda Mass Outbreak, so a Spinda fan in Chengdu may find a Spinda plush at
          the dojo named after it.
        </p>
        <p>
          For more Pokémon China plush this year, see the{' '}
          <Link to="/blog/pikachu-30th-plush-keychain-release-news">30th anniversary Pikachu plush keychains</Link>, which come in 30
          styles. If you like a series built on one Pokémon, try{' '}
          <Link to="/blog/funism-ditto-palm-size-wonders-release-news">Funism’s Happy Ditto</Link> and the{' '}
          <Link to="/blog/ditto-squishy-blind-box-release-news">Ditto squishy blind box</Link>. Everything else Pokémon China released
          that week is in our <Link to="/blog/pokemon-china-new-merch-december-11-2026">December 11 merch roundup</Link>.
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
          Spinda was always going to suit a series like this, and Pokémon Center China clearly had fun with it. The spot patterns are what sell
          it, since no two look alike. The fridge magnet blind box is the clever piece, and the green Spinda in the official photo is the detail everyone will be talking about.
        </p>

        <h2 id="release-alerts">New release alerts</h2>
        <BlogEmailSignup
          heading="Get email alerts for new releases"
          body="Leave your email and we will let you know about new Pokémon China releases like this one."
          source="blog-spinda-mass-outbreak"
          doneText="You're on the list."
        />
      </BlogPostLayout>
    </>
  )
}
