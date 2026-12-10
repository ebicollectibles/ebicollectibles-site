import { Zh } from '~/components/blog/Zh'
import * as React from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import blogCssUrl from '~/styles/blog.css?url'
import { BLOG_POSTS, BLOG_SITE_URL, blogSeoDescription, blogSeoTitle, blogShareImage } from '~/data/blog-posts'
import { BlogPostLayout } from '~/components/blog/BlogPostLayout'
import { getBlogPostStatus } from '~/server/blog-status'
import { safeJsonLd } from '~/lib/gem-sets/head'
import { SITE_URL } from '~/lib/gem-sets/constants'

const post = BLOG_POSTS.find((p) => p.slug === 'welcome-back-pikachu-plush-release-news')!

// v2 images (tag, Poké-fuwa, Moncolle, table photo) are cut from the full-size Takara Tomy press images; front and back
// stay v1 because Takara Tomy's largest front and back photos are 800px.
const img = (name: string, v = 1) => `${SITE_URL}/assets/blog/welcome-back-pikachu-${name}-v${v}.webp`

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

// Facts: Takara Tomy press release of January 16, 2026 (Japanese p260116.pdf and English p260116_en.pdf),
// the Takara Tomy product pages /products/pokemon/plush_okaeri/ and /products/pokemon/pokemon_30th/,
// and Takara Tomy's press images. Pikachu's height: the official Pokédex (1 ft 4 in, 0.4 m).
// Left out on purpose: prices, materials (not listed by Takara Tomy), store-by-store stock and lottery news.

const TOC = [
  { id: 'what-it-is', label: 'What is Welcome Back! Pikachu 1/1?' },
  { id: 'made-in-japan', label: 'A Japanese release from start to finish' },
  { id: 'original', label: 'The 1997 Japanese Pikachu plush it brings back' },
  { id: 'size', label: 'How big is it?' },
  { id: 'tag', label: 'The tag, remade' },
  { id: 'tell-apart', label: '1997 original or 2026 remake?' },
  { id: 'where-sold', label: 'Where it is sold in Japan' },
  { id: 'outside-japan', label: 'Buying one outside Japan, including from China' },
  { id: 'released-with', label: 'What else came out the same day' },
  { id: 'faq', label: 'FAQ' },
]

// Only what Takara Tomy states or its own photos show. Nothing here is taken from resale listings.
const COMPARE = [
  { row: 'Name', then: 'Pokémon Pikachu Plush 1/1', now: 'Pokémon 30th Anniversary Welcome back! Pikachu 1/1' },
  { row: 'Released', then: '1997', now: 'February 28, 2026' },
  { row: 'Company name', then: 'Tomy (Takara Tomy since 2006)', now: 'Takara Tomy logo on the tag' },
  { row: 'Tag', then: 'The original Pikachu 1/1 tag', now: 'Remade close to the original design' },
  { row: '30th anniversary label', then: 'No', now: 'Yes, sewn in at the back' },
  { row: 'How many', then: 'About 450,000 shipped', now: 'Not announced' },
]

const SPECS = [
  { k: 'Release', v: 'Japan, Feb 28, 2026; also sold in mainland China by Takara Tomy China (item 086000CN)' },
  { k: 'Japanese name', v: 'ポケモン30周年記念 おかえり！ピカチュウ1/1' },
  { k: 'English name', v: 'Pokémon 30th Anniversary Welcome back! Pikachu 1/1' },
  { k: 'Maker', v: 'Takara Tomy (タカラトミー), Tokyo, Japan' },
  { k: 'Height', v: 'About 40 cm (about 16 in)' },
  { k: 'Recommended age', v: '3 years and up' },
  { k: 'Tag', v: 'Japanese text, remade close to the 1997 tag' },
  { k: 'JAN code', v: '4904810097181' },
  { k: 'Announced', v: 'January 16, 2026, in Japan' },
  { k: 'Released', v: 'February 28, 2026, in Japan' },
  { k: 'Based on', v: 'Pokémon Pikachu Plush 1/1, released in Japan in 1997' },
]

