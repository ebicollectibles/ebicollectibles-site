import { BlogEmailSignup } from '~/components/blog/BlogEmailSignup'
import { ChineseExclusiveBadge } from '~/components/blog/ChineseExclusive'
import { Zh, zh } from '~/components/blog/Zh'
import { createFileRoute, Link } from '@tanstack/react-router'
import blogCssUrl from '~/styles/blog.css?url'
import { BLOG_POSTS, BLOG_SITE_URL, blogSeoDescription, blogSeoTitle, blogShareImage } from '~/data/blog-posts'
import { BlogPostLayout } from '~/components/blog/BlogPostLayout'
import { getBlogPostStatus } from '~/server/blog-status'
import { safeJsonLd } from '~/lib/gem-sets/head'
import { SITE_URL } from '~/lib/gem-sets/constants'

const post = BLOG_POSTS.find((p) => p.slug === 'pokemon-chinese-new-year-gift-box-2027-release-news')!

const img = (name: string) => `${SITE_URL}/assets/blog/pokemon-chinese-new-year-gift-box-2027-${name}-v1.webp`
const asset = (file: string) => `${SITE_URL}/assets/blog/${file}`

// Sources (research only, never named in the post):
// - Pokémon China, pokemon.cn/tcg/product/25076.html, 2026-12-18: 新春迎鸿运，好礼送吉祥！2027宝可梦新春礼盒即将发售！
//   Name 2027宝可梦新春礼盒, release 2027-01-15 from 10:00, the contents list, the Pokémon on the cover (Pokémon China's own
//   description), the odds note (概率详见官网商品页面) and the official images. The price on the page is left out on purpose.
// - Slim packs: the 25076 page lists 超群划空 补充包（5张） 2包.
// - Pack sizes and holo counts: Gem Pack Vol. 8 page (pokemon.cn/tcg/product/25063.html, 4 holos a pack) and Pokémon China's
//   products archive (超群划空 5-card pack, 1 holo). CM1C odds from Pokémon China's chart, as in our CM1C post.
// - Printed text only (新春礼盒, HAPPY NEW YEAR, 超级进化) is read off the official box image. Nothing here is described from
//   the pictures themselves.

// Pokémon China's contents list, in its order.
const CONTENTS = [
  { item: 'Gem Pack Vol. 8 booster packs', zh: 'Pokémon宝石包 VOL.8', qty: '3', note: '4 holo cards each' },
  { item: 'Chinese Ascended Heroes booster packs', zh: '超群划空 补充包', qty: '2', note: 'Slim packs, 5 cards each, 1 holo' },
  { item: 'Pokémon New Year fridge magnet', zh: '宝可梦新春主题冰箱贴', qty: '1', note: '' },
  { item: 'Pokémon New Year window clings', zh: '宝可梦新春主题窗花静电贴', qty: '3', note: 'Static clings' },
]

// The Pokémon Pokémon China names on the box cover, in its order.
const COVER = [
  { name: 'Pikachu', zh: '皮卡丘' },
  { name: 'Mareep', zh: '咩利羊' },
  { name: 'Wooloo', zh: '毛辫羊' },
  { name: 'Gimmighoul', zh: '索财灵' },
  { name: 'Bulbasaur', zh: '妙蛙种子' },
  { name: 'Charmander', zh: '小火龙' },
  { name: 'Squirtle', zh: '杰尼龟' },
  { name: 'Rayquaza', zh: '烈空坐' },
]

// The cards to chase, from our Gem Vol 8 and Chinese Ascended Heroes posts (official card images).
const CHASE = [
  { src: asset('gem-vol-8-flaaffy-0607-600.webp'), w: 600, h: 838, name: 'Flaaffy', note: 'Gem Vol 8 · 0607/07 · full art', exclusive: true },
  { src: asset('cm1c/238.webp'), w: 420, h: 586, name: 'Mega Dragonite ex', note: 'CM1C · 238/189 · SAR', exclusive: false },
  { src: asset('cm1c/251.webp'), w: 420, h: 585, name: 'Mega Dragonite ex', note: 'CM1C · 251/189 · gold MUR', exclusive: false },
  { src: asset('cm1c/237.webp'), w: 420, h: 586, name: 'Mega Mawile ex', note: 'CM1C · 237/189 · SAR', exclusive: true },
]

