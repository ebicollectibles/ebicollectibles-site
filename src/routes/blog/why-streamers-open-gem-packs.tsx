import { createFileRoute, Link } from '@tanstack/react-router'
import blogCssUrl from '~/styles/blog.css?url'
import { BLOG_POSTS, BLOG_SITE_URL, blogSeoDescription, blogSeoTitle, blogShareImage } from '~/data/blog-posts'
import { GEM_SETS } from '~/data/gem-sets-index'
import { BlogPostLayout } from '~/components/blog/BlogPostLayout'
import { Zh, zh } from '~/components/blog/Zh'
import { ChineseExclusiveBadge } from '~/components/blog/ChineseExclusive'
import { getBlogPostStatus } from '~/server/blog-status'
import { safeJsonLd } from '~/lib/gem-sets/head'
import { R2_IMAGE_HOST } from '~/lib/gem-sets/constants'

const post = BLOG_POSTS.find((p) => p.slug === 'why-streamers-open-gem-packs')!

// Gem Vol 6 facts come from its set registry entry and card list, and the
// odds from Pokémon China's chart (the same figures as our Gem Vol 6 guides).
// No prices of any kind appear on this page, by the owner's request.
const G6 = GEM_SETS.find((s) => s.code === 'CBB6C')!
const card = (id: string) => `${R2_IMAGE_HOST}/Chinese/Gem%206/Cards/${id}.webp`

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })
}

const FULL_ARTS = [
  { id: '1907', name: 'Applin', exclusive: true },
  { id: '2007', name: 'Flapple' },
  { id: '2107', name: 'Appletun' },
  { id: '2407', name: 'Dipplin' },
]

const TOC = [
  { id: 'short-answer', label: 'The short answer' },
  { id: 'gem-6', label: 'What Gem Vol. 6 is' },
  { id: 'why-stream', label: 'Why Gem Packs work on a live stream' },
  { id: 'why-giveaway', label: 'Why Gem 6 packs are a go-to giveaway' },
  { id: 'formats', label: 'How live pack openings work' },
  { id: 'viewers', label: 'For viewers: what you are actually buying' },
  { id: 'sellers', label: 'For streamers: running Gem Packs on stream' },
  { id: 'faq', label: 'FAQ' },
]

const FAQ = [
  {
    q: 'Why do Whatnot and TikTok streamers open Chinese Gem Packs?',
    a: 'Because every Gem Pack has a hit. Each pack has 4 cards, all holo, and one is always Rare (★) or better, so no pack is a dud on camera. The packs are quick to open, and every volume has a Chinese Exclusive full art for viewers to chase.',
  },
  {
    q: 'Why do streamers give away Gem Vol. 6 packs?',
    a: 'A Gem Pack is small, light and never empty: the winner always gets 4 holos and a Rare or better. Gem Vol. 6 also has a named chase, the Chinese Exclusive Applin full art, so even a free pack has a real shot at something special.',
  },
  {
    q: 'What is Gem Vol. 6?',
    a: `Gem Pack Vol. 6 (set code CBB6C) is a Simplified Chinese Pokémon TCG collector set released on ${formatDate(G6.releaseDate)}. It has 196 holo cards: 28 Pokémon in seven versions each, led by a Chinese Exclusive Applin full art.`,
  },
  {
    q: 'What are the odds of pulling a full art in Gem Vol. 6?',
    a: 'Full arts are 1.81% of the cards printed, going by Pokémon China’s odds chart. That is about 1 full art in every 14 packs, or about 1.3 per 18-pack box on average. Pulling one named full art, such as Applin, is far rarer.',
  },
  {
    q: 'Are the Chinese packs on Whatnot and TikTok real?',
    a: 'Gem Packs are official Pokémon China products. Fakes exist in every language, so watch for sealed product opened on camera, and check any pull against the official card list: the number and rarity mark must match.',
  },
  {
    q: 'What is the chase card in Gem Vol. 6?',
    a: 'Applin 1907/07, a full art drawn for this set and printed only in Simplified Chinese. The other 27 full arts, all numbered 07, include the rest of the apple family: Flapple, Appletun and Dipplin.',
  },
  {
    q: 'How many packs are in a Gem Vol. 6 box?',
    a: '18 packs of 4 cards, 72 holo cards in all.',
  },
  {
    q: 'Can you play with Gem Pack cards?',
    a: 'Pokémon China says a Gem Pack on its own cannot be used to play; it is a collector line. The cards are for collecting, not deck building.',
  },
  {
    q: 'Is Gem Vol. 6 the newest Gem Pack?',
    a: 'No. Gem Vol. 7, the Misty’s Psyduck set, followed on November 6, 2026. Gem Vol. 6 is still opened on streams because of its Applin chase and apple family full arts.',
  },
]

export const Route = createFileRoute('/blog/why-streamers-open-gem-packs')({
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
  component: WhyStreamersPost,
})