const FAQ = [
  {
    q: 'What is Welcome Back! Pikachu 1/1?',
    a: 'A Japanese life-size Pikachu plush from Takara Tomy, made for Pokémon’s 30th anniversary and sold in Japan. It remakes the Pokémon Pikachu Plush 1/1 that Tomy released in Japan in 1997, with the same round shape and a tag close to the original. The Japanese name is ポケモン30周年記念 おかえり！ピカチュウ1/1.',
  },
  {
    q: 'Is Welcome Back! Pikachu 1/1 a Japanese release?',
    a: 'Yes. It is made by the Japanese toy maker Takara Tomy, announced in Japan and sold through stores in Japan. Its name, its tag and its sales channels are all Japanese, and Takara Tomy has not announced a release in any other country.',
  },
  {
    q: 'Is this the fat Pikachu plush?',
    a: 'Yes. Collectors call it fat Pikachu, chunky Pikachu or Chonkachu, because it copies the rounder Pikachu of the late 1990s. Takara Tomy’s own name for it is Welcome back! Pikachu 1/1.',
  },
  {
    q: 'How big is Welcome Back! Pikachu 1/1?',
    a: 'About 40 cm tall, which is about 16 inches. That is Pikachu’s height in the official Pokédex, 0.4 m (1 ft 4 in), which is why it is called 1/1: life size.',
  },
  {
    q: 'When was it released?',
    a: 'February 28, 2026, in Japan. Takara Tomy announced it on January 16, 2026.',
  },
  {
    q: 'Is it the same as the 1997 Pikachu plush?',
    a: 'It is a remake of it. Takara Tomy rebuilt the 1997 plush’s shape and remade its tag close to the original design. The remake’s tag carries the Takara Tomy name, and the plush has a Pokémon 30th anniversary label sewn in at the back.',
  },
  {
    q: 'How many of the 1997 plush were made?',
    a: 'Takara Tomy says the 1997 Pokémon Pikachu Plush 1/1 shipped about 450,000 units.',
  },
  {
    q: 'Where is it sold?',
    a: 'In Japan: toy stores, the toy sections of department stores and large retailers, online shops, and Takara Tomy’s official online store, TOMY MALL. In mainland China, Takara Tomy China (多美) sells it as item 086000CN through its official Tmall flagship store.',
  },
  {
    q: 'Is it sold in China?',
    a: 'Yes. Takara Tomy China (多美) lists it as 宝可梦 30周年纪念 欢迎回来！皮卡丘1/1等身大, item 086000CN, sold through its official Tmall flagship store. The plush is a Japanese design from Takara Tomy’s Japanese 1997 original; no English edition has been announced.',
  },
  {
    q: 'How can I get one from outside Japan?',
    a: 'Through a shop or service that buys in Japan or mainland China and ships abroad, since Takara Tomy sells it through stores in Japan and TOMY MALL, and Takara Tomy China sells it on Tmall. Search the Japanese name おかえり！ピカチュウ1/1, the JAN code 4904810097181, or the Chinese item number 086000CN.',
  },
  {
    q: 'What does the tag say?',
    a: 'The big lettering reads PIKACHU 1/1, and the Japanese speech bubble says 本物と同じ大きさだよ, which means “I’m the same size as the real thing!” The top corner has the Japanese age mark 対象年齢 3才以上 (for ages 3 and up) and the Takara Tomy logo.',
  },
]

export const Route = createFileRoute('/blog/welcome-back-pikachu-plush-release-news')({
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
  component: WelcomeBackPikachuPost,
})

