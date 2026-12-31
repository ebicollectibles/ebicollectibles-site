import { BlogEmailSignup } from '~/components/blog/BlogEmailSignup'
import { Zh, zh } from '~/components/blog/Zh'
import { createFileRoute, Link } from '@tanstack/react-router'
import blogCssUrl from '~/styles/blog.css?url'
import { BLOG_POSTS, BLOG_SITE_URL, blogSeoDescription, blogSeoTitle, blogShareImage } from '~/data/blog-posts'
import { BlogPostLayout } from '~/components/blog/BlogPostLayout'
import { getBlogPostStatus } from '~/server/blog-status'
import { safeJsonLd } from '~/lib/gem-sets/head'
import { SITE_URL } from '~/lib/gem-sets/constants'

const post = BLOG_POSTS.find((p) => p.slug === 'chinese-winning-partners-gift-boxes-release-news')!

const img = (name: string) => `${SITE_URL}/assets/blog/chinese-winning-partners-gift-boxes-${name}-v1.webp`

// Sources (research only, never named in the post):
// - Pokémon China, pokemon.cn/tcg/product/22427.html, 2026-12-11: 我俩第一好，默契又可靠！ 内含决胜拍档专题包的多种礼盒即将发售.
//   Release 2027-01-15, the three products and their contents, 14 designs in equal numbers (1 random per box), the 5 gift box
//   versions and their magnets and frames (metal, magnetic), the theme pack text and odds chart, the official images.
// - pokemon.cn/products_category/products (listed 2026-12-14): the same contents and the sales channels
//   (宝可梦官方旗舰店及线下合作店铺、宝可梦官方卡牌道馆). Prices on both pages are left out on purpose.
// - English pair names are printed on Pokémon China's official frame and sleeve design sheets. Card names are the names printed
//   on the cards in Pokémon China's official images. Nothing here is described from the pictures themselves.

// Pokémon China's contents lists, side by side.
const BOXES = [
  {
    name: 'Collection accessory box',
    zh: '决胜拍档 收藏周边礼盒',
    packs: '1 jumbo Chinese Ascended Heroes pack (20 cards)',
    theme: '1',
    extra: '1 card display frame stand: plastic frame, Pokémon standee, Trainer standee and base',
    pick: 'Random, 1 of 14',
  },
  {
    name: 'Battle accessory box',
    zh: '决胜拍档 对战周边礼盒',
    packs: '3 slim Chinese Ascended Heroes packs (5 cards each)',
    theme: '1',
    extra: '64 art sleeves of a Trainer and their partner Pokémon',
    pick: 'Random, 1 of 14',
  },
  {
    name: 'Gift box',
    zh: '决胜拍档礼盒',
    packs: '6 jumbo Chinese Ascended Heroes packs (20 cards each)',
    theme: '6',
    extra: 'Metal Pokémon magnet, metal Trainer magnet and metal card display frame',
    pick: 'You choose, 5 versions',
  },
]

// The 14 pairs, as printed in English on Pokémon China's frame and sleeve design sheets, in the sheets' order.
const PAIRS = [
  { trainer: 'Ethan', pokemon: 'Ho-Oh', gift: '' },
  { trainer: 'N', pokemon: 'Zoroark', gift: 'N’s Zoroark' },
  { trainer: 'Cynthia', pokemon: 'Garchomp', gift: '' },
  { trainer: 'Steven', pokemon: 'Metagross', gift: 'Steven’s Metagross' },
  { trainer: 'Lillie', pokemon: 'Clefairy', gift: '' },
  { trainer: 'Hop', pokemon: 'Zacian', gift: '' },
  { trainer: 'Marnie', pokemon: 'Grimmsnarl', gift: 'Marnie’s Grimmsnarl' },
  { trainer: 'Arven', pokemon: 'Mabosstiff', gift: '' },
  { trainer: 'Iono', pokemon: 'Bellibolt', gift: 'Iono’s Bellibolt' },
  { trainer: 'Giovanni', pokemon: 'Mewtwo', gift: 'Team Rocket’s Mewtwo' },
  { trainer: 'Team Rocket Grunt', pokemon: 'Exeggutor', gift: '' },
  { trainer: 'Ariana', pokemon: 'Honchkrow', gift: '' },
  { trainer: 'Archer', pokemon: 'Moltres', gift: '' },
  { trainer: 'Proton', pokemon: 'Mimikyu', gift: '' },
]

