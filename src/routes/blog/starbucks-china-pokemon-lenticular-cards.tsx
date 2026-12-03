import { Zh, zh } from '~/components/blog/Zh'
import { BlogEmailSignup } from '~/components/blog/BlogEmailSignup'
import { createFileRoute, Link } from '@tanstack/react-router'
import blogCssUrl from '~/styles/blog.css?url'
import { BLOG_POSTS, BLOG_SITE_URL, blogSeoDescription, blogSeoTitle, blogShareImage } from '~/data/blog-posts'
import { BlogPostLayout } from '~/components/blog/BlogPostLayout'
import { getBlogPostStatus } from '~/server/blog-status'
import { safeJsonLd } from '~/lib/gem-sets/head'
import { SITE_URL } from '~/lib/gem-sets/constants'

const post = BLOG_POSTS.find((p) => p.slug === 'starbucks-china-pokemon-lenticular-cards')!

const GLANCE = [
  { num: '11', label: 'Card designs in all' },
  { num: '2', label: 'Sets: 6 in store, 5 by delivery' },
  { num: '0', label: 'Rare or secret versions' },
  { num: '68 × 95', label: 'Millimetres, bigger than a TCG card' },
  { num: 'China', label: 'Only, December 2026' },
]

// The 11 designs. Each card prints the Pokémon's English name and a short Chinese
// slogan, most of them puns on the Pokémon's Chinese name. Translations are ours.
const CARDS: { set: 'In store' | 'Delivery'; name: string; zh: string; en: string }[] = [
  { set: 'In store', name: 'Pikachu', zh: '今日电量充足', en: 'Fully charged today' },
  { set: 'In store', name: 'Charmander', zh: '保持热烈', en: 'Stay fired up' },
  { set: 'In store', name: 'Eevee', zh: '快乐「伊布」到位', en: 'Happiness in one go (伊布, Eevee, sounds like 一步, "one step")' },
  { set: 'In store', name: 'Jigglypuff', zh: '保持可爱', en: 'Stay cute' },
  { set: 'In store', name: 'Psyduck', zh: '万事「可达」', en: 'Everything within reach (可达 is the start of 可达鸭, Psyduck)' },
  { set: 'In store', name: 'Primarina', zh: '对生活保持优雅', en: 'Stay graceful about life' },
  { set: 'Delivery', name: 'Meowth', zh: '「喵」不可言', en: 'Too wonderful for words (喵, "meow", replaces 妙, "wonderful")' },
  { set: 'Delivery', name: 'Mew', zh: '梦想成真', en: 'Dreams come true (梦, "dream", starts Mew’s Chinese name, 梦幻)' },
  { set: 'Delivery', name: 'Ditto', zh: '「百变」应万变', en: 'Ready for anything (百变 starts Ditto’s Chinese name, 百变怪)' },
  { set: 'Delivery', name: 'Mimikyu', zh: '「谜」之心动了', en: 'A mysterious crush (谜 starts Mimikyu’s Chinese name, 谜拟Q)' },
  { set: 'Delivery', name: 'Gengar', zh: '好运如影随行', en: 'Good luck follows you like a shadow' },
]

const TOC = [
  { id: 'cards', label: 'All 11 cards' },
  { id: 'card-by-card', label: 'What the slogans say' },
  { id: 'history', label: 'Starbucks and Pokémon: China’s collab in context' },
  { id: 'two-sets', label: 'Two sets, two backs, two kinds of packaging' },
  { id: 'real-cards', label: 'Are they real Pokémon cards?' },
  { id: 'storage', label: 'Size, storage and grading' },
  { id: 'outside-china', label: 'How to get them outside China' },
  { id: 'faq', label: 'FAQ' },
]

const SB = (f: string) => `${SITE_URL}/assets/blog/starbucks-china/${f}.webp`
const slug = (name: string) => name.toLowerCase()

