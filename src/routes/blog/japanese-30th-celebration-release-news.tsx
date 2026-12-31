import { BlogEmailSignup } from '~/components/blog/BlogEmailSignup'
import * as React from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import blogCssUrl from '~/styles/blog.css?url'
import { BLOG_POSTS, BLOG_SITE_URL, blogSeoDescription, blogSeoTitle, blogShareImage } from '~/data/blog-posts'
import { BlogPostLayout } from '~/components/blog/BlogPostLayout'
import { getBlogPostStatus } from '~/server/blog-status'
import { safeJsonLd } from '~/lib/gem-sets/head'
import { SITE_URL } from '~/lib/gem-sets/constants'

const post = BLOG_POSTS.find((p) => p.slug === 'japanese-30th-celebration-release-news')!

const img = (name: string) => `${SITE_URL}/assets/blog/japanese-30th-celebration-${name}.webp`

/** A Japanese snippet in English copy, marked so screen readers pronounce it in Japanese. */
function Ja({ children }: { children: React.ReactNode }) {
  return <span lang="ja">{children}</span>
}
/** A string (an FAQ answer, say) with any Japanese snippets in it wrapped in <Ja>. */
const JA_RUN = /([　-ヿ㐀-鿿＀-￯]+)/
function ja(text: string): React.ReactNode {
  const parts = text.split(JA_RUN)
  if (parts.length === 1) return text
  return parts.map((p, i) => (i % 2 ? <Ja key={i}>{p}</Ja> : <React.Fragment key={i}>{p}</React.Fragment>))
}

// What the official product page and Pokémon Center Online list for one pack and one box.
const CONTENTS = [
  { item: 'Booster pack', qty: '6 cards', note: 'Every card is holo. 1 special 30th Pikachu card and 1 basic Energy in every pack' },
  { item: 'Booster box', qty: '20 packs', note: '120 cards in all' },
]

// The set by number range, counted from the official card database (product 961).
const PARTS = [
  { nos: '001 to 103', what: 'Main set, including the 30 Pikachu cards and 10 Double Rares', count: '103' },
  { nos: '104 to 123', what: 'Art Rare', count: '20' },
  { nos: '124 to 133', what: 'Special Art Rare', count: '10' },
  { nos: '134 and 135', what: 'Futuristic Rare (Mewtwo ex and Mew ex)', count: '2' },
  { nos: '136 to 165', what: '30 classic cards in their original-style frames', count: '30' },
  { nos: 'No number', what: 'Basic Energy designed by YOSHIROTTEN, one of each of 8 types', count: '8' },
]

// The ten Double Rares. Each one also has a Special Art Rare, numbered 124 to 133 in the same order.
const DOUBLE_RARES = [
  { no: '009/103', name: 'Fuecoco ex', jp: 'ホゲータex' },
  { no: '015/103', name: 'Greninja ex', jp: 'ゲッコウガex' },
  { no: '047/103', name: 'Pikachu ex', jp: 'ピカチュウex' },
  { no: '048/103', name: 'Pikachu ex', jp: 'ピカチュウex' },
  { no: '055/103', name: 'Mewtwo ex', jp: 'ミュウツーex' },
  { no: '057/103', name: 'Mew ex', jp: 'ミュウex' },
  { no: '059/103', name: 'Sylveon ex', jp: 'ニンフィアex' },
  { no: '076/103', name: 'Gengar ex', jp: 'ゲンガーex' },
  { no: '081/103', name: 'Jirachi ex', jp: 'ジラーチex' },
  { no: '088/103', name: 'Salamence ex', jp: 'ボーマンダex' },
]

