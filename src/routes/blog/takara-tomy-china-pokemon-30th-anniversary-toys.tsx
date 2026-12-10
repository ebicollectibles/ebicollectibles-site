import { Zh, zh } from '~/components/blog/Zh'
import * as React from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import blogCssUrl from '~/styles/blog.css?url'
import { BLOG_POSTS, BLOG_SITE_URL, blogSeoDescription, blogSeoTitle, blogShareImage } from '~/data/blog-posts'
import { BlogPostLayout } from '~/components/blog/BlogPostLayout'
import { getBlogPostStatus } from '~/server/blog-status'
import { safeJsonLd } from '~/lib/gem-sets/head'
import { SITE_URL } from '~/lib/gem-sets/constants'

const post = BLOG_POSTS.find((p) => p.slug === 'takara-tomy-china-pokemon-30th-anniversary-toys')!

const img = (name: string) => `${SITE_URL}/assets/blog/takara-tomy-china-30th-${name}-v1.webp`
// Shared with the Welcome Back! Pikachu 1/1 post (official Takara Tomy press images).
const wbImg = (name: string, v = 1) => `${SITE_URL}/assets/blog/welcome-back-pikachu-${name}-v${v}.webp`

/** A Japanese snippet in English copy, marked so screen readers pronounce it in Japanese. */
function Ja({ children }: { children: React.ReactNode }) {
  return <span lang="ja">{children}</span>
}

// Facts: Takara Tomy China's official site (tomy.cn, Pokémon categories 24pokemonmc, 25pokemonplush, 26pokemonothers,
// item pages for 088110CN, 996347CN, 086000CN, 996866CN, 937562/996859, 994411, 956518 and their official images);
// Takara Tomy's Japanese 30th anniversary pages (takaratomy.co.jp/products/pokemon/pokemon_30th/ and the Moncolle
// pokemon_30th, pikachu_selection, utau_pikachu and 001 pages); Takara Tomy Asia's Pokémon 30th Anniversary pages
// (English names and item numbers 086000, 996347, 088158); Takara Tomy's press release of January 16, 2026.
// tomy.cn lists no release dates, so no China dates are given. Left out on purpose: all prices (yuan and yen).

const TOC = [
  { id: 'lineup', label: 'The 30th anniversary lineup at a glance' },
  { id: 'singing-pikachu', label: 'Singing Pikachu (Pikachu Selection)' },
  { id: 'pikachu-selection', label: 'The nine Pikachu of the Pikachu Selection' },
  { id: 'kanto-set', label: 'Bulbasaur, Charmander and Squirtle: the Kanto Moncolle set' },
  { id: 'pikachu-1-1', label: 'Welcome Back! Pikachu 1/1' },
  { id: 'poke-fuwa', label: 'Palm-sized Pikachu Poké-fuwa' },
  { id: 'china-versions', label: 'What is different about the China versions' },
  { id: 'japan-only', label: 'The rest of the 30th line in Japan' },
  { id: 'also-new', label: 'Also new from Takara Tomy China (not 30th)' },
  { id: 'buy-outside-china', label: 'How to buy them from outside China' },
  { id: 'faq', label: 'FAQ' },
]

type Row = { zh: string; en: string; no: string; type: string; ja: string; jaNote: string }

// Pokémon 30th anniversary items on Takara Tomy China's site. The first three carry 30周年 in their Chinese
// names; Poké-fuwa does not, but its Chinese box carries the Pokémon 30th logo and its Japanese original sits on
// Takara Tomy's Japanese 30th anniversary page.
const LINEUP: Row[] = [
  {
    zh: '宝可梦30周年 皮卡丘精选系列 唱歌的皮卡丘',
    en: 'Pikachu Selection Singing Pikachu',
    no: '088110CN',
    type: 'Moncolle figure',
    ja: 'うたうピカチュウ',
    jaNote: 'Pikachu Selection, Japan Apr 18, 2026',
  },
  {
    zh: '宝可梦30周年纪念 梦可垒 启程3只套组',
    en: 'Moncolle First Partner Pokémon Set, Kanto Region',
    no: '996347CN',
    type: '3 Moncolle figures',
    ja: 'モンコレ旅立ちの3匹セット カントー地方',
    jaNote: 'Japan Feb 28, 2026',
  },
  {
    zh: '宝可梦 30周年纪念 欢迎回来！皮卡丘1/1等身大',
    en: 'Welcome back! Pikachu 1/1',
    no: '086000CN',
    type: 'Life-size plush',
    ja: 'おかえり！ピカチュウ1/1',
    jaNote: 'Japan Feb 28, 2026',
  },
  {
    zh: '宝可梦 绒绒捧捧皮卡丘',
    en: 'Palm-sized Pikachu Poké-fuwa',
    no: '996866CN',
    type: 'Talking flocked Pikachu',
    ja: 'てのひらピカチュウ ぽけふわ',
    jaNote: 'Japan Feb 28, 2026',
  },
]

