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
// Pose names below are descriptive: Pokémon Center China has not published names, sizes or a design count.

// Every pose the official images show. Sizes are relative, since no official sizes have been published.
const LINEUP = [
  { pose: 'Big Spinda, arms out and smiling', type: 'Plush', size: 'Largest in the series', where: 'Products card and photo' },
  { pose: 'Surprised Spinda with an open mouth', type: 'Plush', size: 'Medium', where: 'Products card and photo' },
  { pose: 'Calm Spinda with a small smile', type: 'Plush', size: 'Medium', where: 'Products card and photo' },
  { pose: 'Grinning Spinda showing its teeth', type: 'Plush', size: 'Medium', where: 'Photo' },
  { pose: 'Standing Spinda on a ball chain (three spot patterns)', type: 'Plush charm', size: 'Small', where: 'Products card' },
  { pose: 'Sitting Spinda on a ball chain', type: 'Plush charm', size: 'Small', where: 'Products card' },
  { pose: 'Small Spinda with a hanging loop on its head', type: 'Small plush', size: 'Small', where: 'Photo, in many spot patterns' },
  { pose: 'Green-spotted Spinda with a green bow', type: 'Small plush with a loop', size: 'Small', where: 'Photo' },
]

// Close-ups cropped at full size from Pokémon China's official photo. The green one is saved for its own section.
const SPOTS = [
  { slug: 'spot-surprised', w: 260, name: 'The surprised one', look: 'Mouth open in a little “oh”, front and centre.' },
  { slug: 'spot-grin', w: 220, name: 'The grinner', look: 'The only one showing its teeth.' },
  { slug: 'spot-head', w: 160, name: 'The stowaway', look: 'A tiny Spinda peeking over the big one’s head.' },
  { slug: 'spot-birdhouse', w: 180, name: 'The birdhouse Spinda', look: 'Sitting in the doorway of a little wooden house.' },
  { slug: 'spot-stump', w: 160, name: 'The lookout', look: 'Up on a stump, keeping watch over the rest.' },
  { slug: 'spot-trio', w: 265, name: 'The front row', look: 'Three small Spinda packed shoulder to shoulder.' },
  { slug: 'spot-pair', w: 170, name: 'The leaners', look: 'Two small Spinda, one tipping sideways.' },
  { slug: 'spot-right', w: 150, name: 'The tongue', look: 'A small Spinda on the right with its tongue out.' },
]

