import { Zh } from '~/components/blog/Zh'
import * as React from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import blogCssUrl from '~/styles/blog.css?url'
import { BLOG_POSTS, BLOG_SITE_URL, blogSeoDescription, blogSeoTitle, blogShareImage } from '~/data/blog-posts'
import { BlogPostLayout } from '~/components/blog/BlogPostLayout'
import { getBlogPostStatus } from '~/server/blog-status'
import { safeJsonLd } from '~/lib/gem-sets/head'
import { SITE_URL } from '~/lib/gem-sets/constants'

const post = BLOG_POSTS.find((p) => p.slug === 'takara-tomy-mega-evolution-moncolle-figures-release-news')!

const img = (name: string) => `${SITE_URL}/assets/blog/mega-moncolle-${name}-v1.webp`

/** A Japanese snippet in English copy, marked so screen readers pronounce it in Japanese. */
function Ja({ children }: { children: React.ReactNode }) {
  return <span lang="ja">{children}</span>
}
/** A string with Chinese or Japanese snippets in it: runs with kana are Japanese, other CJK runs are Chinese. */
const CJK_RUN = /([　-ヿ㐀-鿿＀-￯]+)/
const KANA = /[぀-ヿ]/
function cjk(text: string): React.ReactNode {
  const parts = text.split(CJK_RUN)
  if (parts.length === 1) return text
  return parts.map((p, i) =>
    i % 2 ? KANA.test(p) ? <Ja key={i}>{p}</Ja> : <Zh key={i}>{p}</Zh> : <React.Fragment key={i}>{p}</React.Fragment>,
  )
}

// Facts: Takara Tomy China's official site (tomy.cn, category 24pokemonmc and each item page: item number, material,
// age, box size, origin, Tmall flagship link, product photos and their height captions); Takara Tomy Japan's
// official lineup page "メガシンカ モンコレ 大集合" (takaratomy.co.jp/products/pokemon/moncolle_ex/lineup/megashinka/);
// Pokémon Center Online product pages (JAN code = 4904810 + the Chinese item number, Japanese release date,
// size, PVC, Vietnam); Pokémon Legends: Z-A official site (October 16, 2025, Lumiose City).
// CM1C facts only as stated in the chinese-ascended-heroes-cm1c-release-news draft.
// Left out on purpose: prices, China release dates (Takara Tomy China does not list any), Tmall stock.

type Fig = {
  slug: string
  en: string
  zh: string
  ja: string
  no: string
  height: string
  jp: string
  note?: string
  w: number
  h: number
}