// Recent Pikachu items on Takara Tomy China's site that are not labelled 30th anniversary.
const ALSO_NEW: Row[] = [
  {
    zh: '宝可梦 陪伴发声毛绒 皮卡丘',
    en: 'Talking companion plush, Pikachu',
    no: '937562, 996859',
    type: 'Plush with a voice unit',
    ja: 'おうちにポケモン PIKACHU',
    jaNote: 'Japanese name on the box',
  },
  {
    zh: '宝可梦 梦可垒 友好小屋手提包 皮卡丘',
    en: 'Moncolle Friendly House Bag, Pikachu',
    no: '994411',
    type: 'Moncolle playset bag',
    ja: 'なかよしおへやバッグ ピカチュウ',
    jaNote: 'Takara Tomy Japan',
  },
  {
    zh: '宝可梦毛绒 趴肩船长皮卡丘',
    en: 'Shoulder plush, Captain Pikachu',
    no: '956518',
    type: 'Plush',
    ja: '',
    jaNote: 'Not stated',
  },
]

// Takara Tomy's Japanese Pikachu Selection. English meanings are ours; Takara Tomy's English names are used where it
// gives one (Singing Pikachu, Sleeping Pikachu).
const SELECTION = [
  { ja: 'うたうピカチュウ', en: 'Singing Pikachu', note: 'Japan Apr 18, 2026; in China as 088110CN' },
  { ja: 'たべるピカチュウ', en: 'Eating Pikachu', note: 'Not on Takara Tomy China' },
  { ja: 'あうピカチュウ', en: 'Meeting Pikachu', note: 'Not on Takara Tomy China' },
  { ja: 'でかけるピカチュウ', en: 'Going Out Pikachu', note: 'Not on Takara Tomy China' },
  { ja: 'みるピカチュウ', en: 'Looking Pikachu', note: 'Not on Takara Tomy China' },
  { ja: 'ねむるピカチュウ', en: 'Sleeping Pikachu', note: 'Takara Tomy Asia item 088158' },
  { ja: 'つながるピカチュウ', en: 'Connecting Pikachu', note: 'Not on Takara Tomy China' },
  { ja: 'えらぶピカチュウ', en: 'Choosing Pikachu', note: 'Not on Takara Tomy China' },
  { ja: 'つづくピカチュウ', en: 'Continuing Pikachu', note: 'Japan Dec 5, 2026' },
]

const SPECS = [
  { k: 'Sold by', v: <>Takara Tomy China (<Zh>多美</Zh>), Shanghai</> },
  { k: '30th items', v: 'Singing Pikachu, the Kanto Moncolle set, Pikachu 1/1, Poké-fuwa' },
  { k: 'Pokémon', v: 'Pikachu, Bulbasaur, Charmander, Squirtle' },
  { k: 'Item numbers', v: '088110CN, 996347CN, 086000CN, 996866CN' },
  { k: 'Japanese originals', v: 'Takara Tomy, Japan, 2026' },
  { k: 'Sold through', v: 'Takara Tomy China’s official Tmall flagship store' },
  { k: 'China release dates', v: 'Not listed by Takara Tomy China' },
]