const TOC = [
  { id: 'what-it-is', label: 'What is the 2027 Pokémon New Year gift box?' },
  { id: 'contents', label: 'What comes inside?' },
  { id: 'cover', label: 'The Pokémon on the box' },
  { id: 'year-of-the-goat', label: 'Sheep Pokémon for the Year of the Goat' },
  { id: 'gem-packs', label: 'The 3 Gem Vol 8 packs' },
  { id: 'cm1c-packs', label: 'The 2 Chinese Ascended Heroes packs' },
  { id: 'chase', label: 'The cards to chase' },
  { id: 'extras', label: 'The fridge magnet and window clings' },
  { id: 'past-boxes', label: 'Earlier New Year gift boxes' },
  { id: 'names', label: 'What is it called?' },
  { id: 'not-known', label: 'What Pokémon China has not said' },
  { id: 'where-to-buy', label: 'Where to find it' },
  { id: 'faq', label: 'FAQ' },
]

const FAQ = [
  {
    q: 'What is the 2027 Pokémon New Year gift box?',
    a: 'An official Simplified Chinese Pokémon TCG gift box from Pokémon China for the Chinese New Year (Spring Festival). Its Chinese name is 2027宝可梦新春礼盒. It holds 3 Gem Vol 8 packs, 2 Chinese Ascended Heroes (CM1C) booster packs, a Pokémon New Year fridge magnet and 3 Pokémon New Year window clings.',
  },
  {
    q: 'When does the Chinese New Year gift box come out?',
    a: 'January 15, 2027, from 10:00 China time, in mainland China. That is the same day as Gem Pack Vol. 8 and Chinese Ascended Heroes (CM1C).',
  },
  {
    q: 'Which Pokémon are on the 2027 New Year gift box?',
    a: 'Pokémon China names Pikachu, Mareep, Wooloo, Gimmighoul, Bulbasaur, Charmander and Squirtle on the cover, with the Legendary Pokémon Rayquaza in the night sky above them.',
  },
  {
    q: 'Is the 2027 gift box for the Year of the Goat?',
    a: 'Yes. Pokémon China says it celebrates the 丁未 year, the Year of the Goat (also called the Year of the Sheep), which starts with the Lunar New Year on February 6, 2027. Mareep and Wooloo, two sheep Pokémon, are on the cover, and the Gem Vol 8 packs inside have Flaaffy, another sheep Pokémon, on the front.',
  },
  {
    q: 'How many cards are in the gift box?',
    a: '22 cards: 3 Gem Vol 8 packs of 4 cards and 2 slim Chinese Ascended Heroes packs of 5 cards. Every Gem Pack card is a holo and each Chinese Ascended Heroes 5-card pack has 1 holo, so at least 14 of the 22 cards are holos.',
  },
  {
    q: 'Is there a promo card in the New Year gift box?',
    a: 'No. Pokémon China’s contents list has no promo card. The box holds booster packs, a fridge magnet and window clings.',
  },
  {
    q: 'What are the odds of a big hit?',
    a: 'Pokémon China puts the odds for both pack types on their official product pages. In a Chinese Ascended Heroes 5-card pack, the top group (Pokémon and Supporter Super Rares, Special Art Rares and Mega Ultra Rares) is 0.73% of cards, about 1 pack in 27. With 2 of those packs, that is about a 7% chance per gift box. Gem Pack Vol. 8 odds have not been published yet.',
  },
  {
    q: 'Can I get the Flaaffy full art from the gift box?',
    a: 'Yes, it is possible. The box holds 3 Gem Vol 8 packs, and the Chinese Exclusive Flaaffy full art 0607/07 is in that set. Pokémon China has not published how often it turns up.',
  },
  {
    q: 'What is 新春礼盒 in English?',
    a: '新春 is the Spring Festival, the Chinese New Year, and 礼盒 means gift box. 2027宝可梦新春礼盒 is the 2027 Pokémon New Year gift box. Shops also call it the Chinese New Year gift box or the Lunar New Year gift box. There is no official English name.',
  },
  {
    q: 'Can I buy the New Year gift box outside China?',
    a: 'Yes. EBI Collectibles will carry the 2027 New Year gift box. Leave your email in the Where to find it section of this post and we will email you when it is in stock.',
  },
  {
    q: 'What language are the cards?',
    a: 'Simplified Chinese. The Gem Vol 8 packs and the Chinese Ascended Heroes packs are both from the Simplified Chinese Pokémon TCG.',
  },
]