const TOC = [
  { id: 'what-it-is', label: 'What is the Japanese 30th Celebration?' },
  { id: 'contents', label: "What's in a pack and a box?" },
  { id: 'pikachu-ex', label: 'Pikachu ex' },
  { id: 'futuristic-rare', label: 'Futuristic Rare: Mewtwo ex and Mew ex' },
  { id: 'pikachu-cards', label: '30 Pikachu cards' },
  { id: 'classics', label: '30 classic cards' },
  { id: 'card-list', label: 'Card count and rarities' },
  { id: 'released-with', label: 'What else came out' },
  { id: 'other-versions', label: 'The Chinese and English versions' },
  { id: 'faq', label: 'FAQ' },
]

const FAQ = [
  {
    q: 'What is the Japanese 30th Celebration set?',
    a: 'A Japanese Pokémon TCG expansion made for the game\'s 30th anniversary, set code M6a. Its Japanese name is 拡張パック「30th CELEBRATION」. Pikachu ex leads the set.',
  },
  {
    q: 'When did 30th Celebration release in Japan?',
    a: 'Wednesday, September 16, 2026. The official site announces it as a worldwide simultaneous release.',
  },
  {
    q: 'How many cards are in a Japanese 30th Celebration pack?',
    a: '6 cards, and every one is holo. Pokémon Center Online says each pack has 1 special 30th Pikachu card and 1 basic Energy. A booster box holds 20 packs, which is 120 cards.',
  },
  {
    q: 'How many cards are in the set?',
    a: '173: cards 001 to 165 with the set number 103, plus 8 basic Energy cards that print no number. The main set is 001 to 103, and 104 to 165 are numbered after it.',
  },
  {
    q: 'What are the pull rates for 30th Celebration?',
    a: 'The Pokémon Company has not published pull rates for the Japanese set. What is official is the pack itself: 6 holo cards, with one special 30th Pikachu and one basic Energy in every pack, and 20 packs in a box.',
  },
  {
    q: 'What is a Futuristic Rare?',
    a: 'A new rarity in this set, marked FUR on the card. There are two, Mewtwo ex 134/103 and Mew ex 135/103, both illustrated by graphic artist YOSHIROTTEN.',
  },
  {
    q: 'Can the classic cards be played?',
    a: 'The official site says the 30 classic cards cannot be used in the current Standard format. They can be used in formats where the original card is allowed.',
  },
  {
    q: 'Is there a Japanese 30th Celebration booster box with promos?',
    a: 'The booster box holds only packs. The 30th CELEBRATION FUTURISTIC BOX is a separate product with two Pikachu ex promos by YOSHIROTTEN and a set of playing accessories. It has no booster packs in its contents list.',
  },
  {
    q: 'Are the English card names official?',
    a: 'The Pokémon names are their official English names.',
  },
  {
    q: 'What language are the cards?',
    a: 'Japanese. This is the Japanese release from The Pokémon Company in Japan.',
  },
]

export const Route = createFileRoute('/blog/japanese-30th-celebration-release-news')({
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
  component: Japanese30thCelebrationPost,
})

const cardStyle = { background: 'transparent', boxShadow: 'none' } as const
const productStyle = { aspectRatio: '4 / 5', objectFit: 'contain', background: 'transparent', boxShadow: 'none' } as const