// The 17 Mega Evolution figures on Takara Tomy China's Moncolle page, biggest names first.
// Heights are Takara Tomy China's own captions, except Mega Rayquaza (no caption in China; Japan's figure).
// Japan release: the date Pokémon Center Online lists for the same JAN code.
const FIGS: Fig[] = [
  { slug: 'charizard-x-ms51', en: 'Mega Charizard X (MS-51)', zh: '宝可梦MS-51 超级喷火龙X', ja: 'モンコレ MS-51 メガリザードンX', no: '912088', height: '4.5 cm', jp: 'MS line', note: 'Regular MS line', w: 640, h: 549 },
  { slug: 'charizard-y', en: 'Mega Charizard Y', zh: '宝可梦 超级喷火龙Y', ja: 'モンコレ メガリザードンY', no: '933120', height: '6 cm', jp: 'Nov 30, 2024', w: 580, h: 552 },
  { slug: 'mewtwo-x', en: 'Mega Mewtwo X', zh: '宝可梦 超级超梦X', ja: 'モンコレ メガミュウツーX', no: '955696', height: '6.8 cm', jp: 'Mar 22, 2025', note: 'Tmall exclusive in China', w: 347, h: 552 },
  { slug: 'mewtwo-y', en: 'Mega Mewtwo Y', zh: '宝可梦 超级超梦Y', ja: 'モンコレ メガミュウツーY', no: '955665', height: '7.5 cm', jp: 'Feb 22, 2025', w: 269, h: 553 },
  { slug: 'rayquaza', en: 'Mega Rayquaza', zh: '宝可梦 超级裂空座', ja: 'モンコレ メガレックウザ', no: '933144', height: '10 cm', jp: 'Mar 23, 2024', note: 'Bigger box', w: 613, h: 442 },
  { slug: 'gengar', en: 'Mega Gengar', zh: '宝可梦 超级耿鬼', ja: 'モンコレ メガゲンガー', no: '955658', height: '3.7 cm', jp: 'Mar 22, 2025', w: 613, h: 362 },
  { slug: 'lucario', en: 'Mega Lucario', zh: '宝可梦 超级路卡利欧', ja: 'モンコレ メガルカリオ', no: '955672', height: '6.5 cm', jp: 'Mar 22, 2025', note: 'Tmall exclusive in China', w: 394, h: 552 },
  { slug: 'garchomp', en: 'Mega Garchomp', zh: '宝可梦 超级烈咬陆鲨', ja: 'モンコレ メガガブリアス', no: '096382', height: '6 cm', jp: 'Oct 25, 2025', w: 594, h: 552 },
  { slug: 'garchomp-ms07', en: 'Mega Garchomp (MS-07)', zh: '宝可梦MS-07 超级烈咬陆鲨', ja: 'モンコレ MS-07 メガガブリアス', no: '911715', height: '4.5 cm', jp: 'MS line', note: 'Regular MS line', w: 640, h: 472 },
  { slug: 'blaziken', en: 'Mega Blaziken', zh: '宝可梦 超级火焰鸡', ja: 'モンコレ メガバシャーモ', no: '096399', height: '6.6 cm', jp: 'Oct 25, 2025', w: 473, h: 552 },
  { slug: 'gyarados', en: 'Mega Gyarados', zh: '宝可梦 超级暴鲤龙', ja: 'モンコレ メガギャラドス', no: '955689', height: '6.5 cm', jp: 'Mar 22, 2025', note: 'Tmall exclusive in China; height on its base', w: 516, h: 552 },
  { slug: 'venusaur', en: 'Mega Venusaur', zh: '宝可梦 超级妙蛙花', ja: 'モンコレ メガフシギバナ', no: '952466', height: '5.5 cm', jp: 'Nov 30, 2024', w: 604, h: 531 },
  { slug: 'blastoise', en: 'Mega Blastoise', zh: '宝可梦 超级水箭龟', ja: 'モンコレ メガカメックス', no: '952473', height: '7.5 cm', jp: 'Nov 30, 2024', w: 513, h: 551 },
  { slug: 'absol', en: 'Mega Absol', zh: '宝可梦 超级阿勃梭鲁', ja: 'モンコレ メガアブソル', no: '955641', height: '6 cm', jp: 'Feb 22, 2025', w: 459, h: 552 },
  { slug: 'mawile', en: 'Mega Mawile', zh: '宝可梦 超级大嘴娃', ja: 'モンコレ メガクチート', no: '990765', height: '5 cm', jp: 'Jul 12, 2025', w: 612, h: 547 },
  { slug: 'ampharos', en: 'Mega Ampharos', zh: '宝可梦 超级电龙', ja: 'モンコレ メガデンリュウ', no: '990772', height: '6 cm', jp: 'Jul 12, 2025', w: 379, h: 553 },
  { slug: 'altaria', en: 'Mega Altaria', zh: '宝可梦 超级七夕青鸟', ja: 'モンコレ メガチルタリス', no: '990789', height: '5 cm', jp: 'Aug 30, 2025', w: 611, h: 475 },
]

