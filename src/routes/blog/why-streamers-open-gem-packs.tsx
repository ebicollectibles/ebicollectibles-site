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
  { id: 'room', label: 'What a live room needs from a pack' },
  { id: 'why-giveaway', label: 'Why Gem 6 is the giveaway pack' },
  { id: 'giveaway-math', label: 'The giveaway math' },
  { id: 'gem-6', label: 'Gem Vol. 6 in 60 seconds' },
  { id: 'odds', label: 'The real odds, no hype' },
  { id: 'formats', label: 'Formats that fit Gem Packs' },
  { id: 'viewers', label: 'Before you bid or buy' },
  { id: 'sellers', label: 'Running Gem Packs on stream' },
  { id: 'not-a-fit', label: 'Where Gem Packs are the wrong call' },
  { id: 'slang', label: 'Live stream slang, decoded' },
  { id: 'faq', label: 'FAQ' },
]

const FAQ = [
  {
    q: 'Why do Whatnot and TikTok streamers open Chinese Gem Packs?',
    a: 'Because a Gem Pack never bricks on camera. Four cards, all holo, and one is always Rare (★) or better, so every rip shows something. Packs open in seconds, which keeps a show moving, and every volume has a Chinese Exclusive full art for chat to chase.',
  },
  {
    q: 'Why do streamers give away Gem Vol. 6 packs?',
    a: 'A giveaway pack has to cost the seller little, ship in the winner’s order and still look like a win when it is opened live. A Gem Pack does all three: the winner always flips four holos and a Rare or better. Gem Vol. 6 adds a named chase, the Chinese Exclusive Applin full art, and artwork English collectors already know.',
  },
  {
    q: 'Who pays shipping on a Whatnot giveaway?',
    a: 'The seller does. That is why streamers pick giveaway items that are light and cheap to send, and why a single pack that rides along with the winner’s other purchases is the classic choice.',
  },
  {
    q: 'How rare is the Applin full art in Gem Vol. 6?',
    a: 'Full arts are 1.81% of the cards printed, going by Pokémon China’s odds chart: about 1 in 14 packs, or 1.3 per 18-pack box on average. Applin is one of 28 full arts. If all 28 are printed in equal numbers, which Pokémon China does not say, that is about 1 in 387 packs, or about 1 in every 21 or 22 boxes.',
  },
  {
    q: 'Does every Gem Vol. 6 box have a full art?',
    a: 'No. A box averages about 1.3 full arts. Treating each pack as an independent 1-in-14 shot, about 1 box in 4 has none, about 1 in 3 has exactly one, and the rest have two or more. Any stream promising a full art in every box is not reading the odds chart.',
  },
  {
    q: 'What does “brick” mean on a Whatnot or TikTok stream?',
    a: 'A brick is a pack with nothing worth showing: no hit, just commons. Gem Packs are popular on stream because they cannot brick. The worst a Gem Pack does is four holos and a ★ Rare.',
  },
  {
    q: 'Are the Chinese packs on Whatnot and TikTok real?',
    a: 'Gem Packs are official Pokémon China products. Watch for a sealed box opened on camera and fresh packs pulled from it, and check any hit against the official card list: the number and the rarity mark must match.',
  },
  {
    q: 'Are card breaks allowed on TikTok Live?',
    a: 'Only in some formats, and only for approved sellers. TikTok Shop rewrote its break rules several times in 2026: personal breaks, where you buy the pack or box and watch it opened for you, are the safe format; pull games and bounty-style formats are out; and random team breaks have to run through TikTok’s own tool. The rules keep changing, so check TikTok Shop’s current policy before you run or buy a break.',
  },
  {
    q: 'How many packs are in a Gem Vol. 6 box?',
    a: '18 packs of 4 cards, 72 holo cards in all, with 18 guaranteed Rare-or-better cards.',
  },
  {
    q: 'Can you play with Gem Pack cards?',
    a: 'Pokémon China says a Gem Pack on its own cannot be used to play; it is a collector line. Viewers buy them for the cards, not for decks.',
  },
  {
    q: 'Is Gem Vol. 6 the newest Gem Pack?',
    a: 'No. Gem Vol. 7, the Misty’s Psyduck set, followed on November 6, 2026. Gem Vol. 6 stays on streams for its Applin chase and its apple family full arts.',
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
        lede="Every Gem Vol. 6 pack has a Rare or better, so no pack bricks on camera. That one fact is why Whatnot and TikTok Live sellers rip Chinese Gem Packs and hand them out as giveaways: four holos on camera every time, plus a Chinese Exclusive Applin full art that turns up about once in 387 packs, beside Flapple, Appletun and Dipplin full arts that finish the apple family."
        cta={{
          heading: 'Gem Pack boxes for your stream',
          body: 'Sealed Simplified Chinese Gem Pack boxes: 18 packs, every card holo, a Rare or better in every pack.',
          links: [
            { to: '/products/$id', params: { id: 'pokemon-chinese-gem-volume-6-booster-box' }, label: 'Gem Pack Vol. 6 box' },
            { to: '/shop', search: { category: 'Chinese Pokémon Products' }, label: 'All Gem Pack boxes', variant: 'ghost' },
          ],
        }}
      >
        <p>
          Sit in any Pokémon show on Whatnot or TikTok Live long enough and someone will rip a small four-card pack with{' '}
          <Zh>宝可梦</Zh> across the top. That is a Simplified Chinese Gem Pack, and on a lot of streams it is the pack that gets
          handed out as the giveaway. Gem Vol. 6, the Applin set, is a favourite. The reasons are practical: how a live room holds
          attention, and what a giveaway costs. Platform rules described here were last checked in December 2026.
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
            <strong>No bricked packs.</strong> Every Gem Pack has a Rare (★) or better and four holos. A giveaway winner never flips a
            pack of bulk on camera.
          </li>
          <li>
            <strong>Fast rips.</strong> Four cards is a five-second reveal. More rips per hour, less dead air.
          </li>
          <li>
            <strong>Cheap to give, easy to ship.</strong> On Whatnot the seller pays shipping on giveaways. One light pack that rides
            in the winner&rsquo;s order is the cheapest win a seller can hand out.
          </li>
          <li>
            <strong>A chase chat understands.</strong> 28 full arts, about 1 in 14 packs, topped by an Applin full art that exists only in
            Simplified Chinese.
          </li>
          <li>
            <strong>Easy to call.</strong> A card number ending in 07 is a full art. The host can call a hit out loud before the card
            is even in a sleeve.
          </li>
        </ul>

        <h2 id="room">What a live room needs from a pack</h2>
        <p>
          A live show sells while people are watching. They stay when something worth reacting to happens every minute or two, and
          every viewer who leaves is one less bidder. So a pack on stream is judged differently from a pack opened at home:
        </p>
        <ol>
          <li>
            <strong>The worst rip still has to look good.</strong> An English booster is mostly commons with one rare slot. On camera
            that reads as a loss most of the time, and a few losses in a row cool chat right down. The worst a Gem Pack can do is four
            holos and a ★ Rare.
          </li>
          <li>
            <strong>Short reveals.</strong> Flipping ten non-holo cards before the rare is dead air. Four cards keeps the pace up, so
            a host can run pack after pack between auctions.
          </li>
          <li>
            <strong>It has to read on a phone.</strong> Viewers watch on a small screen. Full-bleed holo art reads at that size; a
            text-heavy trainer card does not.
          </li>
          <li>
            <strong>A hit worth clipping.</strong> A full art about once every 14 packs means a stream lands a few on camera in a
            normal night. Those moments become the short clips that bring the next room in.
          </li>
          <li>
            <strong>Something English packs cannot give.</strong> Chinese Exclusives are a reason to watch this stream and not the
            next one. &ldquo;Anyone hit the Applin yet?&rdquo; is a question chat keeps asking all night.
          </li>
        </ol>
        <p>The test: if the worst pack in the box were the one you opened for a giveaway winner, would the room still react?</p>

        <h2 id="why-giveaway">Why Gem 6 is the giveaway pack</h2>
        <p>
          Giveaways are how a show holds its audience between sales: people stay to the end for the next one, follow to enter, and
          share the stream. On Whatnot, Buyer Appreciation giveaways go to people who bought in that show. Whatever the platform, the
          giveaway item has three jobs:
        </p>
        <ul>
          <li>
            <strong>Cost little to give.</strong> On Whatnot the seller covers the giveaway&rsquo;s shipping, so the real cost is the
            item plus a label. A single pack that ships with the winner&rsquo;s other purchases keeps that cost down.
          </li>
          <li>
            <strong>Look like a win.</strong> The winner usually asks for it to be opened live. That rip is an ad for the next sale,
            and a Gem Pack always shows four holos and a Rare or better.
          </li>
          <li>
            <strong>Carry a real shot at something.</strong> A free pack with a real chase keeps people entering.
          </li>
        </ul>
        <p>Gem Vol. 6 adds three things on top of that:</p>
        <ul>
          <li>
            <strong>A named chase.</strong> Applin 1907/07, a full art drawn for this set and printed only in Simplified Chinese.
          </li>
          <li>
            <strong>A set inside the set.</strong> Applin, Flapple, Appletun and Dipplin all have full arts, so &ldquo;finish the apple
            family&rdquo; gives regulars a reason to come back.
          </li>
          <li>
            <strong>Art people already know.</strong> Most of the illustrations match English Scarlet &amp; Violet cards, mainly from
            Surging Sparks, so English collectors recognise the cards the moment they flip. Our{' '}
            <Link to="/blog/gem-vol-6-card-origins">Gem Vol. 6 card origins</Link> post matches every one.
          </li>
        </ul>

        <h2 id="giveaway-math">The giveaway math</h2>
        <p>
          Sellers do not think of a giveaway as a lost pack. They think of it as marketing spend, and they judge it the way any
          business judges an ad: what did it cost, and what did it bring back?
        </p>
        <ul>
          <li>
            <strong>The cost is the pack plus the label.</strong> On Whatnot the seller pays to ship the prize. A single pack that goes
            out in the same box as the winner&rsquo;s purchases adds almost nothing to shipping. A bulky prize sent on its own can cost
            more to post than it did to buy.
          </li>
          <li>
            <strong>Cheap items are hard to sell one at a time anyway.</strong> Whatnot charges a commission plus a fixed processing fee
            on every order. On a low-value sale, that fixed part takes a big bite, which is why cheap packs tend to be bundled, used as
            buy-it-now add-ons, or given away instead of auctioned one by one.
          </li>
          <li>
            <strong>The return is people who stay and buy.</strong> A giveaway timed for the end of a segment keeps viewers through the
            next auctions, &ldquo;follow to enter&rdquo; turns watchers into followers who get notified next show, and a Buyer
            Appreciation giveaway gives buyers one more reason to buy now rather than later.
          </li>
          <li>
            <strong>The winner&rsquo;s reaction is part of the return.</strong> A winner who rips a brick on camera makes the giveaway
            look cheap. A winner who flips four holos and a Rare makes the next pack easier to sell. That is the whole case for Gem.
          </li>
        </ul>
        <p>
          Price a giveaway by what it brings back, not by what the pack is worth. A pack that keeps ten people in the room for the next
          auction has paid for itself, and a pack that ends in a brick on camera has not.
        </p>

        <h2 id="gem-6">Gem Vol. 6 in 60 seconds</h2>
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
          full art (★★★). The last two digits of the number are the version: 1907/07 is Pokémon 19, Applin, version 07, the full art.
          Every card is on our <Link to="/sets/chinese/gem-vol-6">Gem Vol. 6 card list</Link>, and the{' '}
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

        <h2 id="odds">The real odds, no hype</h2>
        <p>
          Pokémon China publishes the rarity split for Gem Packs. For Gem Vol. 6, full arts are 1.81% of the cards printed. Here is
          what that means on a stream:
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-odds" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-odds" className="sr-only">
              Gem Vol. 6 pull odds per pack and per box
            </caption>
            <thead>
              <tr>
                <th scope="col">Pull</th>
                <th scope="col">Per pack</th>
                <th scope="col">Per 18-pack box</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Rare (★) or better</th>
                <td>Every pack</td>
                <td>18</td>
              </tr>
              <tr>
                <th scope="row">Any full art (★★★)</th>
                <td>About 1 in 14</td>
                <td>About 1.3 on average</td>
              </tr>
              <tr>
                <th scope="row">Box with no full art</th>
                <td>n/a</td>
                <td>About 1 box in 4†</td>
              </tr>
              <tr>
                <th scope="row">Box with two or more</th>
                <td>n/a</td>
                <td>About 3 boxes in 8†</td>
              </tr>
              <tr>
                <th scope="row">Applin 1907/07</th>
                <td>About 1 in 387*</td>
                <td>About 1 in 21 or 22 boxes*</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <small>
            *If all 28 full arts are printed in equal numbers. Pokémon China does not give odds for single cards. †Treating each
            pack as an independent 1-in-14 shot at a full art. Real boxes are packed in batches, so read these as long-run averages.
          </small>
        </p>
        <p>
          Two things follow. First, about one box in four comes up with no full art at all. That is not a bad box or a searched box;
          it is the math, and a stream that promises a full art in every box is not reading the chart. Second, Applin is a long shot even across a case, which is why chat stays when someone is
          ripping for it. Our <Link to="/blog/chinese-gem-pack-hit-rates">Gem Pack hit rates guide</Link> has
          the full charts for every volume.
        </p>

        <h2 id="formats">Formats that fit Gem Packs</h2>
        <ul>
          <li>
            <strong>Single packs and personals.</strong> You buy a pack, a stack or a sealed box, the host rips it live and ships you
            every card. The simplest format, and the one platforms restrict least.
          </li>
          <li>
            <strong>Pick-your-Pokémon breaks.</strong> Gem Vol. 6 has exactly 28 Pokémon, so a break can sell 28 spots, one per
            Pokémon, and each buyer gets every version of their Pokémon pulled. Twenty-eight spots against 18 guaranteed hits a box
            means many spots come up empty on a single box, so hosts who run it well run it across several boxes and say so up front.
            Applin, the Chinese Exclusive, is the premium spot.
          </li>
          <li>
            <strong>Giveaways.</strong> Free to enter, usually a single pack, opened live if the winner wants.
          </li>
        </ul>
        <p>
          <strong>On TikTok Live</strong>, TikTok Shop rewrote its break rules several times in 2026 and limits breaks to approved
          sellers. Personal breaks are the safe format, pull games and bounty formats are out, and random team breaks have to go
          through TikTok&rsquo;s own tool. That is part of why straight pack rips and personal boxes dominate TikTok; check the current
          policy before you run anything chance-based. <strong>On Whatnot</strong>,
          giveaways must be free to enter, Buyer Appreciation giveaways keep a free entry route open, and a seller cannot raise prices to
          sell entries.
        </p>

        <h2 id="viewers">Before you bid or buy</h2>
        <ul>
          <li>
            <strong>Price a pack at its floor, not its ceiling.</strong> Most packs give you a ★ Rare and three lower holos. A full
            art is a bonus that turns up about once in 14 packs. Bid what the floor is worth to you.
          </li>
          <li>
            <strong>Set a limit before the auction starts.</strong> Live bidding is built to be exciting, and the timer resets when
            bids come in late. Decide your number first and stop there. Treat a rip as paid entertainment with a chance at a hit, not
            as the cheapest way to own a specific card: if you want one card, buying the single is almost always cheaper.
          </li>
          <li>
            <strong>Watch the box, not just the pack.</strong> You should see the sealed box opened on camera and your pack taken
            straight from it. If packs come from a loose pile off screen, ask where they came from before you bid.
          </li>
          <li>
            <strong>Know the call.</strong> A full art is always numbered 07 and marked ★★★. ★★ is a Double Rare, not a full art, so
            ask to see the number if a host calls a hit fast.
          </li>
          <li>
            <strong>Check your hit.</strong> Look the number up on the <Link to="/sets/chinese/gem-vol-6">Gem Vol. 6 card list</Link>{' '}
            when it arrives. Number, artwork and rarity mark must all match.
          </li>
          <li>
            <strong>Know what you are buying.</strong> Gem Packs are an official Pokémon China collector line. The cards are for
            collecting; Pokémon China says a Gem Pack alone cannot be used to play.
          </li>
        </ul>

        <h2 id="sellers">Running Gem Packs on stream</h2>
        <ul>
          <li>
            <strong>Say the odds on air.</strong> A Rare every pack, a full art about once in 14 packs, no full art promised per box.
            Say it at the start of each segment, not only when someone asks.
          </li>
          <li>
            <strong>Light for holo.</strong> Mount the camera overhead and light from two sides at an angle, over a plain dark mat. One
            light straight above bounces off every holo. Hold each hit still for two seconds so the clip is usable.
          </li>
          <li>
            <strong>Call the number, then show it.</strong> Read the card number out loud and hold it to the camera. Explain the 07 rule
            once per show for new viewers.
          </li>
          <li>
            <strong>Sleeve and toploader hits on camera.</strong> The buyer sees how their card was handled before it ships.
          </li>
          <li>
            <strong>Rotate volumes.</strong> Every volume has its own Chinese Exclusive, from Ponyta in Vol. 4 to Misty&rsquo;s Psyduck
            in Vol. 7. A new chase gives regulars a reason to come back. Our <Link to="/blog/what-is-a-gem-pack">Gem Pack guide</Link>{' '}
            lists them all.
          </li>
          <li>
            <strong>Only $1-start what you can live with at $1.</strong> A $1 start pulls a crowd, but if one bid would be a loss you
            cannot take, run it as a buy-it-now or set a real starting price.
          </li>
          <li>
            <strong>Open from sealed boxes only.</strong> Show the sealed box and open it on camera at the start of the show. Keep the box in frame
            while you pull from it. That answers &ldquo;searched packs?&rdquo; before anyone types it.
          </li>
        </ul>

        <h2 id="not-a-fit">Where Gem Packs are the wrong call</h2>
        <p>Gem Packs are a great stream product, not a perfect one. Good hosts know where they fall short:</p>
        <ul>
          <li>
            <strong>Players.</strong> Gem cards are a collector line and cannot be used to play on their own. A room of players
            wants playable product.
          </li>
          <li>
            <strong>Big-chase rooms.</strong> Gem Packs trade a high floor for a modest ceiling. A room that only comes alive for the
            set&rsquo;s most expensive English chase cards is chasing something else.
          </li>
          <li>
            <strong>Thin breaks.</strong> A 28-spot break on one 18-pack box leaves many spots with nothing but low holos. Run it
            across enough boxes or do not run it.
          </li>
          <li>
            <strong>Overselling the hit.</strong> &ldquo;Guaranteed hit&rdquo; means a Rare or better, not a full art. Hosts who blur
            that get called out in chat, and in reviews.
          </li>
        </ul>

        <h2 id="slang">Live stream slang, decoded</h2>
        <div className="table-scroll" role="group" aria-labelledby="tbl-slang" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-slang" className="sr-only">
              Common live stream terms and what they mean
            </caption>
            <thead>
              <tr>
                <th scope="col">Term</th>
                <th scope="col">What it means</th>
              </tr>
            </thead>
            <tbody>
              <tr><th scope="row">Rip</th><td>Open a pack on camera.</td></tr>
              <tr><th scope="row">Hit</th><td>A card worth showing. In a Gem Pack, the guaranteed card is a ★ Rare or better.</td></tr>
              <tr><th scope="row">Brick</th><td>A pack with no hit. Gem Packs cannot brick.</td></tr>
              <tr><th scope="row">Chase</th><td>The card everyone wants. In Gem Vol. 6, the Applin full art.</td></tr>
              <tr><th scope="row">Personals</th><td>Product you buy for yourself; the host opens it live and ships you every card.</td></tr>
              <tr><th scope="row">Rip and ship</th><td>Same idea: your packs are opened on stream and the cards are mailed to you.</td></tr>
              <tr><th scope="row">Break</th><td>Several buyers share a box; spots decide who gets which cards.</td></tr>
              <tr><th scope="row">$1 start</th><td>An auction that opens at a dollar and lets the room set the price.</td></tr>
              <tr><th scope="row">Sudden death</th><td>An auction setting where late bids do not extend the timer.</td></tr>
              <tr><th scope="row">BA giveaway</th><td>Buyer Appreciation giveaway: a Whatnot giveaway for people who bought in that show, with a free way to enter.</td></tr>
              <tr><th scope="row">Dead air</th><td>Time on stream with nothing happening. Rooms empty during it.</td></tr>
              <tr><th scope="row">07</th><td>The last two digits of a Gem Pack full art&rsquo;s number. &ldquo;07!&rdquo; means a full art.</td></tr>
            </tbody>
          </table>
        </div>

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
