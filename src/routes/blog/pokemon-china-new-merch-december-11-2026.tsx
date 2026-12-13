import { Zh, zh } from '~/components/blog/Zh'
import { createFileRoute, Link } from '@tanstack/react-router'
import blogCssUrl from '~/styles/blog.css?url'
import { BLOG_POSTS, BLOG_SITE_URL, blogSeoDescription, blogSeoTitle, blogShareImage } from '~/data/blog-posts'
import { BlogPostLayout } from '~/components/blog/BlogPostLayout'
import { getBlogPostStatus } from '~/server/blog-status'
import { safeJsonLd } from '~/lib/gem-sets/head'
import { SITE_URL } from '~/lib/gem-sets/constants'

const post = BLOG_POSTS.find((p) => p.slug === 'pokemon-china-new-merch-december-11-2026')!

// Files carry a version suffix: browsers cache images for a year, so a changed image needs a new name.
const img = (name: string) => `${SITE_URL}/assets/blog/pokemon-china-new-merch-december-11-2026-${name}-v1.webp`

// Sources (research only, never named in the post):
// - Pokémon China's official Weibo (Pokemon宝可梦, uid 6305628151), weekly new products post (宝可梦商品速报) of
//   2026-12-09 16:00: release 2026-12-11 10:00, the four lines, the three sales channels, limits/sales method/stock per
//   store, possible extra sales or pre-order after a fast sell-out, unpaid online orders returning to stock, "only some
//   products shown". Images: products card (1080x1929) and four 800x800 product photos.
// - Same account, earlier posts: 2026-09-29, 10-07, 10-14 (+ notice: Ghost-type magnets moved to online pre-order only),
//   10-21 (30th magnet series released type by type); 2026-11-25 (Christmas Preparation first wave, Nov 27; Mega and
//   Primal magnets pre-order Nov 27 to 29 on Tmall); 2026-11-26 (extra production notice for Christmas Preparation).
// - pokemon.co.jp/goods/2026/10/261016_to01.html (Japan's クリスマスじゅんびチュウ！, Oct 24, 2026: ドオー sleigh plush,
//   ふわふわドール "全5種、種類は選べません").
// - Pokémon Center Online 4521329454214 (sleigh plush: 17.5x41x16 cm, 220 g, Pikachu removable, 11.0x7.5x7.0 cm),
//   4521329454290 / 4521329454306 (fluffy dolls: 5 kinds, one at random; BOX holds all 5; W5.4xD4.5xH5.1 cm max),
//   4521121700670 / 4521121700694 / 4521121700717 and BOX 9900000009229 (Journey with You! Anniversary waves 1 to 3:
//   3 kinds each, one at random, BOX holds all 3; 新たなる旅立ち Nov 16, 2026; box image: Re-Ment, "A New Journey Begins").

const GLANCE = [
  { num: '4', label: 'New lines on December 11' },
  { num: '9', label: 'Pikachu 30th magnet designs shown' },
  { num: '5', label: 'Christmas Pikachu figures' },
  { num: '3', label: 'Starter dioramas in wave 2' },
  { num: '10:00', label: 'Release time, China, Dec 11' },
]

const TOC = [
  { id: 'lineup', label: 'The December 11 lineup' },
  { id: 'magnets', label: 'Pikachu 30th fridge magnets' },
  { id: 'christmas', label: 'Christmas Preparation: Pikachu and Clodsire' },
  { id: 'dioramas', label: 'Scene figure blind box wave 2' },
  { id: 'spinda', label: 'Spinda Mass Outbreak' },
  { id: 'where-to-buy', label: 'Where they are sold' },
  { id: 'outside-china', label: 'Getting them outside China' },
  { id: 'faq', label: 'FAQ' },
]

// The four lines on Pokémon China's products card, in the card's order (left to right, top to bottom).
const LINEUP = [
  {
    id: 'spinda',
    name: 'Spinda Mass Outbreak',
    zh: '晃晃斑大量出现',
    brand: 'Pokémon Center',
    shown: 'Spinda plush in two sizes and plush charms, each with different spots',
  },
  {
    id: 'magnets',
    name: 'Pokémon 30th fridge magnets: Pikachu collection',
    zh: '宝可梦30周年冰箱贴 皮卡丘集合',
    brand: 'Pokémon Center',
    shown: 'Nine Pikachu “30” magnet designs',
  },
  {
    id: 'christmas',
    name: 'Christmas Preparation (new items)',
    zh: '圣诞准备',
    brand: 'Pokémon Center',
    shown: 'Pikachu in a sleigh pulled by Clodsire, five small Christmas Pikachu',
  },
  {
    id: 'dioramas',
    name: 'Pokémon scene figure blind box wave 2: A Brand New Journey',
    zh: '宝可梦场景手办盲盒 第2弹 崭新的启程',
    brand: 'Pokémon',
    shown: 'Sinnoh, Unova and Kalos starter dioramas',
  },
]