function WelcomeBackPikachuPost() {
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
        lede="Fat Pikachu is back in Japan. The round, life-size Pikachu plush that Tomy sold in Japan in 1997 has been remade by Japanese toy maker Takara Tomy for Pokémon's 30th anniversary: about 40 cm tall, the same chubby shape, and the Japanese tag made to look like the one from back then. It went on sale in Japan on February 28, 2026, and Takara Tomy China sells it in mainland China too."
        cta={{
          heading: 'Looking for Pikachu plush?',
          body: 'Welcome Back! Pikachu 1/1 is not in our shop. Our 30th anniversary Pikachu plush keychains are, in 30 styles.',
          links: [
            { to: '/products/$id', params: { id: 'pokemon-chinese-pikachu-30th-celebration-plush-keychain' }, label: 'See the Pikachu plush keychains' },
            { to: '/new-and-upcoming', label: 'New and upcoming', variant: 'ghost' },
            { to: '/blog', label: 'Read more release news', variant: 'ghost' },
          ],
        }}
      >
        <h2 id="what-it-is">What is Welcome Back! Pikachu 1/1?</h2>
        <p>
          It is a Japanese life-size Pikachu plush from Takara Tomy, one of its products for the 30th anniversary of Pokémon Red and
          Pokémon Green. Its Japanese name is <Ja>ポケモン30周年記念 おかえり！ピカチュウ1/1</Ja> (Pokémon 30th Anniversary Okaeri!
          Pikachu 1/1), and Takara Tomy's English name for it is Pokémon 30th Anniversary Welcome back! Pikachu 1/1. It went on sale in
          Japan on February 28, 2026. Takara Tomy China (<Zh>多美</Zh>) also sells it in mainland China as{' '}
          <Zh>宝可梦 30周年纪念 欢迎回来！皮卡丘1/1等身大</Zh>, item 086000CN.
        </p>
        <p>
          The name says what it is: a welcome home. This is a remake of the Pikachu plush Tomy released in Japan in 1997, brought back with the round shape Pikachu had then. Collectors know it as fat Pikachu or
          Chonkachu. Takara Tomy says it wanted fans who remember that Pikachu to want to say “welcome back!” when they see it.
        </p>

        <aside className="fact-box" aria-label="Welcome Back! Pikachu 1/1 key facts">
          {/* The same front photo is shown and described in the size section, so this copy is decorative */}
          <img src={img('front')} alt="" loading="lazy" width={650} height={740} />
          <div>
            <p className="fact-box-title">Key facts</p>
            <dl>
              {SPECS.map((s) => (
                <React.Fragment key={s.k}>
                  <dt>{s.k}</dt>
                  <dd>{ja(s.v)}</dd>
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

        <h2 id="made-in-japan">A Japanese release from start to finish</h2>
        <p>
          Everything about this plush is Japanese, which is part of its appeal to collectors abroad:
        </p>
        <ul>
          <li>
            <strong>A Japanese maker.</strong> Takara Tomy (<Ja>タカラトミー</Ja>) is a Japanese toy company based in Tokyo. It has
            made Pokémon toys since 1997 and announced this plush in a Japanese press release on January 16, 2026.
          </li>
          <li>
            <strong>A Japanese original.</strong> It remakes a plush Tomy released in Japan in 1997, the year after Pokémon Red and
            Green came out there.
          </li>
          <li>
            <strong>A Japanese name.</strong> <Ja>おかえり</Ja> (okaeri) is what you say in Japanese to welcome someone home, which is
            where the English name Welcome back! comes from.
          </li>
          <li>
            <strong>A Japanese tag.</strong> The speech bubble and the age mark on the remade tag are in Japanese, with small kana
            reading guides over the kanji.
          </li>
          <li>
            <strong>Japan first.</strong> Takara Tomy launched it through toy stores and retailers in Japan and its Japanese online
            store, TOMY MALL. Takara Tomy China then listed it for mainland China.
          </li>
        </ul>

        <h2 id="original">The 1997 Japanese Pikachu plush it brings back</h2>
        <p>
          The original is the Pokémon Pikachu Plush 1/1 (<Ja>ポケモン ぬいぐるみピカチュウ1/1</Ja>), released by Tomy in Japan in 1997, the
          year after Pokémon Red and Green came out in Japan. Takara Tomy says it shipped about 450,000 of them. It was a life-size Pikachu
          you could hug, made in the round, heavy-set shape Pikachu had in the 1990s.
        </p>
        <p>
          For the 30th anniversary, Takara Tomy has rebuilt that shape rather than redesigning Pikachu: the wide body, the short arms
          held out in front, the big ears with black tips. Its product page puts it simply: <Ja>あの頃のまま</Ja>, just as it was back
          then, back at 1/1 size.
        </p>

        <h2 id="size">How big is it?</h2>
        <p>
          About 40 cm tall, or about 16 inches. That is not a random number. Pikachu's height in the official Pokédex is 0.4 m
          (1 ft 4 in), so the plush is Pikachu at its real size, which is what 1/1 means. It is big enough to sit on a sofa or a table
          like a small pet, as Takara Tomy's own photos show, and it is made to be hugged rather than kept in a box.
        </p>
        <ul className="card-grid cols-2">
          <li>
            <figure>
              <img
                src={img('front')}
                alt="Welcome Back! Pikachu 1/1 from the front: a round yellow Pikachu plush with black-tipped ears, red cheeks and its Pikachu 1/1 tag"
                loading="lazy"
                width={650}
                height={740}
                style={{ aspectRatio: '650 / 740', objectFit: 'contain' }}
              />
              <figcaption>
                <strong>Front</strong>The round 1997 shape
              </figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img
                src={img('back')}
                alt="Welcome Back! Pikachu 1/1 from the back, with two brown stripes, the lightning bolt tail and a small 30th anniversary label"
                loading="lazy"
                width={657}
                height={718}
                style={{ aspectRatio: '657 / 718', objectFit: 'contain' }}
              />
              <figcaption>
                <strong>Back</strong>Stripes, tail and the 30th label
              </figcaption>
            </figure>
          </li>
        </ul>
        <figure style={{ margin: '28px auto', maxWidth: 500 }}>
          <img
            src={img('lifestyle', 2)}
            alt="Welcome Back! Pikachu 1/1 sitting at a family table set for a meal, as tall as the diners' shoulders"
            loading="lazy"
            width={500}
            height={333}
            style={{ width: '100%', height: 'auto', borderRadius: 10 }}
          />
          <figcaption className="table-note">At about 40 cm, it is Pikachu at Pokédex size: tall enough to take a seat at the table.</figcaption>
        </figure>

        <h2 id="tag">The tag, remade</h2>
        <p>
          The tag is a big part of the nostalgia. Takara Tomy remade it close to the original design: the green oval with PIKACHU 1/1
          in red, a lightning bolt, a Pikachu drawn in the old style, and a speech bubble that says{' '}
          <Ja>本物と同じ大きさだよ</Ja>, “I'm the same size as the real thing!” Anyone who had the 1997 plush will know it at once.
          Takara Tomy's product page calls it <Ja>なつかしいあのタグもほぼ再現</Ja>: that nostalgic tag, almost exactly reproduced.
        </p>
        <figure style={{ margin: '24px auto 30px', maxWidth: 460 }}>
          <img
            src={img('tag', 2)}
            alt="The remade Pikachu 1/1 tag: a green oval with PIKACHU 1/1 in red, a Pikachu drawing and a Japanese speech bubble, with the Japanese age mark and the Takara Tomy logo at the top"
            loading="lazy"
            width={778}
            height={710}
            style={{ width: '100%', height: 'auto' }}
          />
        </figure>
        <p>
          It is close, not identical. The top corner carries the Japanese age mark, <Ja>対象年齢 3才以上</Ja> (for ages 3 and up), and the Takara Tomy logo, and the plush has a small
          label with the Pokémon 30th anniversary logo sewn in at the back, near the tail.
        </p>

        <h2 id="tell-apart">1997 original or 2026 remake?</h2>
        <p>
          With the same shape and a tag this close to the old one, it is worth knowing how to tell them apart, especially when buying
          secondhand. The quickest checks are the company name on the tag and the 30th anniversary label at the back.
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-compare" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-compare" className="sr-only">
              The 1997 Pikachu Plush 1/1 compared with the 2026 Welcome Back! Pikachu 1/1
            </caption>
            <thead>
              <tr>
                <td />
                <th scope="col">1997 original</th>
                <th scope="col">2026 remake</th>
              </tr>
            </thead>
            <tbody>
              {COMPARE.map((c) => (
                <tr key={c.row}>
                  <th scope="row">{c.row}</th>
                  <td>{c.then}</td>
                  <td>{c.now}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="table-note">
          Tomy and Takara merged into Takara Tomy in 2006, so a Takara Tomy logo on the tag means a plush made after that.
        </p>

        <h2 id="where-sold">Where it is sold in Japan</h2>
        <p>
          Takara Tomy lists these places to buy it in Japan:
        </p>
        <ul>
          <li>Toy stores across Japan</li>
          <li>The toy sections of Japanese department stores and large retailers</li>
          <li>Online shops</li>
          <li>
            Takara Tomy's official online store, TOMY MALL (<Ja>タカラトミーモール</Ja>)
          </li>
        </ul>
        <p>
          Takara Tomy's product page lists it as on sale now. In mainland China, Takara Tomy China lists it as item 086000CN with a link
          to its official Tmall flagship store, and gives the fabric as super-soft sheared plush with 100% polyester filling and the
          box as 280 × 400 × 290 mm. No English edition has been announced.
        </p>

        <h2 id="outside-japan">Buying one outside Japan, including from China</h2>
        <p>
          It is sold in Japan and mainland China, so overseas collectors buy it through shops and services that buy goods there and
          ship them abroad. No English edition has been announced. A few things help:
        </p>
        <ul>
          <li>
            <strong>Search the right names.</strong> Welcome Back Pikachu 1/1, Okaeri Pikachu, fat Pikachu plush and the Japanese name{' '}
            <Ja>おかえり！ピカチュウ1/1</Ja> all find it. Japanese shops list it under the full name,{' '}
            <Ja>ポケモン30周年記念 おかえり！ピカチュウ1/1</Ja>, and Chinese shops as{' '}
            <Zh>欢迎回来！皮卡丘1/1</Zh> (item 086000CN).
          </li>
          <li>
            <strong>Use the JAN code.</strong> 4904810097181 is the barcode number for this plush. Searching it filters out the 1997
            plush and other Pikachu plush.
          </li>
          <li>
            <strong>Check it is the remake you want.</strong> The Takara Tomy logo on the tag and the 30th label at the back mark the
            2026 version. A listing that calls itself 1997 vintage should show neither.
          </li>
          <li>
            <strong>Expect a big parcel.</strong> At about 40 cm, it ships in a large box, so shipping costs more than for small
            plush or cards.
          </li>
          <li>
            <strong>Keep the tag on</strong> if you collect. The remade tag is a big part of what makes this plush special.
          </li>
        </ul>

        <h2 id="released-with">What else came out the same day</h2>
        <p>Takara Tomy released two more Pokémon 30th anniversary lines on February 28, 2026:</p>
        <ul className="card-grid cols-2">
          <li>
            <figure>
              <img
                src={img('pokefuwa', 2)}
                alt="Palm-sized Pikachu Poké-fuwa: a small flocked Pikachu figure sitting with one ear bent"
                loading="lazy"
                width={680}
                height={932}
                style={{ aspectRatio: '680 / 932', objectFit: 'contain' }}
              />
              <figcaption>
                <strong>Palm-sized Pikachu Poké-fuwa</strong>
                <Ja>てのひらピカチュウ ぽけふわ</Ja>
              </figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img
                src={img('moncolle-nine', 2)}
                alt="The nine Moncolle First Partner Pokémon Sets, each box holding the three first partner Pokémon of one region"
                loading="lazy"
                width={1023}
                height={838}
                style={{ aspectRatio: '1023 / 838', objectFit: 'contain' }}
              />
              <figcaption>
                <strong>Moncolle First Partner Pokémon Set</strong>Nine sets, Kanto to Paldea
              </figcaption>
            </figure>
          </li>
        </ul>
        <ul>
          <li>
            <strong>Palm-sized Pikachu Poké-fuwa.</strong> A Pikachu about 13 cm tall with a soft flocked surface. Pet it or shake it
            in your hand and it talks, with 25 different voice lines, and its cheeks light up. It takes two AAA batteries, not
            included.
          </li>
          <li>
            <strong>Pokémon 30th Anniversary Moncolle First Partner Pokémon Set.</strong> Nine boxes, one for each region from Kanto
            to Paldea, each with that region's three first partner Pokémon as Moncolle figures. The boxes are designed to be kept and
            displayed with the figures inside.
          </li>
        </ul>
        <p>
          Takara Tomy also ran a Pokémon 30th POP-UP PARK at Tobu Department Store Ikebukuro in Tokyo from March 5 to 11, 2026, with
          its Pokémon toys and plush, a Moncolle diorama and photo spots.
        </p>

        <h2 id="more-30th">More Pokémon 30th anniversary goods</h2>
        <p>
          Welcome Back! Pikachu 1/1 is one of many Pikachu releases for the 30th anniversary. In China, Pokémon China released{' '}
          <Link to="/blog/pikachu-30th-plush-keychain-release-news">30 Pikachu plush keychains</Link>, each with its own face, and the{' '}
          <Link to="/blog/30th-celebration-release-news">30th Celebration</Link> card set, which has a Pikachu in every pack. The{' '}
          <Link to="/blog/futuristic-pikachu-box-release-news">Futuristic Box</Link> adds two Pikachu ex promos, and the{' '}
          <Link to="/blog/pokemon-30th-shanghai-gold-pikachu-cards-news">Shanghai celebration</Link> brought gold Pikachu cards and a
          long list of event merch.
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
          This one works because Takara Tomy did not try to improve it. Same round Pikachu, same size, nearly the same tag. For anyone
          who grew up with the 1997 plush it is pure nostalgia, and for everyone else it is a chance to own the round Pikachu of the 1990s at full size. If you buy it, keep the tag on.
        </p>
      </BlogPostLayout>
    </>
  )
}