// The 5 gift box versions, from Pokémon China's list.
const GIFT_BOXES = [
  { slug: 'iono-bellibolt', name: 'Iono’s Bellibolt', zh: '奇树的电肚蛙', trainer: 'Iono' },
  { slug: 'rocket-mewtwo', name: 'Team Rocket’s Mewtwo', zh: '火箭队的超梦', trainer: 'Giovanni' },
  { slug: 'n-zoroark', name: 'N’s Zoroark', zh: 'N的索罗亚克', trainer: 'N' },
  { slug: 'marnie-grimmsnarl', name: 'Marnie’s Grimmsnarl', zh: '玛俐的长毛巨魔', trainer: 'Marnie' },
  { slug: 'steven-metagross', name: 'Steven’s Metagross', zh: '大吾的巨金怪', trainer: 'Steven' },
]

// Pokémon China's odds chart for the Winning Partners theme pack. One card from each group; equal numbers of each card in a group.
const ODDS = [
  { slot: 'Card 1', what: 'Regular card', zh: '平卡', kinds: '18', odds: '89.3%' },
  { slot: 'Card 1', what: 'Poké Ball pattern holo', zh: '精灵球纹样闪卡', kinds: '18', odds: '10.0%' },
  { slot: 'Card 1', what: 'Master Ball pattern holo', zh: '大师球纹样闪卡', kinds: '18', odds: '0.7%' },
  { slot: 'Card 2', what: 'Pokémon ex holo', zh: '宝可梦ex闪卡', kinds: '14', odds: '65.0%' },
  { slot: 'Card 2', what: 'Pokémon art illustration holo', zh: '宝可梦艺术插画闪卡', kinds: '7', odds: '16.7%' },
  { slot: 'Card 2', what: 'Special illustration holo', zh: '特别插画闪卡', kinds: '6', odds: '14.3%' },
  { slot: 'Card 2', what: 'Special Art Rare', zh: '特别艺术插画闪卡', kinds: '5', odds: '4.0%' },
]

const TOC = [
  { id: 'what-it-is', label: 'What are the Winning Partners boxes?' },
  { id: 'contents', label: 'The three boxes compared' },
  { id: 'collection-box', label: 'The collection accessory box: display frames' },
  { id: 'battle-box', label: 'The battle accessory box: art sleeves' },
  { id: 'which-box', label: 'Which box should you buy?' },
  { id: 'pairs', label: 'All 14 Trainer and partner pairs' },
  { id: 'gift-boxes', label: 'The 5 Winning Partners gift boxes' },
  { id: 'theme-pack', label: 'The Winning Partners theme pack and its odds' },
  { id: 'chase', label: 'The Special Art Rares' },
  { id: 'packs', label: 'The Chinese Ascended Heroes booster packs' },
  { id: 'where-to-buy', label: 'Where to find them' },
  { id: 'faq', label: 'FAQ' },
]

