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
// Art notes describe the card fronts as printed.
const CARDS: { set: 'In store' | 'Delivery'; name: string; zh: string; en: string; art: string }[] = [
  { set: 'In store', name: 'Pikachu', zh: '今日电量充足', en: 'Fully charged today', art: 'Pikachu waving, with its lightning tail breaking out past the edge of the card, on bright yellow.' },
  { set: 'In store', name: 'Charmander', zh: '保持热烈', en: 'Stay fired up', art: 'Charmander mid-cheer with its tail flame lit, on orange.' },
  { set: 'In store', name: 'Eevee', zh: '快乐「伊布」到位', en: 'Happiness in one go (伊布, Eevee, sounds like 一步, "one step")', art: 'Eevee mid-stride, ears up, on warm amber.' },
  { set: 'In store', name: 'Jigglypuff', zh: '保持可爱', en: 'Stay cute', art: 'Jigglypuff floating with a big wide-eyed stare, on soft pink.' },
  { set: 'In store', name: 'Psyduck', zh: '万事「可达」', en: 'Everything within reach (可达 is the start of 可达鸭, Psyduck)', art: 'Psyduck clutching its head in its classic headache pose, on yellow.' },
  { set: 'In store', name: 'Primarina', zh: '对生活保持优雅', en: 'Stay graceful about life', art: 'Primarina swimming through the frame, the only blue card in the set.' },
  { set: 'Delivery', name: 'Meowth', zh: '「喵」不可言', en: 'Too wonderful for words (喵, "meow", replaces 妙, "wonderful")', art: 'Meowth leaping with one paw raised and its gold charm showing, on yellow.' },
  { set: 'Delivery', name: 'Mew', zh: '梦想成真', en: 'Dreams come true (梦, "dream", starts Mew’s Chinese name, 梦幻)', art: 'Mew diving head first, tail curling up the card, on lilac with a little star.' },
  { set: 'Delivery', name: 'Ditto', zh: '「百变」应万变', en: 'Ready for anything (百变 starts Ditto’s Chinese name, 百变怪)', art: 'Ditto as one big smiling purple blob filling the middle of the card.' },
  { set: 'Delivery', name: 'Mimikyu', zh: '「谜」之心动了', en: 'A mysterious crush (谜 starts Mimikyu’s Chinese name, 谜拟Q)', art: 'Mimikyu in its scribbled Pikachu disguise with its stick tail, on pale yellow.' },
  { set: 'Delivery', name: 'Gengar', zh: '好运如影随行', en: 'Good luck follows you like a shadow', art: 'Gengar arms wide with its huge grin, filling the card edge to edge, on purple.' },
]

