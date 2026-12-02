import { Zh, zh } from '~/components/blog/Zh'
import { BlogEmailSignup } from '~/components/blog/BlogEmailSignup'
import { createFileRoute, Link } from '@tanstack/react-router'
import blogCssUrl from '~/styles/blog.css?url'
import { BLOG_POSTS, BLOG_SITE_URL, blogSeoDescription, blogSeoTitle, blogShareImage } from '~/data/blog-posts'
import { BlogPostLayout } from '~/components/blog/BlogPostLayout'
import { getBlogPostStatus } from '~/server/blog-status'
import { safeJsonLd } from '~/lib/gem-sets/head'

const post = BLOG_POSTS.find((p) => p.slug === 'starbucks-china-pokemon-lenticular-cards')!

// At-a-glance strip under the lead. Starbucks China and Pokémon China had not
// published the card details on their websites as of December 2, 2026, so the
// counts and size are early reports and labelled that way.
const GLANCE = [
  { num: 'Dec 1', label: 'Launched in mainland China, 2026' },
  { num: 'Free', label: 'With a designated grande drink' },
  { num: '11', label: 'Designs reported: 6 in store, 5 delivery' },
  { num: '68 x 95', label: 'Millimetres, as reported' },
  { num: 'None', label: 'Chase card reported so far' },
]

const FAQ = [
  {
    q: 'What are the Starbucks China Pokémon lenticular cards?',
    a: 'Free promotional cards (光栅卡, lenticular cards) that Starbucks China gives away with a designated drink as part of its Pokémon collaboration, which started in mainland China on December 1, 2026. The picture shifts or moves as you tilt the card.',
  },
  {
    q: 'How do you get a Starbucks Pokémon lenticular card?',
    a: 'Buy a designated grande drink at a Starbucks in mainland China and you get one card at random. Orders through Starbucks delivery and delivery apps reportedly come with cards from a separate set of designs.',
  },
  {
    q: 'How many Starbucks China Pokémon cards are there?',
    a: 'Early reports say 11 designs: 6 given out in store and 5 different ones given out with delivery orders. Starbucks China has not published a full list on its website.',
  },
  {
    q: 'Is there a rare or secret Starbucks Pokémon card?',
    a: 'None has been reported. Every report so far describes the cards as a random draw with no rarity tiers. Pikachu is the card people seem to want most.',
  },
  {
    q: 'Are the Starbucks lenticular cards real Pokémon TCG cards?',
    a: 'No. They are promotional collectibles, not Pokémon Trading Card Game cards. They have no game text, cannot be played, and at the reported 68 x 95 mm they are bigger than a standard 63 x 88 mm Pokémon card.',
  },
  {
    q: 'Can you grade Starbucks Pokémon lenticular cards?',
    a: 'No graded copy has been reported yet. They are not TCG cards and are an unusual size, so check with the grading company before sending one in.',
  },
  {
    q: 'How long does the Starbucks China Pokémon promotion last?',
    a: 'It started on December 1, 2026. Themed stores are reported to run until December 30, 2026. No end date for the cards has been announced, and some stores reportedly ran out early.',
  },
  {
    q: 'Can I get the Starbucks Pokémon cards in the US?',
    a: 'Not from Starbucks. The promotion is for mainland China only, and no US or other release has been announced. Resellers based in China have listed them online, at asking prices of about $13 for one card and about $43 for a box of five.',
  },
  {
    q: 'Is this the same as the Starbucks Japan Pokémon collaboration?',
    a: 'No. Starbucks Japan ran its own, separate Pokémon collaboration earlier in 2026, with different merchandise. The lenticular cards in this post are from Starbucks China.',
  },
  {
    q: 'Does EBI Collectibles sell the Starbucks cards?',
    a: 'No. We sell Simplified Chinese Pokémon TCG booster boxes and official Pokémon China merchandise, not the Starbucks giveaway cards.',
  },
]

export const Route = createFileRoute('/blog/starbucks-china-pokemon-lenticular-cards')({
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
  component: StarbucksLenticularCardsPost,
})

