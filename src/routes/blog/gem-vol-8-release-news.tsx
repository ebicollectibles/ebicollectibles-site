import { BlogEmailSignup } from '~/components/blog/BlogEmailSignup'
import { Zh, zh } from '~/components/blog/Zh'
import { BuyStrip } from '~/components/blog/BlogShop'
import { ChineseExclusiveBadge } from '~/components/blog/ChineseExclusive'
import { createFileRoute, Link } from '@tanstack/react-router'
import blogCssUrl from '~/styles/blog.css?url'
import { BLOG_POSTS, BLOG_SITE_URL, blogSeoDescription, blogSeoTitle, blogShareImage } from '~/data/blog-posts'
import { BlogPostLayout } from '~/components/blog/BlogPostLayout'
import { getBlogPostStatus } from '~/server/blog-status'
import { safeJsonLd } from '~/lib/gem-sets/head'
import { SITE_URL } from '~/lib/gem-sets/constants'

const post = BLOG_POSTS.find((p) => p.slug === 'gem-vol-8-release-news')!

// Card images are Pokémon China's own, from its Gem Pack Vol. 8 announcement
// (pokemon.cn/tcg/product/25063.html, December 18, 2026). The full card list
// is not out yet, so there is no gem-vol-8 set page or R2 folder.
const img = (file: string) => `${SITE_URL}/assets/blog/${file}`

// Flaaffy's seven cards as Pokémon China showed them. Rarity symbols and
// numbers are read off the printed cards; 01 to 06 share one illustration.
const FLAAFFY_RUN = [
  { id: '0601', rarity: 'Common' },
  { id: '0602', rarity: 'Common' },
  { id: '0603', rarity: 'Uncommon' },
  { id: '0604', rarity: 'Uncommon' },
  { id: '0605', rarity: 'Rare' },
  { id: '0606', rarity: 'Double Rare' },
]

// The five full arts on Pokémon China's Vol. 8 key visual. Only Flaaffy's
// number is legible at the size Pokémon China published, so the others are
// listed by name only.
const REVEALED = [
  { name: 'Togekiss', zh: '波克基斯' },
  { name: 'Meowth', zh: '喵喵' },
  { name: 'Flaaffy', zh: '茸茸羊', note: '0607/07, new art' },
  { name: 'Budew', zh: '含羞苞' },
  { name: 'Dreepy', zh: '多龙梅西亚' },
]

// One row per rarity, from the symbols printed on Flaaffy's seven cards.
// Pokémon China has not published the Vol. 8 card count or print shares yet.
const RARITY = [
  { symbol: '●', label: 'Common', versions: '01, 02' },
  { symbol: '◆', label: 'Uncommon', versions: '03, 04' },
  { symbol: '★', label: 'Rare', versions: '05' },
  { symbol: '★★', label: 'Double Rare', versions: '06' },
  { symbol: '★★★', label: 'Full art', versions: '07' },
]

const TOC = [
  { id: 'flaaffy-full-art', label: 'Chinese Exclusive: Flaaffy full art' },
  { id: 'year-of-the-goat', label: 'A sheep for the Year of the Goat' },
  { id: 'revealed-so-far', label: 'Cards revealed so far' },
  { id: 'how-the-set-works', label: 'How the set is built' },
  { id: 'flaaffy-versions', label: 'Flaaffy, six holo versions' },
  { id: 'packs-and-boxes', label: 'Packs, boxes and odds' },
  { id: 'gem-pack-timeline', label: 'Gem Pack timeline' },
  { id: 'flaaffy-binder', label: 'The Flaaffy binder' },
  { id: 'new-year-gift-box', label: 'The 2027 New Year gift box' },
  { id: 'faq', label: 'FAQ' },
]

const GEM_TIMELINE = [
  { vol: 1, date: 'January 17, 2025', cards: '115' },
  { vol: 2, date: 'May 16, 2025', cards: '140' },
  { vol: 3, date: 'September 26, 2025', cards: '136' },
  { vol: 4, date: 'February 6, 2026', cards: '196' },
  { vol: 5, date: 'April 24, 2026', cards: '196' },
  { vol: 6, date: 'August 7, 2026', cards: '196' },
  { vol: 7, date: 'November 6, 2026', cards: '196' },
  { vol: 8, date: 'January 15, 2027', cards: 'Not announced' },
]

