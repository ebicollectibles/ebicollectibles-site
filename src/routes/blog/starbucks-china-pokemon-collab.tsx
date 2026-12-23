import { Zh } from '~/components/blog/Zh'
import { BlogEmailSignup } from '~/components/blog/BlogEmailSignup'
import { createFileRoute, Link } from '@tanstack/react-router'
import blogCssUrl from '~/styles/blog.css?url'
import { BLOG_POSTS, BLOG_SITE_URL, blogSeoDescription, blogSeoTitle, blogShareImage } from '~/data/blog-posts'
import { BlogPostLayout } from '~/components/blog/BlogPostLayout'
import { getBlogPostStatus } from '~/server/blog-status'
import { safeJsonLd } from '~/lib/gem-sets/head'
import { SITE_URL } from '~/lib/gem-sets/constants'

const post = BLOG_POSTS.find((p) => p.slug === 'starbucks-china-pokemon-collab')!

// Content last updated.
const UPDATED = '2026-12-23T12:00:00.000Z'

/*
 * Research only, never named in the post:
 * - Starbucks China's own campaign images (© 2026 Starbucks Coffee Company), reposted in launch coverage: the Poké Ball
 *   sleeve stack, the lineup, the Pikachu paper bag ("来星巴克把咖啡打包「袋」走") and the 400 ml light-up mug poster.
 * - Starbucks China campaign details as quoted in launch coverage: 14 sleeve designs; in-store bag Pikachu, delivery
 *   bag Psyduck with the line 三十分钟可达「鸭」; 4 storage bags from Dec 4 (Psyduck, Slowpoke, Gengar, Snorlax),
 *   20,000 in all; magnetic calendar from Dec 8; spinning magnets in the Dec 1 gift packs.
 * - Tote size (13.5 L, folds into its own pouch) and calendar pieces from our own product listings and photos.
 * - Card facts from our lenticular card post. No prices anywhere (owner rule).
 */

const SB = (file: string) => `${SITE_URL}/assets/blog/starbucks-china/${file}.webp`
const PRODUCT = (file: string) => `${SITE_URL}/assets/products/${file}.webp`

const GLANCE = [
  { num: '13', label: 'Mugs, cups and tumblers' },
  { num: '14', label: 'Poké Ball sleeve designs' },
  { num: '4', label: 'Storage bags' },
  { num: '2', label: 'Spinning fridge magnets' },
  { num: '1', label: 'Magnetic Starbucks house calendar' },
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
    q: 'What is the hidden Pikachu mug?',
    a: 'The 405 ml Starbucks China mug with a Poké Ball coaster. A Pikachu is printed low on the inside wall, so it comes into view as you finish your drink.',
  },
  {
    q: 'Which Starbucks China Pokémon mug lights up?',
    a: 'The 400 ml Pikachu mug. Its white cloud lid holds a magnetic lightning bolt that lights up, and the mug has a raised Pikachu and a star-shaped handle.',
  },
  {
    q: 'What is in the Starbucks China Pokémon collab?',
    a: 'Pokémon mugs, cups and tumblers, Poké Ball cup sleeves with 14 hidden designs, Pikachu and Psyduck paper bags, four Pokémon storage bags, a magnetic Starbucks house calendar, two spinning fridge magnets and 11 lenticular cards. It launched in mainland China on December 1, 2026.',
  },
  {
    q: 'Is the Starbucks China Pokémon collab the same as Starbucks Japan’s?',
    a: 'No. Starbucks Japan ran its own Pokémon range from September 30, 2026. The China range is a different lineup made by Starbucks China.',
  },
  {
    q: 'Can I buy the Starbucks China Pokémon mugs outside China?',
    a: 'Not from Starbucks. Starbucks released the range in mainland China only. EBI Collectibles carries the mugs and tumblers, the storage bags, the magnetic calendar, the spinning magnet gift sets and the lenticular cards.',
  },

]

export const Route = createFileRoute('/blog/starbucks-china-pokemon-collab')({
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
  component: StarbucksCollabPost,
})