function Japanese30thCelebrationPost() {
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
  const contentsJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'What comes in a Japanese 30th Celebration booster pack and booster box',
    numberOfItems: CONTENTS.length,
    itemListElement: CONTENTS.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: `${c.item}: ${c.qty}` })),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(articleJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(contentsJsonLd) }} />
      <BlogPostLayout
        updated={status.liveAt}
        wide
        post={post}
        lede="Every card holo, a Pikachu in every pack, and a brand-new rarity: Japan's 30th Celebration (M6a) arrived on September 16, 2026, with Futuristic Rare Mew ex and Mewtwo ex by YOSHIROTTEN, two Pikachu ex and 30 classic cards back in their original-style frames."
        cta={{
          heading: 'Shop 30th Celebration',
          body: 'We stock the Simplified Chinese 30th Celebration booster box, with the same 30 Pikachu cards, numbered 017 to 046 as in Japan.',
          links: [
            { to: '/products/$id', params: { id: 'pokemon-chinese-30th-celebration-booster-box' }, label: 'Shop the Chinese 30th Celebration box' },
            { to: '/new-and-upcoming', label: 'See new and upcoming releases', variant: 'ghost' },
          ],
        }}
      >
        <h2 id="what-it-is">What is the Japanese 30th Celebration?</h2>
        <p>
          30th Celebration is a Japanese Pokémon TCG expansion in the MEGA series, made for the game's 30th anniversary. Its set code
          is M6a and its Japanese name is <Ja>拡張パック「30th CELEBRATION」</Ja>, written in English letters on the pack. It released in
          Japan on Wednesday, September 16, 2026, and the official site announces it as a worldwide simultaneous release.
        </p>
        <p>
          Pikachu ex leads the set. Every card in a pack is holo,
          and every pack has one of 30 special Pikachu cards and one basic Energy. The set also brings a new rarity, the Futuristic
          Rare, and 30 classic cards from the game's history in their original-style frames.
        </p>
        <p>
          The Pokémon names in this post are their official English names. The full card list is on our{' '}
          <Link to="/sets/japanese/30th-celebration-m6a">Japanese 30th Celebration card list</Link>.
        </p>

        <aside className="fact-box" aria-label="Japanese 30th Celebration key facts">
          {/* Same card as in the Pikachu ex section below, where it is described, so this copy is decorative */}
          <img src={img('pikachu-ex-047')} alt="" loading="lazy" width={788} height={1100} />
          <div>
            <p className="fact-box-title">Key facts</p>
            <dl>
              <dt>Set</dt>
              <dd>
                30th Celebration (<Ja>拡張パック「30th CELEBRATION」</Ja>)
              </dd>
              <dt>Set code</dt>
              <dd>M6a</dd>
              <dt>Released</dt>
              <dd>September 16, 2026 (Wednesday), in Japan</dd>
              <dt>Series</dt>
              <dd>Pokémon Card Game MEGA</dd>
              <dt>Pack</dt>
              <dd>6 cards, all holo</dd>
              <dt>Box</dt>
              <dd>20 packs</dd>
              <dt>Cards</dt>
              <dd>173: 001 to 165/103, plus 8 basic Energy</dd>
              <dt>New rarity</dt>
              <dd>Futuristic Rare (2 cards)</dd>
              <dt>Language</dt>
              <dd>Japanese</dd>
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

        <h2 id="contents">What's in a pack and a box?</h2>
        <p>Going by the official product page and Pokémon Center Online's box listing:</p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-contents" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-contents" className="sr-only">
              Contents of a Japanese 30th Celebration booster pack and booster box
            </caption>
            <thead>
              <tr>
                <th scope="col">Item</th>
                <th scope="col">Holds</th>
                <th scope="col">Details</th>
              </tr>
            </thead>
            <tbody>
              {CONTENTS.map((c) => (
                <tr key={c.item}>
                  <th scope="row">{c.item}</th>
                  <td>{c.qty}</td>
                  <td>{c.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          The set code M6a, "6 cards at random" and "all holo cards" are printed on the pack.
        </p>
        <ul className="card-grid cols-2">
          <li>
            <figure>
              <img src={img('booster-pack')} alt="The Japanese 30th Celebration booster pack" loading="lazy" width={520} height={1047} style={productStyle} />
              <figcaption>
                <strong>Booster pack</strong>6 cards
              </figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img src={img('booster-box')} alt="The Japanese 30th Celebration booster box" loading="lazy" width={900} height={1051} style={productStyle} />
              <figcaption>
                <strong>Booster box</strong>20 packs
              </figcaption>
            </figure>
          </li>
        </ul>

        <h2 id="pikachu-ex">Pikachu ex</h2>
        <p>
          There are two Pikachu ex in the main set, and each has a Special Art Rare:
        </p>
        <ul>
          <li>
            <strong>Pikachu ex 047/103</strong>, a Double Rare illustrated by 5ban Graphics.
          </li>
          <li>
            <strong>Pikachu ex 048/103</strong>, a Double Rare illustrated by takuyoa.
          </li>
        </ul>
        <ul className="card-grid cols-2">
          <li>
            <figure>
              <img src={img('pikachu-ex-047')} alt="Pikachu ex 047/103 Double Rare by 5ban Graphics" loading="lazy" width={788} height={1100} style={cardStyle} />
              <figcaption>
                <strong>Pikachu ex</strong>047/103 · Double Rare
              </figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img src={img('pikachu-ex-048')} alt="Pikachu ex 048/103 Double Rare by takuyoa" loading="lazy" width={788} height={1100} style={cardStyle} />
              <figcaption>
                <strong>Pikachu ex</strong>048/103 · Double Rare
              </figcaption>
            </figure>
          </li>
        </ul>
        <p>
          Both Special Art Rares, 126/103 and 127/103, are illustrated by kantaro. The official site says the set's Art Rares and
          Special Art Rares show Pokémon at different times of one day.
        </p>
        <ul className="card-grid cols-2">
          <li>
            <figure>
              <img src={img('pikachu-ex-126-sar')} alt="Pikachu ex 126/103 Special Art Rare by kantaro" loading="lazy" width={788} height={1100} style={cardStyle} />
              <figcaption>
                <strong>Pikachu ex</strong>126/103 · Special Art Rare
              </figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img src={img('pikachu-ex-127-sar')} alt="Pikachu ex 127/103 Special Art Rare by kantaro" loading="lazy" width={788} height={1100} style={cardStyle} />
              <figcaption>
                <strong>Pikachu ex</strong>127/103 · Special Art Rare
              </figcaption>
            </figure>
          </li>
        </ul>

        <h2 id="futuristic-rare">Futuristic Rare: Mewtwo ex and Mew ex</h2>
        <p>
          Futuristic Rare (FUR) is a new rarity in this set. There are two, Mewtwo ex 134/103 and Mew ex 135/103, and the official site
          says both illustrations were drawn for the 30th anniversary by graphic artist YOSHIROTTEN.
        </p>
        <ul className="card-grid cols-2">
          <li>
            <figure>
              <img src={img('mewtwo-ex-fur')} alt="Mewtwo ex 134/103 Futuristic Rare by YOSHIROTTEN" loading="lazy" width={788} height={1100} style={cardStyle} />
              <figcaption>
                <strong>Mewtwo ex</strong>134/103 · Futuristic Rare
              </figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img src={img('mew-ex-fur')} alt="Mew ex 135/103 Futuristic Rare by YOSHIROTTEN" loading="lazy" width={788} height={1100} style={cardStyle} />
              <figcaption>
                <strong>Mew ex</strong>135/103 · Futuristic Rare
              </figcaption>
            </figure>
          </li>
        </ul>
        <p>
          YOSHIROTTEN also designed the set's 8 basic Energy cards. One basic Energy is in every pack, and they print no collector
          number.
        </p>

        <h2 id="pikachu-cards">30 Pikachu cards</h2>
        <p>
          Cards 017 to 046 are 30 holo Pikachu, each drawn by a different illustrator for the anniversary. Each one prints a small
          Pikachu mark with its place in the run of 30, from 01/30 to 30/30. Pokémon Center Online says one special 30th Pikachu card is
          in every pack. Two examples:
        </p>
        <ul className="card-grid cols-2">
          <li>
            <figure>
              <img src={img('pikachu-017')} alt="Pikachu 017/103 by Ken Sugimori" loading="lazy" width={788} height={1100} style={cardStyle} />
              <figcaption>
                <strong>Pikachu</strong>017/103 · 01/30 · Ken Sugimori
              </figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img src={img('pikachu-030')} alt="Pikachu 030/103 by OKACHEKE" loading="lazy" width={788} height={1100} style={cardStyle} />
              <figcaption>
                <strong>Pikachu</strong>030/103 · 14/30 · OKACHEKE
              </figcaption>
            </figure>
          </li>
        </ul>

        <h2 id="classics">30 classic cards</h2>
        <p>
          Cards 136 to 165 bring back 30 cards that the official site says symbolize the game's 30 years, printed again in their
          original-style frames. They start with Pikachu and Charizard, both
          illustrated by Mitsuhiro Arita, and end with Magikarp at 165. Darkrai &amp; Cresselia LEGEND is made of two cards, 151 and 152.
        </p>
        <p>
          The official site says these cards cannot be used in the current Standard format. They can be used in formats where the
          original card is allowed.
        </p>
        <ul className="card-grid cols-2">
          <li>
            <figure>
              <img src={img('classic-pikachu-136')} alt="Pikachu 136/103 classic card by Mitsuhiro Arita" loading="lazy" width={788} height={1100} style={cardStyle} />
              <figcaption>
                <strong>Pikachu</strong>136/103 · Classic
              </figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img src={img('classic-charizard-137')} alt="Charizard 137/103 classic card by Mitsuhiro Arita" loading="lazy" width={788} height={1100} style={cardStyle} />
              <figcaption>
                <strong>Charizard</strong>137/103 · Classic
              </figcaption>
            </figure>
          </li>
        </ul>

        <h2 id="card-list">Card count and rarities</h2>
        <p>
          The official card database lists all 173 cards. Cards 001 to 165 carry the set number 103, and the 8 basic Energy cards have
          no number.
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-parts" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-parts" className="sr-only">
              Japanese 30th Celebration cards by number range
            </caption>
            <thead>
              <tr>
                <th scope="col">Numbers</th>
                <th scope="col">What they are</th>
                <th scope="col">Cards</th>
              </tr>
            </thead>
            <tbody>
              {PARTS.map((r) => (
                <tr key={r.nos}>
                  <th scope="row">{r.nos}</th>
                  <td>{r.what}</td>
                  <td>{r.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Outside the Double Rares and the Pikachu mark, the main set cards print no rarity letter, and the classic cards print none
          either. The ten Double Rares are:
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-rr" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-rr" className="sr-only">
              Japanese 30th Celebration Double Rare cards
            </caption>
            <thead>
              <tr>
                <th scope="col">Number</th>
                <th scope="col">Card</th>
                <th scope="col">Japanese name</th>
              </tr>
            </thead>
            <tbody>
              {DOUBLE_RARES.map((c) => (
                <tr key={c.no}>
                  <td>{c.no}</td>
                  <th scope="row">{c.name}</th>
                  <td>
                    <Ja>{c.jp}</Ja>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Each of the ten also has a Special Art Rare, numbered 124 to 133 in the same order. The 20 Art Rares, 104 to 123, are
          Pokémon such as Moltres, Articuno, Zapdos, Lapras, Ditto and Gholdengo.
        </p>

        <h2 id="released-with">What else came out</h2>
        <p>The official 30th anniversary site lists these products alongside the set:</p>
        <ul>
          <li>
            <strong>
              30th CELEBRATION FUTURISTIC BOX, September 16.
            </strong>{' '}
            A set of playing accessories in a design by YOSHIROTTEN, with two Pikachu ex promos.
          </li>
          <li>
            <strong>
              Premium Deck Set Espeon &amp; Umbreon (<Ja>プレミアムデッキセット エーフィ・ブラッキー</Ja>), September 16.
            </strong>{' '}
            Two ready-to-play 60-card decks, one built around Espeon ex and one around Umbreon ex.
          </li>
          <li>
            <strong>
              30th CELEBRATION Card Set (<Ja>30th CELEBRATION カードセット</Ja>), October 16.
            </strong>{' '}
            Nine versions, one for each region's three first partner Pokémon, from Bulbasaur, Charmander and Squirtle to Sprigatito,
            Fuecoco and Quaxly. Each has three holo promo cards with full illustrations, 2 packs of 30th Celebration and a paper stand
            for three cards.
          </li>
        </ul>
        <p>
          The FUTURISTIC BOX holds the two Pikachu ex promos with sleeves, a deck case, a playmat, a display frame, coins and dice. The
          official contents list has no booster packs.
        </p>
        <figure style={{ margin: '28px auto', maxWidth: 728 }}>
          <img
            src={img('futuristic-box-contents')}
            alt="The 30th CELEBRATION FUTURISTIC BOX and its contents, from the official product page"
            loading="lazy"
            width={1200}
            height={753}
            style={{ width: '100%', height: 'auto' }}
          />
          <figcaption>The FUTURISTIC BOX and its contents, from the official product page.</figcaption>
        </figure>
        <p>
          The two promos are Pikachu ex 131/M-P and 132/M-P. The official page calls them Futuristic Rare style, and like Mewtwo ex and
          Mew ex in the set they are illustrated by YOSHIROTTEN.
        </p>
        <ul className="card-grid cols-2">
          <li>
            <figure>
              <img src={img('futuristic-box-pikachu-ex-131')} alt="Pikachu ex 131/M-P promo by YOSHIROTTEN" loading="lazy" width={788} height={1100} style={cardStyle} />
              <figcaption>
                <strong>Pikachu ex</strong>131/M-P · Promo
              </figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img src={img('futuristic-box-pikachu-ex-132')} alt="Pikachu ex 132/M-P promo by YOSHIROTTEN" loading="lazy" width={788} height={1100} style={cardStyle} />
              <figcaption>
                <strong>Pikachu ex</strong>132/M-P · Promo
              </figcaption>
            </figure>
          </li>
        </ul>
        <ul className="card-grid cols-2">
          <li>
            <figure>
              <img src={img('premium-deck-set')} alt="The 30th CELEBRATION Premium Deck Set Espeon and Umbreon" loading="lazy" width={600} height={861} style={productStyle} />
              <figcaption>
                <strong>Premium Deck Set</strong>Espeon &amp; Umbreon
              </figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img src={img('card-set')} alt="The 30th CELEBRATION Card Set, Bulbasaur, Charmander and Squirtle version" loading="lazy" width={900} height={648} style={productStyle} />
              <figcaption>
                <strong>Card Set</strong>Bulbasaur, Charmander &amp; Squirtle version
              </figcaption>
            </figure>
          </li>
        </ul>

        <h2 id="other-versions">The Chinese and English versions</h2>
        <p>
          The Simplified Chinese version came out on the same day, September 16, 2026. Our{' '}
          <Link to="/blog/30th-celebration-release-news">post on the Simplified Chinese version</Link> covers it.
        </p>
        <p>
          The English 30th Celebration launched the same day too, as part of Pokémon&rsquo;s worldwide simultaneous release. It is
          built differently from the Japanese set, so the card numbers do not line up.
        </p>

        <h2 id="faq">FAQ</h2>
        <div className="faq">
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{ja(f.a)}</p>
            </details>
          ))}
        </div>

        <h2 id="our-take">Our take</h2>
        <p>
          Every pack is all holo and has a special Pikachu in it, so no pack feels empty. The chase is clear: the two YOSHIROTTEN
          Futuristic Rares and the kantaro Pikachu ex pair, with the classic Charizard close behind. Which one would you pull first? Want to hear about the
          next Japanese set? <a href="#release-alerts">Get email alerts for new releases</a>. For the set that came next
          in Japan, see our <Link to="/blog/aura-seeker-release-news">Aura Seeker release news</Link>.
        </p>
        <h2 id="release-alerts">New release alerts</h2>
        <BlogEmailSignup
          heading="Get email alerts for new releases"
          body="Leave your email and we will let you know about new Pokémon releases like this one."
          source="blog-japanese-30th-celebration"
          doneText="You're on the list."
        />
      </BlogPostLayout>
    </>
  )
}