const FAQ = [
  {
    q: 'What are the Chinese Winning Partners boxes?',
    a: 'Official Simplified Chinese Pokémon TCG boxes from Pokémon China, built around Trainers and their partner Pokémon. There are three: a collection accessory box with a card display frame stand, a battle accessory box with 64 art sleeves, and a gift box in 5 versions with metal magnets and a metal card display frame. Every box holds the new Winning Partners theme pack (决胜拍档专题包) and Chinese Ascended Heroes (CM1C) booster packs.',
  },
  {
    q: 'When do the Winning Partners boxes come out?',
    a: 'January 15, 2027, in mainland China. That is the same day as Chinese Ascended Heroes (CM1C), the Simplified Chinese Mega Evolution set.',
  },
  {
    q: 'Can I choose which Trainer I get?',
    a: 'Only with the gift box, which comes in 5 versions you pick from: Iono’s Bellibolt, Team Rocket’s Mewtwo, N’s Zoroark, Marnie’s Grimmsnarl and Steven’s Metagross. The collection and battle accessory boxes each hold 1 of 14 designs at random, made in equal numbers, and the box front notes that you may not get the design shown on the cover.',
  },
  {
    q: 'Which Trainers and Pokémon are in the 14 designs?',
    a: 'Ethan and Ho-Oh, N and Zoroark, Cynthia and Garchomp, Steven and Metagross, Lillie and Clefairy, Hop and Zacian, Marnie and Grimmsnarl, Arven and Mabosstiff, Iono and Bellibolt, Giovanni and Mewtwo, Team Rocket Grunt and Exeggutor, Ariana and Honchkrow, Archer and Moltres, and Proton and Mimikyu.',
  },
  {
    q: 'What is in the Winning Partners theme pack?',
    a: 'Two cards. Card 1 is a regular card, a Poké Ball pattern holo or a Master Ball pattern holo. Card 2 is a Pokémon ex holo, a Pokémon art illustration holo, a special illustration holo or a Special Art Rare. Pokémon China says the pack holds a range of Trainer’s Pokémon cards.',
  },
  {
    q: 'What are the odds of a Special Art Rare?',
    a: 'Pokémon China gives 4.0% per theme pack for the 5 Special Art Rares together, made in equal numbers. The gift box has 6 theme packs, which works out to roughly a 22% chance of at least one Special Art Rare per gift box. The collection and battle accessory boxes have 1 theme pack each. For comparison, the Master Ball pattern holo in card 1 is 0.7%.',
  },
  {
    q: 'Are the magnets and frames metal?',
    a: 'In the gift box, yes. Pokémon China says the Pokémon magnet, the Trainer magnet and the card display frame are all metal and snap together magnetically. The display frame in the collection accessory box is plastic, with a Pokémon standee, a Trainer standee and a base.',
  },
  {
    q: 'Which booster packs are inside?',
    a: 'Chinese Ascended Heroes (CM1C, 超群划空), the Simplified Chinese Mega Evolution set, also called Supreme Skies. The collection accessory box has 1 jumbo pack of 20 cards, the battle accessory box has 3 slim packs of 5 cards, and the gift box has 6 jumbo packs of 20 cards.',
  },
  {
    q: 'Is there a guaranteed hit in the theme pack?',
    a: 'Card 2 is always a holo. On Pokémon China’s odds chart, the most common card 2 is a Trainer’s Pokémon ex holo at 65.0%, and the rest are art illustration holos, special illustration holos and Special Art Rares.',
  },
  {
    q: 'What language are the cards?',
    a: 'Simplified Chinese. The theme packs and the booster packs are all from the Simplified Chinese release.',
  },
  {
    q: 'Can I buy the Winning Partners boxes outside China?',
    a: 'Pokémon China sells them through the official online flagship store, its partner shops and the official card dojos in mainland China, and has not announced them anywhere else. EBI Collectibles will carry them. Leave your email in the Where to find them section of this post and we will email you when they are in stock.',
  },
]

export const Route = createFileRoute('/blog/chinese-winning-partners-gift-boxes-release-news')({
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
  component: WinningPartnersPost,
})