const FAQ = [
  {
    q: 'When does Gem Vol 8 come out?',
    a: 'January 15, 2027, from 10:00 China time, in mainland China. It is a Simplified Chinese release.',
  },
  {
    q: 'Is Gem 8 the same as "Gemstone Vol. 8"?',
    a: 'Yes. The Chinese name, 宝石包, translates as both "gem pack" and "gemstone pack", so shops use either one. The set code printed on the pack and cards is CBB8C.',
  },
  {
    q: 'Which Pokémon is on the Gem Vol 8 pack?',
    a: 'Flaaffy. It is also on the Vol. 8 binder, and it has the new full art in the set.',
  },
  {
    q: 'Is Gem Vol 8 for the Year of the Goat?',
    a: 'Yes. 2027 is the Year of the Goat (丁未), also called the Year of the Sheep, and Gem Vol 8 comes out on January 15, 2027, ahead of the Lunar New Year on February 6. Flaaffy, the sheep Pokémon on the pack, fits the year, and Pokémon China pitches the set with the line 新年将至，和茸茸羊一起蓄满电力, "the New Year is coming, so charge up with Flaaffy." Gem Pack Vol. 4 did the same for the Year of the Horse with Ponyta.',
  },
  {
    q: 'What is the Chinese Exclusive in Gem Vol 8?',
    a: 'Flaaffy 0607/07, a full art by miki kudo. Pokémon China calls it a brand-new illustration, added to Gem Pack Vol. 8 as a special inclusion.',
  },
  {
    q: 'How many cards are in a pack?',
    a: 'Four, and every one is a holo. Pokémon China has not listed the booster box size for Vol. 8 yet. Vols. 4 to 7 came in boxes of 18 packs.',
  },
  {
    q: 'How many cards are in Gem Vol 8?',
    a: 'Pokémon China has not given the card count yet. Each Pokémon gets seven numbered cards, 01 to 07, the same as Vols. 4 to 7, which had 196 cards each.',
  },
  {
    q: 'What are the odds of pulling a full art?',
    a: 'Pokémon China has not published the Vol. 8 odds chart yet. In Vols. 4 to 7 the full arts made up 1.81% of the print run, about one in every 14 packs.',
    link: { to: '/blog/chinese-gem-pack-hit-rates', before: 'See how that works out per box in our ', label: 'Gem Pack hit rates guide', after: '.' },
  },
  {
    q: 'Which other cards have been revealed?',
    a: "Pokémon China's key visual shows full arts of Togekiss, Meowth, Budew and Dreepy next to Flaaffy. Every Pokémon in the set has a full art.",
  },
  {
    q: 'Is there a Gem Vol 8 binder?',
    a: 'Yes. A 30-pocket binder with Flaaffy on the cover comes out the same day, January 15, 2027.',
  },
  {
    q: 'Can I get Gem Vol 8 packs in a gift box?',
    a: 'Yes. The 2027 Pokémon New Year gift box, also out January 15, holds 3 Gem Vol 8 packs and 2 Chinese Ascended Heroes (超群划空) packs, plus a New Year fridge magnet and 3 window clings.',
  },
]

export const Route = createFileRoute('/blog/gem-vol-8-release-news')({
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
  component: GemVol8Post,
})

