import { Zh, zh } from '~/components/blog/Zh'
import { BlogEmailSignup } from '~/components/blog/BlogEmailSignup'
import { createFileRoute, Link } from '@tanstack/react-router'
import blogCssUrl from '~/styles/blog.css?url'
import { BLOG_POSTS, BLOG_SITE_URL, blogSeoDescription, blogSeoTitle, blogShareImage } from '~/data/blog-posts'
import { BlogPostLayout } from '~/components/blog/BlogPostLayout'
import { getBlogPostStatus } from '~/server/blog-status'
import { safeJsonLd } from '~/lib/gem-sets/head'
import { SITE_URL } from '~/lib/gem-sets/constants'

const post = BLOG_POSTS.find((p) => p.slug === 'pokemon-30th-shanghai-gold-pikachu-cards-news')!

const img = (name: string) => `${SITE_URL}/assets/blog/shanghai-gold-pikachu-cards-${name}.webp`

// At-a-glance strip under the dateline lead. Facts from Pokémon China's reveal images and event details.
const GLANCE = [
  { num: '999', label: 'Gold (99.9%)' },
  { num: '30g', label: 'Each card' },
  { num: '30', label: 'Cards, one per design' },
  { num: 'Free', label: 'In Shanghai, with a booking' },
  { num: 'Nov 28', label: 'To Dec 27, 2026' },
]

const TOC = [
  { id: 'case', label: 'Every gold card in its own case' },
  { id: 'visit', label: 'See them free in Shanghai' },
  { id: 'event', label: 'Also at the Shanghai Finale' },
  { id: 'merch', label: 'Event-only merch' },
  { id: 'free-gifts', label: 'Free gifts and activities' },
  { id: 'tournament', label: 'The tournament and its bird promos' },
  { id: 'outside-china', label: 'How to get these outside China' },
  { id: 'pikachu-cards', label: '30 Pikachu, 30 artists' },
  { id: 'gold-math', label: 'The gold, by the numbers' },
  { id: 'faq', label: 'FAQ' },
]

// The four activities on the official event poster, in its order.
const ACTIVITIES = [
  { name: 'Pokémon meet-and-greet', zh: '宝可梦们来啦', text: 'Take photos with nearly 30 different Pokémon.' },
  { name: 'Stamp rally', zh: '集章之旅', text: 'There are 30 different stamps to collect.' },
  { name: 'Pokémon Card Art Illustration Exhibition', zh: '宝可梦卡牌艺术插画展', text: '30 pure gold cards will also be on display.' },
  { name: 'Pokémon card faction battle', zh: '宝可梦卡牌阵营赛', text: 'Pick a faction and challenge the champion.' },
]

// The event-only line, from Pokémon China's merch announcement (Nov 24) and its product images.
const MERCH_TCG = [
  { item: 'Rubber playmat', zh: '橡胶对战卡垫', design: 'Sharpedo, tuxedo Pikachu, Totodile and Cramorant bursting out of the water' },
  { item: 'Double deck box', zh: '双槽卡组收纳盒', design: 'The same four-Pokémon scene, wrapped around the box' },
  { item: 'Deck box', zh: '卡组收纳盒', design: 'Tuxedo Pikachu and Totodile' },
  { item: 'Art sleeves', zh: '艺术卡套', design: 'Four designs: the four-Pokémon scene, tuxedo Pikachu, Totodile and Cramorant' },
  { item: 'Collection binder', zh: '收藏卡册', design: 'The four-Pokémon scene on the front, Pikachu and Totodile on the back' },
]

const MERCH_GOODS = [
  { item: 'Plush', zh: '毛绒玩具', design: 'Pikachu in a white hat and navy tuxedo, and Totodile in a bow tie' },
  { item: 'Plush keychains', zh: '毛绒挂件', design: 'Smaller Pikachu and Totodile in the same outfits' },
  { item: 'Badges', zh: '徽章', design: 'Four gold-rimmed designs: Pikachu, Totodile, Cramorant and Sharpedo' },
  { item: 'Fridge magnet', zh: '冰箱贴', design: 'The four-Pokémon scene under a silver arch' },
  { item: 'Transit cards', zh: '全国通用交通卡', design: 'Three designs: tuxedo Pikachu over the skyline, six Pikachu faces, and Café Poképika' },
  { item: 'Charms', zh: '挂饰', design: 'Two scarf charms with Pokémon silhouette patterns and leather straps' },
]

// Shanghai Finale Card Tournament prizes (tcg/event/24869, updated Nov 27).
const PRIZES = [
  { prize: 'Your team\'s bird promo (Articuno, Zapdos or Moltres)', who: 'Play on 3 different days in the prelims, with at least 3 battles in all' },
  { prize: 'The other two bird promos', who: 'Everyone who earned a promo, if their team wins the tournament' },
  { prize: 'Scarlet & Violet Event Special Pack Vol. 6', who: 'One pack a day for your first win that day' },
  { prize: 'Sharpedo event sleeves', who: 'Top 3,000 in the final national prelim ranking' },
  { prize: 'Event playmat', who: 'Finals places 9 to 90, at the finals only' },
  { prize: 'Top 8 playmat', who: 'Finals places 3 to 8' },
  { prize: 'Runner-up playmat and plate', who: 'Finals runner-up' },
  { prize: 'Champion playmat, trophy and Team Masters 2027 in Seoul entry', who: 'Finals champion' },
]