export const Route = createFileRoute('/blog/pokemon-chinese-new-year-gift-box-2027-release-news')({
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
  component: NewYearGiftBox2027Post,
})

function NewYearGiftBox2027Post() {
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
    name: 'What comes in the 2027 Pokémon New Year gift box',
    numberOfItems: CONTENTS.length,
    itemListElement: CONTENTS.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: `${c.qty} x ${c.item}` })),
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
        lede="Pokémon China’s 2027 New Year gift box is made for the Lunar New Year of the Goat, with sheep Pokémon Mareep and Wooloo on the cover beside Pikachu, Rayquaza, Bulbasaur, Charmander, Squirtle and Gimmighoul. Inside are 3 Gem Vol 8 packs, 2 Chinese Ascended Heroes (CM1C) packs, a fridge magnet and 3 window clings. It comes out on January 15, 2027."
        cta={{
          heading: 'The New Year gift box is coming to EBI Collectibles',
          body: 'Coming soon to EBI Collectibles. See what else is new and coming up, or browse the Chinese Pokémon products in stock now.',
          links: [
            { to: '/new-and-upcoming', label: 'New and upcoming' },
            { to: '/shop', search: { category: 'Chinese Pokémon Products' }, label: 'All Chinese products', variant: 'ghost' },
          ],
        }}
      >
        <h2 id="what-it-is">What is the 2027 Pokémon New Year gift box?</h2>
        <p>
          It is an official Simplified Chinese Pokémon TCG gift box from Pokémon China, made for the Chinese New Year, the Spring Festival.
          The Lunar New Year falls on February 6, 2027 and starts the Year of the Goat, which is why sheep Pokémon are on the box.
          Its Chinese name is <Zh>2027宝可梦新春礼盒</Zh>, the 2027 Pokémon New Year gift box. Pokémon China announced it on December 18,
          2026 with the line <Zh>新春迎鸿运，好礼送吉祥</Zh>, roughly “welcome good fortune for the New Year with a lucky gift.” It goes on
          sale on January 15, 2027, from 10:00 China time.
        </p>
        <p>
          Official Pokémon cards have been printed in Simplified Chinese for mainland China since 2022, and this box brings two of the
          newest sets together. It holds 22 cards in all: 3 packs of <Link to="/blog/gem-vol-8-release-news">Gem Pack Vol. 8</Link>, where
          every card is a holo, and 2 slim packs of <Link to="/blog/chinese-ascended-heroes-cm1c-release-news">Chinese Ascended Heroes (CM1C)</Link>,
          the Simplified Chinese Mega Evolution set. A Pokémon New Year fridge magnet and 3 window clings fill out the box.
        </p>

        <aside className="fact-box" aria-label="2027 Pokémon New Year gift box key facts">
          {/* Same box as in the contents section below, where it is described, so this copy is decorative */}
          <img src={img('box')} alt="" loading="lazy" width={900} height={654} style={{ background: 'transparent', boxShadow: 'none' }} />
          <div>
            <p className="fact-box-title">Key facts</p>
            <dl>
              <dt>Product</dt>
              <dd>
                2027 Pokémon New Year gift box (<Zh>2027宝可梦新春礼盒</Zh>)
              </dd>
              <dt>Release date</dt>
              <dd>January 15, 2027, from 10:00 China time</dd>
              <dt>Lunar New Year</dt>
              <dd>
                February 6, 2027, Year of the Goat (<Zh>丁未</Zh>)
              </dd>
              <dt>On the cover</dt>
              <dd>Pikachu, Rayquaza, Bulbasaur, Charmander, Squirtle, Mareep, Wooloo, Gimmighoul</dd>
              <dt>Booster packs</dt>
              <dd>3 Gem Pack Vol. 8 (CBB8C), 2 Chinese Ascended Heroes (CM1C)</dd>
              <dt>Cards</dt>
              <dd>22, at least 14 of them holo</dd>
              <dt>Extras</dt>
              <dd>1 fridge magnet, 3 window clings</dd>
              <dt>Also out Jan 15</dt>
              <dd>Gem Vol 8 and its Flaaffy binder, Chinese Ascended Heroes (CM1C), Winning Partners accessory and gift boxes</dd>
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
          <strong>EBI Collectibles will carry the 2027 New Year gift box.</strong> <a href="#where-to-buy">Get an email when it’s in stock</a>.
        </p>

        <h2 id="contents">What comes inside?</h2>
        <p>Going by Pokémon China’s own contents list:</p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-contents" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-contents" className="sr-only">
              Contents of the 2027 Pokémon New Year gift box
            </caption>
            <thead>
              <tr>
                <th scope="col">Item</th>
                <th scope="col">Quantity</th>
                <th scope="col">Details</th>
              </tr>
            </thead>
            <tbody>
              {CONTENTS.map((c) => (
                <tr key={c.item}>
                  <th scope="row">
                    {c.item}
                    <br />
                    <Zh>{c.zh}</Zh>
                  </th>
                  <td>{c.qty}</td>
                  <td>{c.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="table-note">
          Pack sizes and holo counts from Pokémon China’s product pages for Gem Pack Vol. 8 and Chinese Ascended Heroes.
        </p>
        <figure className="news-photo" style={{ maxWidth: 760 }}>
          <img
            src={img('box')}
            alt="The 2027 Pokémon New Year gift box, from Pokémon China’s official image"
            loading="lazy"
            width={900}
            height={654}
            style={{ background: 'transparent', boxShadow: 'none' }}
          />
          <figcaption>The gift box, from Pokémon China’s official image.</figcaption>
        </figure>

        <h2 id="cover">The Pokémon on the box</h2>
        <p>
          Pokémon China describes the cover itself. Pikachu, Mareep, Wooloo, Gimmighoul, Bulbasaur, Charmander and Squirtle gather under
          red lanterns while fireworks go off in the night sky, and the Legendary Pokémon Rayquaza seems to be flying straight toward
          you. In Pokémon China’s words, the Pokémon are getting ready to celebrate the new year with everyone.
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-cover" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-cover" className="sr-only">
              Pokémon named on the 2027 New Year gift box cover
            </caption>
            <thead>
              <tr>
                <th scope="col">Pokémon</th>
                <th scope="col">Chinese name</th>
              </tr>
            </thead>
            <tbody>
              {COVER.map((p) => (
                <tr key={p.name}>
                  <th scope="row">{p.name}</th>
                  <td>
                    <Zh>{p.zh}</Zh>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          The box is printed <Zh>新春礼盒</Zh> (New Year gift box) and HAPPY NEW YEAR, and it carries the <Zh>超级进化</Zh> (Mega Evolution)
          series mark, the same series as Chinese Ascended Heroes.
        </p>

        <h2 id="year-of-the-goat">Sheep Pokémon for the Year of the Goat</h2>
        <p>
          Pokémon China says the box celebrates the arrival of the <Zh>丁未</Zh> year. That is the Year of the Goat, also called the Year
          of the Sheep, and the Chinese New Year falls on February 6, 2027. Mareep and Wooloo, two sheep Pokémon, are on the cover, and
          Flaaffy, Mareep’s evolution, is on the Gem Vol 8 packs inside. Pokémon China ties Gem Vol 8 to the holiday too, with
          the line <Zh>新年将至，和茸茸羊一起蓄满电力</Zh>, “the New Year is coming, so charge up with Flaaffy.”
        </p>
        <p>
          Gem Pack Vol. 4 did something similar last year. It came out in time for the Year of the Horse, with Ponyta as its lead
          Pokémon; our <Link to="/blog/gem-vol-4-release-news">Gem Vol 4 release news</Link> covers it.
        </p>

        <h2 id="gem-packs">The 3 Gem Vol 8 packs</h2>
        <p>
          Gem Pack Vol. 8 (set code CBB8C) is the eighth Simplified Chinese Gem Pack, out the same day as the gift box. Gem Packs are small
          4-card packs where every card is a holo, so the 3 packs in this box give you 12 holos. Each Pokémon in the set has a run of seven
          cards, from Common holos up to a full art. Togekiss, Meowth, Budew and Dreepy are among the full arts revealed so far, along
          with a Chinese Exclusive Flaaffy full art.
        </p>
        <ul className="card-grid cols-1">
          <li>
            <figure>
              <img
                src={asset('gem-vol-8-booster-pack.webp')}
                alt="Gem Pack Vol. 8 booster pack, from Pokémon China’s official image"
                loading="lazy"
                width={500}
                height={929}
                style={{ aspectRatio: 'auto', background: 'transparent', boxShadow: 'none' }}
              />
              <figcaption>
                <strong>Gem Pack Vol. 8</strong>4 holo cards
              </figcaption>
            </figure>
          </li>
        </ul>
        <p>
          Our <Link to="/blog/gem-vol-8-release-news">Gem Vol 8 release news</Link> has every card revealed so far, and{' '}
          <Link to="/blog/what-is-a-gem-pack">What is a Gem Pack?</Link> explains how the format works.
        </p>

        <h2 id="cm1c-packs">The 2 Chinese Ascended Heroes packs</h2>
        <p>
          Chinese Ascended Heroes (CM1C, <Zh>超群划空</Zh>) is the Simplified Chinese Mega Evolution set, also out on January 15, 2027. The
          gift box has 2 slim packs, the 5-card size with 1 holo. The 20-card jumbo packs are sold separately. Mega Dragonite ex is the face of the set, with Mega Charizard X ex, Mega
          Gengar ex, Mega Lucario ex and Mega Gardevoir ex. It has 251 cards, including a gold Mega Dragonite ex and a Chinese Exclusive Mega
          Mawile ex Special Art Rare.
        </p>
        <ul className="card-grid cols-1">
          <li>
            <figure>
              <img
                src={asset('cm1c/pack-slim.webp')}
                alt="Chinese Ascended Heroes 5-card booster pack, from Pokémon China’s official image"
                loading="lazy"
                width={420}
                height={848}
                style={{ aspectRatio: 'auto', background: 'transparent', boxShadow: 'none' }}
              />
              <figcaption>
                <strong>Chinese Ascended Heroes</strong>Slim pack, 5 cards, 1 holo
              </figcaption>
            </figure>
          </li>
        </ul>
        <p>
          Pokémon China’s odds chart for the 5-card pack puts the top group, the Pokémon and Supporter Super Rares, Special Art Rares
          and Mega Ultra Rares, at 0.73% of cards. That is about 1 pack in 27, or 3.65% a pack. Over the 2 packs in the gift box, the
          chance of at least one is about 7% (1 minus 0.9635 squared). Our{' '}
          <Link to="/blog/chinese-ascended-heroes-cm1c-release-news">Chinese Ascended Heroes (CM1C) release news</Link> has the full odds
          and every card revealed.
        </p>

        <h2 id="chase">The cards to chase</h2>
        <p>
          The two sets in the box each have a Chinese Exclusive, a card only released in China. Here are the biggest cards you could pull:
        </p>
        <ul className="card-grid cols-4">
          {CHASE.map((c) => (
            <li key={c.note}>
              <figure>
                <img src={c.src} alt={`${c.name} ${c.note}`} loading="lazy" width={c.w} height={c.h} />
                <figcaption>
                  <strong>{c.name}</strong>
                  {c.note}
                  {c.exclusive && (
                    <>
                      <br />
                      <ChineseExclusiveBadge />
                    </>
                  )}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <p>
          Flaaffy 0607/07 is the Gem Vol 8 full art with a new illustration by miki kudo. Mega Dragonite ex 238/189 is a Special Art Rare
          by DOM, 251/189 is the gold Mega Ultra Rare, and Mega Mawile ex 237/189 is the Chinese Exclusive Special Art Rare by UKUMO uiti.
          Want to hear about the next release like this? <a href="#release-alerts">Get email alerts for new releases</a>.
        </p>

        <h2 id="extras">The fridge magnet and window clings</h2>
        <p>
          The box comes with 1 Pokémon New Year fridge magnet (<Zh>宝可梦新春主题冰箱贴</Zh>) and 3 Pokémon New Year window clings (
          <Zh>宝可梦新春主题窗花静电贴</Zh>). <Zh>窗花</Zh> are the paper cuttings families put up on windows for the Spring Festival; these are
          static clings, so they stick to glass without glue. Pokémon China says the cute Pokémon and festive red give them a warm New
          Year feel.
        </p>
        <ul className="card-grid cols-2">
          <li>
            <figure>
              <img
                src={img('magnet')}
                alt="One of Pokémon China’s official images for the 2027 New Year gift box extras"
                loading="lazy"
                width={600}
                height={557}
                style={{ aspectRatio: 'auto', background: 'transparent', boxShadow: 'none' }}
              />
              <figcaption>From Pokémon China’s official images.</figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img
                src={img('clings')}
                alt="The 3 Pokémon New Year window clings, from Pokémon China’s official image"
                loading="lazy"
                width={400}
                height={874}
                style={{ aspectRatio: 'auto', background: 'transparent', boxShadow: 'none' }}
              />
              <figcaption>The 3 window clings, from Pokémon China’s official image.</figcaption>
            </figure>
          </li>
        </ul>

        <h2 id="past-boxes">Earlier New Year gift boxes</h2>
        <p>
          Pokémon China has made New Year gift boxes before, each with packs of a set from that time. The 2026 box held five Blade
          Awakening packs with seasonal extras. The Collect 151 New Year gift box (<Zh>收集啦151宝可梦新春礼盒</Zh>) held two Journey packs,
          a fridge magnet set, a pair of Pokémon New Year couplets and a paper New Year decoration. The 2027 box adds Gem Pack packs,
          so 12 of its 22 cards are holos before you open the Chinese Ascended Heroes packs.
        </p>

        <h2 id="names">What is it called?</h2>
        <p>
          Pokémon China calls it <Zh>2027宝可梦新春礼盒</Zh>. <Zh>新春</Zh> is the Spring Festival, the Chinese New Year, and <Zh>礼盒</Zh>{' '}
          means gift box. There is no official English name. You will see it sold as the 2027 Pokémon New Year Gift Box, the Chinese New
          Year Gift Box, the Lunar New Year Gift Box or the Spring Festival Gift Box. They are all the same product.
        </p>

        <h2 id="not-known">What Pokémon China has not said</h2>
        <p>
          The announcement gives the release date, the contents and the Pokémon on the cover. It does not name the Pokémon on the fridge
          magnet or the window clings, or give their sizes. It does not say how many boxes are being made or whether there is a purchase
          limit. The Gem Pack Vol. 8 odds and full card list are also still to come.
        </p>

        <h2 id="where-to-buy">Where to find it</h2>
        <p>
          EBI Collectibles will carry the 2027 New Year gift box. Leave your email below and we will write to you when it is in stock.
        </p>
        <BlogEmailSignup
          heading="Get an email when it’s in stock"
          body="One email when the 2027 New Year gift box is in stock at EBI Collectibles."
          source="blog-chinese-new-year-gift-box-2027-stock"
          doneText="You're on the list."
        />
        <p>
          In mainland China, Pokémon China sells its January 15 card products, such as Chinese Ascended Heroes and the{' '}
          <Link to="/blog/chinese-winning-partners-gift-boxes-release-news">Winning Partners boxes</Link>, through its official online
          flagship store, partner shops and the official card dojos.
        </p>
        <p>
          For more boxes like this one, see our posts on the <Link to="/blog/pikachu-gift-box-release-news">Radiant Crystal Pikachu gift box</Link>{' '}
          and the <Link to="/blog/journey-gift-boxes-release-news">Journey gift boxes</Link>, or every set in order in{' '}
          <Link to="/blog/chinese-pokemon-sets-in-order">Chinese Pokémon sets in order</Link>.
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
          This is a small box with a good mix. The Gem Vol 8 packs give you 12 holos and a shot at the Flaaffy full art, and the two
          Chinese Ascended Heroes packs give you a small chance at a Mega Dragonite ex. The cover, with Pikachu, Rayquaza and the Kanto
          starters, is the part many collectors will keep. If you want a taste of both January sets plus something for the Chinese New
          Year, this is the box to look at.
        </p>

        <h2 id="release-alerts">New release alerts</h2>
        <BlogEmailSignup
          heading="Get email alerts for new releases"
          body="Leave your email and we will let you know about new Pokémon China releases like this one."
          source="blog-pokemon-chinese-new-year-gift-box-2027"
          doneText="You're on the list."
        />
      </BlogPostLayout>
    </>
  )
}