function StarbucksCollabPost() {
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
        lede="Starbucks China and Pokémon made a mug with a Pikachu hidden inside, a Pikachu mug with a lid that lights up, titanium Pikachu cups and Poké Ball cup sleeves with 14 Pokémon to collect. Storage bags, a magnetic Starbucks house calendar and spinning fridge magnets round out the range. It is a mainland China release, and EBI Collectibles carries it."
        cta={{
          heading: 'Get the Starbucks China Pokémon mugs',
          body: 'The mugs, tumblers, bags, calendar and magnets from Starbucks China, a range Starbucks released only in mainland China.',
          links: [
            { to: '/products/$id', params: { id: 'pokemon-chinese-starbucks-mug-with-poke-ball-coaster' }, label: 'Shop the hidden Pikachu mug' },
            { to: '/products/$id', params: { id: 'pokemon-chinese-starbucks-tote-bags' }, label: 'Shop the storage bags', variant: 'ghost' },
          ],
        }}
      >
        <p>
          <strong>CHINA, December 23, 2026:</strong> Starbucks China and Pokémon (<Zh>星巴克 x 宝可梦</Zh>) launched their collab across
          mainland China on December 1, 2026. The mugs and cups are the stars: Pikachu everywhere, with Eevee, Bulbasaur, Charmander, Squirtle,
          Snorlax, Psyduck and Slowpoke along for the ride. Below are the best pieces.
        </p>
        <p>
          <strong>
            Want to hear about the next Pokémon China release? <a href="#release-alerts">Get email alerts for new releases</a>.
          </strong>
        </p>

        <ul className="stat-row gold-glance" aria-label="The Starbucks China Pokémon collab at a glance">
          {GLANCE.map((g) => (
            <li key={g.label} className="stat">
              <div className="stat-num">{g.num}</div>
              <div className="stat-label">{g.label}</div>
            </li>
          ))}
        </ul>

        <h2 id="cups">The mugs and cups</h2>
        <h3>The hidden Pikachu mug</h3>
        <p>
          The 405 ml mug sits on a Poké Ball coaster and looks like a simple Kanto starters mug, with Charmander, Bulbasaur and Pikachu on
          the outside. The trick is inside: a Pikachu is printed low on the inside wall, so it comes into view as you finish your drink.
        </p>
        <Photo
          src={PRODUCT('pokemon-chinese-starbucks-mug-with-poke-ball-coaster-01-badged')}
          w={1500}
          h={1500}
          max={460}
          alt="The Starbucks China Pokémon 405 ml mug on its Poké Ball coaster"
          caption="The 405 ml mug and Poké Ball coaster."
        />

        <h3>The light-up Pikachu mug</h3>
        <p>
          A yellow 400 ml mug with a raised Pikachu and a star-shaped handle. The white cloud lid carries a magnetic lightning bolt that
          lights up.
        </p>
        <Photo
          src={SB('collab-light-up-mug-v1')}
          w={900}
          h={1200}
          max={440}
          alt="Starbucks China poster for the 400 ml Pikachu mug with the light-up lightning bolt lid"
          caption="The 400 ml light-up Pikachu mug. Image: Starbucks China."
        />

        <h3>The titanium cups</h3>
        <p>
          The 740 ml straw cup has a champagne gold titanium body with Pikachu and Eevee, and it stands in a yellow base fitted with metal
          Bulbasaur, Charmander and Squirtle pins. The small 335 ml cup has gold flecks through the titanium and Pikachu all over, plus a
          titanium Pikachu charm that works as a bag charm or a bracelet.
        </p>
        <PhotoPair
          items={[
            { src: SB('merch-titanium-straw-cup-740ml-v1'), w: 1080, h: 970, alt: 'Starbucks China poster for the 740 ml titanium Pokémon straw cup in its yellow base', caption: 'The 740 ml titanium straw cup. Image: Starbucks China.' },
            { src: SB('merch-titanium-cup-335ml-v1'), w: 1080, h: 972, alt: 'Starbucks China poster for the 335 ml titanium Pikachu cup and its charm', caption: 'The 335 ml titanium cup. Image: Starbucks China.' },
          ]}
        />

        <h3>Tumblers with extras</h3>
        <p>
          Almost every tumbler comes with something extra. The 370 ml milk-bottle tumbler has five Pikachu poses in gold line and a star
          charm where the Pikachu piece turns. The 620 ml straw cup comes with a plush pouch that flips between Charmander, Squirtle and
          Bulbasaur. The 470 ml bottle carries a matching mini bottle as a charm, the 510 ml desk tumbler has a light-up mirror charm where
          Eevee appears, and the 300 ml Pikachu mini tumbler has a lightning-tail topper that swings side to side.
        </p>
        <PhotoPair
          items={[
            { src: SB('merch-pikachu-milk-bottle-370ml-v1'), w: 1206, h: 1542, alt: 'Starbucks China poster for the 370 ml Pikachu milk-bottle tumbler and its star charm', caption: 'The 370 ml milk-bottle tumbler. Image: Starbucks China.' },
            { src: SB('merch-kanto-straw-cup-pouch-620ml-v1'), w: 1080, h: 1350, alt: 'Starbucks China poster for the 620 ml straw cup and its Kanto starters plush pouch', caption: 'The 620 ml straw cup and plush pouch. Image: Starbucks China.' },
          ]}
        />

        <h3>The Cup Buddies</h3>
        <p>
          A later group, the Cup Buddies (<Zh>杯杯好朋友</Zh>), brings in the Pokémon the first wave left out: a Snorlax bottle, an Eevee and
          Pikachu straw tumbler, a Psyduck and Slowpoke tumbler and a Kanto starters mug.
        </p>
        <Photo
          src={SB('merch-cup-buddies-lineup-v1')}
          w={1206}
          h={1177}
          max={560}
          alt="Starbucks China image of the Cup Buddies group of Pokémon cups"
          caption="The Cup Buddies. Image: Starbucks China."
        />

        <h3>Poké Ball cup sleeves</h3>
        <p>
          Even the paper cups join in. A large hot drink from the cheese latte series comes in a Poké Ball sleeve that opens to one of 14
          Pokémon at random, so every coffee is a little blind box.
        </p>
        <Photo
          src={SB('collab-poke-ball-sleeves-v1')}
          w={900}
          h={1200}
          max={420}
          alt="Starbucks China image of Pokémon paper cups in Poké Ball sleeves stacked in a pyramid"
          caption="The Poké Ball sleeves, 14 designs to collect. Image: Starbucks China."
        />

        <h2 id="bags">The bags</h2>
        <p>
          Four Pokémon storage bags, Psyduck, Slowpoke, Snorlax and Gengar, joined the collab on December 4. Each holds 13.5 litres and
          folds away into its own drawstring pouch. Starbucks China made 20,000.
        </p>
        <Photo
          src={SB('collab-storage-bags-v1')}
          w={1259}
          h={642}
          max={620}
          alt="The four Starbucks China Pokémon storage bags: Psyduck, Slowpoke, Snorlax and Gengar"
          caption="The four storage bags."
        />
        <p>
          Even the paper bags got Pokémon. Store orders went out in a Pikachu bag, and delivery orders in a Psyduck bag with a pun on its
          Chinese name, <Zh>三十分钟可达「鸭」</Zh>: Psyduck (<Zh>可达鸭</Zh>) sounds like &ldquo;can arrive&rdquo;, so it reads as
          &ldquo;there in thirty minutes&rdquo;.
        </p>
        <Photo
          src={SB('collab-paper-bag-pikachu-v1')}
          w={900}
          h={1200}
          max={420}
          alt="Starbucks China image of the Pikachu paper bag with a Pikachu plush beside it"
          caption="The in-store Pikachu paper bag. Image: Starbucks China."
        />

        <h2 id="calendar">The magnetic calendar</h2>
        <p>
          A desk calendar shaped like a little Starbucks café, with Pokémon looking out of the windows. The dates and the Pokémon pieces are
          all magnets, so you move them around each month and use it again every year. It arrived on December 8.
        </p>
        <Photo
          src={SB('collab-calendar-v1')}
          w={1000}
          h={1000}
          max={480}
          alt="The Starbucks China Pokémon magnetic house calendar"
          caption="The magnetic Starbucks house calendar."
        />

        <h2 id="magnets">The spinning fridge magnets</h2>
        <p>
          Two magnets with a Poké Ball in the middle that spins when you flick it. Halo Spin (<Zh>光环旋转款</Zh>) is all Pikachu, and
          Celebration Moment (<Zh>欢聚时刻款</Zh>) has Pikachu with Bulbasaur, Charmander and Squirtle. Each came in a gift set with a
          Starbucks China card.
        </p>
        <PhotoPair
          items={[
            { src: SB('collab-magnet-halo-v1'), w: 1000, h: 1000, alt: 'The Starbucks China Pokémon Halo Spin fridge magnet', caption: 'Halo Spin.' },
            { src: SB('collab-magnet-partners-v1'), w: 1000, h: 1000, alt: 'The Starbucks China Pokémon Celebration Moment fridge magnet', caption: 'Celebration Moment.' },
          ]}
        />

        <h2 id="how-fans-got-them">How fans got them</h2>
        <p>
          In short: with drinks and food at Starbucks in mainland China from December 1, while stocks lasted. This is the whole collab in
          one shot.
        </p>
        <Photo
          src={SB('collab-lineup-v1')}
          w={900}
          h={1200}
          max={460}
          alt="Starbucks China image of the whole Pokémon collab lineup: cups, sleeves, cards, bags and merchandise"
          caption="The Starbucks China x Pokémon lineup. Image: Starbucks China."
        />
        <p>
          Starbucks Japan ran its own Pokémon range in September with different products. Everything in this post is from Starbucks
          China.
        </p>

        <h2 id="lenticular-cards">Also in the collab: lenticular cards</h2>
        <p>
          Starbucks China also gave away 11 Pokémon lenticular cards with drinks, including Pikachu, Gengar, Mew and Eevee. Every design is
          in our <Link to="/blog/starbucks-china-pokemon-lenticular-cards">Starbucks China lenticular cards post</Link>, and you can{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-starbucks-lenticular-cards' }}>
            shop the cards here
          </Link>
          .
        </p>

        <h2 id="at-ebi">The Starbucks collab at EBI Collectibles</h2>
        <p>
          We carry the{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-starbucks-mug-with-poke-ball-coaster' }}>
            hidden Pikachu mug
          </Link>{' '}
          and more of the tumblers, the{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-starbucks-tote-bags' }}>
            storage bags
          </Link>
          , the{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-starbucks-perpetual-calendar' }}>
            magnetic calendar
          </Link>
          , the{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-starbucks-fridge-magnet-gift-sets' }}>
            spinning magnet gift sets
          </Link>
          , shipped from the US.
        </p>

        <h2 id="release-alerts">New release alerts</h2>
        <BlogEmailSignup
          heading="Get email alerts for new releases"
          body="Leave your email and we will let you know about new Pokémon China releases like this one."
          source="blog-starbucks-china-pokemon-collab"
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