const BIRDS = [
  { file: 'promo-articuno-037-v1', name: 'Articuno', no: '037/30th-P', illus: 'Taira Akitsu', alt: 'Articuno 037/30th-P promo with the 30th anniversary Pikachu logo: Articuno spreading its long blue wings over icy clouds, illustrated by Taira Akitsu' },
  { file: 'promo-zapdos-038-v1', name: 'Zapdos', no: '038/30th-P', illus: 'SIE NANAHARA', alt: 'Zapdos 038/30th-P promo with the 30th anniversary Pikachu logo: Zapdos crackling with lightning over a glowing plain, illustrated by SIE NANAHARA' },
  { file: 'promo-moltres-039-v1', name: 'Moltres', no: '039/30th-P', illus: 'Krgc', alt: 'Moltres 039/30th-P promo with the 30th anniversary Pikachu logo: Moltres wreathed in swirling flames, illustrated by Krgc' },
]

// Six of the 30 Pikachu cards in the Simplified Chinese 30th Celebration set.
const PIKACHU_CARDS = [
  { file: 'pikachu-017', w: 300, h: 419, no: '017/103', of: '01/30', illus: 'Ken Sugimori', alt: 'Pikachu 017/103 (01/30) from 30th Celebration: a round, classic-style Pikachu standing in a forest with lightning, illustrated by Ken Sugimori' },
  { file: 'pikachu-034', w: 300, h: 419, no: '034/103', of: '18/30', illus: 'Shinji Kanda', alt: 'Pikachu 034/103 (18/30) from 30th Celebration: Pikachu in a bright rainbow burst of color, illustrated by Shinji Kanda' },
  { file: 'pikachu-021', w: 300, h: 419, no: '021/103', of: '05/30', illus: 'Asako Ito', alt: 'Pikachu 021/103 (05/30) from 30th Celebration: a crochet-style Pikachu napping on the grass, illustrated by Asako Ito' },
  { file: 'pikachu-024', w: 300, h: 419, no: '024/103', of: '08/30', illus: 'DOM', alt: 'Pikachu 024/103 (08/30) from 30th Celebration: Pikachu glowing with lightning at night, illustrated by DOM' },
  { file: 'pikachu-036', w: 300, h: 419, no: '036/103', of: '20/30', illus: 'Akira Komayama', alt: 'Pikachu 036/103 (20/30) from 30th Celebration: Pikachu running through a field under a bright sky, illustrated by Akira Komayama' },
  { file: 'pikachu-030', w: 788, h: 1100, no: '030/103', of: '14/30', illus: 'OKACHEKE', alt: 'Pikachu 030/103 (14/30) from 30th Celebration: Pikachu leaning on a wooden balcony rail and smiling, illustrated by OKACHEKE' },
]