// The five flocked Christmas Pikachu, as pictured in the official photos.
const DOLLS = [
  'Pikachu dressed as a Christmas tree, with a star on top and a big bow',
  'Pikachu in a Santa hat, waving',
  'Sleepy Pikachu in a Santa hat, hugging a round treat',
  'Pikachu in a Santa hat with a fluffy white beard',
  'Pikachu lying on its tummy under a gift box',
]

// The three dioramas in wave 2. Chinese names are the official Chinese Pokémon names.
const DIORAMAS = [
  {
    region: 'Sinnoh',
    base: 'SINNOH',
    file: 'sinnoh',
    w: 400,
    pokemon: 'Piplup, Turtwig, Chimchar',
    zh: '波加曼、草苗龟、小火焰猴',
    scene: 'Snow, a snowy fir tree and a Route 217 sign',
  },
  {
    region: 'Unova',
    base: 'ISSYU',
    file: 'unova',
    w: 512,
    pokemon: 'Snivy, Tepig, Oshawott',
    zh: '藤藤蛇、暖暖猪、水水獭',
    scene: 'A pink-topped stand with a sign board',
  },
  {
    region: 'Kalos',
    base: 'KALOS',
    file: 'kalos',
    w: 515,
    pokemon: 'Chespin, Fennekin, Froakie',
    zh: '哈力栗、火狐狸、呱呱泡蛙',
    scene: 'A café table with a coffee cup and a quilted chair',
  },
]

// The three sales channels named in Pokémon China's post, in its order.
const CHANNELS = [
  { name: 'Official flagship store', zh: '宝可梦官方旗舰店', what: 'Pokémon’s official store in China' },
  { name: 'Official card dojos', zh: '宝可梦官方卡牌道馆', what: 'Pokémon China’s own card and merch stores' },
  { name: 'Official pop-up stores', zh: '宝可梦官方快闪店&慢闪店', what: 'Short and longer-running official pop-ups' },
]

const FAQ = [
  {
    q: 'What did Pokémon China release on December 11, 2026?',
    a: 'Four lines: the Pokémon 30th fridge magnets Pikachu collection (nine Pikachu designs on the official card), new items for the Pokémon Center Christmas Preparation line (Pikachu in a sleigh pulled by Clodsire, and five small Christmas Pikachu figures), wave 2 of the Pokémon scene figure blind box, A Brand New Journey (Sinnoh, Unova and Kalos starter dioramas), and the Spinda Mass Outbreak series. They went on sale at 10:00 China time.',
  },
  {
    q: 'Which Pokémon pulls Pikachu’s sleigh?',
    a: 'Clodsire (土王). The same plush is sold in Japan as プレゼントお届けチュウぬいぐるみ ピカチュウ ドオー, and ドオー is Clodsire’s Japanese name. Clodsire wears a Santa hat with a white fur trim and a green bow, and Pikachu rides in the red sleigh behind it.',
  },
  {
    q: 'How big is the Pikachu and Clodsire sleigh plush?',
    a: 'Pokémon China has not listed a size. The Japanese version on Pokémon Center Online measures 17.5 × 41 × 16 cm and weighs 220 g, and its Pikachu is 11.0 × 7.5 × 7.0 cm. The Japanese listing also says Pikachu comes out of the sleigh, so other plush can take a ride.',
  },
  {
    q: 'Are the small Christmas Pikachu figures a blind box?',
    a: 'In Japan, yes: Pokémon Center Online lists five flocked Christmas Pikachu (ふわふわドール), one at random in each box, about 5 cm tall, and a box of five holding all five. Pokémon China shows the same five figures but has not said how it sells them; that is down to each store.',
  },
  {
    q: 'What does 崭新的启程 mean?',
    a: 'It is the subtitle of wave 2 of the Pokémon scene figure blind box (宝可梦场景手办盲盒 第2弹): roughly “A Brand New Journey”. The Japanese version is called Journey with You! Anniversary 新たなる旅立ち, with “A New Journey Begins” in English on the box.',
  },
  {
    q: 'Which starters are in scene figure blind box wave 2?',
    a: 'Three dioramas: Piplup, Turtwig and Chimchar in the snow by a Route 217 sign (Sinnoh); Snivy, Tepig and Oshawott (Unova); and Chespin, Fennekin and Froakie at a café table (Kalos). In Japan each box holds one of the three at random, and a box of three holds all three.',
  },
  {
    q: 'How many Pikachu 30th fridge magnets are there?',
    a: 'Pokémon China’s products card shows nine Pikachu designs, each a red “30” with a Poké Ball for the 0. It has not said whether that is the whole collection, how big they are or whether they are sold singly or blind.',
  },
  {
    q: 'Where are the December 11 products sold?',
    a: 'At Pokémon’s official flagship store (宝可梦官方旗舰店), the official card dojos (宝可梦官方卡牌道馆) and the official pop-up stores (宝可梦官方快闪店&慢闪店) in China. Pokémon China says purchase limits, how items are sold and stock depend on each store, and that its card shows only some of the products.',
  },
  {
    q: 'Will Pokémon China restock them?',
    a: 'Pokémon China’s post says that if products sell out fast, more may be sold later or a pre-order may open. For the Christmas Preparation line it announced extra production on November 26, the day before the line opened in China.',
  },
  {
    q: 'Can I buy these products outside China?',
    a: 'Pokémon China sells them only through its channels in mainland China and has announced no overseas release. Outside China they reach collectors through resale. The Christmas Preparation items and the starter dioramas are also Pokémon Center products in Japan, sold under their Japanese names.',
  },
  {
    q: 'Is the Spinda Mass Outbreak series part of this release?',
    a: 'Yes. It launched the same day, December 11, 2026, from Pokémon Center China, with Spinda plush in different spot patterns, plush charms and a fridge magnet blind box. We cover it in its own post.',
  },
]

