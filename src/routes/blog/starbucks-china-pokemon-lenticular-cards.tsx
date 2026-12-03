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

// At-a-glance strip under the lead. The lineup, packaging and card backs are
// taken from the cards and packs themselves.
const GLANCE = [
  { num: '30', label: 'Days: December 1 to 30, 2026' },
  { num: '11', label: 'Card designs: 6 in store, 5 by delivery' },
  { num: '128', label: 'Pokémon themed stores in 18 cities' },
  { num: '8,888', label: 'Stamp rally medals, nationwide' },
  { num: '0', label: 'Rare or secret card versions' },
]

// The campaign calendar, from Starbucks China's announcements. No prices (owner rule: no yuan figures).
const CALENDAR = [
  { date: 'December 1', what: 'Lenticular cards, cheese latte drinks, Pokémon puddings, drinkware, hoodies, cup sleeves and the themed store stamp rally' },
  { date: 'December 4', what: 'Four storage pouches, including Psyduck, Slowpoke and Gengar, one at random with a designated food or drink set' },
  { date: 'December 8', what: 'A Pokémon magnetic calendar, with a designated grande drink set' },
  { date: 'December 18', what: 'Three character spoons: Snorlax, Psyduck and Slowpoke, with a designated food or drink set' },
  { date: 'December 30', what: 'The campaign ends. Cards and gifts are given while each store has stock' },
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
  { id: 'how-to-get', label: 'How to get them' },
  { id: 'backs', label: 'Telling the two sets apart' },
  { id: 'real-cards', label: 'Are they real Pokémon cards?' },
  { id: 'when-where', label: 'When and where' },
  { id: 'calendar', label: 'The campaign calendar' },
  { id: 'stamp-rally', label: 'The themed store stamp rally' },
  { id: 'outside-china', label: 'How to get them outside China' },
  { id: 'collab', label: 'The rest of the collaboration' },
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
    a: 'Free Pokémon lenticular cards (光栅卡) that Starbucks China gives with a designated drink. The collaboration started in mainland China on December 1, 2026. There are 11 designs, and each picture shifts as you tilt the card.',
  },
  {
    q: 'Which Pokémon are on the Starbucks China cards?',
    a: 'Eleven. In store: Pikachu, Charmander, Eevee, Jigglypuff, Psyduck and Primarina. By delivery: Meowth, Mew, Ditto, Mimikyu and Gengar.',
  },
  {
    q: 'How do you get a Starbucks Pokémon lenticular card?',
    a: 'Buy a designated grande drink at a participating Starbucks in mainland China for one of the six in-store designs, at random, sealed in a gold foil pack. A designated delivery set ordered in the Starbucks China app or mini program comes with the purple box, which holds all five delivery designs. You need both to complete the set.',
  },
  {
    q: 'Is there a rare or secret Starbucks Pokémon card?',
    a: 'No. The lineup is 11 designs with no rare, gold or secret version. In-store cards come one at a time in sealed packs, so expect duplicates. The delivery box holds all five delivery designs, so it has no duplicates.',
  },
  {
    q: 'When does the Starbucks China Pokémon collaboration end?',
    a: 'December 30, 2026. It started on December 1. Cards and gifts are given while each store has stock, and some stores received only a small allocation, so they can run out earlier.',
  },
  {
    q: 'How big are the Starbucks Pokémon lenticular cards?',
    a: 'About 68 × 95 mm, a little bigger than a standard Pokémon card (63 × 88 mm). Standard card sleeves are too small. The bare card fits a 3 × 4 inch toploader.',
  },
  {
    q: 'What is the Starbucks Pokémon stamp rally?',
    a: 'A collecting challenge at the 128 Pokémon themed stores. Buy the designated set for the stamp book, pick a route of four themed stores in the Starbucks app, and collect stamps and stickers at each one for the full set of seven Pokémon stickers. Finishing qualifies you to redeem a collaboration medal, limited to 8,888 nationwide, first come, first served.',
  },
  {
    q: 'Are the Starbucks lenticular cards real Pokémon TCG cards?',
    a: 'They are official Starbucks China and Pokémon collectibles, with both logos on every card, but they are not Pokémon Trading Card Game cards. They have no HP, attacks or game text and cannot be played.',
  },
  {
    q: 'How can I tell an in-store card from a delivery card?',
    a: 'By the back. In-store cards have a yellow back with Pikachu, Eevee, Charmander, Jigglypuff, Psyduck and Primarina. Delivery cards have a purple back with Mew, Mimikyu, Meowth, Gengar and Ditto.',
  },
  {
    q: 'Can I get the Starbucks Pokémon cards in the US?',
    a: 'Not from Starbucks. The cards are given out in mainland China only. Resellers based in China list them online, at asking prices of about $13 for one card and about $43 for the delivery box of five.',
  },
  {
    q: 'Is this the same as the Starbucks Japan Pokémon collaboration?',
    a: 'No. Starbucks Japan ran its own Pokémon 30th anniversary collaboration in September 2026: 41 items built around 12 original illustrations of Pokémon and baristas. The Starbucks China range is a different lineup, and the lenticular cards are only from Starbucks China.',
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
        lede="Starbucks China is giving away Pokémon lenticular cards with designated drinks from December 1 to 30, 2026. There are 11 designs: six in store, one at random per drink, and five in a delivery box that holds the whole set. Here is every card, how to get each one, the campaign calendar, the stamp rally and how to buy the cards outside China."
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
          <strong>CHINA, December 2, 2026:</strong> Starbucks China and Pokémon (<Zh>星巴克 x 宝可梦</Zh>) launched their collaboration
          in mainland China on December 1, and the piece collectors want is a free one: a Pokémon lenticular card (<Zh>宝可梦光栅卡</Zh>),
          given with a designated grande drink.
        </p>
        <p>
          The set is 11 cards, split between two channels. Six come one at a time, at random, with in-store drinks. Five come
          together in a box with a designated delivery set. You need both to complete it. Every pack and box carries the same line,{' '}
          <Zh>就决定是你了！</Zh>, the Chinese for &ldquo;I choose you!&rdquo; The campaign runs to December 30 across mainland China,
          with 128 Pokémon themed stores in 18 cities.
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
          Each card shows one Pokémon over a Starbucks cup and Poké Ball design, with the Starbucks and Pokémon logos at the top, the
          Pokémon&rsquo;s English name in script and a short Chinese slogan. Most slogans are puns on the Pokémon&rsquo;s Chinese
          name.
        </p>
        <h3>In store: 6 cards</h3>
        <CardGrid set="In store" />
        <h3>Delivery: 5 cards</h3>
        <CardGrid set="Delivery" />
        <div className="table-scroll" role="group" aria-labelledby="tbl-cards" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-cards" className="sr-only">
              The 11 Starbucks China Pokémon lenticular cards, with their slogans
            </caption>
            <thead>
              <tr>
                <th scope="col">Pokémon</th>
                <th scope="col">Where you get it</th>
                <th scope="col">Slogan on the card</th>
                <th scope="col">In English (our translation)</th>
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
        <p>
          <strong>Is there a chase card?</strong> No. The 11 designs are the whole lineup, with no rare, gold or secret version. In-store
          cards come one at a time in sealed packs, so expect duplicates. The in-store cards are the bright yellow, orange, pink and
          blue designs. The delivery cards are the purple and soft yellow ones, built around Gengar and Mew.
        </p>

        <h2 id="how-to-get">How to get them</h2>
        <ul>
          <li>
            <strong>In store: six designs.</strong> Buy a designated grande drink (<Zh>指定大杯</Zh>) at a Starbucks in mainland China.
            The card comes sealed in a gold foil pack showing Psyduck, Jigglypuff, Pikachu, Eevee, Charmander and Primarina.
          </li>
          <li>
            <strong>Delivery: five designs, in one box.</strong> Order a designated set through Starbucks delivery (<Zh>专星送</Zh>, in
            the Starbucks China app and WeChat mini program). Starbucks China says the set comes with the purple card box holding all
            five delivery designs: Mew, Mimikyu, Meowth, Gengar and Ditto.
          </li>
          <li>
            <strong>The full set.</strong> One delivery box completes the delivery five. The in-store six are the hard part: each
            sealed pack holds one card at random, so collectors in China buy several drinks or trade duplicates. Some stores
            received only a small number of packs and ran out on the first day.
          </li>
        </ul>
        <Pair
          items={[
            { file: 'pack-instore', w: 218, h: 362, alt: 'The gold foil Starbucks China Pokémon in-store card pack, printed with I choose you! in Chinese and Psyduck, Jigglypuff, Pikachu, Eevee, Charmander and Primarina', caption: 'In-store pack: gold foil, one card' },
            { file: 'box-delivery', w: 228, h: 361, alt: 'The purple Starbucks China Pokémon delivery card box, printed with I choose you! in Chinese and Mew, Mimikyu, Meowth, Gengar and Ditto', caption: 'Delivery box: purple, all five' },
          ]}
        />

        <h2 id="backs">Card backs: telling the two sets apart</h2>
        <p>The back tells you which set a card is from, which helps when you buy one sealed or second hand:</p>
        <ul>
          <li>
            <strong>In-store back:</strong> yellow, with Psyduck, Jigglypuff, Pikachu, Eevee, Charmander and Primarina together, the
            same art as the gold pack.
          </li>
          <li>
            <strong>Delivery back:</strong> purple, with Mew, Mimikyu, Meowth, Gengar and Ditto, the same art as the purple box.
          </li>
        </ul>
        <Pair
          items={[
            { file: 'back-instore', w: 128, h: 177, alt: 'The yellow back of a Starbucks China Pokémon in-store card, with Psyduck, Jigglypuff, Pikachu, Eevee, Charmander and Primarina', caption: 'In-store back' },
            { file: 'back-delivery', w: 128, h: 180, alt: 'The purple back of a Starbucks China Pokémon delivery card, with Mew, Mimikyu, Meowth, Gengar and Ditto', caption: 'Delivery back' },
          ]}
        />
        <p>
          A genuine card carries the Starbucks and Pokémon logos on the front and back. If a listing shows only the front, ask for a
          photo of the back.
        </p>

        <h2 id="real-cards">Are they real Pokémon cards?</h2>
        <p>
          They are official collectibles from the Starbucks China and Pokémon collaboration, but they are not Pokémon Trading Card
          Game cards:
        </p>
        <ul>
          <li>
            <strong>Not playable.</strong> They have no HP, attacks or game text, so they cannot go in a deck or be used at a
            tournament.
          </li>
          <li>
            <strong>Storage.</strong> The cards are about 68 × 95 mm, a little bigger than a Pokémon TCG card (63 × 88 mm), so
            standard penny sleeves will not fit. The bare card fits a 3 × 4 inch toploader. Lenticular surfaces scratch easily, so
            store them flat and keep them apart from loose cards.
          </li>
          <li>
            <strong>Grading.</strong> Check with the grading company before sending one in, since these are not TCG cards.
          </li>
        </ul>
        <p>
          If you want official Pikachu cards from China that you can play, they come in Simplified Chinese booster packs. Every pack of
          the 30th Celebration set has a Pikachu. See our{' '}
          <Link to="/blog/30th-celebration-set-guide">30th Celebration set guide</Link>.
        </p>

        <h2 id="when-where">When and where</h2>
        <ul>
          <li>
            <strong>Dates.</strong> December 1 to 30, 2026.
          </li>
          <li>
            <strong>Where.</strong> Participating Starbucks stores in mainland China, in store and through Starbucks delivery, plus
            128 Pokémon themed stores in 18 cities. No release in the US, Europe or elsewhere has been announced.
          </li>
          <li>
            <strong>Stock.</strong> Cards and gifts are given while each store has them. Allocations vary by store.
          </li>
        </ul>

        <h2 id="calendar">The campaign calendar</h2>
        <p>The collaboration rolls out in waves through December, so the lineup grows as the month goes on:</p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-calendar" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-calendar" className="sr-only">
              Starbucks China x Pokémon campaign calendar, December 2026
            </caption>
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">What arrives</th>
              </tr>
            </thead>
            <tbody>
              {CALENDAR.map((c) => (
                <tr key={c.date}>
                  <th scope="row">{c.date}</th>
                  <td>{c.what}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 id="stamp-rally">The themed store stamp rally</h2>
        <p>
          The 128 Pokémon themed stores run a collecting challenge (<Zh>集章</Zh>) for the whole campaign. It is the hardest piece of
          the collaboration to complete:
        </p>
        <ol>
          <li>
            <strong>Get the stamp book.</strong> Buy the designated set at a themed store for the collaboration stamp book.
          </li>
          <li>
            <strong>Pick a route.</strong> Choose a route of four themed stores in the Starbucks China app, starting with the first
            store.
          </li>
          <li>
            <strong>Collect.</strong> Complete each store&rsquo;s task and collect its stamp, working toward the full set of seven
            Pokémon stickers.
          </li>
          <li>
            <strong>Redeem the medal.</strong> Finishing qualifies you to redeem a collaboration medal at a designated store. Only
            8,888 medals exist nationwide, first come, first served.
          </li>
        </ol>
        <p>
          The 8,888 medals are the scarcest item in the campaign, more limited than the cards. Participating stores and redemption
          rules are listed in the Starbucks China app.
        </p>

        <h2 id="outside-china">How to get them outside China</h2>
        <p>
          Not from Starbucks: the cards are only given out in mainland China. Outside China, the way to get one is from someone who
          collected it there.
        </p>
        <p>
          Resellers based in China listed the cards online within a day of launch, at asking prices of about $13 for a single sealed
          card and about $43 for a sealed box of five. These are asking prices, not sales, and prices for a new giveaway often move a
          lot in the first weeks.
        </p>
        <p>Before you buy:</p>
        <ul>
          <li>
            <strong>Check the set.</strong> Ask whether a card is an in-store or a delivery design, or check the back: yellow for in
            store, purple for delivery.
          </li>
          <li>
            <strong>Sealed or opened.</strong> A sealed in-store pack could hold any of the six. An opened card lets you choose the Pokémon you want.
          </li>
          <li>
            <strong>Photos of the actual card.</strong> Ask for clear photos of the front, the back and the edges.
          </li>
          <li>
            <strong>Watch for fan-made cards.</strong> Unofficial lenticular cards are sold too. A genuine one shows the Starbucks and
            Pokémon logos and matches one of the 11 designs above.
          </li>
        </ul>

        <h2 id="collab">The rest of the collaboration</h2>
        <p>
          The cards sit inside a wider Starbucks China x Pokémon range starring Pikachu, Eevee and the Kanto first partners,
          Bulbasaur, Charmander and Squirtle. It is sold in mainland China only, and it is a different lineup from the Starbucks
          Japan collaboration, with sculpted characters and moving parts:
        </p>
        <ul>
          <li>
            <strong>Pikachu light-up ceramic mug.</strong> A yellow mug with a star-shaped handle, a white cloud lid and a magnetic
            lightning bolt on top that lights up.
          </li>
          <li>
            <strong>Nine drinkware designs in all.</strong> They include a mini Pikachu bottle whose tail swings on the lid, insulated
            bottles with metal Bulbasaur, Charmander and Squirtle charms, a large straw tumbler that comes with a plush pouch in three
            swappable designs, and two titanium pieces: a Pikachu and Eevee straw cup of about 740 ml and a Pikachu tumbler.
          </li>
          <li>
            <strong>Apparel and accessories.</strong> Yellow and black Pikachu zip hoodies in sizes M and L, and fluffy cup-shaped card holders on wrist
            straps: Pikachu, Psyduck and Slowpoke.
          </li>
          <li>
            <strong>Carryout bags.</strong> Pikachu and Psyduck carryout bags.
          </li>
          <li>
            <strong>Poké Ball cup sleeves and cups.</strong> Given with selected drinks. Open a sleeve to reveal one of 14 Pokémon
            designs, at random. Poké Ball paper cups and separate in-store and delivery paper bags complete the set.
          </li>
          <li>
            <strong>Gift packs.</strong> Two limited Star gift packs, one with a rotating Pokémon fridge magnet and one with a
            collaboration card holder, plus member packs with lanyard charms, card holders and a Pikachu magnetic charger.
          </li>
          <li>
            <strong>Later drops.</strong> Storage pouches from December 4, a magnetic calendar from December 8 and Snorlax, Psyduck
            and Slowpoke spoons from December 18, each with a designated set. See the calendar above.
          </li>
          <li>
            <strong>Drinks and food.</strong> Three cheese lattes launch the menu: a cheese latte, a lime cheese latte and a black
            sesame cheese latte, alongside milk, chocolate and matcha puddings in Squirtle, Charmander and Bulbasaur packaging.
          </li>
        </ul>
        <p>
          The lenticular cards and cup sleeves come with designated drinks, the pouches, calendar and spoons with designated sets,
          and the drinkware and apparel are sold on their own.
        </p>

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