const FAQ = [
  {
    q: 'What is the 999 Gold Card?',
    a: "A run of 30 Pikachu cards made of 999 pure gold (99.9%), 30g each, from Pokémon China for Pokémon's 30th anniversary. Each one sits in its own case marked \"999 Gold Card\".",
  },
  {
    q: 'What does each gold card come in?',
    a: 'Its own clear display case. In Pokémon China\'s close-up, the case reads "Pokémon Trading Card Game 30th CELEBRATION / 999 Gold Card" across the top, and a plate under the card reads 宝可梦集换式卡牌游戏 30周年庆典, 30g and 999‰.',
  },
  {
    q: 'Are the gold cards Pikachu cards?',
    a: "Yes. Pokémon China's image of the full run shows 30 gold Pikachu cards, and the close-up shows Pikachu 01/30 (017/103), illustrated by Ken Sugimori, from the 30th Celebration set.",
  },
  {
    q: 'How much gold is in each card, and what is it worth?',
    a: "30g of 999 gold (99.9%), as shown in Pokémon China's reveal images. At about $3,620 an ounce (late November 2026), that is roughly $3,500 of gold per card and about $105,000 for all 30. That is the metal alone: Pokémon China has not put a value on the cards.",
  },
  {
    q: 'Can you buy the gold cards?',
    a: 'No. Pokémon China is showing them at an exhibition, and there is no sign they will be sold.',
  },
  {
    q: 'Where can I see the gold cards, and do I need a ticket?',
    a: 'At the Pokémon Card Art Illustration Exhibition, Lafayette Cultural & Art Center, 323 Fuxing Middle Road, Huangpu District, Shanghai, from November 28 to December 27, 2026. Entry is free, but you must book ahead. Bookings open in batches at 3:00 pm China time, the last on December 16 for December 19 to 27.',
  },
  {
    q: 'How do you get the Articuno, Zapdos and Moltres 30th promos?',
    a: 'Join one of the three teams in the 30th Shanghai Finale Card Tournament and play in the prelims on 3 different days between November 28 and December 20, 2026, with at least 3 battles in all. You get your team\'s promo: Articuno 037/30th-P, Zapdos 038/30th-P or Moltres 039/30th-P. If your team wins the tournament, you also get the other two.',
  },
  {
    q: 'Who illustrated the Articuno, Zapdos and Moltres promos?',
    a: 'Articuno 037/30th-P is by Taira Akitsu, Zapdos 038/30th-P by SIE NANAHARA and Moltres 039/30th-P by Krgc, as printed on the cards.',
  },
  {
    q: 'When and where is the Shanghai Finale tournament final?',
    a: 'Sunday, December 27, 2026, at the Pokémon Official Card Dojo in Zhongshan Park, Shanghai. Up to 62 players, 20 from each team plus 2 first-round byes, play single elimination, best of three. The champion qualifies for Pokémon Team Masters 2027 in Seoul.',
  },
  {
    q: 'What merch is sold at the Pokémon 30th Shanghai Finale?',
    a: 'A rubber playmat, double deck box, deck box, four art sleeve designs and a binder; Pikachu and Totodile plush and plush keychains; four badges, a fridge magnet, three transit card designs and two scarf charms; plus clothing and bags. Most of it shows Pikachu in a white hat and tuxedo with Totodile, Cramorant and Sharpedo.',
  },
  {
    q: 'Where is the Shanghai Finale merch sold?',
    a: "At Pokémon China's three official card dojos in Shanghai, seven official pop-up stores around the city and the exhibition shop (exhibition booking needed), from November 28, 2026. The official flagship store sold it on November 28 and 29 only. Purchase limits are set and posted by each store.",
  },
  {
    q: 'Is the Shanghai Finale merch sold outside China?',
    a: 'Pokémon China has announced no release outside mainland China. The merch is sold at the Shanghai locations, and the tournament promos and prizes go to players in China through Pokémon China\'s member apps. Outside China they only turn up through resale.',
  },
  {
    q: 'What can you get free at the Shanghai Finale?',
    a: 'A Shanghai Finale trainer pass for playing at Shanghai dojos (December 12 to 27), a card-frame fridge magnet from the Winter Doubles (December 21 to 26), a Pikachu and Ditto badge and ribbon from Ditto\'s Discovery Paradise (December 19 to 27), 30th anniversary greeting cards at official dojos across China (December 19 to January 3), and free workshop kits. Each is limited and first come, first served.',
  },
  {
    q: 'Can visitors from outside China enter the tournament?',
    a: "Entry needs a real-name account on Pokémon China's card member mini program, and a passport is one of the accepted IDs. Pokémon China says accounts verified without a mainland ID card go through a manual review of about 10 working days.",
  },
  {
    q: 'What is Lucario 040/30th-P?',
    a: 'Another 30th anniversary promo from Pokémon China, illustrated by Taiga Kasai. Players earned it from November 13 to 27, 2026 by winning a game at eligible dojo events with a deck holding at least 3 Lucario cards or 8 Basic Fighting Energy.',
  },
  {
    q: 'What is the Pokémon 30th Anniversary Shanghai Finale?',
    a: "An event in Shanghai from Pokémon China for the 30th anniversary of Pokémon. Its Chinese name is 宝可梦30周年上海盛典. It runs from November 28, 2026 to January 3, 2027, with some activities ending on December 27, 2026. The poster lists four activities: a Pokémon meet-and-greet, a stamp rally, the card art exhibition with the gold cards, and a card faction battle.",
  },
  {
    q: 'How can I get more news like this?',
    a: 'Join the email list in the More Pokémon China news section of this post.',
  },
]

export const Route = createFileRoute('/blog/pokemon-30th-shanghai-gold-pikachu-cards-news')({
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
  component: ShanghaiGoldCardsPost,
})