const FAQ = [
  {
    q: 'What is in Takara Tomy China’s Pokémon 30th anniversary lineup?',
    a: 'Four items, three of them Pikachu: Singing Pikachu (088110CN) from the Pikachu Selection, the Moncolle First Partner Pokémon Set for Kanto with Bulbasaur, Charmander and Squirtle (996347CN), the life-size Welcome back! Pikachu 1/1 plush (086000CN) and Palm-sized Pikachu Poké-fuwa (996866CN). All four are Chinese releases of Takara Tomy’s Japanese 30th anniversary toys.',
  },
  {
    q: 'Does Singing Pikachu actually sing?',
    a: 'No. Singing Pikachu is a small Moncolle figure posed mid-song, with its eyes shut, mouth open and one paw on its chest. Takara Tomy China lists it as plastic, with no batteries or sound. The name describes the pose.',
  },
  {
    q: 'Which Pokémon are in the Moncolle 30th anniversary 3-pack?',
    a: 'Bulbasaur, Charmander and Squirtle, the three Kanto first partner Pokémon. In China it is 宝可梦30周年纪念 梦可垒 启程3只套组, item 996347CN. In Japan it is the Kanto box of nine regional sets.',
  },
  {
    q: 'Are the other regional Moncolle sets sold in China?',
    a: 'Takara Tomy China lists only the Kanto set. In Japan, Takara Tomy sells nine boxes, one for each region from Kanto to Paldea.',
  },
  {
    q: 'What is the Pikachu Selection?',
    a: 'A Japanese Moncolle series of nine Pikachu figures for Pokémon’s 30th anniversary, each in a different pose and each sold on its own: singing, eating, meeting, going out, looking, sleeping, connecting, choosing and continuing. Takara Tomy China lists Singing Pikachu so far.',
  },
  {
    q: 'Is 绒绒捧捧皮卡丘 the same as Poké-fuwa?',
    a: 'Yes. 绒绒捧捧皮卡丘 (996866CN) is Takara Tomy China’s release of Palm-sized Pikachu Poké-fuwa, the small flocked Pikachu that, in its Japanese version, talks and lights up its cheeks when you pet or shake it. Takara Tomy China’s photos include the Japanese promotional image, and the Chinese box carries the Pokémon 30th logo.',
  },
  {
    q: 'When were they released in China?',
    a: 'Takara Tomy China’s site does not give release dates, so we do not state one. In Japan, Pikachu 1/1, Poké-fuwa and the Kanto Moncolle set came out on February 28, 2026, and Singing Pikachu on April 18, 2026.',
  },
  {
    q: 'What is Moncolle called in China?',
    a: 'Moncolle (モンコレ, short for Monster Collection) is sold in China as 梦可垒. Look for 梦可垒 on Chinese boxes and listings.',
  },
  {
    q: 'Are the China versions different from the Japanese ones?',
    a: 'The toys are the same designs. The China versions have Simplified Chinese names and boxes, item numbers ending in CN, and the Chinese Pokémon logo 宝可梦. Takara Tomy China also lists where each is made, such as Vietnam for the Moncolle figures and Dongguan, Guangdong for the Pikachu 1/1 plush.',
  },
  {
    q: 'How can I buy them from outside China?',
    a: 'Takara Tomy China sells them through its official Tmall flagship store, a Chinese marketplace. From abroad, use a shop or service that buys in China and ships overseas, and search by the Chinese name or the item number, such as 088110CN for Singing Pikachu.',
  },
  {
    q: 'Does EBI Collectibles sell these toys?',
    a: 'Not at the moment. We stock Pokémon China’s 30th anniversary Pikachu plush keychains and Simplified Chinese 30th Celebration cards.',
  },
]