// Mega Moncolle figures Takara Tomy sells in Japan that Takara Tomy China's site does not list (checked December 10, 2026).
// Names, JAN codes, sizes and dates: Pokémon Center Online and Takara Tomy Japan's Mega Evolution lineup page.
const JAPAN_ONLY = [
  { slug: 'charizard-x', en: 'Mega Charizard X', ja: 'モンコレ メガリザードンX', jan: '4904810990109', height: '6 cm', jp: 'Jul 12, 2025', w: 612, h: 544 },
  { slug: 'dragonite', en: 'Mega Dragonite', ja: 'モンコレ メガカイリュー', jan: '4904810075264', height: '7 cm', jp: 'Jul 25, 2026', w: 426, h: 640 },
  { slug: 'rayquaza-black', en: 'Black Mega Rayquaza', ja: 'モンコレ 黒いメガレックウザ', jan: '4904810096412', height: '10 cm', jp: 'Mar 14, 2026', w: 640, h: 484 },
  { slug: 'raichu-x', en: 'Mega Raichu X', ja: 'モンコレ メガライチュウX', jan: '4904810075271', height: '7 cm', jp: 'Sep 26, 2026', w: 640, h: 356 },
  { slug: 'raichu-y', en: 'Mega Raichu Y', ja: 'モンコレ メガライチュウY', jan: '4904810075288', height: '6 cm', jp: 'Sep 26, 2026', w: 609, h: 640 },
  { slug: 'lucario-z', en: 'Mega Lucario Z', ja: 'モンコレ メガルカリオZ', jan: '4904810075295', height: '6 cm', jp: 'Nov 21, 2026', w: 405, h: 640 },
  { slug: 'gardevoir', en: 'Mega Gardevoir', ja: 'モンコレ メガサーナイト', jan: '4904810982685', height: '6 cm', jp: 'Jul 12, 2025', w: 371, h: 553 },
  { slug: 'tyranitar', en: 'Mega Tyranitar', ja: 'モンコレ メガバンギラス', jan: '4904810990758', height: '7 cm', jp: 'Jul 12, 2025', w: 474, h: 553 },
  { slug: 'lucario-yellow', en: 'Yellow Mega Lucario', ja: 'モンコレ 黄色いメガルカリオ', jan: '4904810982715', height: '6.5 cm', jp: 'Jul 19, 2025', w: 598, h: 552 },
  { slug: 'sableye', en: 'Mega Sableye', ja: 'モンコレ メガヤミラミ', jan: '4904810990086', height: '4.4 cm', jp: 'Jul 19, 2025', w: 613, h: 511 },
]

const TOC = [
  { id: 'what-it-is', label: 'What is Mega Evolution Moncolle?' },
  { id: 'mega-era', label: 'Why Mega figures now' },
  { id: 'checklist', label: 'Every Mega Moncolle figure in China: checklist' },
  { id: 'gallery', label: 'All 17 figures, side by side' },
  { id: 'big-five', label: 'The headliners: Charizard, Mewtwo, Rayquaza' },
  { id: 'moncolle', label: 'What is Moncolle?' },
  { id: 'size', label: 'How big are they?' },
  { id: 'china-japan', label: 'China or Japan: how to tell them apart' },
  { id: 'tmall', label: 'The three Tmall exclusives' },
  { id: 'japan-only', label: 'Mega Moncolle that only Japan lists' },
  { id: 'where-sold', label: 'Where they are sold' },
  { id: 'faq', label: 'FAQ' },
]

const SPECS = [
  { k: 'Maker', v: 'Takara Tomy; sold in mainland China by Takara Tomy China (多美)' },
  { k: 'Line', v: 'Moncolle (梦可垒 in China, モンコレ in Japan)' },
  { k: 'Mega figures in China', v: '17: 15 in the Mega Evolution line, 2 in the regular MS line' },
  { k: 'Headliners', v: 'Mega Charizard X and Y, Mega Mewtwo X and Y, Mega Rayquaza' },
  { k: 'Height', v: 'About 3.7 to 7.5 cm; Mega Rayquaza about 10 cm' },
  { k: 'Material', v: 'Plastic (PVC)' },
  { k: 'Recommended age', v: '4 years and up' },
  { k: 'Made in', v: 'Vietnam' },
  { k: 'Sold through', v: 'Takara Tomy China’s official Tmall flagship store' },
  { k: 'Item numbers', v: 'The last six digits of the Japanese JAN barcode' },
]