function WhyStreamersPost() {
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
        post={post}
        lede="Whatnot and TikTok Live streamers open and give away Chinese Gem Packs, Gem Vol. 6 above all, because every pack has a hit. Four cards, all holo, one always Rare or better, and a Chinese Exclusive Applin full art to chase. Here is what Gem Vol. 6 is, why it works so well on stream, and what viewers are really getting."
        cta={{
          heading: 'Gem Pack boxes for your stream',
          body: 'Sealed Simplified Chinese Gem Pack boxes: 18 packs, every card holo, a hit in every pack.',
          links: [
            { to: '/products/$id', params: { id: 'pokemon-chinese-gem-volume-6-booster-box' }, label: 'Gem Pack Vol. 6 box' },
            { to: '/shop', search: { category: 'Chinese Pokémon Products' }, label: 'All Gem Pack boxes', variant: 'ghost' },
          ],
        }}
      >
        <p>
          Spend ten minutes on a Pokémon stream on Whatnot or TikTok Live and you will see small, bright four-card packs with{' '}
          <Zh>宝可梦</Zh> on the front. Those are Simplified Chinese Gem Packs, Pokémon China&rsquo;s all-holo collector line, and
          Gem Vol. 6, the Applin set, is one of the most opened. This guide is for both sides of the stream: viewers wondering what
          they are buying, and streamers wondering why everyone else is ripping them.
        </p>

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

        <h2 id="short-answer">The short answer</h2>
        <ul>
          <li>
            <strong>No dead packs.</strong> Every Gem Pack has one card that is Rare (★) or better. On a live stream, every rip shows a
            hit.
          </li>
          <li>
            <strong>All holo.</strong> Four holo cards a pack. Nothing looks better under a camera light.
          </li>
          <li>
            <strong>Fast.</strong> Four cards open in seconds, so a stream can move through pack after pack, and an 18-pack box keeps
            a show going.
          </li>
          <li>
            <strong>A real chase.</strong> 28 full arts, about 1 in every 14 packs, led by the Chinese Exclusive Applin full art that
            exists only in Simplified Chinese.
          </li>
          <li>
            <strong>Easy to call live.</strong> Every card number ends in its version, and 07 is the full art, so a host can read a pull
            out loud at a glance.
          </li>
        </ul>

        <h2 id="gem-6">What Gem Vol. 6 is</h2>
        <p>
          Gem Pack Vol. 6 (set code {G6.code}, <Zh>宝石包</Zh>) is a Simplified Chinese Pokémon TCG collector set released in mainland
          China on {formatDate(G6.releaseDate)}. Applin is on the pack.
        </p>
        <aside className="fact-box" aria-label="Gem Vol. 6 key facts">
          <img src={card('1907')} alt="Applin 1907/07 Chinese Exclusive full art from Gem Vol. 6: Applin hides in an apple on a sunny kitchen table among fruit and drinks" loading="lazy" width={300} height={419} />
          <div>
            <p className="fact-box-title">Key facts</p>
            <dl>
              <dt>Set</dt>
              <dd>Gem Pack Vol. 6 (Gem 6)</dd>
              <dt>Set code</dt>
              <dd>{G6.code}</dd>
              <dt>Released</dt>
              <dd>{formatDate(G6.releaseDate)}</dd>
              <dt>Pack</dt>
              <dd>4 cards, all holo, one Rare or better</dd>
              <dt>Box</dt>
              <dd>18 packs, 72 holo cards</dd>
              <dt>Set size</dt>
              <dd>196 cards: 28 Pokémon × 7 versions</dd>
              <dt>Full arts</dt>
              <dd>28, about 1 per 14 packs</dd>
              <dt>Chase card</dt>
              <dd>Applin 1907/07, Chinese Exclusive</dd>
            </dl>
          </div>
        </aside>
        <p>
          Each of the 28 Pokémon comes in seven versions: two Commons (●), two Uncommons (◆), a Rare (★), a Double Rare (★★) and the
          full art, the Triple Rare (★★★). The card number tells you which: 1907/07 is Pokémon 19 (Applin), version 07 of 7, the full
          art. Most of the illustrations match English Scarlet &amp; Violet cards, mainly from Surging Sparks, and the Applin full art
          was drawn for this set. Every card is on our{' '}
          <Link to="/sets/chinese/gem-vol-6">Gem Vol. 6 card list</Link>, and the{' '}
          <Link to="/blog/gem-vol-6-set-guide">Gem Vol. 6 set guide</Link> shows all 28 full arts.
        </p>
        <ul className="card-grid cols-4">
          {FULL_ARTS.map((c) => (
            <li key={c.id}>
              <figure>
                <img src={card(c.id)} alt={`${c.name} ${c.id}/07 full art${c.exclusive ? ', Chinese Exclusive' : ''}, Gem Vol. 6`} loading="lazy" width={300} height={419} />
                <figcaption>
                  {c.exclusive && <ChineseExclusiveBadge />}
                  <strong>{c.name}</strong>
                  {c.id}/07 · ★★★
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>

        <h2 id="why-stream">Why Gem Packs work on a live stream</h2>
        <p>Live selling rewards products that make every moment on camera worth watching. Gem Packs are built for that:</p>
        <ol>
          <li>
            <strong>The guaranteed hit.</strong> A regular 5-card Chinese slim pack guarantees one holo. A Gem Pack guarantees four
            holos and a Rare or better. When a viewer pays to have a pack opened, there is always something to show.
          </li>
          <li>
            <strong>The pace.</strong> Four cards make a short, clean reveal. Hosts can open many packs in a show without the dead air of
            flipping through common cards.
          </li>
          <li>
            <strong>The look.</strong> Every card is holo, and the full arts are bright, illustrated scenes. They read well on a phone
            screen.
          </li>
          <li>
            <strong>The chase.</strong> A full art in about 1 pack in 14 means a stream sees full arts often enough to stay exciting,
            while the Applin full art stays a genuine event.
          </li>
          <li>
            <strong>The story.</strong> Chinese Exclusives give viewers something they cannot pull from English packs. &ldquo;Has
            anyone pulled the Applin yet?&rdquo; keeps a chat going.
          </li>
          <li>
            <strong>Easy to explain.</strong> Seven versions per Pokémon and a number that shows the version means a host can call
            out a pull instantly, and a viewer can check it later.
          </li>
        </ol>

        <h2 id="why-giveaway">Why Gem 6 packs are a go-to giveaway</h2>
        <p>
          Streams thank their viewers with free giveaways, and a Gem Pack is a natural fit. It is small and light to ship, it looks
          good opened on camera, and it can never disappoint: the winner always gets four holos and a Rare or better. With Gem Vol. 6,
          every free pack also carries a real shot at a full art and a long shot at Applin, which is why you will see Gem 6 packs
          handed out on so many streams.
        </p>

        <h2 id="formats">How live pack openings work</h2>
        <p>Formats vary by stream, but most fall into a few types:</p>
        <ul>
          <li>
            <strong>Single packs.</strong> You buy one pack, the host opens it live, and you get every card in it.
          </li>
          <li>
            <strong>Personals or rip and ship.</strong> You buy several packs or a whole box for yourself. The host opens them on
            stream and ships the cards to you.
          </li>
          <li>
            <strong>Breaks.</strong> Several buyers share a box, with spots assigned by rules the host posts before the break.
          </li>
          <li>
            <strong>Giveaways.</strong> Free entries, usually a pack, as a thank-you to the audience.
          </li>
        </ul>
        <p>
          Whatnot and TikTok both set rules for live openings and giveaways, such as keeping giveaways free to enter and not tying
          prizes to what someone pulls. The rules change, so streamers should read their platform&rsquo;s current policies, and
          viewers can ask a host to explain a format before buying.
        </p>

        <h2 id="viewers">For viewers: what you are actually buying</h2>
        <ul>
          <li>
            <strong>Expect a Rare, hope for a full art.</strong> Most of the time the guaranteed card is a Rare (★). Full arts turn up
            about once in 14 packs, and any one named full art, like Applin, is far rarer than that.
          </li>
          <li>
            <strong>Sealed, on camera.</strong> A good stream shows the sealed pack or box before opening it.
          </li>
          <li>
            <strong>Check your pull.</strong> Look up the number on the <Link to="/sets/chinese/gem-vol-6">Gem Vol. 6 card list</Link>.
            The number and rarity mark must match: a full art is always numbered 07 and marked ★★★.
          </li>
          <li>
            <strong>Know what Gem Packs are.</strong> They are an official collector line from Pokémon China. Pokémon China says they
            cannot be used to play on their own.
          </li>
          <li>
            <strong>Simplified, not Traditional.</strong> Gem Packs print <Zh>宝可梦</Zh>. Our{' '}
            <Link to="/blog/simplified-vs-traditional-chinese-pokemon-cards">Simplified vs Traditional guide</Link> explains the
            difference.
          </li>
        </ul>

        <h2 id="sellers">For streamers: running Gem Packs on stream</h2>
        <ul>
          <li>
            <strong>Know the odds before you go live.</strong> Full arts are 1.81% of cards printed: about 1.3 per box on average, and
            not every box has one. Our <Link to="/blog/chinese-gem-pack-hit-rates">Gem Pack hit rates guide</Link> has the full charts
            for every volume.
          </li>
          <li>
            <strong>Mix volumes.</strong> Each volume has its own Chinese Exclusive chase, from Ponyta in Vol. 4 to Misty&rsquo;s
            Psyduck in Vol. 7. Our <Link to="/blog/what-is-a-gem-pack">Gem Pack guide</Link> lists every volume.
          </li>
          <li>
            <strong>Buy sealed, from a seller you trust.</strong> Your viewers&rsquo; trust depends on it. We sell sealed Simplified
            Chinese Gem Pack boxes.
          </li>
          <li>
            <strong>Follow your platform&rsquo;s rules</strong> on breaks and giveaways, and post your format in the show notes.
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