function LineupTable({ rows, id, caption }: { rows: Row[]; id: string; caption: string }) {
  return (
    <div className="table-scroll" role="group" aria-labelledby={id} tabIndex={0}>
      <table className="data-table">
        <caption id={id} className="sr-only">
          {caption}
        </caption>
        <thead>
          <tr>
            <th scope="col">Chinese name</th>
            <th scope="col">English name</th>
            <th scope="col">Item no.</th>
            <th scope="col">Type</th>
            <th scope="col">Japanese original</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.no}>
              <td>
                <Zh>{r.zh}</Zh>
              </td>
              <th scope="row">{r.en}</th>
              <td>{r.no}</td>
              <td>{r.type}</td>
              <td>
                {r.ja && <Ja>{r.ja}</Ja>}
                <span className="cell-sub">{r.jaNote}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export const Route = createFileRoute('/blog/takara-tomy-china-pokemon-30th-anniversary-toys')({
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
  component: TakaraTomyChina30thPost,
})

function TakaraTomyChina30thPost() {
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
        lede="Pikachu sings in China now. Takara Tomy China has brought Takara Tomy's Pokémon 30th anniversary toys to the mainland: Singing Pikachu from the Pikachu Selection, the round life-size Pikachu 1/1 plush, the fuzzy palm-sized Poké-fuwa Pikachu, and a Moncolle box of Bulbasaur, Charmander and Squirtle. Here is every 30th item on its official site, with Chinese names, item numbers and the Japanese original of each."
        cta={{
          heading: 'Looking for 30th anniversary Pikachu?',
          body: 'Takara Tomy’s 30th toys are not in our shop. Pokémon China’s 30th anniversary Pikachu plush keychains are, in 30 styles.',
          links: [
            { to: '/products/$id', params: { id: 'pokemon-chinese-pikachu-30th-celebration-plush-keychain' }, label: 'See the Pikachu plush keychains' },
            { to: '/new-and-upcoming', label: 'New and upcoming', variant: 'ghost' },
            { to: '/blog', label: 'Read more release news', variant: 'ghost' },
          ],
        }}
      >
        <h2 id="what-it-is">What is Takara Tomy China’s 30th anniversary lineup?</h2>
        <p>
          Takara Tomy China (<Zh>多美</Zh>, Tomy (Shanghai) Ltd.) runs Takara Tomy's official site for mainland China and sells
          Takara Tomy's Pokémon toys under Chinese names, with Simplified Chinese boxes and item numbers ending in CN. For
          Pokémon's 30th anniversary it lists four items from Takara Tomy's Japanese 30th line, and Pikachu is in three of them.
        </p>
        <p>
          Three carry <Zh>30周年</Zh> (30th anniversary) in their Chinese names: Singing Pikachu, the Kanto Moncolle set and
          Welcome back! Pikachu 1/1. The fourth, Poké-fuwa, has a plain Chinese name, but its Chinese box carries the Pokémon 30th
          logo and Takara Tomy sells it as part of its 30th anniversary line in Japan. Everything else here is labelled for what it
          is.
        </p>

        <aside className="fact-box" aria-label="Takara Tomy China Pokémon 30th lineup key facts">
          {/* The same figure is shown and described in the Singing Pikachu section, so this copy is decorative */}
          <img src={img('singing-pikachu')} alt="" loading="lazy" width={492} height={545} />
          <div>
            <p className="fact-box-title">Key facts</p>
            <dl>
              {SPECS.map((s) => (
                <React.Fragment key={s.k}>
                  <dt>{s.k}</dt>
                  <dd>{s.v}</dd>
                </React.Fragment>
              ))}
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

        <h2 id="lineup">The 30th anniversary lineup at a glance</h2>
        <p>
          The checklist below is every Pokémon 30th anniversary item on Takara Tomy China's official site, with the Japanese toy
          each one comes from. Takara Tomy China marks all four as new and links each to its official Tmall flagship store.
        </p>
        <LineupTable rows={LINEUP} id="tbl-lineup" caption="Takara Tomy China's Pokémon 30th anniversary items with their Japanese originals" />
        <p className="table-note">
          Japanese dates are Takara Tomy's Japanese release dates. Takara Tomy China does not list release dates.
        </p>

        <h2 id="singing-pikachu">Singing Pikachu (Pikachu Selection)</h2>
        <p>
          Singing Pikachu is the headline of the Moncolle range in China. It is a small Moncolle figure of Pikachu caught
          mid-song: eyes shut, mouth wide open, one paw pressed to its chest and the other raised, tail out behind it. In
          China it is <Zh>宝可梦30周年 皮卡丘精选系列 唱歌的皮卡丘</Zh>, item 088110CN, and in Japan it is{' '}
          <Ja>うたうピカチュウ</Ja> from Takara Tomy's <Ja>ピカチュウセレクション</Ja> (Pikachu Selection), which went on sale in Japan
          on April 18, 2026.
        </p>
        <p>
          Despite the name, it is a still figure, not a sound toy. Takara Tomy China lists it as plastic, for ages 4 and up, made in Vietnam, in a
          box of 88 × 40 × 88 mm. The singing is all in the pose, and Takara Tomy's own scene shows it performing on a tree stump to
          an audience of other Moncolle, Jigglypuff and Fuecoco among them.
        </p>
        <ul className="card-grid cols-2">
          <li>
            <figure>
              <img
                src={img('singing-pikachu')}
                alt="Singing Pikachu Moncolle figure: Pikachu with its eyes shut and mouth open in song, one paw on its chest and the other raised"
                loading="lazy"
                width={492}
                height={545}
                style={{ aspectRatio: '492 / 545', objectFit: 'contain' }}
              />
              <figcaption>
                <strong>Singing Pikachu</strong>
                <Zh>唱歌的皮卡丘</Zh> · <Ja>うたうピカチュウ</Ja>
              </figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img
                src={img('singing-pikachu-box')}
                alt="The Chinese Singing Pikachu box with the Pokémon 30th logo, the Takara Tomy logo and the words 皮卡丘精选系列 and 唱歌的皮卡丘"
                loading="lazy"
                width={800}
                height={800}
                style={{ aspectRatio: '1 / 1', objectFit: 'cover', borderRadius: 10 }}
              />
              <figcaption>
                <strong>The Chinese box</strong>
                <Zh>皮卡丘精选系列</Zh>, with the 30th logo
              </figcaption>
            </figure>
          </li>
        </ul>
        <figure style={{ margin: '28px auto', maxWidth: 760 }}>
          <img
            src={img('singing-pikachu-scene')}
            alt="Singing Pikachu performing on a tree stump in a night forest, watched by Jigglypuff, Fuecoco and other Pokémon figures"
            loading="lazy"
            width={960}
            height={661}
            style={{ width: '100%', height: 'auto', borderRadius: 10 }}
          />
          <figcaption className="table-note">Takara Tomy's scene for Singing Pikachu. Only Pikachu is in the box; the others are sold separately.</figcaption>
        </figure>

        <h2 id="pikachu-selection">The nine Pikachu of the Pikachu Selection</h2>
        <p>
          In Japan, Singing Pikachu opened a series of nine. Takara Tomy's Pikachu Selection is a Pokémon 30th anniversary Moncolle
          line with a different Pikachu pose in each box, each sold on its own, and Takara Tomy invites collectors to complete the
          set. The ninth, <Ja>つづくピカチュウ</Ja>, is dated December 5, 2026 in Japan. Takara Tomy China lists Singing Pikachu so far.
        </p>
        <figure style={{ margin: '24px auto', maxWidth: 760 }}>
          <img
            src={img('pikachu-selection-nine')}
            alt="Takara Tomy's chart of all nine Pikachu Selection Moncolle figures, each Pikachu in a different pose with its Japanese name"
            loading="lazy"
            width={960}
            height={597}
            style={{ width: '100%', height: 'auto', borderRadius: 10 }}
          />
        </figure>
        <div className="table-scroll" role="group" aria-labelledby="tbl-selection" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-selection" className="sr-only">
              The nine Pikachu Selection figures
            </caption>
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">Japanese name</th>
                <th scope="col">In English</th>
                <th scope="col">Notes</th>
              </tr>
            </thead>
            <tbody>
              {SELECTION.map((s, i) => (
                <tr key={s.ja}>
                  <td>{i + 1}</td>
                  <td>
                    <Ja>{s.ja}</Ja>
                  </td>
                  <th scope="row">{s.en}</th>
                  <td>{s.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="table-note">
          Singing Pikachu and Sleeping Pikachu are Takara Tomy's own English names; the others are our translations of the
          Japanese.
        </p>

        <h2 id="kanto-set">Bulbasaur, Charmander and Squirtle: the Kanto Moncolle set</h2>
        <p>
          The second 30th Moncolle item is a three-figure box of the Pokémon that started it all in Red and Green: Bulbasaur
          (<Zh>妙蛙种子</Zh>), Charmander (<Zh>小火龙</Zh>) and Squirtle (<Zh>杰尼龟</Zh>). In China it is{' '}
          <Zh>宝可梦30周年纪念 梦可垒 启程3只套组</Zh>, item 996347CN. <Zh>启程</Zh> means setting off, which matches the Japanese name,{' '}
          <Ja>ポケモン30周年記念 モンコレ旅立ちの3匹セット カントー地方</Ja>: the three you set off with. Takara Tomy's English name is
          Pokémon 30th anniversary Moncolle First Partner Pokémon Set, Kanto Region.
        </p>
        <p>
          The three figures stand in the poses of Takara Tomy's group photo: Bulbasaur crouched with its mouth open, Charmander with
          both arms up and its tail flame burning, and Squirtle braced low, ready to move. Takara Tomy China lists the set as plastic,
          for ages 4 and up, made in Vietnam, in a 170 × 70 × 55 mm window box with the 30th logo and a Poké Ball on the front. In
          Japan it went on sale on February 28, 2026.
        </p>
        <ul className="card-grid cols-2">
          <li>
            <figure>
              <img
                src={img('kanto-trio')}
                alt="Moncolle figures of Bulbasaur, Charmander and Squirtle from the Pokémon 30th anniversary Kanto set"
                loading="lazy"
                width={800}
                height={747}
                style={{ aspectRatio: '800 / 747', objectFit: 'contain' }}
              />
              <figcaption>
                <strong>Bulbasaur, Charmander, Squirtle</strong>The three Kanto figures
              </figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img
                src={img('kanto-box')}
                alt="The Chinese box of the Kanto set, a window box with the 30th logo showing Bulbasaur, Charmander and Squirtle, marked 宝可梦30周年纪念 梦可垒 启程3只套组"
                loading="lazy"
                width={800}
                height={800}
                style={{ aspectRatio: '1 / 1', objectFit: 'cover', borderRadius: 10 }}
              />
              <figcaption>
                <strong>The Chinese box</strong>
                <Zh>梦可垒 启程3只套组</Zh>
              </figcaption>
            </figure>
          </li>
        </ul>
        <p>
          In Japan the Kanto box is one of nine, one for each region from Kanto to Paldea, and Takara Tomy designed the boxes to be
          kept and displayed with the figures inside. Takara Tomy China lists the Kanto box only.
        </p>

        <h2 id="pikachu-1-1">Welcome Back! Pikachu 1/1</h2>
        <p>
          The big one. <Zh>宝可梦 30周年纪念 欢迎回来！皮卡丘1/1等身大</Zh>, item 086000CN, is the Chinese release of Takara Tomy's{' '}
          <Ja>おかえり！ピカチュウ1/1</Ja>: a remake of the round, life-size Pikachu plush Tomy sold in Japan in 1997, about 40 cm tall,
          with its tag remade close to the original. Takara Tomy China lists super-soft sheared plush fabric, 100% polyester filling,
          ages 3 and up, made in Dongguan, Guangdong, in a 280 × 400 × 290 mm box. In Japan it went on sale on February 28, 2026.
        </p>
        <figure style={{ margin: '24px auto', maxWidth: 360 }}>
          <img
            src={wbImg('front')}
            alt="Welcome Back! Pikachu 1/1: a round yellow Pikachu plush with black-tipped ears, red cheeks and its Pikachu 1/1 tag"
            loading="lazy"
            width={650}
            height={740}
            style={{ width: '100%', height: 'auto' }}
          />
        </figure>
        <p>
          We cover it in full, from the 1997 original to the tag and how to tell the two apart, in{' '}
          <Link to="/blog/welcome-back-pikachu-plush-release-news">Welcome Back! Pikachu 1/1: the round 1997 Pikachu plush returns</Link>.
        </p>

        <h2 id="poke-fuwa">Palm-sized Pikachu Poké-fuwa</h2>
        <p>
          <Zh>宝可梦 绒绒捧捧皮卡丘</Zh>, item 996866CN, is the Chinese release of Takara Tomy's <Ja>てのひらピカチュウ ぽけふわ</Ja>, which
          Takara Tomy Asia calls Palm-sized Pikachu Poké-fuwa. The Chinese name says it well: a fuzzy Pikachu you hold in both hands.
          Takara Tomy China's photos include the Japanese promotional image, and the Chinese box carries the Pokémon 30th logo.
        </p>
        <p>
          Takara Tomy describes the Japanese version as about 13 cm tall with a soft flocked surface. Pet it or rock it in your hand
          and it talks, with 25 different voice lines, and its cheeks light up. It takes two AAA batteries, not included. It went on
          sale in Japan on February 28, 2026, the same day as Pikachu 1/1 and the Kanto Moncolle set.
        </p>
        <ul className="card-grid cols-2">
          <li>
            <figure>
              <img
                src={wbImg('pokefuwa', 2)}
                alt="Palm-sized Pikachu Poké-fuwa: a small flocked Pikachu figure sitting with one ear bent"
                loading="lazy"
                width={680}
                height={932}
                style={{ aspectRatio: '680 / 932', objectFit: 'contain' }}
              />
              <figcaption>
                <strong>Poké-fuwa</strong>
                <Zh>绒绒捧捧皮卡丘</Zh>
              </figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img
                src={img('pokefuwa-box')}
                alt="The Chinese Poké-fuwa box, a clear box marked 绒绒捧捧皮卡丘 with the Pokémon 30th logo in the corner"
                loading="lazy"
                width={800}
                height={800}
                style={{ aspectRatio: '1 / 1', objectFit: 'cover', borderRadius: 10 }}
              />
              <figcaption>
                <strong>The Chinese box</strong>With the 30th logo
              </figcaption>
            </figure>
          </li>
        </ul>

        <h2 id="china-versions">What is different about the China versions</h2>
        <p>
          The toys themselves are Takara Tomy's Japanese designs. What changes is everything around them, and Takara Tomy China's
          listings and photos show it:
        </p>
        <ul>
          <li>
            <strong>Chinese names.</strong> Moncolle becomes <Zh>梦可垒</Zh>, the Pikachu Selection becomes{' '}
            <Zh>皮卡丘精选系列</Zh>, and Pikachu is <Zh>皮卡丘</Zh>.
          </li>
          <li>
            <strong>Simplified Chinese boxes.</strong> The Singing Pikachu, Kanto set and Poké-fuwa boxes in Takara Tomy China's
            photos are printed in Simplified Chinese, with the Pokémon 30th logo kept.
          </li>
          <li>
            <strong>CN item numbers.</strong> China's numbers end in CN. Takara Tomy Asia lists the same Pikachu 1/1 and Kanto set
            as 086000 and 996347, so the number without CN is the one to search outside mainland China.
          </li>
          <li>
            <strong>Where they are made.</strong> Takara Tomy China lists Vietnam for Singing Pikachu and the Kanto set, Dongguan,
            Guangdong for Pikachu 1/1, and Huazhou, Guangdong for Poké-fuwa.
          </li>
          <li>
            <strong>Fewer pieces of each line, so far.</strong> One of nine Pikachu Selection figures and one of nine regional
            Moncolle sets are on Takara Tomy China's site.
          </li>
        </ul>

        <h2 id="japan-only">The rest of the 30th line in Japan</h2>
        <p>
          Takara Tomy's Japanese 30th anniversary page lists more than China has so far. Besides the four items above, Japan has the
          other eight Pikachu Selection figures, the other eight First Partner Pokémon sets (Johto, Hoenn, Sinnoh, Unova, Kalos,
          Alola, Galar and Paldea), and two newer Moncolle lines dated early December 2026: a Kanto{' '}
          <Ja>モンコレ進化セット</Ja> (Evolution Set) and <Ja>モンコレ伝説セット</Ja> (Legendary Sets) for Johto to Paldea. None of these
          is on Takara Tomy China's site.
        </p>

        <h2 id="also-new">Also new from Takara Tomy China (not 30th)</h2>
        <p>
          Takara Tomy China's newest Pikachu items go beyond the anniversary. These three are not labelled 30th anniversary, so they
          sit apart from the lineup above, but they are worth knowing if you collect Pikachu. Takara Tomy China's Mega Evolution
          Moncolle figures have a guide of their own:{' '}
          <Link to="/blog/takara-tomy-mega-evolution-moncolle-figures-release-news">Takara Tomy's Mega Evolution Moncolle figures</Link>.
        </p>
        <LineupTable rows={ALSO_NEW} id="tbl-also-new" caption="Recent Pikachu items from Takara Tomy China that are not 30th anniversary items" />
        <ul className="card-grid cols-3">
          <li>
            <figure>
              <img
                src={img('companion-plush')}
                alt="Talking companion Pikachu plush: a soft, fluffy sitting Pikachu with large eyes"
                loading="lazy"
                width={700}
                height={934}
                style={{ aspectRatio: '700 / 934', objectFit: 'contain' }}
              />
              <figcaption>
                <strong>Talking companion plush</strong>
                <Zh>陪伴发声毛绒 皮卡丘</Zh>
              </figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img
                src={img('friendly-house-bag')}
                alt="The Moncolle Friendly House Bag opened out into a small room with a slide and seesaw, with a Moncolle Pikachu inside"
                loading="lazy"
                width={700}
                height={553}
                style={{ aspectRatio: '700 / 553', objectFit: 'contain' }}
              />
              <figcaption>
                <strong>Friendly House Bag</strong>
                <Zh>梦可垒 友好小屋手提包</Zh>
              </figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img
                src={img('captain-pikachu')}
                alt="Captain Pikachu shoulder plush lying flat in its captain's hat, made to sit on a shoulder or bag strap"
                loading="lazy"
                width={700}
                height={690}
                style={{ aspectRatio: '700 / 690', objectFit: 'contain' }}
              />
              <figcaption>
                <strong>Shoulder Captain Pikachu</strong>
                <Zh>趴肩船长皮卡丘</Zh>
              </figcaption>
            </figure>
          </li>
        </ul>
        <ul>
          <li>
            <strong>Talking companion plush.</strong> A fluffy Pikachu plush with a voice unit inside: super-soft sheared plush,
            polyester filling, ages 4 and up. Takara Tomy China's page lists two item numbers, 937562 and 996859, and its photos show
            the Japanese box, <Ja>おうちにポケモン PIKACHU</Ja>, along with the Eevee from the same Japanese line.
          </li>
          <li>
            <strong>Moncolle Friendly House Bag, Pikachu.</strong> A Pikachu-face carry case that opens into a little room, with a
            Moncolle Pikachu, a slide, a seesaw and snack pieces in the box. Other Moncolle shown in the photos are sold separately.
            Its Japanese original is <Ja>なかよしおへやバッグ ピカチュウ</Ja>.
          </li>
          <li>
            <strong>Shoulder Captain Pikachu.</strong> Captain Pikachu in his hat, made to lie across a shoulder or clip onto a bag
            strap.
          </li>
        </ul>

        <h2 id="buy-outside-china">How to buy them from outside China</h2>
        <p>
          Takara Tomy China sells these through its official Tmall flagship store, and its site also links an official JD store.
          Both are Chinese marketplaces. From abroad, a few things help:
        </p>
        <ul>
          <li>
            <strong>Use a shop or service that buys in China</strong> and ships overseas, since the official stores are Chinese
            marketplaces.
          </li>
          <li>
            <strong>Search the item number.</strong> 088110CN, 996347CN, 086000CN and 996866CN find the exact China versions and
            filter out the Japanese ones.
          </li>
          <li>
            <strong>Search the Chinese name.</strong> <Zh>唱歌的皮卡丘</Zh> for Singing Pikachu, <Zh>梦可垒 启程3只套组</Zh> for the Kanto
            set, <Zh>欢迎回来 皮卡丘1/1</Zh> for Pikachu 1/1 and <Zh>绒绒捧捧皮卡丘</Zh> for Poké-fuwa.
          </li>
          <li>
            <strong>Decide which box you want.</strong> The toys match the Japanese versions, so the box is the difference: Simplified
            Chinese from China, Japanese from Japan.
          </li>
          <li>
            <strong>Add things up before you buy.</strong> Moncolle figures are small and light to ship; Pikachu 1/1 comes in a box
            of 280 × 400 × 290 mm, so shipping it costs much more.
          </li>
        </ul>

        <h2 id="more-30th">More Pokémon 30th anniversary goods from China</h2>
        <p>
          Takara Tomy is one of several makers marking the 30th in China. Pokémon China released{' '}
          <Link to="/blog/pikachu-30th-plush-keychain-release-news">30 Pikachu plush keychains</Link>, each with its own face, and the{' '}
          <Link to="/blog/30th-celebration-release-news">30th Celebration</Link> card set, with a Pikachu in every pack. The{' '}
          <Link to="/blog/futuristic-pikachu-box-release-news">Futuristic Box</Link> adds two Pikachu ex promos, and the{' '}
          <Link to="/blog/pokemon-30th-shanghai-gold-pikachu-cards-news">Shanghai celebration</Link> brought gold Pikachu cards.
        </p>

        <h2 id="faq">FAQ</h2>
        <div className="faq">
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{zh(f.q)}</summary>
              <p>{zh(f.a)}</p>
            </details>
          ))}
        </div>

        <h2 id="our-take">Our take</h2>
        <p>
          The pick of the China lineup is Singing Pikachu: a small, cheerful figure in a Simplified Chinese 30th box, and the easiest
          way to own a piece of the anniversary from Takara Tomy. The Kanto set is the one for anyone who started with Red and Green,
          and Pikachu 1/1 is the statement piece. If you collect boxes as much as toys, the Chinese packaging is what makes these
          different from the Japanese ones, so keep them boxed.
        </p>
      </BlogPostLayout>
    </>
  )
}