const FAQ = [
  {
    q: 'What is Mega Evolution Moncolle?',
    a: 'Takara Tomy’s line of small plastic Mega Evolution Pokémon figures inside its long-running Moncolle (Monster Collection) range. In mainland China, Takara Tomy China (多美) lists 17 of them, from Mega Charizard X and Mega Charizard Y to Mega Mewtwo X, Mega Mewtwo Y and Mega Rayquaza.',
  },
  {
    q: 'How many Mega Moncolle figures are sold in China?',
    a: 'Takara Tomy China’s official site lists 17: 15 figures from the Mega Evolution line and two Megas from the regular MS line, MS-51 Mega Charizard X and MS-07 Mega Garchomp.',
  },
  {
    q: 'How big are Mega Moncolle figures?',
    a: 'Most stand about 5 to 7.5 cm tall. Mega Gengar is the smallest at about 3.7 cm, the two MS figures are about 4.5 cm by Takara Tomy China’s captions, and Mega Rayquaza is the big one at about 10 cm, in a larger box.',
  },
  {
    q: 'Is there a Mega Charizard X Moncolle in China?',
    a: 'Yes. Takara Tomy China lists MS-51 Mega Charizard X (超级喷火龙X, item 912088), a 4.5 cm figure from the regular MS line. Japan also has a newer, larger Mega Charizard X (about 6 cm) in the Mega Evolution line, which Takara Tomy China’s site does not list.',
  },
  {
    q: 'Are the Chinese and Japanese Mega Moncolle the same figures?',
    a: 'By the official listings, yes. Each Chinese item number matches the last six digits of the Japanese JAN barcode, both sides list the figures as made in Vietnam for ages 4 and up, and the box photos on Takara Tomy China’s own pages show the Japanese モンコレ boxes. The difference is where they are sold: Takara Tomy China sells through its Tmall flagship store.',
  },
  {
    q: 'Which Mega Moncolle are Tmall exclusives?',
    a: 'Mega Lucario, Mega Gyarados and Mega Mewtwo X. Takara Tomy China’s product photos for those three carry a 天猫限定贩卖品 badge, meaning sold only on Tmall.',
  },
  {
    q: 'When did Mega Moncolle come out in China?',
    a: 'Takara Tomy China’s site does not give release dates, so we do not state one. In Japan, Pokémon Center Online lists the 15 Mega Evolution line figures on dates from March 23, 2024 (Mega Rayquaza) to October 25, 2025 (Mega Garchomp and Mega Blaziken); the checklist gives each date.',
  },
  {
    q: 'Is there a Mega Dragonite Moncolle?',
    a: 'Yes, in Japan. Pokémon Center Online lists Moncolle Mega Dragonite (モンコレ メガカイリュー), about 7 cm, released July 25, 2026. Takara Tomy China’s site does not list it. Mega Dragonite ex is also the face of the Chinese CM1C card set out January 15, 2027.',
  },
  {
    q: 'Is there a Mega Mawile Moncolle?',
    a: 'Yes. Mega Mawile (超级大嘴娃, item 990765) is about 5 cm and is on Takara Tomy China’s list. It pairs well with the Chinese Exclusive Mega Mawile ex Special Art Rare in the CM1C card set.',
  },
  {
    q: 'What is 梦可垒?',
    a: '梦可垒 is the name Takara Tomy China uses for Moncolle. On its site each Mega figure is listed as 宝可梦 超级 plus the Pokémon’s Chinese name, so 超级喷火龙Y is Mega Charizard Y.',
  },
  {
    q: 'How do I find a specific figure from outside China?',
    a: 'Search the six-digit item number, such as 933144 for Mega Rayquaza, or the full JAN code, 4904810 followed by that number (4904810933144). The same code finds the figure in Chinese and Japanese listings.',
  },
]

export const Route = createFileRoute('/blog/takara-tomy-mega-evolution-moncolle-figures-release-news')({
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
  component: MegaMoncollePost,
})

const TILE: React.CSSProperties = { aspectRatio: '1 / 1', objectFit: 'contain', padding: 10, boxSizing: 'border-box' }