const TOC = [
  { id: 'what-it-is', label: 'What is Spinda Mass Outbreak?' },
  { id: 'why-spinda', label: 'Why Spinda works so well' },
  { id: 'lineup', label: 'Every pose and size' },
  { id: 'spot-them', label: 'Spot every Spinda in the photo' },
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
    a: 'Pokémon Center China has not given a number. Its products card shows one big plush, two medium plush and four plush charms, and the official photo shows more poses, including a fourth medium face and the green one. We count 16 Spinda in that one photo.',
  },
  {
    q: 'Is Spinda Mass Outbreak a blind box?',
    a: 'Part of it is. Pokémon Center China’s poster shows a plush charm fridge magnet blind box (毛绒挂件冰箱贴盲盒) with a magnet inside, so the Spinda sticks to a fridge or hangs as a charm. The plush and the ball chain charms are shown as regular items.',
  },
  {
    q: 'How big is the big Spinda plush?',
    a: 'Pokémon Center China has not published sizes. In the official photo the big one towers over the medium plush, which stand roughly up to its chest.',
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
    a: 'Because that is Spinda. Pokémon China’s official Pokédex says every Spinda’s spot pattern is different (每一只身上的斑点花纹都不同), and the series gives each plush its own spots and its own face.',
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
  const lineupJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Pokémon Center China Spinda Mass Outbreak poses',
    numberOfItems: LINEUP.length,
    itemListElement: LINEUP.map((l, i) => ({ '@type': 'ListItem', position: i + 1, name: `${l.pose} (${l.type.toLowerCase()})` })),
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
        lede="Spinda is the Pokémon whose spots are supposed to be one of a kind, so it takes some nerve to make a whole crowd of them. Pokémon Center China did it anyway. Its Spinda Mass Outbreak plush series came out on December 11, 2026, every Spinda in it wears its own spot pattern, and somewhere in the official photo there is a Spinda that is green."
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
            src={img('lineup', 2)}
            alt="Pokémon Center China's Spinda Mass Outbreak products: a big Spinda plush, two medium Spinda plush and four Spinda plush charms on ball chains"
            loading="lazy"
            width={480}
            height={460}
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
              <dt>Shown</dt>
              <dd>Plush in two sizes, plush charms, a fridge magnet blind box</dd>
              <dt>Look for</dt>
              <dd>The green-spotted Spinda</dd>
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
          Put those together and you have a Pokémon that is made for collecting in bulk. A crowd of Spinda only looks like a crowd of
          the same thing until you get close, and then every face is a little bit off in its own way: a spot that slides over one
          eye, a swirl that sits higher on one ear, a mouth that cannot decide what it is doing. The plush lean into that with dizzy
          swirl eyes on every single one.
        </p>

        <h2 id="lineup">Every pose and size</h2>
        <p>
          Pokémon China’s products card shows the core of the series. There is one big Spinda with its arms out, two medium Spinda
          (one surprised, one calm) and four small plush charms on red ball chains. Three of the charms stand and one sits with its
          legs out. The official photo adds a fourth medium face, a grinning one, plus a whole crowd of small Spinda with hanging loops
          on their heads.
        </p>
        <figure className="news-photo" style={{ maxWidth: 480 }}>
          <img
            src={img('lineup', 2)}
            alt="Pokémon Center China's Spinda Mass Outbreak products card: a big Spinda plush with its arms out, a surprised and a calm medium Spinda plush, and four small Spinda plush charms on red ball chains"
            loading="lazy"
            width={480}
            height={460}
          />
          <figcaption>The Spinda panel from Pokémon China’s official products card, with the series logo.</figcaption>
        </figure>
        <div className="table-scroll" role="group" aria-labelledby="tbl-lineup" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-lineup" className="sr-only">
              Every Spinda Mass Outbreak pose shown in Pokémon Center China's official images, with its type and size
            </caption>
            <thead>
              <tr>
                <th scope="col">Pose</th>
                <th scope="col">Type</th>
                <th scope="col">Size</th>
                <th scope="col">Shown in</th>
              </tr>
            </thead>
            <tbody>
              {LINEUP.map((l) => (
                <tr key={l.pose}>
                  <th scope="row">{l.pose}</th>
                  <td>{l.type}</td>
                  <td>{l.size}</td>
                  <td>{l.where}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          The pose names are ours. Pokémon Center China has not named the poses or published sizes, and Pokémon China says its post
          shows only part of the range, so more Spinda may turn up in stores.
        </p>

        <h2 id="spot-them">Spot every Spinda in the photo</h2>
        <p>
          This is the photo Pokémon China used to announce the series, at full size. We count 16 Spinda in it. One of them is green,
          and it is easy to miss on the first look, so see if you can find it before you scroll down.
        </p>
        <figure className="news-photo" style={{ maxWidth: 800 }}>
          <img
            src={img('scene')}
            alt="Pokémon Center China's official Spinda Mass Outbreak photo: a big Spinda plush in a forest scene, surrounded by medium and small Spinda plush in different spot patterns, with one green-spotted Spinda among them"
            loading="lazy"
            width={800}
            height={800}
          />
          <figcaption>Pokémon China’s official photo for Spinda Mass Outbreak.</figcaption>
        </figure>
        <p>
          Up close, the crowd turns into a cast of characters. These are crops from that same photo, so the spots are exactly as
          Pokémon Center China made them.
        </p>
        <ul className="card-grid cols-4">
          {SPOTS.map((s) => (
            <li key={s.slug}>
              <figure>
                <img
                  src={img(s.slug)}
                  alt={`Close-up from Pokémon China's official Spinda Mass Outbreak photo: ${s.name.toLowerCase()}. ${s.look}`}
                  loading="lazy"
                  width={s.w}
                  height={s.w}
                  style={{ aspectRatio: '1 / 1' }}
                />
                <figcaption>
                  <strong>{s.name}</strong>
                  {s.look}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <p>
          Which one is yours? Ours is the stowaway on top of the big Spinda’s head. If you have a friend who always picks the odd one
          out, send them this photo and see which Spinda they choose.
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
          Found it? It sits on the left of the photo, just behind a tree stump, between a red Spinda and one of the medium plush. It
          has green swirls where the others have red, green swirls on its ears, a green body and a green bow tied at the neck. It also
          has a hanging loop on its head, like the other small Spinda.
        </p>
        <figure className="news-photo" style={{ maxWidth: 400 }}>
          <img
            src={img('spot-green')}
            alt="Close-up of the green-spotted Spinda with a green bow from Pokémon China's official Spinda Mass Outbreak photo"
            loading="lazy"
            width={200}
            height={200}
          />
          <figcaption>The green-spotted Spinda, cropped from Pokémon China’s official photo.</figcaption>
        </figure>
        <p>
          In the games, a shiny Spinda has green spots, so most fans will look at this one and think shiny. Pokémon Center China has not
          called it shiny or secret, has not said which item it belongs to, and has not published any odds. Until it does, the safe way
          to describe it is the green-spotted Spinda from the official photo. It is also the only Spinda in the photo wearing a bow,
          and the one most people will be hunting for.
        </p>

        <h2 id="where-to-buy">Where to buy it</h2>
        <p>
          Spinda Mass Outbreak is sold at Pokémon’s official stores in China: the official online flagship store (
          <Zh>宝可梦官方旗舰店</Zh>), the official card dojos (<Zh>宝可梦官方卡牌道馆</Zh>) and the official pop-up stores. What each
          store has in stock is up to that store.
        </p>
        <p>
          Outside China, the usual route is the official online flagship store through a shopping agent or parcel forwarder. Check that
          the listing is Pokémon’s own store, since the official images show the Pokémon and Pokémon Center logos and that is the easiest
          way to know you are getting the real thing. Pokémon Center Japan has Spinda goods of its own, but it does not carry this series.
        </p>

        <h2 id="chengdu">Chengdu’s Spinda card dojo</h2>
        <p>
          Spinda already had a home in China before this series. Pokémon’s official card dojo in Chengdu’s Wuhou district carries
          Spinda’s name in Pokémon China’s store list, as <Zh>宝可梦官方卡牌道馆-成都 武侯（晃晃斑）</Zh>. When it opened its doors for
          a trial run on May 15, 2026, it handed out a Spinda promo card for the occasion: 30,000 cards, one per person, from May 15 to
          July 14.
        </p>
        <p>
          The card dojos are one of the places selling Spinda Mass Outbreak, which means a Spinda fan in Chengdu can now pick up a
          Spinda plush at the dojo named after it.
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
          Spinda was always going to suit a series like this, and Pokémon Center China clearly had fun with it. The faces are what sell
          it: the surprised one, the grinner and the tiny one peeking over the big Spinda’s head all feel like they have their own
          personality. The fridge magnet blind box is the clever piece, and the green Spinda is the one we would be hunting for.
        </p>
      </BlogPostLayout>
    </>
  )
}