export const Route = createFileRoute('/blog/pokemon-china-new-merch-december-11-2026')({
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
  component: PokemonChinaDec11Post,
})

function Photo({ name, alt, w, h, max }: { name: string; alt: string; w: number; h: number; max?: number }) {
  return (
    <figure style={{ margin: '24px auto 28px', maxWidth: max ?? w }}>
      <img src={img(name)} alt={alt} loading="lazy" width={w} height={h} style={{ width: '100%', height: 'auto', borderRadius: 12 }} />
    </figure>
  )
}

function PokemonChinaDec11Post() {
  const status = Route.useLoaderData()
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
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
    name: 'Pokémon China new products, December 11, 2026',
    numberOfItems: LINEUP.length,
    itemListElement: LINEUP.map((l, i) => ({ '@type': 'ListItem', position: i + 1, name: l.name })),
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
        lede="Nine Pikachu 30th anniversary fridge magnets, Pikachu riding a sleigh pulled by Clodsire, five flocked Christmas Pikachu, and starter dioramas with Piplup, Snivy and Fennekin. Here is what Pokémon China put on sale on December 11, 2026."
        cta={{
          heading: 'Looking for Chinese Pokémon merch?',
          body: 'These December 11 products are not in our shop. See what is coming next, or browse the Chinese Pokémon products we stock.',
          links: [
            { to: '/new-and-upcoming', label: 'New and upcoming' },
            { to: '/shop', search: { category: 'Chinese Pokémon Products' }, label: 'All Chinese products', variant: 'ghost' },
          ],
        }}
      >
        <p>
          <strong>CHINA, December 13, 2026:</strong> Pokémon China’s weekly new products post (<Zh>宝可梦商品速报</Zh>) on its
          official Weibo, published on December 9, named four lines for December 11 at 10:00: the Pikachu collection of its 30th
          anniversary fridge magnets, new pieces for the Pokémon Center Christmas Preparation line, wave 2 of the Pokémon scene
          figure blind box, and the Spinda Mass Outbreak series. All four went on sale at Pokémon’s official stores in China.
        </p>

        <ul className="stat-row gold-glance" aria-label="Pokémon China's December 11 products at a glance">
          {GLANCE.map((g) => (
            <li key={g.label} className="stat">
              <div className="stat-num">{g.num}</div>
              <div className="stat-label">{g.label}</div>
            </li>
          ))}
        </ul>

        <aside className="fact-box" aria-label="Pokémon China December 11 key facts">
          <img
            src={img('pikachu-clodsire-sleigh')}
            alt="Pokémon Center Christmas Preparation plush: Clodsire in a Santa hat pulling Pikachu in a red sleigh"
            loading="lazy"
            width={800}
            height={800}
          />
          <div>
            <p className="fact-box-title">Key facts</p>
            <dl>
              <dt>From</dt>
              <dd>Pokémon China (Pokémon Center China)</dd>
              <dt>Release</dt>
              <dd>December 11, 2026, 10:00 China time</dd>
              <dt>Announced</dt>
              <dd>December 9, on Pokémon China’s official Weibo</dd>
              <dt>Pokémon</dt>
              <dd>Pikachu, Clodsire, Spinda, and the Sinnoh, Unova and Kalos starters</dd>
              <dt>New lines</dt>
              <dd>30th Pikachu magnets, Christmas Preparation, scene figure blind box wave 2, Spinda Mass Outbreak</dd>
              <dt>Sold at</dt>
              <dd>Official flagship store, card dojos and pop-up stores in China</dd>
              <dt>Limits</dt>
              <dd>Set by each store</dd>
            </dl>
          </div>
        </aside>

        <nav className="toc" aria-label="In this post">
          <p className="toc-title">In this post</p>
          <ol>
            {TOC.map((t) => (
              <li key={t.id}>
                <a href={`#${t.id}`}>{t.label}</a>
              </li>
            ))}
          </ol>
        </nav>

        <h2 id="lineup">The December 11 lineup</h2>
        <p>
          Pokémon China’s products card for the week puts the four lines side by side. Three carry the Pokémon Center brand; the
          scene figure blind box carries the Pokémon logo. The card notes that it shows only some of the products, so each store
          may have more.
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-lineup" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-lineup" className="sr-only">
              The four product lines Pokémon China released on December 11, 2026
            </caption>
            <thead>
              <tr>
                <th scope="col">Line</th>
                <th scope="col">Chinese name</th>
                <th scope="col">Brand on the card</th>
                <th scope="col">What the card shows</th>
              </tr>
            </thead>
            <tbody>
              {LINEUP.map((l) => (
                <tr key={l.id}>
                  <th scope="row">
                    <a href={`#${l.id}`}>{l.name}</a>
                  </th>
                  <td>
                    <Zh>{l.zh}</Zh>
                  </td>
                  <td>{l.brand}</td>
                  <td>{l.shown}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Photo
          name="products-card"
          alt="Pokémon China's official new products card for December 11, 2026: Spinda Mass Outbreak, Pikachu 30th fridge magnets, Christmas Preparation and the scene figure blind box wave 2, with the three official sales channels"
          w={720}
          h={1286}
          max={420}
        />

        <h2 id="magnets">Pikachu 30th fridge magnets</h2>
        <p>
          The headline of the week. Pokémon China’s post opens with it: “30周年，皮卡丘集合大登场！”, the Pikachu collection
          arriving for the 30th anniversary. The product is the Pokémon 30th fridge magnet Pikachu collection (
          <Zh>宝可梦30周年冰箱贴 皮卡丘集合</Zh>), under the Pokémon Center brand (<Zh>宝可梦中心</Zh>). Every design is the
          anniversary “30”, a red 3 and a Poké Ball for the 0, with Pikachu climbing on it: two Pikachu cuddling, Pikachu winking,
          Pikachu laughing, Pikachu stretched out along the top. The products card shows nine of them, and marks the panel with a
          flagship store ribbon (<Zh>宝可梦官方旗舰店</Zh>).
        </p>
        <Photo
          name="magnets-panel"
          alt="The Pokémon 30th fridge magnet Pikachu collection panel from Pokémon China's products card: nine Pikachu 30 magnet designs with the Pokémon Center logo"
          w={490}
          h={470}
          max={440}
        />
        <p>
          These close out a long run. Pokémon China has been releasing its 30th anniversary fridge magnets one type at a time
          through the autumn: Bug-type designs on October 2, Psychic on October 9, Ghost on October 16, Dark on pre-order from
          October 23, and a Mega Evolution and Primal Reversion wave on pre-order from November 27 to 29. Demand ran ahead of
          supply: on October 14, Pokémon China moved the Ghost-type magnets to online pre-order only, saying production could not
          keep up, and said it would consider more pre-orders for later waves.
        </p>
        <Photo
          name="pikachu-magnets"
          alt="Official Pokémon Center photo of the Pikachu 30th fridge magnets: Pikachu designs on red 30 and Poké Ball shapes, with the Pokémon and 30th anniversary logos"
          w={800}
          h={800}
          max={640}
        />
        <p>
          Pokémon China has not listed the magnets’ size or material, or said whether they are sold single or blind.
          For more Pikachu from the anniversary year in China, see the{' '}
          <Link to="/blog/pikachu-30th-plush-keychain-release-news">30th anniversary Pikachu plush keychains</Link>, all 30 styles,
          and the <Link to="/blog/pokemon-30th-shanghai-gold-pikachu-cards-news">gold Pikachu cards from the 30th Shanghai finale</Link>.
        </p>

        <h2 id="christmas">Christmas Preparation: Pikachu and Clodsire</h2>
        <p>
          Christmas Preparation (<Zh>圣诞准备</Zh>) is Pokémon Center’s holiday line for 2026, built on art of Pikachu helping get
          ready for Christmas. It is the same line Japan’s Pokémon Centers launched on October 24, 2026 as クリスマスじゅんびチュウ！,
          and the China photos match the Japanese products. The line opened in China on November 27 with the Christmas tree
          Pikachu plush, Pikachu mascot charms, a Tangrowth headband and sweater, a Stunfisk cardigan and a Pikachu hooded scarf.
          Pokémon China announced extra production for the line on November 26, before it even launched.
        </p>
        <Photo
          name="christmas-panel"
          alt="The Christmas Preparation panel from Pokémon China's products card: Clodsire pulling Pikachu in a sleigh, and five small flocked Christmas Pikachu figures"
          w={488}
          h={470}
          max={440}
        />
        <h3>Pikachu in Clodsire’s sleigh</h3>
        <p>
          The showpiece of the December 11 wave. Clodsire (<Zh>土王</Zh>) wears a Santa hat with white fur trim and a green bow,
          and pulls a red plush sleigh by a red cord. Pikachu rides in the sleigh in its own Santa hat. In Japan this is the
          プレゼントお届けチュウぬいぐるみ ピカチュウ ドオー, a present delivery plush; its Pokémon Center Online listing gives
          17.5 × 41 × 16 cm and 220 g, with an 11 cm Pikachu, and says Pikachu lifts out, so another plush can ride in the
          sleigh. Pokémon China has not published its own size.
        </p>
        <h3>Five flocked Christmas Pikachu</h3>
        <p>
          Alongside it are five small, fuzzy-coated Pikachu figures. In Japan they are the ふわふわドール, a flocked doll
          collection: five designs, one at random in each box, each about 5 cm tall, and a box of five that holds all five.
          Pokémon China pictures the same five:
        </p>
        <ul>
          {DOLLS.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
        <Photo
          name="christmas-pikachu-dolls"
          alt="Official Pokémon Center photo of five flocked Christmas Pikachu figures on red: a Christmas tree Pikachu, Santa hat Pikachu waving, sleepy Pikachu with a treat, Pikachu with a white beard and Pikachu under a gift box"
          w={800}
          h={800}
          max={640}
        />

        <h2 id="dioramas">Scene figure blind box wave 2: A Brand New Journey</h2>
        <p>
          Wave 2 of the Pokémon scene figure blind box (<Zh>宝可梦场景手办盲盒 第2弹</Zh>) has the subtitle{' '}
          <Zh>崭新的启程</Zh>, “A Brand New Journey”, and it is all about starter Pokémon. The dioramas each show a
          region’s three starters on a round brown base with a gold plate naming the region, and the official photo carries the
          Pokémon 30th anniversary logo.
        </p>
        <Photo
          name="scene-figures"
          alt="Official photo of the Pokémon scene figure blind box wave 2, A Brand New Journey: Unova, Kalos and Sinnoh starter dioramas on a window sill"
          w={800}
          h={800}
          max={640}
        />
        <div
          style={{ display: 'flex', gap: 20, justifyContent: 'center', alignItems: 'flex-end', flexWrap: 'wrap', margin: '24px auto 30px' }}
        >
          {DIORAMAS.map((d) => (
            <figure key={d.file} style={{ margin: 0, width: Math.round(d.w * 0.5), maxWidth: '30%', textAlign: 'center' }}>
              <img
                src={img(`diorama-${d.file}`)}
                alt={`${d.region} starter diorama: ${d.pokemon}, ${d.scene.toLowerCase()}`}
                loading="lazy"
                width={d.w}
                height={480}
                style={{ display: 'block', width: '100%', height: 'auto', filter: 'drop-shadow(0 6px 14px rgb(0 0 0 / .28))' }}
              />
              <figcaption className="table-note" style={{ marginTop: 8 }}>
                {d.region}
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="table-scroll" role="group" aria-labelledby="tbl-dioramas" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-dioramas" className="sr-only">
              The three starter dioramas in scene figure blind box wave 2
            </caption>
            <thead>
              <tr>
                <th scope="col">Region</th>
                <th scope="col">Starters</th>
                <th scope="col">Chinese names</th>
                <th scope="col">Scene</th>
                <th scope="col">Base plate</th>
              </tr>
            </thead>
            <tbody>
              {DIORAMAS.map((d) => (
                <tr key={d.region}>
                  <th scope="row">{d.region}</th>
                  <td>{d.pokemon}</td>
                  <td>
                    <Zh>{d.zh}</Zh>
                  </td>
                  <td>{d.scene}</td>
                  <td>{d.base}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          The Sinnoh scene is a nod to Route 217, the snowbound route of Diamond and Pearl. The Unova plate reads ISSYU, from the
          Japanese name for the region, a sign of where the set comes from: in Japan it is Journey with You! Anniversary{' '}
          新たなる旅立ち (“A New Journey Begins” on the box), released through Pokémon Center Online on November 16, 2026, with the
          Re-Ment logo on its box. Japan sells it as three designs, one at random per box with no choosing, or a box of three with
          one of each, and lists it for ages 15 and up.
        </p>
        <p>
          Japan’s series runs to three waves: Kanto, Johto and Hoenn starters in はじまりの冒険, this Sinnoh, Unova and Kalos wave,
          and Alola, Galar and Paldea starters in 未来への旅路. Pokémon China’s post covers wave 2 only. For more 30th anniversary
          figures sold in China, see <Link to="/blog/takara-tomy-china-pokemon-30th-anniversary-toys">Takara Tomy China’s 30th lineup</Link>.
        </p>

        <h2 id="spinda">Spinda Mass Outbreak</h2>
        <p>
          The fourth line is a crowd of Spinda plush, every one with different spots, and a green-spotted Spinda hiding among them.
          Pokémon Center China’s Spinda Mass Outbreak (<Zh>晃晃斑大量出现</Zh>) also launched on December 11, with plush, plush
          charms and a fridge magnet blind box.
        </p>
        <p>
          <strong>
            Full details, the lineup and the green Spinda:{' '}
            <Link to="/blog/spinda-mass-outbreak-release-news">Spinda Mass Outbreak: Pokémon Center China’s Spinda plush series</Link>.
          </strong>
        </p>

        <h2 id="where-to-buy">Where they are sold</h2>
        <p>
          Pokémon China’s post names three places to buy all four lines in China. Purchase limits, how items are sold and stock
          depend on each store. If products sell out fast, Pokémon China says more may be sold later or a pre-order may open. It
          also notes that unpaid or cancelled online orders go back into stock automatically, so a sold-out page can briefly show a
          few units again.
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-channels" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-channels" className="sr-only">
              Where Pokémon China sells its December 11 products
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

        <h2 id="outside-china">Getting them outside China</h2>
        <p>
          Pokémon China sells these products through its own channels in mainland China and has announced no release elsewhere.
          We found no Japanese version of the Pikachu 30th magnets or the Spinda series. The Christmas Preparation pieces and the starter dioramas
          are also Pokémon Center products in Japan, sold there under their Japanese names, so collectors abroad who search for them
          will find both versions. Either way, outside China and Japan they reach collectors through resale.
        </p>
        <p>
          EBI Collectibles sells official Simplified Chinese Pokémon TCG and Pokémon China merchandise. See what is on the way in{' '}
          <Link to="/new-and-upcoming">new and upcoming</Link>, or browse{' '}
          <Link to="/shop" search={{ category: 'Chinese Pokémon Products' }}>
            Chinese Pokémon products
          </Link>
          .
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
          The Pikachu magnets are the ones to watch. After a whole autumn of type-by-type waves and a Ghost wave that went to
          pre-order on demand, the Pikachu collection is the natural finale. Clodsire hauling Pikachu’s sleigh is the most charming
          plush of the season, and a Route 217 diorama is a lovely pickup for anyone who started in Sinnoh.
        </p>
      </BlogPostLayout>
    </>
  )
}