function CardGrid({ set }: { set: 'In store' | 'Delivery' }) {
  return (
    <ul className="card-grid cols-3">
      {CARDS.filter((c) => c.set === set).map((c) => (
        <li key={c.name}>
          <figure>
            <img src={SB(`card-${slug(c.name)}`)} alt={`Starbucks China Pokémon lenticular card: ${c.name}, ${c.set.toLowerCase()}`} loading="lazy" width={214} height={300} />
            <figcaption>
              <strong>{c.name}</strong>
              <span lang="zh-Hans">{c.zh}</span>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  )
}

function Pair({ items }: { items: { file: string; w: number; h: number; alt: string; caption: string }[] }) {
  return (
    <div style={{ display: 'flex', gap: 24, justifyContent: 'center', alignItems: 'flex-end', flexWrap: 'wrap', margin: '24px auto 30px' }}>
      {items.map((i) => (
        <figure key={i.file} style={{ margin: 0, width: i.w, maxWidth: '45%', textAlign: 'center' }}>
          <img src={SB(i.file)} alt={i.alt} loading="lazy" width={i.w} height={i.h} style={{ display: 'block', width: '100%', height: 'auto', filter: 'drop-shadow(0 6px 14px rgb(0 0 0 / .28))' }} />
          <figcaption className="table-note" style={{ marginTop: 8 }}>{i.caption}</figcaption>
        </figure>
      ))}
    </div>
  )
}

const FAQ = [
  {
    q: 'What are the Starbucks China Pokémon lenticular cards?',
    a: 'Eleven Pokémon lenticular cards (光栅卡) made for the Starbucks China and Pokémon collaboration in December 2026. Each shows one Pokémon with a Chinese slogan. They were given with drinks in mainland China only.',
  },
  {
    q: 'Which Pokémon are on the Starbucks China cards?',
    a: 'Eleven. In-store set: Pikachu, Charmander, Eevee, Jigglypuff, Psyduck and Primarina. Delivery set: Meowth, Mew, Ditto, Mimikyu and Gengar.',
  },
  {
    q: 'Is there a rare or secret Starbucks Pokémon card?',
    a: 'No. The 11 designs are the whole lineup, with no rare, gold or secret version.',
  },
  {
    q: 'What is the difference between the in-store and delivery cards?',
    a: 'Different Pokémon, different backs and different packaging. In-store cards come one at a time, at random, in a sealed gold foil pack and have a yellow back. Delivery cards come in purple foil packs, one card each, and some delivery orders came with a purple box of five packs, one of each design. Delivery cards have a purple back.',
  },
  {
    q: 'Are the Starbucks lenticular cards real Pokémon TCG cards?',
    a: 'They are official Starbucks China and Pokémon collectibles, with both logos on every card, but they are not Pokémon Trading Card Game cards. They have no HP, attacks or game text and cannot be played.',
  },
  {
    q: 'How big are the Starbucks Pokémon lenticular cards?',
    a: 'About 68 × 95 mm, a little bigger than a standard Pokémon card (63 × 88 mm). Standard penny sleeves are too small. The bare card fits a 3 × 4 inch toploader.',
  },
  {
    q: 'Can I get the Starbucks Pokémon cards in the US or UK?',
    a: 'Not from Starbucks. The cards were given out in mainland China only, so outside China they are bought second hand. EBI Collectibles sells sealed in-store packs, every single card and the sealed delivery set.',
  },
  {
    q: 'How long will the cards be available?',
    a: 'Starbucks China gives them out until December 30, 2026, while stores have stock. After that, the only supply is what collectors already picked up.',
  },
  {
    q: 'Is this the same as the Starbucks Japan Pokémon collaboration?',
    a: 'No. Starbucks Japan ran its own Pokémon 30th anniversary collaboration from September 30, 2026: 41 items and a Pikachu Honey Cream Latte, but no cards. Starbucks China’s December range is a different lineup, and the lenticular cards are only from Starbucks China.',
  },
  {
    q: 'Is the Starbucks China Pokémon collab part of a worldwide release?',
    a: 'No. It is a mainland China program, one of several Pokémon 30th anniversary brand collaborations in 2026. Starbucks Japan ran its own, different range in September, and Pokémon has not announced Starbucks collaborations anywhere else.',
  },
  {
    q: 'Does EBI Collectibles sell the Starbucks cards?',
    a: 'Yes. We sell sealed in-store packs, every single card and the sealed delivery set of five, alongside our Simplified Chinese Pokémon TCG booster boxes and official Pokémon China merchandise.',
  },
]

export const Route = createFileRoute('/blog/starbucks-china-pokemon-lenticular-cards')({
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
  component: StarbucksLenticularCardsPost,
})

function StarbucksLenticularCardsPost() {
  const status = Route.useLoaderData()
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: status.liveAt?.slice(0, 10) ?? post.date,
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
        updated={status.liveAt}
        wide
        post={post}
        lede="Starbucks China and Pokémon made 11 lenticular cards for their December 2026 collaboration, from Pikachu and Eevee to Mew and Gengar. Here is every card, what each slogan means, how this fits Starbucks and Pokémon’s 30th anniversary collabs, how to tell the two sets apart and how to get them from outside China."
        cta={{
          heading: 'Get the Starbucks China Pokémon cards',
          body: 'We sell the Starbucks China lenticular cards, the China-only giveaway you cannot get from any Starbucks outside mainland China.',
          links: [
            { to: '/products/$id', params: { id: 'pokemon-chinese-starbucks-lenticular-cards' }, label: 'Shop the Starbucks cards' },
            { to: '/products/$id', params: { id: 'pokemon-chinese-30th-celebration-booster-box' }, label: 'Shop 30th Celebration', variant: 'ghost' },
          ],
        }}
      >
        <p>
          Starbucks China and Pokémon (<Zh>星巴克 x 宝可梦</Zh>) launched a collaboration in mainland China in December 2026, and the
          pieces collectors want are its 11 lenticular cards (<Zh>宝可梦光栅卡</Zh>), one Pokémon per card, each with a Chinese
          slogan. They were only given out in China, with drinks, and no other country&rsquo;s Starbucks has them, so outside China
          they are a resale-only collectible.
        </p>
        <p>
          <strong>
            Want more Pokémon China news like this? <a href="#news-signup">Join our email list</a>.
          </strong>
        </p>

        <ul className="stat-row gold-glance" aria-label="The Starbucks China Pokémon lenticular cards at a glance">
          {GLANCE.map((g) => (
            <li key={g.label} className="stat">
              <div className="stat-num">{g.num}</div>
              <div className="stat-label">{g.label}</div>
            </li>
          ))}
        </ul>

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

        <h2 id="cards">All 11 cards</h2>
        <p>
          Two sets. In store: Pikachu, Charmander, Eevee, Jigglypuff, Psyduck and Primarina. Delivery: Meowth, Mew, Ditto, Mimikyu
          and Gengar.
        </p>
        <h3>In-store set: 6 cards</h3>
        <CardGrid set="In store" />
        <h3>Delivery set: 5 cards</h3>
        <CardGrid set="Delivery" />

        <h2 id="card-by-card">What the slogans say</h2>
        <p>
          Every slogan is a short line of encouragement, and most are puns on the Pokémon&rsquo;s Chinese name. The translations are
          ours.
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-cards" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-cards" className="sr-only">
              The 11 Starbucks China Pokémon lenticular cards: set and slogan
            </caption>
            <thead>
              <tr>
                <th scope="col">Pokémon</th>
                <th scope="col">Set</th>
                <th scope="col">Slogan</th>
                <th scope="col">What it means</th>
              </tr>
            </thead>
            <tbody>
              {CARDS.map((c) => (
                <tr key={c.name}>
                  <th scope="row">{c.name}</th>
                  <td>{c.set}</td>
                  <td>
                    <Zh>{c.zh}</Zh>
                  </td>
                  <td>{zh(c.en)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 id="history">Starbucks and Pokémon: China&rsquo;s collab in context</h2>
        <ul>
          <li>
            <strong>September 2026, Japan.</strong> Starbucks Japan opened the Starbucks and Pokémon partnership on September 30,
            2026, as part of Pokémon&rsquo;s 30th anniversary: 41 items, mostly drinkware and coffee gear, plus a Pikachu Honey
            Cream Latte. No cards; the closest it came was a sticker set and postcards.
          </li>
          <li>
            <strong>December 2026, China.</strong> Starbucks China followed on December 1 with a completely different range, built
            mostly on original 151 Pokémon such as Pikachu, Eevee, Psyduck and the Kanto starters. The 11 lenticular cards are part
            of this range only.
          </li>
          <li>
            <strong>One of many 30th anniversary collabs.</strong> Both sit in Pokémon&rsquo;s 30th anniversary year of brand
            partnerships, alongside UNIQLO, Casetify and Adidas. They are separate regional programs, not one worldwide release.
          </li>
          <li>
            <strong>Nowhere else, so far.</strong> Pokémon has not announced a Starbucks collaboration for any other country, and
            no reissue of the cards has been announced.
          </li>
        </ul>
        <p>
          That makes these cards unique to China twice over: no other Starbucks gave out Pokémon cards, and Japan&rsquo;s
          collaboration had none at all.
        </p>

        <h2 id="two-sets">Two sets, two backs, two kinds of packaging</h2>
        <p>The two sets were packed differently in China, and that changes what you are buying:</p>
        <ul>
          <li>
            <strong>In-store set: random, one per pack.</strong> Each sealed gold foil pack holds one of the six in-store cards at
            random. A sealed pack could be any of them; to get a specific Pokémon, buy an opened card.
          </li>
          <li>
            <strong>Delivery set: packs, and a box of all five.</strong> Delivery cards come in purple foil packs, one of the five
            at random. Some delivery orders came with the purple box instead: five packs inside, one of each design, Mew, Mimikyu,
            Meowth, Gengar and Ditto. A sealed box is the complete delivery set.
          </li>
        </ul>
        <Pair
          items={[
            { file: 'pack-instore', w: 218, h: 362, alt: 'The gold foil Starbucks China Pokémon in-store card pack, printed with I choose you! in Chinese and Psyduck, Jigglypuff, Pikachu, Eevee, Charmander and Primarina', caption: 'In-store pack: gold foil, one card' },
            { file: 'box-delivery', w: 228, h: 361, alt: 'The purple Starbucks China Pokémon delivery card box, printed with I choose you! in Chinese and Mew, Mimikyu, Meowth, Gengar and Ditto', caption: 'Delivery box: five packs, one of each' },
          ]}
        />
        <p>
          Both carry the same line, <Zh>就决定是你了！</Zh>, the Chinese for &ldquo;I choose you!&rdquo; The backs match the
          packaging, which tells you which set a loose card is from:
        </p>
        <ul>
          <li>
            <strong>In-store back:</strong> yellow, with Psyduck, Jigglypuff, Pikachu, Eevee, Charmander and Primarina together.
          </li>
          <li>
            <strong>Delivery back:</strong> purple, with Mew, Mimikyu, Meowth, Gengar and Ditto.
          </li>
        </ul>
        <Pair
          items={[
            { file: 'back-instore', w: 180, h: 249, alt: 'The yellow back of a Starbucks China Pokémon in-store card, with Psyduck, Jigglypuff, Pikachu, Eevee, Charmander and Primarina', caption: 'In-store back' },
            { file: 'back-delivery', w: 180, h: 254, alt: 'The purple back of a Starbucks China Pokémon delivery card, with Mew, Mimikyu, Meowth, Gengar and Ditto', caption: 'Delivery back' },
          ]}
        />

        <h2 id="real-cards">Are they real Pokémon cards?</h2>
        <p>
          They are official collectibles, with the Starbucks and Pokémon logos on the front and back, but they are not Pokémon
          Trading Card Game cards. There is no HP, no attacks and no game text, so they cannot go in a deck. Think of them as display
          pieces.
        </p>
        <p>
          If you want official Pikachu cards from China that you can play, they come in Simplified Chinese booster packs: every pack of
          the 30th Celebration set has a Pikachu. See our <Link to="/blog/30th-celebration-set-guide">30th Celebration set guide</Link>.
        </p>

        <h2 id="storage">Size, storage and grading</h2>
        <ul>
          <li>
            <strong>Size.</strong> About 68 × 95 mm, a little bigger than a Pokémon TCG card (63 × 88 mm).
          </li>
          <li>
            <strong>Sleeves.</strong> Standard penny sleeves will not fit. The bare card fits a 3 × 4 inch toploader.
          </li>
          <li>
            <strong>Surface.</strong> Lenticular ridges scratch and pick up dust easily. Store them flat and keep them apart from loose
            cards.
          </li>
          <li>
            <strong>Grading.</strong> Since these are not TCG cards and are an unusual size, check with the grading company before
            sending one in. Lenticular cards also vary in print quality, so look closely at the edges and surface before you pay to
            grade one.
          </li>
        </ul>

        <h2 id="outside-china">How to get them outside China</h2>
        <p>
          Starbucks only gave the cards out in mainland China, until December 30, 2026, so outside China they are a second-hand
          collectible. <strong>We sell them:</strong> sealed in-store packs, every single card and the sealed delivery set of five, on
          our <Link to="/products/$id" params={{ id: 'pokemon-chinese-starbucks-lenticular-cards' }}>Starbucks China lenticular cards page</Link>.
        </p>
        <p>Wherever you buy, check these first:</p>
        <ul>
          <li>
            <strong>Want one Pokémon? Buy an opened card.</strong> A sealed in-store pack could hold any of the six.
          </li>
          <li>
            <strong>Want the delivery five? Buy the sealed box.</strong> It holds one pack of each design. A single purple pack could be any of the five.
          </li>
          <li>
            <strong>Check the back.</strong> Yellow for the in-store set, purple for delivery. Ask for a photo if the listing shows only
            the front.
          </li>
          <li>
            <strong>Ask for photos of the actual card.</strong> Front, back and edges, to check for scratches on the lenticular surface.
          </li>
          <li>
            <strong>Watch for fan-made cards.</strong> Unofficial lenticular cards are sold too. A genuine one shows the Starbucks and
            Pokémon logos and matches one of the 11 designs above.
          </li>
        </ul>

        <h2 id="news-signup">More Pokémon China news</h2>
        <p>Join our email list below to get more news like this.</p>
        <BlogEmailSignup heading="Get more news like this" body="Join our email list." source="blog-starbucks-lenticular-cards" doneText="You're on the list." />

        <h2 id="at-ebi">Pokémon from China at EBI Collectibles</h2>
        <p>
          We sell the{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-starbucks-lenticular-cards' }}>
            Starbucks China Pokémon lenticular cards
          </Link>
          , plus official Simplified Chinese Pokémon TCG and Pokémon China
          merchandise. For more Pikachu from China, there is the{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-30th-celebration-booster-box' }}>
            30th Celebration booster box
          </Link>{' '}
          (a Pikachu in every pack) and the{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-pikachu-30th-celebration-plush-keychain' }}>
            Pikachu 30th plush keychain
          </Link>
          . Browse everything in <Link to="/shop" search={{ category: 'Chinese Pokémon Products' }}>Chinese Pokémon products</Link>.
        </p>
        <p>More Pokémon China news and guides:</p>
        <ul>
          <li>
            <Link to="/blog/pokemon-30th-shanghai-gold-pikachu-cards-news">30 Pikachu cards made of real gold, on show in Shanghai</Link>
          </li>
          <li>
            <Link to="/blog/simplified-vs-traditional-chinese-pokemon-cards">Simplified vs Traditional Chinese Pokémon cards</Link>
          </li>
          <li>
            <Link to="/blog/chinese-pokemon-sets-in-order">Every Simplified Chinese Pokémon TCG set in order</Link>
          </li>
        </ul>

        <h2 id="faq">FAQ</h2>
        <div className="faq">
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{zh(f.a)}</p>
            </details>
          ))}
        </div>
      </BlogPostLayout>
    </>
  )
}