function StarbucksLenticularCardsPost() {
  const status = Route.useLoaderData()
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: status.liveAt?.slice(0, 10) ?? post.date,
    image: [post.heroImage],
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
        lede="Starbucks China is giving away Pokémon lenticular cards with a designated grande drink. The promotion started in mainland China on December 1, 2026. Here is how to get one, how many designs there are, and what they mean for collectors outside China."
        cta={{
          heading: 'Shop Simplified Chinese Pokémon',
          body: 'We do not sell the Starbucks cards. For Pikachu from China, try the 30th Celebration booster box and the Pikachu 30th plush keychain.',
          links: [
            { to: '/products/$id', params: { id: 'pokemon-chinese-30th-celebration-booster-box' }, label: 'Shop 30th Celebration' },
            { to: '/blog/pokemon-30th-shanghai-gold-pikachu-cards-news', label: 'Read about the gold Pikachu cards', variant: 'ghost' },
          ],
        }}
      >
        <p>
          <strong>CHINA, December 2, 2026:</strong> Starbucks China's Pokémon collaboration (<Zh>星巴克 x 宝可梦</Zh>) launched in
          mainland China on December 1. The item collectors are queuing for is not a mug. It is a free Pokémon lenticular card (
          <Zh>宝可梦光栅卡</Zh>), handed out with a designated grande drink.
        </p>
        <p>
          Early reports say there are 11 designs, split between in-store orders and delivery orders, so nobody can complete the set
          through one channel. Shoppers in Hangzhou were reported queuing before 8 a.m. on launch day.
        </p>
        <p>
          A word on what is confirmed. As of December 2, Starbucks China's website has no news post about the collaboration, and
          Pokémon China's official site has nothing on it either. The details below come from launch-day reports from China. Where a
          detail is not confirmed, we say so.
        </p>
        <p>
          <strong>
            Want more Pokémon China news like this? <a href="#news-signup">Join our email list</a>.
          </strong>
        </p>

        <ul className="stat-row gold-glance" aria-label="The Starbucks China Pokémon lenticular cards at a glance">
          {GLANCE.map((g) => (
            <li key={g.num} className="stat">
              <div className="stat-num">{g.num}</div>
              <div className="stat-label">{g.label}</div>
            </li>
          ))}
        </ul>

        <h2 id="what">What the lenticular cards are</h2>
        <p>
          A lenticular card has a ridged plastic surface over a printed image. Tilt it and the picture changes or seems to move.{' '}
          <Zh>光栅卡</Zh> (guāngshān kǎ) is the Chinese name for this kind of card.
        </p>
        <p>
          The Starbucks China cards are a gift with purchase, not something you buy on its own. They are reported to measure 68 x 95
          mm, a little bigger than a standard Pokémon TCG card (63 x 88 mm). Reports describe each one as a blind draw: you do not know
          which design you have until you open it.
        </p>

        <h2 id="how-to-get">How to get one</h2>
        <ul>
          <li>
            <strong>In store.</strong> Buy a designated grande drink (<Zh>指定大杯</Zh>) at a Starbucks in mainland China and you get
            one card at random.
          </li>
          <li>
            <strong>Delivery.</strong> Orders through Starbucks' own delivery service (<Zh>专星送</Zh>, in the Starbucks China app and
            WeChat mini program) and through delivery apps come with cards from a separate set of designs.
          </li>
          <li>
            <strong>A full box by delivery (unconfirmed).</strong> One post seen on launch day says a delivery order in the Starbucks
            app or mini program can come with a whole box of all five delivery designs. Starbucks China has not confirmed this on its
            website, and we have not seen what that order costs.
          </li>
          <li>
            <strong>Buying several at once.</strong> Some stores were reported letting customers buy six drinks together for a full
            in-store set. Others received only one set of cards and ran out.
          </li>
        </ul>
        <p>No per-person limit for the cards has been reported in China.</p>

        <h2 id="designs">How many designs there are</h2>
        <p>Early reports agree on two separate sets of designs:</p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-designs" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-designs" className="sr-only">
              Reported Starbucks China Pokémon lenticular card designs by channel
            </caption>
            <thead>
              <tr>
                <th scope="col">Where you order</th>
                <th scope="col">Designs (reported)</th>
                <th scope="col">How you get them</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">In store</th>
                <td>6</td>
                <td>One random card with a designated grande drink</td>
              </tr>
              <tr>
                <th scope="row">Starbucks delivery and delivery apps</th>
                <td>5, different from the in-store designs</td>
                <td>One random card with a designated delivery order</td>
              </tr>
              <tr>
                <th scope="row">Total</th>
                <td>11</td>
                <td>You need both channels for the full set</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <strong>Which Pokémon?</strong> No official checklist has been published, so we are not listing card names. The wider
          collaboration is built around Pikachu, Eevee and the Kanto starters, and Pikachu is the card people seem to want most.
        </p>
        <p>
          <strong>Is there a chase card?</strong> None has been reported. No odds, rarity tiers or secret designs have come up in any
          report so far. Because each card is random, expect duplicates. Collectors in China are reported to be swapping spares locally.
        </p>

        <h2 id="real-cards">Are they real Pokémon cards?</h2>
        <p>
          They are real promotional Pokémon collectibles, but they are not Pokémon Trading Card Game cards. That matters in a few ways:
        </p>
        <ul>
          <li>
            <strong>Not playable.</strong> They are picture cards with no game text, so they cannot be used in a deck or at a
            tournament.
          </li>
          <li>
            <strong>Bigger than a TCG card.</strong> At the reported 68 x 95 mm they will not go in standard card sleeves or most
            toploaders made for 63 x 88 mm cards. Measure yours and pick a larger holder.
          </li>
          <li>
            <strong>Grading.</strong> No graded copy has been reported yet. Lenticular surfaces scratch easily and these are an unusual
            size, so check with the grading company before sending one in.
          </li>
        </ul>
        <p>
          If you want official Pikachu cards from China that you can play, they come in Simplified Chinese booster packs. Every pack of
          the 30th Celebration set has a Pikachu. See our{' '}
          <Link to="/blog/30th-celebration-set-guide">30th Celebration set guide</Link>.
        </p>

        <h2 id="when-where">When and where</h2>
        <ul>
          <li>
            <strong>Start date.</strong> December 1, 2026.
          </li>
          <li>
            <strong>Where.</strong> Starbucks in mainland China. No release in the US, Europe or elsewhere has been announced.
          </li>
          <li>
            <strong>How long.</strong> Themed Starbucks stores are reported to run the collaboration from December 1 to December 30,
            2026. No end date for the cards has been announced. Some stores were reported running out on day one, so expect it to
            last only while each store has stock.
          </li>
        </ul>

        <h2 id="outside-china">Can you get them outside China?</h2>
        <p>
          Not from Starbucks. The cards are only given out in mainland China. Outside China, the only way to get one is from someone
          who collected it there.
        </p>
        <p>
          Resellers based in China listed the cards on online marketplaces within a day of launch. The asking prices we saw were about
          $13 for a single sealed card and about $43 for a sealed box of five, with free shipping. These are asking prices, not
          sales. There is no sales history yet, and prices for a new giveaway often move a lot in its first weeks.
        </p>
        <p>If you buy one, a few things to check:</p>
        <ul>
          <li>
            <strong>Which set it is from.</strong> If the reports of a five-card delivery box are right, a box of five would be the
            delivery set. Ask whether a single card is an in-store or a delivery design.
          </li>
          <li>
            <strong>Sealed or opened.</strong> A sealed card is a random design. An opened card lets you pick the Pokémon you want.
          </li>
          <li>
            <strong>Photos of the actual card.</strong> Lenticular surfaces scratch, so ask for clear photos of the front and the
            edges.
          </li>
          <li>
            <strong>Not the fan-made kind.</strong> Unofficial fan-art lenticular cards and older Chinese lenticular cards are sold
            too. Check that the listing names Starbucks China and shows the card itself.
          </li>
        </ul>

        <h2 id="collab">The rest of the Starbucks China x Pokémon collab</h2>
        <p>The cards sit inside a bigger Kanto-themed range. Reported items include:</p>
        <ul>
          <li>
            <strong>Drinkware.</strong> Nine pieces, among them a Pikachu ceramic mug that lights up and Pikachu tumblers.
          </li>
          <li>
            <strong>Other goods.</strong> Pikachu hoodies, plush card holders, Poké Ball magnets, and cup sleeves with a random
            Pokémon given with selected drinks.
          </li>
          <li>
            <strong>Gifts with purchase on set dates.</strong> A storage bag from December 4, a magnetic calendar from December 8 and
            a collaboration spoon from December 18, each with a qualifying food or drink order.
          </li>
        </ul>
        <p>Like the cards, these were not on Starbucks China's or Pokémon China's websites as of December 2.</p>

        <h2 id="news-signup">More Pokémon China news</h2>
        <p>Join our email list below to get more news like this.</p>
        <BlogEmailSignup heading="Get more news like this" body="Join our email list." source="blog-starbucks-lenticular-cards" doneText="You're on the list." />

        <h2 id="at-ebi">Pokémon from China at EBI Collectibles</h2>
        <p>
          We do not sell the Starbucks cards. We sell official Simplified Chinese Pokémon TCG and Pokémon China merchandise. For Pikachu, there is the{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-30th-celebration-booster-box' }}>
            30th Celebration booster box
          </Link>{' '}
          (a Pikachu in every pack) and the{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-pikachu-30th-celebration-plush-keychain' }}>
            Pikachu 30th plush keychain
          </Link>
          . Browse everything in <Link to="/shop" search={{ category: 'Chinese Pokémon Products' }}>Chinese Pokémon products</Link>.
        </p>
        <p>More Pokémon China news and guides:</p>
        <ul>
          <li>
            <Link to="/blog/pokemon-30th-shanghai-gold-pikachu-cards-news">30 Pikachu cards made of real gold, on show in Shanghai</Link>
          </li>
          <li>
            <Link to="/blog/simplified-vs-traditional-chinese-pokemon-cards">Simplified vs Traditional Chinese Pokémon cards</Link>
          </li>
          <li>
            <Link to="/blog/chinese-pokemon-sets-in-order">Every Simplified Chinese Pokémon TCG set in order</Link>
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