function GemVol8Post() {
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
    mainEntity: FAQ.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.link ? `${f.a} ${f.link.before}${f.link.label}${f.link.after}` : f.a },
    })),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(articleJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }} />
      <BlogPostLayout
        updated={status.liveAt}
        wide
        post={post}
        lede="Flaaffy, a sheep Pokémon, fronts the eighth Simplified Chinese Gem Pack, out January 15, 2027, just before the Lunar New Year of the Goat: every card a holo, Togekiss, Meowth, Budew and Dreepy among the full arts shown so far, and a Chinese Exclusive Flaaffy full art by miki kudo with a brand-new illustration."
        cta={{
          heading: 'Gem Packs you can open now',
          body: 'Gem Vol 7 booster boxes, plus the full 196-card list with every version.',
          links: [
            { to: '/products/$id', params: { id: 'pokemon-chinese-gem-volume-7-booster-box' }, label: 'Shop Gem Vol 7' },
            { to: '/new-and-upcoming', label: 'New and upcoming', variant: 'ghost' },
          ],
        }}
      >
        <p>
          Pokémon China has announced Gem Pack Vol. 8 (Gem 8, set code CBB8C) for January 15, 2027. Gem Packs are official Pokémon
          cards printed in Simplified Chinese for mainland China, and they are built for collecting: small 4-card packs where every
          card is a holo, and a set structure that gives each Pokémon its own run of seven cards. Flaaffy is on the pack, and Pokémon
          China ties it to the New Year: <Zh>新年将至，和茸茸羊一起蓄满电力</Zh>, "the New Year is coming, so charge up with Flaaffy."
          Flaaffy is a sheep Pokémon, and the Lunar New Year on February 6, 2027 starts the Year of the Goat (<Zh>丁未</Zh>), also
          called the Year of the Sheep.
        </p>

        <aside className="fact-box" aria-label="Gem Pack Vol. 8 key facts">
          <img src={img('gem-vol-8-booster-pack.webp')} alt="Gem Pack Vol. 8 booster pack with Flaaffy on the front" loading="lazy" width={500} height={929} />
          <div>
            <p className="fact-box-title">Key facts</p>
            <dl>
              <dt>Set</dt>
              <dd>Gem Pack Vol. 8 (<Zh>宝石包 VOL.8</Zh>), also called Gemstone Vol. 8</dd>
              <dt>Set code</dt>
              <dd>CBB8C</dd>
              <dt>Release</dt>
              <dd>January 15, 2027, from 10:00 China time, mainland China</dd>
              <dt>Pack</dt>
              <dd>4 cards, all holo</dd>
              <dt>Set size</dt>
              <dd>Not announced yet; 7 versions per Pokémon</dd>
              <dt>Chinese Exclusive</dt>
              <dd>Flaaffy full art 0607/07, by miki kudo</dd>
              <dt>Also out Jan 15</dt>
              <dd>Flaaffy binder, 2027 New Year gift box, Chinese Ascended Heroes (CM1C), Winning Partners accessory and gift boxes</dd>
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

        <h2 id="flaaffy-full-art">Chinese Exclusive: Flaaffy full art</h2>
        <figure className="feature-card">
          <img src={img('gem-vol-8-flaaffy-0607-600.webp')} alt="Flaaffy 0607/07 Chinese Exclusive full art, Gem Vol 8" loading="lazy" width={300} height={419} />
          <figcaption>
            <ChineseExclusiveBadge />
            <strong>0607/07</strong>
            Triple Rare · Full art · Illus. miki kudo
          </figcaption>
        </figure>
        <p>
          Pokémon China says every Pokémon in Vol. 8 has a full art, and that Vol. 8 includes a brand-new Flaaffy
          illustration as a special addition. In its words, Flaaffy's fleece is full of electricity, crackling and sparking, and its tail lights up, as it sits on a
          rooftop looking up at the night sky on a quiet evening.
        </p>
        <p>
          The card itself is a Stage 1 Lightning Pokémon with 90 HP that evolves from Mareep. Its one attack, <Zh>电磁干扰</Zh>,
          costs a Lightning and a Colorless Energy and does 40 damage, and during your opponent's next turn they cannot play Item
          cards from their hand. Because the illustration debuts here, Gem Vol 8 is the only place to pull it. It sits in the 07 slot,
          the rarest in every run.
        </p>

        <h2 id="year-of-the-goat">A sheep for the Year of the Goat</h2>
        <p>
          2027 is the Year of the Goat (<Zh>丁未</Zh>), also called the Year of the Sheep, and Flaaffy, the Wool Pokémon, is a sheep.
          Gem Vol 8 lands on January 15, ahead of the Lunar New Year on February 6, and Pokémon China pitches the set the same way:
          <Zh>新年将至，和茸茸羊一起蓄满电力</Zh>, "the New Year is coming, so charge up with Flaaffy."
        </p>
        <p>
          The Gem line did this last year too. Gem Pack Vol. 4 came out for the Year of the Horse with Ponyta on the pack; our{' '}
          <Link to="/blog/gem-vol-4-release-news">Gem Vol 4 release news</Link> covers it. For 2027, the{' '}
          <Link to="/blog/pokemon-chinese-new-year-gift-box-2027-release-news">2027 New Year gift box</Link> carries the theme further, with
          Mareep and Wooloo, two more sheep Pokémon, on the cover and 3 Gem Vol 8 packs inside.
        </p>

        <h2 id="revealed-so-far">Cards revealed so far</h2>
        <p>
          Pokémon China has not published the full card list yet. Its Vol. 8 key visual shows five full arts side by side: Togekiss,
          Meowth, Flaaffy, Budew and Dreepy. Here is everything revealed so far.
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-0" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-0" className="sr-only">Gem Vol 8 full arts revealed so far</caption>
            <thead>
              <tr>
                <th scope="col">Pokémon</th>
                <th scope="col">Chinese name</th>
                <th scope="col">Shown as</th>
              </tr>
            </thead>
            <tbody>
              {REVEALED.map((c) => (
                <tr key={c.name}>
                  <th scope="row">{c.name}</th>
                  <td>
                    <Zh>{c.zh}</Zh>
                  </td>
                  <td>{c.note ? `Full art, ${c.note}` : 'Full art'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <img
          className="inline-media"
          src={img('gem-vol-8-key-visual.webp')}
          alt="Pokémon China's Gem Pack Vol. 8 key visual with the booster pack and five full art cards"
          loading="lazy"
          width={1200}
          height={901}
        />
        <p>
          The rest of the lineup is still to come. Want to hear when sets like this land? <a href="#release-alerts">Get email alerts for new releases</a>.
        </p>

        <BuyStrip />

        <h2 id="how-the-set-works">How the set is built</h2>
        <p>
          Flaaffy's cards show that Vol. 8 keeps the shape of Vols. 4 to 7. Each Pokémon gets seven numbered cards. The first six share
          a single illustration and step up in rarity and holo pattern. The seventh is a full art with its own illustration. Card
          numbers tell you exactly where you are: read 0607/07 as Pokémon 06, version 07 of 7, so it is the full art of the sixth
          Pokémon in the set.
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-1" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-1" className="sr-only">How the set is built</caption>
            <thead>
              <tr>
                <th scope="col">Rarity</th>
                <th scope="col" className="col-versions">Versions</th>
                <th scope="col">Per Pokémon</th>
              </tr>
            </thead>
            <tbody>
              {RARITY.map((r) => (
                <tr key={r.label}>
                  <th scope="row">
                    <span className="sym" aria-hidden="true">
                      {r.symbol}
                    </span>{' '}
                    {r.label}
                  </th>
                  <td className="col-versions">{r.versions}</td>
                  <td>{r.versions.split(',').length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="table-note">Rarity symbols as printed on Flaaffy's cards. Pokémon China has not published the Vol. 8 print shares yet.</p>

        <h2 id="flaaffy-versions">Flaaffy, six holo versions</h2>
        <p>
          Flaaffy shows how a run works. Versions 01 to 06 share one illustration by miki kudo, and only the holo changes. Pokémon
          China names the type pattern, Master Ball pattern and Gem Pack logo holos among the finishes in this set.
        </p>
        <ul className="card-grid cols-3">
          {FLAAFFY_RUN.map((c) => (
            <li key={c.id}>
              <figure>
                <img src={img(`gem-vol-8-flaaffy-${c.id}.webp`)} alt={`Flaaffy ${c.id}/07, ${c.rarity}, Gem Vol 8`} loading="lazy" width={300} height={419} />
                <figcaption>
                  <strong>{c.id}/07</strong>
                  {c.rarity}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>

        <h2 id="packs-and-boxes">Packs, boxes and odds</h2>
        <p>
          Each pack holds 4 cards, and all of them are holos. Pokémon China has not listed a booster box for Vol. 8 yet. Vols. 4 to 7
          came in boxes of 18 packs, 72 cards in total.
        </p>
        <p>
          The odds chart is not out yet either. In Vols. 4 to 7 the full arts made up 1.81% of the print run, which averaged about 1.3
          full arts per 18-pack box. Our <Link to="/blog/chinese-gem-pack-hit-rates">Gem Pack hit rates guide</Link> breaks those
          numbers down volume by volume. New to the line? Start with <Link to="/blog/what-is-a-gem-pack">what a Gem Pack is</Link>.
        </p>

        <h2 id="gem-pack-timeline">Where Vol. 8 fits in the Gem Pack line</h2>
        <p>
          Gem Packs have been a Simplified Chinese collector line since January 2025, with the same 4-holo pack the whole way. Vol. 8
          lands a little over two months after <Link to="/blog/gem-vol-7-release-news">Gem Vol 7</Link>, which brought Misty's
          Psyduck.
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-2" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-2" className="sr-only">Where Vol. 8 fits in the Gem Pack line</caption>
            <thead>
              <tr>
                <th scope="col">Volume</th>
                <th scope="col">Released</th>
                <th scope="col">Cards</th>
              </tr>
            </thead>
            <tbody>
              {GEM_TIMELINE.map((g) => (
                <tr key={g.vol} className={g.vol === 8 ? 'is-current' : undefined}>
                  <th scope="row">
                    {g.vol === 8 ? 'Gem Pack Vol. 8' : <Link to={`/sets/chinese/gem-vol-${g.vol}` as never}>Gem Pack Vol. {g.vol}</Link>}
                  </th>
                  <td>{g.date}</td>
                  <td>{g.cards}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 id="flaaffy-binder">A Flaaffy binder to go with it</h2>
        <p>
          Pokémon China is also releasing a Gem Pack Vol. 8 binder (<Zh>宝可梦收藏卡册 Pokémon宝石包 VOL.8 茸茸羊</Zh>) with Flaaffy on
          the cover, on the same day. It has 30 pockets, one per page, which is enough for your favorite pulls, like the Flaaffy full
          art or all seven Flaaffy versions.
        </p>
        <img
          className="inline-media"
          src={img('gem-vol-8-flaaffy-binder.webp')}
          alt="Official Gem Pack Vol. 8 Flaaffy card binder, 30 pockets"
          loading="lazy"
          width={640}
          height={749}
        />

        <h2 id="new-year-gift-box">Gem Vol 8 packs in the 2027 New Year gift box</h2>
        <p>
          Gem Vol 8 packs also come in the 2027 Pokémon New Year gift box (<Zh>2027宝可梦新春礼盒</Zh>), out January 15, 2027 from
          10:00. Pokémon China lists Pikachu, Mareep, Wooloo, Gimmighoul, Bulbasaur, Charmander and Squirtle on the cover, with
          Rayquaza in the sky, to welcome the Chinese New Year. Inside:
        </p>
        <ul>
          <li>3 Gem Vol 8 packs (4 cards each)</li>
          <li>
            2 <Link to="/blog/chinese-ascended-heroes-cm1c-release-news">Chinese Ascended Heroes</Link> (<Zh>超群划空</Zh>) booster packs
            (5 cards each)
          </li>
          <li>1 Pokémon New Year fridge magnet</li>
          <li>3 Pokémon New Year window clings</li>
        </ul>
        <img
          className="inline-media"
          src={img('gem-vol-8-new-year-gift-box.webp')}
          alt="Pokémon China's 2027 Pokémon New Year gift box with its packs, magnet and window clings"
          loading="lazy"
          width={1200}
          height={901}
        />

        <h2 id="faq">FAQ</h2>
        <div className="faq">
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>
                {zh(f.a)}
                {f.link && (
                  <>
                    {' '}
                    {f.link.before}
                    <Link to={f.link.to as never}>{f.link.label}</Link>
                    {f.link.after}
                  </>
                )}
              </p>
            </details>
          ))}
        </div>

        <h2 id="our-take">Our take</h2>
        <p>
          Flaaffy is a good pick for a set that lands just before the Chinese New Year, and its full art is the card to chase. Togekiss,
          Meowth, Budew and Dreepy are already confirmed as full arts, and the rest of the list is still to come. The format has not
          changed: every card a holo, small packs, and seven cards for every Pokémon. If you like completing runs, Flaaffy's six holo
          versions are an easy place to start.
        </p>

        <h2 id="release-alerts">New release alerts</h2>
        <BlogEmailSignup
          heading="Get email alerts for new releases"
          body="Leave your email and we will let you know about new Pokémon China releases like this one."
          source="blog-gem-vol-8"
          doneText="You're on the list."
        />
      </BlogPostLayout>
    </>
  )
}