function MegaMoncollePost() {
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
    name: 'Every Mega Evolution Moncolle figure sold by Takara Tomy China',
    numberOfItems: FIGS.length,
    itemListElement: FIGS.map((f, i) => ({ '@type': 'ListItem', position: i + 1, name: `Moncolle ${f.en}`, image: img(f.slug) })),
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
        lede="Mega Charizard X and Mega Charizard Y, Mega Mewtwo X and Mega Mewtwo Y, Mega Rayquaza, Mega Gengar, Mega Lucario and Mega Garchomp: Takara Tomy China now lists 17 Mega Evolution Moncolle figures. Here is every one, with its Chinese name, item number and height, plus the Megas Japan has that China does not list."
        cta={{
          heading: 'Collecting the Mega Evolution era?',
          body: 'Mega Moncolle figures are not in our shop. Our Simplified Chinese Pokémon products are, from new releases to sealed boxes.',
          links: [
            { to: '/new-and-upcoming', label: 'New and upcoming' },
            { to: '/shop', search: { category: 'Chinese Pokémon Products' }, label: 'All Chinese Pokémon products', variant: 'ghost' },
            { to: '/blog', label: 'Read more release news', variant: 'ghost' },
          ],
        }}
      >
        <h2 id="what-it-is">What is Mega Evolution Moncolle?</h2>
        <p>
          It is Takara Tomy's set of Mega Evolution Pokémon figures in Moncolle, its range of small, detailed plastic Pokémon
          figures. In mainland China the figures are sold by Takara Tomy China (<Zh>多美</Zh>), which calls Moncolle{' '}
          <Zh>梦可垒</Zh> and lists each Mega as <Zh>宝可梦 超级</Zh> plus the Pokémon's Chinese name: <Zh>超级喷火龙Y</Zh> is Mega
          Charizard Y, <Zh>超级裂空座</Zh> is Mega Rayquaza.
        </p>
        <p>
          Takara Tomy China's official site lists 17 Mega figures. Fifteen come from the Mega Evolution line, which Takara Tomy
          sells in Japan as <Ja>メガシンカ モンコレ</Ja>. Two more, MS-51 Mega Charizard X and MS-07 Mega Garchomp, sit in the
          regular numbered MS line. Every one has its own item number, and that number is the key to finding it anywhere.
        </p>

        <aside className="fact-box" aria-label="Mega Evolution Moncolle key facts">
          {/* The same figure is shown and described in the gallery, so this copy is decorative */}
          <img src={img('charizard-y')} alt="" loading="lazy" width={580} height={552} style={{ objectFit: 'contain' }} />
          <div>
            <p className="fact-box-title">Key facts</p>
            <dl>
              {SPECS.map((s) => (
                <React.Fragment key={s.k}>
                  <dt>{s.k}</dt>
                  <dd>{cjk(s.v)}</dd>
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

        <h2 id="mega-era">Why Mega figures now</h2>
        <p>
          Mega Evolution is back at the center of Pokémon. Pokémon Legends: Z-A, set in Lumiose City, launched on October 16, 2025,
          and brought Mega Evolution back into battle. The card game followed: in China, the Mega Evolution series arrives
          with CM1C (<Zh>超群划空</Zh>), the set collectors call the{' '}
          <Link to="/blog/chinese-ascended-heroes-cm1c-release-news">Chinese Ascended Heroes</Link>, on January 15, 2027. Mega
          Dragonite ex is its face, and it has a Chinese Exclusive Mega Mawile ex Special Art Rare.
        </p>
        <p>
          Takara Tomy's own page for the line explains the mechanic in one breath: Mega Evolution is a further evolution past the
          limit of evolution, open only to some Pokémon, that releases hidden power for a while and lifts the Pokémon above its
          normal form. Mega Mawile, Mega Gengar, Mega Lucario and Mega Charizard X all have Moncolle figures and cards in CM1C,
          so a shelf of figures next to a binder of cards is an easy display to build.
        </p>

        <h2 id="checklist">Every Mega Moncolle figure in China: checklist</h2>
        <p>
          All 17 Mega figures on Takara Tomy China's Moncolle page, with the name Takara Tomy China uses, the Japanese name, the
          item number, the height and the date the same figure came out in Japan. Heights are from Takara Tomy China's product
          photos.
        </p>
        <div className="table-scroll breakout" role="group" aria-labelledby="tbl-checklist" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-checklist" className="sr-only">
              Every Mega Evolution Moncolle figure sold by Takara Tomy China
            </caption>
            <thead>
              <tr>
                <th scope="col">Figure</th>
                <th scope="col">Chinese name</th>
                <th scope="col">Japanese name</th>
                <th scope="col">Item no.</th>
                <th scope="col">Height</th>
                <th scope="col">Japan release</th>
              </tr>
            </thead>
            <tbody>
              {FIGS.map((f) => (
                <tr key={f.no}>
                  <th scope="row">
                    {f.en}
                    {f.note ? <span className="table-note" style={{ display: 'block', margin: 0 }}>{f.note}</span> : null}
                  </th>
                  <td>
                    <Zh>{f.zh}</Zh>
                  </td>
                  <td>
                    <Ja>{f.ja}</Ja>
                  </td>
                  <td>{f.no}</td>
                  <td>{f.height}</td>
                  <td>{f.jp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="table-note">
          Japan release dates are the dates Pokémon Center Online lists for the same barcode. Mega Rayquaza's height is Japan's
          figure, since Takara Tomy China gives none. Japan lists Mega Charizard Y at about 7.5 cm and Mega Venusaur at about 5
          cm, and its MS figures at about 3 to 4 cm. Takara Tomy China gives no release dates.
        </p>

        <h2 id="gallery">All 17 figures, side by side</h2>
        <p>
          Every Mega Evolution Moncolle figure Takara Tomy China lists, in the same order as the checklist. The official photos
          show each one from the front; Takara Tomy's product pages add side, back and box views.
        </p>
        <ul className="card-grid cols-4">
          {FIGS.map((f) => (
            <li key={f.slug}>
              <figure>
                <img
                  src={img(f.slug)}
                  alt={`Moncolle ${f.en} figure by Takara Tomy`}
                  loading="lazy"
                  width={f.w}
                  height={f.h}
                  style={TILE}
                />
                <figcaption>
                  <strong>{f.en}</strong>
                  <Zh>{f.zh.replace(/^宝可梦\s?/, '')}</Zh> · {f.no}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>

        <h2 id="big-five">The headliners: Charizard, Mewtwo, Rayquaza</h2>
        <p>Five figures carry the line, and they are the ones most collectors look for:</p>
        <ul>
          <li>
            <strong>Mega Charizard X and Mega Charizard Y.</strong> China has both forms. Mega Charizard Y (<Zh>超级喷火龙Y</Zh>,
            933120) is a 6 cm figure in the Mega Evolution line, wings spread. Mega Charizard X (<Zh>超级喷火龙X</Zh>, 912088) is
            MS-51 from the regular MS line, black and blue with its blue flames, at 4.5 cm.
          </li>
          <li>
            <strong>Mega Mewtwo X and Mega Mewtwo Y.</strong> Both forms again: the muscular X (955696, 6.8 cm), a Tmall exclusive
            in China, and the slimmer Y (955665, 7.5 cm), one of the tallest standard figures in the line.
          </li>
          <li>
            <strong>Mega Rayquaza.</strong> The centerpiece (<Zh>超级裂空座</Zh>, 933144). It stands about 10 cm, coiled with its
            yellow streamers, and comes in a bigger box than the rest, 170 × 190 × 80 mm.
          </li>
        </ul>
        <p>
          Behind them, Mega Gengar, Mega Lucario and Mega Garchomp are the strongest picks for battle fans, and Mega Venusaur and
          Mega Blastoise finish a Kanto trio with Mega Charizard.
        </p>

        <h2 id="moncolle">What is Moncolle?</h2>
        <p>
          Moncolle, short for Monster Collection (<Ja>モンコレ</Ja>), is Takara Tomy's long-running line of small Pokémon figures.
          Takara Tomy describes it as a series of high-quality figures that recreate each Pokémon completely, faithful from the top
          of the head to the back, the sides and the underside, so you notice something new when you hold one. The standard
          figures are numbered in the MS line; Takara Tomy China also lists ML figures, which come in bigger boxes.
        </p>
        <p>
          The Mega Evolution figures get their own box. Takara Tomy China's photos show a black carbon-check box with a rainbow
          Mega Evolution arc behind the figure, the Pokémon's Japanese name and category in a yellow label, the age mark{' '}
          <Ja>対象年齢 4才以上</Ja>, and the line <Ja>超ハイクオリティのポケモンフィギュア!</Ja>, “a super high-quality Pokémon
          figure!”
        </p>
        <ul className="card-grid cols-2">
          <li>
            <figure>
              <img
                src={img('box-gengar')}
                alt="The Moncolle Mega Gengar box: a black carbon-check box with a rainbow arc, the Mega Gengar figure pictured and Japanese text"
                loading="lazy"
                width={800}
                height={800}
                style={{ aspectRatio: '1 / 1', objectFit: 'cover' }}
              />
              <figcaption>
                <strong>The Mega Evolution box</strong>Mega Gengar, as shown by Takara Tomy China
              </figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img
                src={img('mawile-scene')}
                alt="A Moncolle Mega Mawile figure on a desk in front of two Mega Mawile boxes"
                loading="lazy"
                width={800}
                height={800}
                style={{ aspectRatio: '1 / 1', objectFit: 'cover' }}
              />
              <figcaption>
                <strong>Mega Mawile out of the box</strong>About 5 cm, with its two huge jaws
              </figcaption>
            </figure>
          </li>
        </ul>

        <h2 id="size">How big are they?</h2>
        <p>
          Small enough to line up on a shelf, big enough to show the detail. By Takara Tomy China's captions, most Mega figures
          stand 5 to 7.5 cm (2 to 3 inches). Mega Gengar is the smallest at about 3.7 cm, because it is short and wide rather than
          tall. The two MS figures are about 4.5 cm. Mega Rayquaza is about 10 cm, coiled up with its long yellow streamers.
        </p>
        <p>
          Takara Tomy China lists most Mega boxes at 80 × 120 × 75 mm, and Mega Gyarados's height is measured standing on its white water base,
          which comes with it. Takara Tomy China lists every figure as plastic for ages 4 and up, made in Vietnam; Japan gives the
          material as PVC.
        </p>

        <h2 id="china-japan">China or Japan: how to tell them apart</h2>
        <p>
          On the official listings, you mostly cannot, because they are the same Takara Tomy figures. What lines up:
        </p>
        <ul>
          <li>
            <strong>The item number is the barcode.</strong> Each Chinese item number is the last six digits of the Japanese JAN
            code. Mega Rayquaza is 933144 in China and 4904810933144 in Japan; Mega Garchomp is 096382 and 4904810096382. All 17
            match.
          </li>
          <li>
            <strong>Same factory country.</strong> Takara Tomy China and Pokémon Center Online both list the figures as made in
            Vietnam.
          </li>
          <li>
            <strong>Same box.</strong> The box photos on Takara Tomy China's own product pages show the Japanese{' '}
            <Ja>モンコレ</Ja> boxes, with Japanese text and the Takara Tomy logo.
          </li>
          <li>
            <strong>Same age mark.</strong> 4 years and up on both sides.
          </li>
        </ul>
        <p>
          The real differences are which figures each side lists and where they are sold. China lists 17 Megas and sells them
          through Takara Tomy China's Tmall flagship store, three of them as Tmall exclusives. Japan has more Megas, covered below.
        </p>

        <h2 id="tmall">The three Tmall exclusives</h2>
        <p>
          Takara Tomy China marks three Mega figures with a red <Zh>天猫限定贩卖品</Zh> badge on their product photos: sold only on
          Tmall. They are Mega Lucario (955672), Mega Gyarados (955689) and Mega Mewtwo X (955696).
        </p>
        <figure style={{ margin: '24px auto 30px', maxWidth: 420 }}>
          <img
            src={img('tmall-lucario')}
            alt="Takara Tomy China's product photo for Moncolle Mega Lucario with the red Tmall exclusive badge and a Chinese caption giving its height as about 6.5 cm"
            loading="lazy"
            width={800}
            height={800}
            style={{ width: '100%', height: 'auto', borderRadius: 10 }}
          />
          <figcaption className="table-note">
            Takara Tomy China's photo for Mega Lucario, with the Tmall exclusive badge and its height caption.
          </figcaption>
        </figure>

        <h2 id="japan-only">Mega Moncolle that only Japan lists</h2>
        <p>
          Japan's Mega Moncolle line is bigger than China's. These Mega figures are on Takara Tomy Japan's lineup or Pokémon
          Center Online, but not on Takara Tomy China's site as of December 10, 2026. The biggest news for card collectors is Mega
          Dragonite, the same Pokémon that fronts CM1C.
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-japan" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-japan" className="sr-only">
              Mega Moncolle figures sold in Japan that Takara Tomy China does not list
            </caption>
            <thead>
              <tr>
                <th scope="col">Figure</th>
                <th scope="col">Japanese name</th>
                <th scope="col">JAN</th>
                <th scope="col">Height</th>
                <th scope="col">Japan release</th>
              </tr>
            </thead>
            <tbody>
              {JAPAN_ONLY.map((f) => (
                <tr key={f.jan}>
                  <th scope="row">{f.en}</th>
                  <td>
                    <Ja>{f.ja}</Ja>
                  </td>
                  <td>{f.jan}</td>
                  <td>{f.height}</td>
                  <td>{f.jp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="card-grid cols-4">
          {JAPAN_ONLY.map((f) => (
            <li key={f.slug}>
              <figure>
                <img src={img(f.slug)} alt={`Moncolle ${f.en} figure by Takara Tomy, sold in Japan`} loading="lazy" width={f.w} height={f.h} style={TILE} />
                <figcaption>
                  <strong>{f.en}</strong>
                  {f.height} · {f.jp}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <p>
          Yellow Mega Lucario is the Mega Evolution of Roy's yellow Lucario, as Pokémon Center Online describes it. The newer
          Mega Charizard X is a separate figure from MS-51: about 6 cm, in the Mega Evolution box, with its own barcode.
        </p>

        <h2 id="where-sold">Where they are sold</h2>
        <p>
          In mainland China, every Mega figure's page on Takara Tomy China's site links to its official Tmall flagship store. The
          site gives no release dates, so we do not give any for China here. In Japan, Takara Tomy's lineup page lists the Mega
          figures as on sale, and Pokémon Center Online lists each one.
        </p>
        <p>From outside China or Japan, a few things help:</p>
        <ul>
          <li>
            <strong>Search the item number.</strong> 933144 finds Mega Rayquaza, 933120 Mega Charizard Y, 955696 Mega Mewtwo X.
            Add 4904810 in front for the full barcode.
          </li>
          <li>
            <strong>Search the Chinese name.</strong> <Zh>超级喷火龙Y</Zh>, <Zh>超级裂空座</Zh> or <Zh>梦可垒 超级</Zh> find the
            China listings.
          </li>
          <li>
            <strong>Check the MS number.</strong> MS-51 Mega Charizard X and MS-07 Mega Garchomp are the smaller MS figures.
            The larger Mega Charizard X and Mega Garchomp have no MS number.
          </li>
          <li>
            <strong>Mind the Tmall exclusives.</strong> Mega Lucario, Mega Gyarados and Mega Mewtwo X are sold only on Tmall in
            China.
          </li>
        </ul>

        <h2 id="more">More official Pokémon goods from China</h2>
        <p>
          Takara Tomy China also sells the remade{' '}
          <Link to="/blog/welcome-back-pikachu-plush-release-news">Welcome Back! Pikachu 1/1</Link> plush. For small figures made
          in China, Funism's <Link to="/blog/funism-ditto-palm-size-wonders-release-news">Happy Ditto</Link> set turns Ditto into
          12 Pokémon. Pokémon China's{' '}
          <Link to="/blog/pikachu-30th-plush-keychain-release-news">30 Pikachu plush keychains</Link> and the{' '}
          <Link to="/blog/pokemon-30th-shanghai-gold-pikachu-cards-news">Shanghai 30th celebration</Link> round out the year. For
          the cards, the <Link to="/blog/chinese-ascended-heroes-cm1c-release-news">CM1C release news</Link> covers Mega Dragonite
          ex, Mega Charizard X ex, Mega Gengar ex and the Chinese Exclusive Mega Mawile ex.
        </p>

        <h2 id="faq">FAQ</h2>
        <div className="faq">
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{cjk(f.a)}</p>
            </details>
          ))}
        </div>

        <h2 id="our-take">Our take</h2>
        <p>
          Mega Rayquaza is the one to own: about 10 cm against 5 to 7.5 cm for most of the line, with streamers that make it look
          like it is moving. After that, buy in pairs. Mega Charizard X with Mega Charizard Y and Mega Mewtwo X with Mega Mewtwo Y look
          better together than apart. And with CM1C on the way, Mega Mawile next to its Chinese Exclusive Special Art Rare is a
          small display with a story behind it.
        </p>
      </BlogPostLayout>
    </>
  )
}