const TOC = [
  { id: 'cards', label: 'All 11 cards' },
  { id: 'card-by-card', label: 'Card by card' },
  { id: 'best', label: 'The standouts' },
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
    <div style={{ display: 'flex', gap: 24, justifyContent: 'center', alignItems: 'flex-end', flexWrap: 'wrap', margin: '24px 0 30px' }}>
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
    a: 'Eleven Pokémon lenticular cards (光栅卡) made for the Starbucks China and Pokémon collaboration in December 2026. Each shows one Pokémon in a 3D-style layered picture over a Starbucks cup and Poké Ball design, with a Chinese slogan. They were given with drinks in mainland China only.',
  },
  {
    q: 'Which Pokémon are on the Starbucks China cards?',
    a: 'Eleven. In-store set: Pikachu, Charmander, Eevee, Jigglypuff, Psyduck and Primarina. Delivery set: Meowth, Mew, Ditto, Mimikyu and Gengar.',
  },
  {
    q: 'Is there a rare or secret Starbucks Pokémon card?',
    a: 'No. The 11 designs are the whole lineup, with no rare, gold or secret version. The appeal comes down to the Pokémon and the art; our picks are Pikachu, Gengar and Mew.',
  },
  {
    q: 'What is the difference between the in-store and delivery cards?',
    a: 'Different Pokémon, different backs and different packaging. In-store cards come one at a time, at random, in a sealed gold foil pack and have a yellow back. Delivery cards come as a set of five in a purple box and have a purple back.',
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
    a: 'Not from Starbucks. The cards were given out in mainland China only. Outside China you buy them from resellers, at asking prices of about $13 for one card and about $43 for the delivery box of five.',
  },
  {
    q: 'How long will the cards be available?',
    a: 'Starbucks China gives them out until December 30, 2026, while stores have stock. After that, the only supply is what collectors already picked up.',
  },
  {
    q: 'Is this the same as the Starbucks Japan Pokémon collaboration?',
    a: 'No. Starbucks Japan ran its own Pokémon 30th anniversary collaboration in September 2026 with a different lineup. The lenticular cards are only from Starbucks China.',
  },
  {
    q: 'Does EBI Collectibles sell the Starbucks cards?',
    a: 'No. We sell Simplified Chinese Pokémon TCG booster boxes and official Pokémon China merchandise, not the Starbucks cards.',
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
        lede="Starbucks China and Pokémon made 11 lenticular cards for their December 2026 collaboration, from Pikachu and Eevee to Mew and Gengar. Here is every card up close, what each slogan means, our standouts, how to tell the two sets apart and how to get them from outside China."
        cta={{
          heading: 'Shop Simplified Chinese Pokémon',
          body: 'We do not sell the Starbucks cards. For Pikachu from China, try the 30th Celebration booster box and the Pikachu 30th plush keychain.',
          links: [
            { to: '/products/$id', params: { id: 'pokemon-chinese-30th-celebration-booster-box' }, label: 'Shop 30th Celebration' },
            { to: '/blog/pokemon-30th-shanghai-gold-pikachu-cards-news', label: 'Read about the gold Pikachu cards', variant: 'ghost' },
          ],
        }}
      >
        <p>
          Starbucks China and Pokémon (<Zh>星巴克 x 宝可梦</Zh>) launched a collaboration in mainland China in December 2026, and the
          pieces collectors want are its 11 lenticular cards (<Zh>宝可梦光栅卡</Zh>). Each one is a 3D-style picture of a single
          Pokémon, layered over a Starbucks cup and Poké Ball backdrop, with the two logos on top and a Chinese pun slogan along the
          bottom. They were only given out in China, with drinks, so outside China they are a resale-only collectible.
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
          The lineup splits into two sets. The six in-store cards are the bright ones: yellow, orange, amber, pink and one blue. The
          five delivery cards lean purple and pale yellow, built around Gengar and Mew.
        </p>
        <h3>In-store set: 6 cards</h3>
        <CardGrid set="In store" />
        <h3>Delivery set: 5 cards</h3>
        <CardGrid set="Delivery" />

        <h2 id="card-by-card">Card by card</h2>
        <p>
          Every slogan is a short line of encouragement, and most are puns on the Pokémon&rsquo;s Chinese name. The translations are
          ours.
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-cards" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-cards" className="sr-only">
              The 11 Starbucks China Pokémon lenticular cards: set, artwork and slogan
            </caption>
            <thead>
              <tr>
                <th scope="col">Pokémon</th>
                <th scope="col">Set</th>
                <th scope="col">On the card</th>
                <th scope="col">Slogan</th>
                <th scope="col">What it means</th>
              </tr>
            </thead>
            <tbody>
              {CARDS.map((c) => (
                <tr key={c.name}>
                  <th scope="row">{c.name}</th>
                  <td>{c.set}</td>
                  <td>{c.art}</td>
                  <td>
                    <Zh>{c.zh}</Zh>
                  </td>
                  <td>{zh(c.en)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 id="best">The standouts</h2>
        <p>There is no rare version of any card, so the chase is about the Pokémon and the art. Our picks:</p>
        <ul>
          <li>
            <strong>Pikachu.</strong> The face of the collaboration, and the one card where the art breaks the frame: the lightning
            tail runs off the edge.
          </li>
          <li>
            <strong>Gengar.</strong> The boldest card in the set. Gengar fills it edge to edge, and the deep purple is the strongest
            colour in either set.
          </li>
          <li>
            <strong>Mew.</strong> A clean, elegant pose, head first with the tail curling up the card. A Mythical Pokémon on a
            giveaway card is always going to draw attention.
          </li>
          <li>
            <strong>Mimikyu.</strong> The most fun design: a Pokémon dressed as Pikachu, on a Pikachu collaboration card.
          </li>
          <li>
            <strong>Primarina.</strong> The odd one out, the only Generation 7 starter and the only blue card, which makes it the
            design that stands out most in a full set.
          </li>
        </ul>

        <h2 id="two-sets">Two sets, two backs, two kinds of packaging</h2>
        <p>The two sets were packed differently in China, and that changes what you are buying:</p>
        <ul>
          <li>
            <strong>In-store set: random, one per pack.</strong> Each sealed gold foil pack holds one of the six in-store cards at
            random. A sealed pack could be any of them; to get a specific Pokémon, buy an opened card.
          </li>
          <li>
            <strong>Delivery set: all five in one box.</strong> The purple box holds the five delivery cards, Mew, Mimikyu, Meowth,
            Gengar and Ditto, so a sealed box is the complete delivery set.
          </li>
        </ul>
        <Pair
          items={[
            { file: 'pack-instore', w: 218, h: 362, alt: 'The gold foil Starbucks China Pokémon in-store card pack, printed with I choose you! in Chinese and Psyduck, Jigglypuff, Pikachu, Eevee, Charmander and Primarina', caption: 'In-store pack: gold foil, one card' },
            { file: 'box-delivery', w: 228, h: 361, alt: 'The purple Starbucks China Pokémon delivery card box, printed with I choose you! in Chinese and Mew, Mimikyu, Meowth, Gengar and Ditto', caption: 'Delivery box: purple, all five' },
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
            { file: 'back-instore', w: 128, h: 177, alt: 'The yellow back of a Starbucks China Pokémon in-store card, with Psyduck, Jigglypuff, Pikachu, Eevee, Charmander and Primarina', caption: 'In-store back' },
            { file: 'back-delivery', w: 128, h: 180, alt: 'The purple back of a Starbucks China Pokémon delivery card, with Mew, Mimikyu, Meowth, Gengar and Ditto', caption: 'Delivery back' },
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
          Starbucks only gave the cards out in mainland China, until December 30, 2026. Outside China, you buy them second hand from
          collectors and resellers. Resellers based in China listed them within a day of launch, at asking prices of about $13 for a
          single card and about $43 for the sealed delivery box of five. These are asking prices, not sales, and prices on a new
          giveaway move a lot in the first weeks.
        </p>
        <p>Before you buy:</p>
        <ul>
          <li>
            <strong>Want one Pokémon? Buy an opened card.</strong> A sealed in-store pack could hold any of the six.
          </li>
          <li>
            <strong>Want the delivery five? Buy the sealed box.</strong> It holds all five, so it is usually the best value.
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
          We do not sell the Starbucks cards. We sell official Simplified Chinese Pokémon TCG and Pokémon China merchandise. For Pikachu, there is the{' '}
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