function WinningPartnersPost() {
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
  const pairsJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'The 14 Trainer and partner Pokémon designs in the Chinese Winning Partners accessory boxes',
    numberOfItems: PAIRS.length,
    itemListElement: PAIRS.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: `${p.trainer} and ${p.pokemon}` })),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(articleJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(pairsJsonLd) }} />
      <BlogPostLayout
        updated={status.liveAt}
        wide
        post={post}
        lede="Pokémon China’s Winning Partners line brings card display frames, art sleeves and five gift boxes with metal magnets, built around 14 Trainer and partner pairs including Team Rocket’s Mewtwo, Iono’s Bellibolt, Cynthia’s Garchomp and Ethan’s Ho-Oh. Every box holds a new 2-card theme pack of Trainer’s Pokémon cards with a guaranteed holo. They come out on January 15, 2027, the same day as Chinese Ascended Heroes (CM1C)."
        cta={{
          heading: 'Winning Partners is coming to EBI Collectibles',
          body: 'Coming soon to EBI Collectibles. See what else is new and coming up, or browse the Chinese Pokémon products in stock now.',
          links: [
            { to: '/new-and-upcoming', label: 'New and upcoming' },
            { to: '/shop', search: { category: 'Chinese Pokémon Products' }, label: 'All Chinese products', variant: 'ghost' },
          ],
        }}
      >
        <h2 id="what-it-is">What are the Winning Partners boxes?</h2>
        <p>
          They are three official Simplified Chinese Pokémon TCG products from Pokémon China, all built around a Trainer and their partner
          Pokémon. The Chinese name, <Zh>决胜拍档</Zh>, translates as Winning Partners. Pokémon China introduced them on December 11, 2026
          with the line <Zh>我俩第一好，默契又可靠！</Zh>, roughly “we two are the best, in sync and reliable”.
        </p>
        <p>
          Every box holds a new 2-card pack, the Winning Partners theme pack (<Zh>决胜拍档专题包</Zh>), filled with Trainer’s Pokémon
          cards, plus booster packs of Chinese Ascended Heroes (CM1C), the Simplified Chinese Mega Evolution set, also called Supreme Skies. The collection accessory
          box adds a card display frame, the battle accessory box adds art sleeves, and the gift box adds metal magnets and a metal frame.
        </p>

        <aside className="fact-box" aria-label="Winning Partners key facts">
          {/* Same box as in the collection box section below, where it is described, so this copy is decorative */}
          <img src={img('collection-box')} alt="Winning Partners" loading="lazy" width={560} height={861} style={{ background: 'transparent', boxShadow: 'none' }} />
          <div>
            <p className="fact-box-title">Key facts</p>
            <dl>
              <dt>Product line</dt>
              <dd>
                Winning Partners (<Zh>决胜拍档</Zh>)
              </dd>
              <dt>Release date</dt>
              <dd>January 15, 2027</dd>
              <dt>Boxes</dt>
              <dd>Collection accessory box, battle accessory box, gift box</dd>
              <dt>Random designs</dt>
              <dd>14 Trainer and partner pairs, 1 per accessory box</dd>
              <dt>Gift box versions</dt>
              <dd>Iono’s Bellibolt, Team Rocket’s Mewtwo, N’s Zoroark, Marnie’s Grimmsnarl, Steven’s Metagross</dd>
              <dt>Theme pack</dt>
              <dd>Winning Partners theme pack, 2 cards</dd>
              <dt>Booster packs</dt>
              <dd>Chinese Ascended Heroes (CM1C)</dd>
              <dt>Set codes</dt>
              <dd>CMTC (theme pack cards, numbered out of 032), CM1C (booster packs)</dd>
              <dt>Top chase</dt>
              <dd>5 Special Art Rares, 4.0% per theme pack</dd>
              <dt>Also out Jan 15</dt>
              <dd>Chinese Ascended Heroes (CM1C), Gem Vol 8, 2027 New Year gift box</dd>
              <dt>Language</dt>
              <dd>Simplified Chinese</dd>
              <dt>Sold in</dt>
              <dd>Mainland China</dd>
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

        <p>
          <strong>EBI Collectibles will carry the Winning Partners boxes.</strong> <a href="#where-to-buy">Get an email when they’re in stock</a>.
        </p>

        <h2 id="contents">The three boxes compared</h2>
        <p>Pokémon China lists these contents for each box:</p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-contents" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-contents" className="sr-only">
              Contents of the three Winning Partners boxes
            </caption>
            <thead>
              <tr>
                <th scope="col">Box</th>
                <th scope="col">Ascended Heroes packs</th>
                <th scope="col">Theme packs</th>
                <th scope="col">Extras</th>
                <th scope="col">Design</th>
              </tr>
            </thead>
            <tbody>
              {BOXES.map((b) => (
                <tr key={b.name}>
                  <th scope="row">
                    {b.name}
                    <br />
                    <Zh>{b.zh}</Zh>
                  </th>
                  <td>{b.packs}</td>
                  <td>{b.theme}</td>
                  <td>{b.extra}</td>
                  <td>{b.pick}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          The two accessory boxes are the random ones. Each holds 1 of 14 Trainer and partner designs, all made in equal numbers. The gift
          box comes in 5 fixed versions, so you can pick the pair you want.
        </p>

        <h2 id="collection-box">The collection accessory box: display frames</h2>
        <p>
          The collection accessory box (<Zh>决胜拍档 收藏周边礼盒</Zh>) holds 1 Winning Partners theme pack, 1 Chinese Ascended Heroes booster pack of 20
          cards and 1 card display frame stand. Pokémon China says the stand has four parts: a plastic card display frame, a Pokémon
          standee, a Trainer standee and a base. Put a card in the frame to show off the bond between the Trainer and their Pokémon.
        </p>
        <p>
          The box front prints <Zh>全14种 随机获得1种</Zh>, “14 kinds, get 1 at random”, and a note that the box may not contain the design
          shown on the cover. The card on the front is printed <Zh>莉莉艾的皮皮ex</Zh>, Lillie’s Clefairy ex, and the frame on it is
          labelled Lillie &amp; Clefairy.
        </p>
        <figure className="news-photo" style={{ maxWidth: 360 }}>
          <img
            src={img('collection-box')}
            alt="Pokémon China’s Winning Partners collection accessory box, front"
            loading="lazy"
            width={560}
            height={861}
            style={{ background: 'transparent', boxShadow: 'none' }}
          />
          <figcaption>The collection accessory box, from Pokémon China’s official image.</figcaption>
        </figure>
        <p>Here are all 14 display frame designs from Pokémon China’s official design sheet:</p>
        <figure className="news-photo" style={{ maxWidth: 1200 }}>
          <img
            src={img('display-frames')}
            alt="Pokémon China’s official sheet of the 14 Winning Partners card display frame designs, each labelled with its Trainer and Pokémon"
            loading="lazy"
            width={1200}
            height={713}
            style={{ background: 'transparent', boxShadow: 'none' }}
          />
          <figcaption>The 14 card display frame designs, from Pokémon China’s official image.</figcaption>
        </figure>

        <h2 id="battle-box">The battle accessory box: art sleeves</h2>
        <p>
          The battle accessory box (<Zh>决胜拍档 对战周边礼盒</Zh>) holds 1 Winning Partners theme pack, 3 Chinese Ascended Heroes booster packs of 5 cards and
          1 set of 64 art sleeves designed around a Trainer and their partner Pokémon. Pokémon China asks which battle pair is your favourite.
          Like the collection box, it holds 1 of 14 designs at random, in equal numbers. The sleeves on the box front are printed Cynthia
          &amp; Garchomp.
        </p>
        <figure className="news-photo" style={{ maxWidth: 360 }}>
          <img
            src={img('battle-box')}
            alt="Pokémon China’s Winning Partners battle accessory box, front"
            loading="lazy"
            width={560}
            height={1007}
            style={{ background: 'transparent', boxShadow: 'none' }}
          />
          <figcaption>The battle accessory box, from Pokémon China’s official image.</figcaption>
        </figure>
        <p>And all 14 sleeve designs from Pokémon China’s official design sheet:</p>
        <figure className="news-photo" style={{ maxWidth: 1200 }}>
          <img
            src={img('sleeves')}
            alt="Pokémon China’s official sheet of the 14 Winning Partners art sleeve designs, each labelled with its Trainer and Pokémon"
            loading="lazy"
            width={1200}
            height={977}
            style={{ background: 'transparent', boxShadow: 'none' }}
          />
          <figcaption>The 14 art sleeve designs, from Pokémon China’s official image.</figcaption>
        </figure>

        <h2 id="which-box">Which box should you buy?</h2>
        <ul>
          <li>
            <strong>You want a specific pair:</strong> the gift box. It is the only box where you choose, from Iono’s Bellibolt, Team
            Rocket’s Mewtwo, N’s Zoroark, Marnie’s Grimmsnarl and Steven’s Metagross.
          </li>
          <li>
            <strong>You want the most packs:</strong> also the gift box. It has 6 jumbo Chinese Ascended Heroes packs (120 cards) and 6
            theme packs, against 1 theme pack in each accessory box.
          </li>
          <li>
            <strong>You collect Trainers:</strong> the collection accessory box for a display frame, or the battle accessory box for
            sleeves. Each is a surprise from 14 pairs, with a theme pack and Chinese Ascended Heroes packs inside.
          </li>
        </ul>

        <h2 id="pairs">All 14 Trainer and partner pairs</h2>
        <p>
          The frames and the sleeves use the same 14 pairs, printed in English on Pokémon China’s design sheets. Five of them also have a gift box of their own.
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-pairs" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-pairs" className="sr-only">
              The 14 Winning Partners Trainer and partner Pokémon pairs
            </caption>
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">Trainer</th>
                <th scope="col">Partner Pokémon</th>
                <th scope="col">Gift box</th>
              </tr>
            </thead>
            <tbody>
              {PAIRS.map((p, i) => (
                <tr key={p.trainer}>
                  <td>{i + 1}</td>
                  <th scope="row">{p.trainer}</th>
                  <td>{p.pokemon}</td>
                  <td>{p.gift || 'Accessory boxes only'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="table-note">Pair names as printed on Pokémon China’s official frame and sleeve design sheets.</p>
        <p>
          Which pair would you open for? If a friend collects Team Rocket or loves Iono, send them this list. Want to hear about the next
          release like this? <a href="#release-alerts">Get email alerts for new releases</a>.
        </p>

        <h2 id="gift-boxes">The 5 Winning Partners gift boxes</h2>
        <p>
          The gift box (<Zh>决胜拍档礼盒</Zh>) is the big one. Each version holds 6 Winning Partners theme packs, 6 Chinese Ascended Heroes booster packs of 20
          cards, a Pokémon magnet, a Trainer magnet and a card display frame, all in the version’s design. Pokémon China says the magnets and
          the frame are metal and snap together magnetically, so the three pieces can be combined into one display for your cards.
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-gift" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-gift" className="sr-only">
              The 5 Winning Partners gift box versions
            </caption>
            <thead>
              <tr>
                <th scope="col">Version</th>
                <th scope="col">Chinese name</th>
                <th scope="col">Trainer magnet</th>
              </tr>
            </thead>
            <tbody>
              {GIFT_BOXES.map((g) => (
                <tr key={g.slug}>
                  <th scope="row">{g.name}</th>
                  <td>
                    <Zh>{g.zh}</Zh>
                  </td>
                  <td>{g.trainer}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          The Team Rocket’s Mewtwo box is the one where the names differ: the box and its Pokémon magnet are Team Rocket’s Mewtwo, and the
          Trainer magnet is Giovanni.
        </p>
        <figure className="news-photo" style={{ maxWidth: 800 }}>
          <img
            src={img('gift-boxes')}
            alt="Pokémon China’s official photo of the five Winning Partners gift boxes"
            loading="lazy"
            width={1000}
            height={1000}
          />
          <figcaption>The five Winning Partners gift boxes, from Pokémon China’s official photo.</figcaption>
        </figure>
        <p>These are the Pokémon and Trainer magnets for each version, from Pokémon China’s official images:</p>
        <ul className="card-grid cols-3">
          {GIFT_BOXES.map((g) => (
            <li key={g.slug}>
              <figure>
                <img
                  src={img(`magnets-${g.slug}`)}
                  alt={`The ${g.name} Pokémon magnet and ${g.trainer} Trainer magnet, from Pokémon China’s official image`}
                  loading="lazy"
                  width={600}
                  height={380}
                  style={{ aspectRatio: '3 / 2', objectFit: 'contain', background: 'transparent', boxShadow: 'none' }}
                />
                <figcaption>
                  <strong>{g.name}</strong>Magnets
                </figcaption>
              </figure>
            </li>
          ))}
          <li>
            <figure>
              <img
                src={img('frame-rocket-mewtwo')}
                alt="The Team Rocket’s Mewtwo metal card display frame, from Pokémon China’s official image"
                loading="lazy"
                width={500}
                height={613}
                style={{ aspectRatio: '3 / 2', objectFit: 'contain', background: 'transparent', boxShadow: 'none' }}
              />
              <figcaption>
                <strong>Team Rocket’s Mewtwo</strong>Card display frame
              </figcaption>
            </figure>
          </li>
        </ul>

        <h2 id="theme-pack">The Winning Partners theme pack and its odds</h2>
        <p>
          The Winning Partners theme pack (<Zh>决胜拍档专题包</Zh>) is a 2-card
          pack that comes in all three boxes. Pokémon China puts it simply:
          win through the bond between Trainer and Pokémon. Card 1 can be a Trainer’s Pokémon card, and with luck a Poké Ball pattern
          holo or a Master Ball pattern holo. Card 2 can be a Trainer’s Pokémon ex holo, a new Pokémon art illustration holo, a special
          illustration holo of a Pokémon ex, Item or Supporter, or a Special Art Rare. For the Simplified Chinese set built around
          Trainer’s Pokémon, see our <Link to="/blog/chasing-glory-release-news" hash="trainers-pokemon">Chasing Glory post</Link>.
        </p>
        <figure className="news-photo" style={{ maxWidth: 260 }}>
          <img
            src={img('special-pack')}
            alt="The Winning Partners theme pack, a purple pack with Grimmsnarl and Clefairy, printed 决胜拍档专题包"
            loading="lazy"
            width={400}
            height={677}
            style={{ width: '100%', height: 'auto', background: 'transparent', boxShadow: 'none' }}
          />
          <figcaption>The Winning Partners theme pack, 2 cards.</figcaption>
        </figure>
        <p>Pokémon China publishes the odds for each card:</p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-odds" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-odds" className="sr-only">
              Winning Partners theme pack odds
            </caption>
            <thead>
              <tr>
                <th scope="col">Slot</th>
                <th scope="col">Card type</th>
                <th scope="col">Kinds</th>
                <th scope="col">Chance</th>
              </tr>
            </thead>
            <tbody>
              {ODDS.map((o) => (
                <tr key={o.zh}>
                  <th scope="row">{o.slot}</th>
                  <td>
                    {o.what} (<Zh>{o.zh}</Zh>)
                  </td>
                  <td>{o.kinds}</td>
                  <td>{o.odds}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="table-note">From Pokémon China’s official odds chart. Each card within a type is made in equal numbers.</p>
        <p>
          The easiest way to read it is as two slots. Card 1 is the bonus slot: most of the time it is a regular card, and the Master Ball
          pattern holo at 0.7% works out to about one in every 143 packs. Card 2 is the hit slot, and it is always a holo, since even the most
          common card there is a Trainer’s Pokémon ex holo. A Special Art Rare at 4.0% is about one in every 25 packs, almost six times as likely
          as a Master Ball holo in card 1.
        </p>
        <p>
          The ex holos Pokémon China has shown include Ethan’s Ho-Oh ex (<Zh>阿响的凤王ex</Zh>), Lillie’s Clefairy ex and Cynthia’s Garchomp
          ex (<Zh>竹兰的烈咬陆鲨ex</Zh>). The art illustration holos shown include Iono’s Wattrel, Team Rocket’s Mimikyu and N’s Zekrom. The six
          special illustration holos are Iono’s Bellibolt ex, Lillie’s Clefairy ex, Cynthia’s Garchomp ex, N’s PP Up (<Zh>N的PP提升剂</Zh>), Team
          Rocket’s Receiver (<Zh>火箭队的接收器</Zh>) and the Supporter Anthea &amp; Concordia (<Zh>巴贝娜与荷莲娜</Zh>).
        </p>

        <h2 id="chase">The Special Art Rares</h2>
        <p>
          The top of the pack is 5 Special Art Rares, with a 4.0% chance together in each theme pack. Pokémon China says each illustration
          shows the bond between Trainer and Pokémon. They are the same five pairs as the gift boxes:
        </p>
        <ul>
          <li>Iono’s Bellibolt ex 046/032 (<Zh>奇树的电肚蛙ex</Zh>)</li>
          <li>Team Rocket’s Mewtwo ex 047/032 (<Zh>火箭队的超梦ex</Zh>)</li>
          <li>N’s Zoroark ex 048/032 (<Zh>N的索罗亚克ex</Zh>)</li>
          <li>Marnie’s Grimmsnarl ex 049/032 (<Zh>玛俐的长毛巨魔ex</Zh>)</li>
          <li>Steven’s Metagross ex 050/032 (<Zh>大吾的巨金怪ex</Zh>)</li>
        </ul>
        <figure className="news-photo" style={{ maxWidth: 1000 }}>
          <img
            src={img('special-art-rares')}
            alt="The five Winning Partners Special Art Rares: Iono’s Bellibolt ex, Team Rocket’s Mewtwo ex, N’s Zoroark ex, Marnie’s Grimmsnarl ex and Steven’s Metagross ex"
            loading="lazy"
            width={1200}
            height={331}
            style={{ width: '100%', height: 'auto', background: 'transparent', boxShadow: 'none' }}
          />
          <figcaption>The five Special Art Rares, from Pokémon China’s official image.</figcaption>
        </figure>
        <p>
          The packs are random, so the Team Rocket’s Mewtwo gift box does not make the Mewtwo Special Art Rare more likely. With 6 theme
          packs, a gift box works out to roughly a 22% chance of at least one of the five.
        </p>

        <h2 id="packs">The Chinese Ascended Heroes booster packs</h2>
        <p>
          The booster packs in all three boxes are Chinese Ascended Heroes (CM1C, <Zh>超群划空</Zh>), the Simplified Chinese Mega Evolution set with Mega Dragonite ex,
          Mega Charizard X ex and the Chinese Exclusive Mega Mawile ex Special Art Rare. The collection accessory box has 1 jumbo pack of 20
          cards, the battle accessory box has 3 slim packs of 5 cards, and the gift box has 6 jumbo packs. Our{' '}
          <Link to="/blog/chinese-ascended-heroes-cm1c-release-news">Chinese Ascended Heroes (CM1C) post</Link> covers the set, the odds and
          every card revealed so far.
        </p>

        <h2 id="where-to-buy">Where to find them</h2>
        <p>
          EBI Collectibles will carry the Winning Partners boxes. Leave your email below and we will write to you when they are in stock.
        </p>
        <BlogEmailSignup
          heading="Get an email when they’re in stock"
          body="One email when the Winning Partners boxes are in stock at EBI Collectibles."
          source="blog-chinese-winning-partners-stock"
          doneText="You're on the list."
        />
        <p>
          Pokémon China sells the Winning Partners boxes through the official online flagship store (<Zh>宝可梦官方旗舰店</Zh>), its partner
          shops and the official card dojos (<Zh>宝可梦官方卡牌道馆</Zh>) in mainland China, from January 15, 2027.
        </p>
        <p>
          The full Chinese name of the gift box is <Zh>宝可梦集换式卡牌游戏 超级进化 决胜拍档礼盒</Zh>. For other Pokémon China boxes with a matching theme, see the{' '}
          <Link to="/blog/lillie-n-battle-box-release-news">Lillie and N battle set boxes</Link> and the{' '}
          <Link to="/blog/journey-gift-boxes-release-news">Journey gift boxes</Link>.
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
          Winning Partners is a line for people who collect Trainers as much as Pokémon. Fourteen pairs is a lot of variety, with Giovanni and
          Mewtwo, Cynthia and Garchomp, Iono and Bellibolt and Ethan and Ho-Oh all in the mix. The theme pack is the real draw: a holo in
          every pack and a Special Art Rare about once every 25. The gift box is the one to buy if you want a specific pair and the
          best shot at a Special Art Rare. The accessory boxes are the fun pick if you like a surprise, with a theme pack in each.
        </p>

        <h2 id="release-alerts">New release alerts</h2>
        <BlogEmailSignup
          heading="Get email alerts for new releases"
          body="Leave your email and we will let you know about new Pokémon China releases like this one."
          source="blog-chinese-winning-partners-gift-boxes"
          doneText="You're on the list."
        />
      </BlogPostLayout>
    </>
  )
}