function ShanghaiGoldCardsPost() {
  const status = Route.useLoaderData()
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: status.liveAt?.slice(0, 10) ?? post.date,
    image: [post.heroImage, img('gold-30'), img('event-merch-tcg-v1'), img('promo-articuno-037-v1')],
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
  // The card art exhibition where the gold cards are shown (its venue and dates
  // are from Pokémon China's Nov 23 announcement). Entry is free with a booking.
  const eventJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: 'Pokémon Card Art Illustration Exhibition (Pokémon 30th Anniversary Shanghai Finale)',
    alternateName: '宝可梦卡牌艺术插画展',
    description:
      'Free exhibition at the Pokémon 30th Anniversary Shanghai Finale, where Pokémon China shows 30 Pikachu cards made of 999 gold, 30g each. Booking required.',
    url: 'https://www.pokemon.cn/tcg/campaign/24810.html',
    startDate: '2026-11-28',
    endDate: '2026-12-27',
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: { '@type': 'Place', name: 'Lafayette Cultural & Art Center', address: { '@type': 'PostalAddress', streetAddress: '323 Fuxing Middle Road, Huangpu District', addressLocality: 'Shanghai', addressCountry: 'CN' } },
    isAccessibleForFree: true,
    organizer: { '@type': 'Organization', name: 'Pokémon China', url: 'https://www.pokemon.cn/' },
    performer: { '@type': 'Organization', name: 'Pokémon China', url: 'https://www.pokemon.cn/' },
    image: [img('gold-30'), img('event-poster')],
  }
  // The tournament final (tcg/event/24869).
  const finalsJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: 'Pokémon 30th Anniversary Shanghai Finale Card Tournament: Shanghai Finals',
    alternateName: '宝可梦30周年上海盛典卡牌赛事 上海总决赛',
    description:
      'Final of the Articuno, Zapdos and Moltres team tournament: up to 62 players, single elimination, best of three. The champion qualifies for Pokémon Team Masters 2027 in Seoul.',
    url: 'https://www.pokemon.cn/tcg/event/24869.html',
    startDate: '2026-12-27',
    endDate: '2026-12-27',
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: { '@type': 'Place', name: 'Pokémon Official Card Dojo Shanghai Zhongshan Park', address: { '@type': 'PostalAddress', streetAddress: '1018 Changning Road, Changning District', addressLocality: 'Shanghai', addressCountry: 'CN' } },
    organizer: { '@type': 'Organization', name: 'Pokémon China', url: 'https://www.pokemon.cn/' },
    image: [img('promo-articuno-037-v1'), img('promo-zapdos-038-v1'), img('promo-moltres-039-v1')],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(articleJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(eventJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(finalsJsonLd) }} />
      <BlogPostLayout
        updated={status.liveAt}
        wide
        post={post}
        lede="Pokémon China has made 30 Pikachu cards out of real gold, and they are on show, free, in Shanghai until December 27, 2026. Around them: a tournament that hands out Articuno, Zapdos and Moltres promos, and a line of event-only merch starring Pikachu in a tuxedo with Totodile."
        cta={{
          heading: 'Shop 30th Celebration',
          body: 'The booster box, the Dream Painting Pikachu figures and the Pikachu 30th plush keychains.',
          links: [
            { to: '/products/$id', params: { id: 'pokemon-chinese-30th-celebration-booster-box' }, label: 'Shop the booster box' },
            { to: '/blog/30th-celebration-set-guide', label: 'Read the 30th Celebration set guide', variant: 'ghost' },
          ],
        }}
      >
        <p>
          <strong>SHANGHAI, November 23, 2026.</strong> Pokémon China has revealed the 999 Gold Card: 30 Pikachu cards made of pure
          gold for Pokémon's 30th anniversary. There is one for each of the 30 Pikachu designs in the 30th Celebration expansion.
        </p>
        <p>
          Every card is 99.9% gold and weighs 30g. All 30 are on show at the Pokémon Card Art Illustration Exhibition, part of the
          Pokémon 30th Anniversary Shanghai Finale (<Zh>宝可梦30周年上海盛典</Zh>). They are not for sale.
        </p>
        <p>
          The Finale opened on November 28 and runs to January 3, 2027. Pokémon China has since shared the full program: an
          event-only merch line, a nationwide team tournament with <a href="#tournament">Articuno, Zapdos and Moltres promos</a>, and a
          winter round of free gifts. All of it is below.
        </p>
        <p>
          <strong>
            Want more Pokémon China news like this? <a href="#news-signup">Join our email list</a>.
          </strong>
        </p>

        <ul className="stat-row gold-glance" aria-label="The gold cards at a glance">
          {GLANCE.map((g) => (
            <li key={g.num} className="stat">
              <div className="stat-num">{g.num}</div>
              <div className="stat-label">{g.label}</div>
            </li>
          ))}
        </ul>

        <figure className="news-photo">
          <img
            src={img('gold-30')}
            alt="All 30 gold Pikachu cards in clear display cases, in three rows of ten on a gold background, captioned Pokémon Trading Card Game 30th CELEBRATION, 999足金卡牌 30g"
            width={1600}
            height={900}
          />
          <figcaption>
            All 30 gold Pikachu cards, captioned "Pokémon Trading Card Game 30th CELEBRATION / <Zh>999足金卡牌</Zh> 30g" (999 pure
            gold card, 30g). Image: Pokémon China
          </figcaption>
        </figure>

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

        <h2 id="case">Every card in its own case</h2>
        <p>
          Pokémon China's close-up shows how each card is displayed. The gold Pikachu sits in its own clear case. Across the top,
          under the 30th Celebration Pikachu logo, the case reads "Pokémon Trading Card Game 30th CELEBRATION / 999 Gold Card".
        </p>
        <p>
          Under the card is a plate with the specs: <Zh>宝可梦集换式卡牌游戏 30周年庆典</Zh> (Pokémon Trading Card Game 30th
          Celebration), a weight of 30g and a gold content of 999‰, which is 99.9% gold.
        </p>
        <figure className="news-photo is-single">
          <img
            src={img('gold-0130')}
            alt="The gold Pikachu 01/30 card, 017/103, illustrated by Ken Sugimori, in a display case that reads Pokémon Trading Card Game 30th CELEBRATION, 999 Gold Card, with a plate below the card reading 30g and 999‰"
            width={900}
            height={1521}
            loading="lazy"
          />
          <figcaption>
            Pikachu 01/30 (017/103, Illus. Ken Sugimori) in its case, with the 30g · 999‰ plate under the card. Image: Pokémon China
          </figcaption>
        </figure>
        <p>
          The official event poster lists the cards as part of the card art exhibition: <Zh>还有30张足金卡牌展出哦</Zh>, "30 pure
          gold cards will also be on display." <Zh>足金</Zh> is the term used in China for pure gold.
        </p>

        <div className="poster-pair">
          <div className="poster-pair-grid">
            <figure>
              <img
                src={img('event-poster')}
                alt="The official Pokémon 30th Anniversary Shanghai Finale poster in Chinese: Pikachu in a white hat and tuxedo and Totodile in a bow tie run out of a splash of water, with Sharpedo and Cramorant on either side, the Shanghai skyline behind them, the dates across the top and the four activities listed along the bottom"
                width={813}
                height={1186}
                style={{ width: '100%', height: 'auto', borderRadius: 10 }}
              />
              <figcaption>Chinese poster</figcaption>
            </figure>
            <figure>
              <img
                src={img('event-poster-en')}
                alt="The same poster with its Chinese text translated into English: Shanghai, Nov 28, 2026 to Jan 3, 2027, some activities end Dec 27, 2026, and the four activities, including the Pokémon Card Art Illustration Exhibition with 30 pure gold cards on display"
                width={1626}
                height={2372}
                style={{ width: '100%', height: 'auto', borderRadius: 10 }}
              />
              <figcaption>English poster</figcaption>
            </figure>
          </div>
        </div>

        <h2 id="visit">See them free in Shanghai</h2>
        <p>Entry to the exhibition is free, but you need to book ahead. Pokémon China shared the details on November 23.</p>
        <ul>
          <li>
            <strong>Dates.</strong> November 28 to December 27, 2026.
          </li>
          <li>
            <strong>Venue.</strong> Lafayette Cultural & Art Center (<Zh>拉法耶文化艺术中心</Zh>), 323 Fuxing Middle Road, Huangpu District,
            Shanghai.
          </li>
          <li>
            <strong>Getting there.</strong> Metro Lines 10 and 13, Xintiandi station, Exit 2.
          </li>
          <li>
            <strong>Floors.</strong> 1F Pokémon Waters, 1.5F Dream Forest, 2F Pikachu Art Gallery and 3F Charizard Valley, with
            workshops and a shop on B1.
          </li>
          <li>
            <strong>Booking.</strong> Bookings open in batches at 3:00 pm China time: November 25 (for November 28 to December 4),
            December 2 (December 5 to 11), December 9 (December 12 to 18) and December 16 (December 19 to 27).
          </li>
          <li>
            <strong>Free workshops.</strong> Make a celebration ribbon for your own Pokémon plush, make a sand-art keychain, or try a
            traditional glass silver-engraving class. Kits are limited.
          </li>
        </ul>

        <h2 id="event">Also at the Shanghai Finale</h2>
        <p>The poster lists four activities:</p>
        <ol>
          {ACTIVITIES.map((a) => (
            <li key={a.name}>
              <strong>{a.name}</strong> (<Zh>{a.zh}</Zh>). {a.text}
            </li>
          ))}
        </ol>
        <p>
          Some activities end early, on December 27, 2026. The faction battle is the{' '}
          <a href="#tournament">30th Shanghai Finale Card Tournament</a>, and the poster's four mascots carry the whole event: Pikachu
          in a white hat and tuxedo, Totodile in a bow tie, Cramorant and Sharpedo. Shanghai's three official card dojos carry Pokémon
          names too: Zhongshan Park (Cramorant), Wujiaochang (Arrokuda) and Nanxiang (Poliwhirl).
        </p>

        <h2 id="merch">Event-only merch</h2>
        <p>
          Pokémon China released a Shanghai Finale merch line on November 28, sold at the event's Shanghai locations and, for two
          days, its official flagship store. It splits into card game accessories, collectibles, and clothing and bags.
        </p>
        <h3 id="merch-tcg">Card game accessories</h3>
        <figure className="news-photo">
          <img
            src={img('event-merch-tcg-v1')}
            alt="The Shanghai Finale card game accessories: a rubber playmat and a double deck box showing Sharpedo, tuxedo Pikachu, Totodile and Cramorant bursting out of the water, the collection binder front and back, a deck box with tuxedo Pikachu and Totodile, and four art sleeve designs"
            width={1600}
            height={890}
            loading="lazy"
          />
          <figcaption>Playmat, double deck box, binder (front and back), deck box and the four sleeve designs. Images: Pokémon China</figcaption>
        </figure>
        <div className="table-scroll" role="group" aria-labelledby="tbl-merch-tcg" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-merch-tcg" className="sr-only">
              Shanghai Finale card game accessories and their designs
            </caption>
            <thead>
              <tr>
                <th scope="col">Item</th>
                <th scope="col">Design</th>
              </tr>
            </thead>
            <tbody>
              {MERCH_TCG.map((m) => (
                <tr key={m.item}>
                  <th scope="row">
                    {m.item} (<Zh>{m.zh}</Zh>)
                  </th>
                  <td>{m.design}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3 id="merch-goods">Plush, badges and collectibles</h3>
        <figure className="news-photo">
          <img
            src={img('event-merch-goods-v1')}
            alt="The Shanghai Finale collectibles: Pikachu in a white hat and navy tuxedo and Totodile in a bow tie as plush and plush keychains, four gold-rimmed badges of Pikachu, Totodile, Cramorant and Sharpedo, three transit card designs, the fridge magnet, and two scarf charms with their scarves unfolded"
            width={1600}
            height={880}
            loading="lazy"
          />
          <figcaption>Plush, plush keychains, badges, transit cards, fridge magnet and charms. Images: Pokémon China</figcaption>
        </figure>
        <div className="table-scroll" role="group" aria-labelledby="tbl-merch-goods" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-merch-goods" className="sr-only">
              Shanghai Finale plush, badges and collectibles and their designs
            </caption>
            <thead>
              <tr>
                <th scope="col">Item</th>
                <th scope="col">Design</th>
              </tr>
            </thead>
            <tbody>
              {MERCH_GOODS.map((m) => (
                <tr key={m.item}>
                  <th scope="row">
                    {m.item} (<Zh>{m.zh}</Zh>)
                  </th>
                  <td>{m.design}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          The transit cards are the kind that work on public transport across China, so they are both a souvenir and a working
          card. The plush pair matches the poster: Pikachu in the white hat, navy tailcoat and white scarf, Totodile with a patterned
          bow tie.
        </p>

        <h3 id="merch-apparel">Clothing and bags</h3>
        <p>
          A second wave covers a knit beanie, a cap, four T-shirt designs, a sweatshirt, a hoodie with <Zh>上海</Zh> (Shanghai) across the chest,
          a fleece vest and a varsity jacket marked 1996 to 2026 and SHANGHAI FINALE. A storage bag and a backpack followed on
          December 4.
        </p>

        <h3 id="merch-where">Where and when it is sold</h3>
        <ul>
          <li>
            <strong>From November 28, 2026</strong> at Pokémon China's three official card dojos in Shanghai (Zhongshan Park,
            Wujiaochang and Nanxiang) and seven official pop-up stores around the city, including Hongqiao Nanfeng City, Global
            Harbor, Metro City and the Bund Finance Center.
          </li>
          <li>
            <strong>At the exhibition shop</strong> on B1 of the Lafayette Cultural & Art Center, for visitors with an exhibition
            booking.
          </li>
          <li>
            <strong>Pokémon China's official flagship store</strong> sold the line on November 28 and 29 only.
          </li>
          <li>
            <strong>Purchase limits.</strong> Pokémon China has not set one limit for every store: each store sets its own limits,
            range and stock, and posts them on site.
          </li>
        </ul>
        <p>
          <strong>Gift with purchase: a woven bag.</strong> From November 28, an order of non-card goods over a set amount at the
          Shanghai dojos, the pop-up stores or the exhibition shop gets a free Shanghai Finale woven bag, as long as the order includes
          at least one Shanghai Finale item. One per person per day. The front shows the four-Pokémon scene and the back a line-art
          Pikachu in its hat over the Shanghai skyline. Pokémon China set aside 19,100 bags across 11 locations, 6,500 of them at the
          Zhongshan Park dojo.
        </p>

        <h2 id="free-gifts">Free gifts and activities</h2>
        <p>
          On December 9 Pokémon China added a winter round of free activities. Every gift is limited and first come, first served, and
          most need Pokémon China's card member mini program (<Zh>宝可梦卡牌会员</Zh>) to sign up or claim.
        </p>
        <figure className="news-photo">
          <img
            src={img('free-gifts-v1')}
            alt="Free Shanghai Finale gifts: the trainer pass front, light blue with a Pikachu silhouette, a name box and the Shanghai skyline, and its back with Sharpedo, tuxedo Pikachu, Totodile and Cramorant; the gold card-frame fridge magnet front and back; and the round Pikachu and Ditto badge reading Pokémon 30th Anniversary Shanghai Finale"
            width={1600}
            height={960}
            loading="lazy"
          />
          <figcaption>
            Trainer pass (front and back), Winter Doubles card-frame magnet (front and back) and the Ditto's Discovery Paradise badge.
            Images: Pokémon China
          </figcaption>
        </figure>
        <ul>
          <li>
            <strong>Shanghai Finale trainer pass</strong> (<Zh>训练家证</Zh>). From December 12 to 27, play any card lesson, beginner
            battle, dojo singles or team event, or a Finale tournament round at three official dojos and five partner stores in
            Shanghai. 30,000 passes, one per person.
          </li>
          <li>
            <strong>Winter Doubles card-frame magnet</strong> (<Zh>冬日双人赛</Zh>). December 21 to 26 at the three Shanghai dojos.
            Pairs play two standard-format games side by side, and each win earns the pair a stamp. Three stamps get each player a
            gold card-frame fridge magnet, one per person, redeemed from February 1 to March 31, 2027.
          </li>
          <li>
            <strong>Ditto's Discovery Paradise</strong> (<Zh>百变怪的探秘乐园</Zh>). A Pokémon and Xiaohongshu collaboration at the
            water plaza of SOHO Fuxing Plaza, 388 Madang Road, December 19 to 27, 10:00 am to 10:00 pm. Name a Pokémon from its
            silhouette (No. 0001 to 0151) and find Ditto on screen within 30 seconds; clear both for a Pikachu and Ditto badge and a
            Ditto ribbon sash. 8,000 sets. Free, with bookings from December 11 at 3:00 pm.
          </li>
          <li>
            <strong>30th anniversary greeting cards.</strong> December 19 to January 3 at official card dojos across China and the
            Nanfeng City pop-up. A card with Smeargle and Pikachu, one per person per day, 110,000 in all. Write your 2026 and keep it,
            or hand it in and draw someone else's from the swap box in a sealed 30th envelope (80,000 envelopes).
          </li>
          <li>
            <strong>Dream Workshop winter kits</strong> (<Zh>筑梦工坊</Zh>). December 19 to January 3: a badge display stand kit in two
            designs (badge not included) and a winter version of the celebration ribbon for your plush. 40,000 of each.
          </li>
          <li>
            <strong>Battle the official streamers.</strong> Six hosts from Pokémon China's official card channel join Finale events on
            December 16 to 18 and 23 to 25. Beat one for a chance at a small gift.
          </li>
        </ul>
        <p>The stamp rally, workshops and heritage classes run alongside all of this.</p>

        <h2 id="tournament">The tournament and its bird promos</h2>
        <p>
          The 30th Shanghai Finale Card Tournament (<Zh>宝可梦30周年上海盛典卡牌赛事</Zh>) runs from November 28 to December 27, 2026.
          Every player joins one of three teams, Articuno, Zapdos or Moltres, and the team is locked after your first battle. There is
          a promo for each team.
        </p>
        <ul className="card-grid cols-3">
          {BIRDS.map((c) => (
            <li key={c.no}>
              <figure>
                <img src={img(c.file)} alt={c.alt} loading="lazy" width={600} height={838} style={{ background: 'transparent', boxShadow: 'none' }} />
                <figcaption>
                  <strong>{c.name}</strong>
                  {c.no} · Illus. {c.illus}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <p>
          All three are 120 HP Basic Pokémon with the 30th anniversary Pikachu logo and a matching Ability: when you have the other two
          birds in play, once a turn you can attach a Basic Energy of its type from your hand to it. Articuno hits each of your
          opponent's Pokémon for 30, Zapdos hits for 210 and takes 60 itself, and Moltres hits for 130 and discards 2 Energy.
        </p>

        <h3 id="tournament-promos">How players earn them</h3>
        <ul>
          <li>
            <strong>Your team's promo.</strong> Play in the prelims on 3 different days, with at least 3 battles in all.
          </li>
          <li>
            <strong>All three.</strong> If your team wins the tournament, everyone on it who earned a promo also gets the other two.
          </li>
          <li>
            <strong>Delivery.</strong> Promos come as vouchers in the member program from December 7 (the bonus two after the final),
            redeemed from December 28, 2026 to January 31, 2027 and sent by courier. One of each per player.
          </li>
        </ul>

        <h3 id="tournament-format">Prelims and the Shanghai Finals</h3>
        <p>
          The prelims ran over four weeks (November 28 to 29, December 2 to 6, December 9 to 12 and December 16 to 20) at official
          card dojos and some certified dojos across China, as a ranked ladder in Standard format for players 8 and up. A win against
          another team scores 3 points and a win against your own team 1, and each week's top team takes a victory point.
        </p>
        <p>
          The Shanghai Finals are on Sunday, December 27, 2026, at the Pokémon Official Card Dojo in Zhongshan Park. Up to 62 players
          make it: the top 20 from each team, plus 2 first-round byes for the team or teams leading on victory points. It is single
          elimination, best of three, 70 minutes a round. Pokémon China covers two hotel nights and travel, up to a cap, for the top 30
          of each team.
          The champion's team takes 4 more victory points, and the team with the most points overall wins.
        </p>

        <h3 id="tournament-prizes">Prizes</h3>
        <figure className="news-photo">
          <img
            src={img('tournament-prizes-v1')}
            alt="Tournament prizes: Sharpedo event sleeves reading 2026 Shanghai Finale, Pokémon 30th Anniversary, and the event playmat with tuxedo Pikachu and Totodile over a starry sky above the words 2026 SHANGHAI FINALE"
            width={1600}
            height={546}
            loading="lazy"
          />
          <figcaption>Sharpedo event sleeves and the event playmat. Images: Pokémon China</figcaption>
        </figure>
        <div className="table-scroll" role="group" aria-labelledby="tbl-prizes" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-prizes" className="sr-only">
              30th Shanghai Finale Card Tournament prizes and who gets them
            </caption>
            <thead>
              <tr>
                <th scope="col">Prize</th>
                <th scope="col">Who gets it</th>
              </tr>
            </thead>
            <tbody>
              {PRIZES.map((p) => (
                <tr key={p.prize}>
                  <th scope="row">{p.prize}</th>
                  <td>{p.who}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          The champion's spot at Pokémon Team Masters 2027 in Seoul comes with travel support. Team Masters is played in teams of
          three, so the champion picks two teammates. The playmats are handed out at the final only, and top prelim players also get
          in-app titles.
        </p>

        <h3 id="lucario">Lucario 040/30th-P</h3>
        <ul className="card-grid cols-1">
          <li>
            <figure>
              <img
                src={img('promo-lucario-040-v1')}
                alt="Lucario 040/30th-P promo with the 30th anniversary Pikachu logo: Lucario mid-kick on a grassy mountainside, illustrated by Taiga Kasai"
                loading="lazy"
                width={600}
                height={838}
                style={{ background: 'transparent', boxShadow: 'none' }}
              />
              <figcaption>
                <strong>Lucario</strong>
                040/30th-P · Illus. Taiga Kasai
              </figcaption>
            </figure>
          </li>
        </ul>
        <p>
          Pokémon China's 30th promo numbering continues with Lucario 040/30th-P, a separate event that came before the Finale. From
          November 13 to 27, players across China earned it by
          winning a game at eligible dojo events with a deck holding at least 3 Lucario cards or 8 Basic Fighting Energy. Its vouchers
          can be redeemed until December 31, 2026.
        </p>

        <h2 id="outside-china">How to get these outside China</h2>
        <p>
          Pokémon China has announced no release of the Shanghai Finale merch, gifts or promos outside mainland China. The merch is
          sold only at the Shanghai locations above, the free gifts are handed out in person, and the promos and prizes are claimed
          through Pokémon China's member mini programs and sent by courier.
        </p>
        <ul>
          <li>
            <strong>In person.</strong> If you are in Shanghai before December 27, book the free exhibition and visit the dojos and
            pop-ups. The tournament needs a real-name member account; a passport is accepted, but accounts without a mainland ID card
            go through a manual review of about 10 working days.
          </li>
          <li>
            <strong>Resale.</strong> Otherwise, these reach collectors abroad only through resale. Ask for photos of the actual item,
            and for promos check the card number (037, 038 or 039/30th-P) and the 30th logo.
          </li>
          <li>
            <strong>The cards behind it.</strong> The 30 Pikachu designs on the gold cards are all in 30th Celebration packs, which we
            sell (below).
          </li>
        </ul>

        <h2 id="pikachu-cards">30 Pikachu, 30 artists</h2>
        <p>
          The gold cards carry the 30 Pikachu designs from the 30th Celebration expansion, released on September 16, 2026, in China
          and around the world. Each design is by a different illustrator, and every pack has one Pikachu. The gold card in the
          close-up is Pikachu 01/30 by Ken Sugimori. Here are six of the printed cards from the Simplified Chinese set.
        </p>
        <ul className="card-grid cols-3">
          {PIKACHU_CARDS.map((c) => (
            <li key={c.no}>
              <figure>
                <img src={img(c.file)} alt={c.alt} loading="lazy" width={c.w} height={c.h} style={{ background: 'transparent', boxShadow: 'none' }} />
                <figcaption>
                  <strong>Pikachu</strong>
                  {c.of} · {c.no} · Illus. {c.illus}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <p>
          Our <Link to="/blog/30th-celebration-set-guide">30th Celebration set guide</Link> covers the whole set, the{' '}
          <Link to="/blog/30th-celebration-release-news">30th Celebration release news</Link> covers the pack and the box, and the{' '}
          <Link to="/blog/30th-celebration-card-origins">30th Celebration card origins</Link> trace where the classic cards come from.
        </p>

        <h2 id="gold-math">The gold, by the numbers</h2>
        <p>From the 999 purity and 30g weight in Pokémon China's images. Gold values are rough, at late November prices.</p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-gold" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-gold" className="sr-only">
              Purity, weight and approximate gold value of one gold card and of all 30
            </caption>
            <thead>
              <tr>
                <th scope="col"></th>
                <th scope="col">One card</th>
                <th scope="col">All 30 cards</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Purity</th>
                <td>99.9% gold</td>
                <td>99.9% gold</td>
              </tr>
              <tr>
                <th scope="row">Weight</th>
                <td>30g (just under 1 oz)</td>
                <td>900g (about 2 lb)</td>
              </tr>
              <tr>
                <th scope="row">Gold value ($3,620/oz, Nov 23)</th>
                <td>about $3,500</td>
                <td>about $105,000</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>That is the value of the metal alone. Gold prices change daily.</p>

        <h2 id="other-events">Other 30th anniversary events</h2>
        <p>Shanghai is one of several big 30th anniversary events in Asia this year. The PokéXciting! tour stops are free.</p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-events" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-events" className="sr-only">
              Other Pokémon 30th anniversary events in Asia, with where and when
            </caption>
            <thead>
              <tr>
                <th scope="col">Event</th>
                <th scope="col">Where</th>
                <th scope="col">When</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">PokéXciting! tour</th>
                <td>Kuala Lumpur</td>
                <td>Sep 12 and 13, 2026</td>
              </tr>
              <tr>
                <th scope="row">PokéXciting! tour</th>
                <td>Taipei</td>
                <td>Oct 10 and 11, 2026</td>
              </tr>
              <tr>
                <th scope="row">PokéXciting! tour</th>
                <td>Singapore</td>
                <td>Nov 7 and 8, 2026</td>
              </tr>
              <tr>
                <th scope="row">PokéXciting! tour</th>
                <td>Manila</td>
                <td>Jan 23 and 24, 2027</td>
              </tr>
              <tr>
                <th scope="row">PokéXciting! tour</th>
                <td>Bangkok</td>
                <td>Feb 13 and 14, 2027</td>
              </tr>
              <tr>
                <th scope="row">Pokémon Mega Festa 2026</th>
                <td>Seoul</td>
                <td>May to June 2026</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          In China, Pokémon China's Trainers' 30th Anniversary Celebration campaign set out to collect 300,000 cards at shops. It hit
          the goal on November 6.
        </p>

        <h2 id="news-signup">More Pokémon China news</h2>
        <p>Join our email list below to get more news like this.</p>
        <BlogEmailSignup heading="Get more news like this" body="Join our email list." source="blog-shanghai-gold-cards" doneText="You're on the list." />

        <h2 id="at-ebi">30th Celebration at EBI Collectibles</h2>
        <p>
          The gold cards are on display in Shanghai. The printed Pikachu cards with the same designs come in 30th Celebration packs.
          We sell the{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-30th-celebration-booster-box' }}>
            30th Celebration booster box
          </Link>
          , the{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-pikachu-30th-celebration-figures-blind-box' }}>
            Dream Painting Pikachu figures
          </Link>{' '}
          and the{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-pikachu-30th-celebration-plush-keychain' }}>
            Pikachu 30th plush keychains
          </Link>
          .
        </p>
        <p>More on the 30th Celebration:</p>
        <ul>
          <li>
            <Link to="/blog/30th-celebration-release-news">30th Celebration release news</Link>
          </li>
          <li>
            <Link to="/blog/30th-celebration-set-guide">30th Celebration set guide</Link>
          </li>
          <li>
            <Link to="/blog/30th-celebration-card-origins">30th Celebration card origins</Link>
          </li>
          <li>
            <Link to="/blog/pikachu-30th-plush-keychain-release-news">Pikachu 30th plush keychains</Link>
          </li>
          <li>
            <Link to="/blog/pikachu-dream-painting-figures-release-news">Dream Painting Pikachu figures: all 12 and the secret</Link>
          </li>
          <li>
            <Link to="/blog/chinese-pokemon-sets-in-order">Chinese Pokémon sets in order</Link>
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
