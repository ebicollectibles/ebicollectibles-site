import { createFileRoute } from '@tanstack/react-router'
import { Zh } from '~/components/blog/Zh'
import { DojoCardDetails, DojoPromoPost, dojoPostHead, type DojoFaq } from '~/components/blog/dojo/DojoPromoPost'
import { BLOG_POSTS } from '~/data/blog-posts'
import { dojoCardThumb, dojoOpening } from '~/data/dojo-openings-2026'
import { SITE_URL } from '~/lib/gem-sets/constants'
import { getBlogPostStatus } from '~/server/blog-status'

const post = BLOG_POSTS.find((p) => p.slug === 'shenzhen-futian-card-dojo-blitzle-promo-release-news')!
const d = dojoOpening('blitzle')

// Sources (research only, never named in the post): Pokémon China's opening page for the Shenzhen Futian
// (Blitzle) dojo, pokemon.cn/tcg/campaign/24632.html (2026-11-06): dates, quantity, rule, one per person,
// address. Shenzhen Longhua (Charjabug) opening: pokemon.cn/tcg/campaign/19670.html. Card details are the
// text printed on the official card image on the Futian page (868x1212).

const FAQ: DojoFaq[] = [
  {
    q: 'What is the Shenzhen Futian card dojo promo card?',
    a: 'Blitzle, numbered 436/SV-P. It is the opening gift of Pokémon China’s Shenzhen Futian dojo, whose official name carries Blitzle’s name (宝可梦官方卡牌道馆-深圳 福田（斑斑马）). It is handed out from November 8, 2026 to January 7, 2027.',
  },
  {
    q: 'How do I get the Blitzle promo?',
    a: 'Make a single qualifying purchase at the Futian dojo, scan the event QR code, and show that day’s paper receipt to the staff. They hand you the card on the spot. It is one per person.',
  },
  {
    q: 'How many Blitzle promo cards are there?',
    a: 'Pokémon China made 30,000 for the Futian opening, handed out while stocks last.',
  },
  {
    q: 'When does the Blitzle promo end?',
    a: 'On January 7, 2027, or sooner if all 30,000 cards are gone. It ends before the other Guangdong dojo promos running this winter.',
  },
  {
    q: 'Where is the Shenzhen Futian card dojo?',
    a: 'On the G floor of the 领展中心城 mall at 3 Fuhua 1st Road, Futian district. Pokémon China gives the address as 深圳市福田区福华一路3号领展中心城G层.',
  },
  {
    q: 'Is this the only Pokémon card dojo in Shenzhen?',
    a: 'No. Shenzhen also has the Longhua dojo, named after Charjabug, which opened in December 2025 with a Charjabug promo card, 169/SV-P. That event ended on January 4, 2026.',
  },
  {
    q: 'Who illustrated the Blitzle promo?',
    a: 'kamonabe, as printed on the card.',
  },
  {
    q: 'Can I get the Blitzle promo from outside China?',
    a: 'Only through someone who visits the dojo for you, such as a friend or a shopping agent, or on the secondhand market. Pokémon China hands it out in person at the Futian dojo only.',
  },
]

export const Route = createFileRoute('/blog/shenzhen-futian-card-dojo-blitzle-promo-release-news')({
  loader: () => getBlogPostStatus({ data: post.slug }),
  head: ({ loaderData }) => dojoPostHead(post, loaderData),
  component: ShenzhenFutianDojoPost,
})

function ShenzhenFutianDojoPost() {
  const status = Route.useLoaderData()
  return (
    <DojoPromoPost
      post={post}
      d={d}
      liveAt={status.liveAt}
      lede="Blitzle has a Pokémon card dojo named after it in Shenzhen, and a promo card to go with it. Pokémon China’s Futian dojo opened on November 8, 2026, and until January 7, 2027 it gives a Blitzle card, numbered 436/SV-P, to customers who make a qualifying purchase. There are 30,000 of them."
      intro={
        <>
          <p>
            Pokémon China runs its own Pokémon card stores across mainland China and calls them official card dojos (
            <Zh>宝可梦官方卡牌道馆</Zh>). In English they are often called gyms. They sell official Pokémon cards in Simplified
            Chinese, which Pokémon has made since 2022, and they run organised play and beginner classes. Every new dojo opens with
            a gift of its own, and most of them are a promo card made for that dojo alone.
          </p>
          <p>
            In cities with more than one dojo, Pokémon China adds a Pokémon to each dojo’s name. Shenzhen’s second dojo, in Futian
            district, is the Blitzle dojo (<Zh>深圳 福田（斑斑马）</Zh>), and like every dojo named after a Pokémon this year, its
            opening card is that Pokémon. It opened on November 8, 2026, and its event is the next of the winter promos to end.
          </p>
        </>
      }
      itemHeading="The Blitzle promo card"
      image={{
        src: `${SITE_URL}/assets/blog/${post.slug}-card-v1.webp`,
        alt: 'The Blitzle 436/SV-P promo card from Pokémon China’s Shenzhen Futian card dojo, official image',
        caption: 'Blitzle 436/SV-P, the Futian dojo’s opening card. Official image from Pokémon China.',
        width: 480,
        height: 670,
        maxWidth: 360,
      }}
      factImage={{ src: dojoCardThumb('blitzle'), alt: 'The Blitzle 436/SV-P promo card', width: 300, height: 419 }}
      item={
        <>
          <p>
            Blitzle is the Electric-type Pokémon from Pokémon Black and White that evolves into Zebstrika. The Pokédex text printed
            on the card reads <Zh>喜欢经常发生落雷的地方。会用鬃毛接住雷电，将电力储存到身体中。</Zh> In English, it likes places
            where lightning strikes often, and it catches lightning in its mane and stores the electricity in its body.
          </p>
          <p>Here is what is printed on the card:</p>
          <DojoCardDetails
            id="tbl-blitzle"
            caption="Details printed on the Blitzle 436/SV-P promo card"
            rows={[
              { label: 'Name', value: <>Blitzle (<Zh>斑斑马</Zh>)</> },
              { label: 'Number', value: '436/SV-P, marked PROMO' },
              { label: 'Stage', value: 'Basic' },
              { label: 'Type', value: 'Lightning' },
              { label: 'Regulation mark', value: 'H' },
              { label: 'Illustrator', value: 'kamonabe' },
            ]}
          />
        </>
      }
      nearby={
        <p>
          Shenzhen is one of four Guangdong cities with a dojo promo running this winter. From December 19, when the Guangzhou
          Liwan dojo opens, Blitzle in Shenzhen, Mienfoo in Foshan, Palafin in Zhuhai and Steenee in Guangzhou can all be picked up
          in the same few weeks, until the Blitzle event ends on January 7. Here is every dojo opening gift still running or about
          to start:
        </p>
      }
      faq={FAQ}
      take={
        <p>
          A dojo named after Blitzle giving out a Blitzle card is a neat touch, and Shenzhen collectors now have two dojo cards
          from their city, Charjabug and Blitzle. If you are planning a Guangdong dojo run this winter, start here: Blitzle is the
          event that ends earliest.
        </p>
      }
    />
  )
}
