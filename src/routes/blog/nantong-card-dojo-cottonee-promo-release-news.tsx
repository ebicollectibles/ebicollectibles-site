import { createFileRoute } from '@tanstack/react-router'
import { Zh } from '~/components/blog/Zh'
import { DojoCardDetails, DojoPromoPost, dojoPostHead, type DojoFaq } from '~/components/blog/dojo/DojoPromoPost'
import { BLOG_POSTS } from '~/data/blog-posts'
import { dojoCardThumb, dojoOpening } from '~/data/dojo-openings-2026'
import { SITE_URL } from '~/lib/gem-sets/constants'
import { getBlogPostStatus } from '~/server/blog-status'

const post = BLOG_POSTS.find((p) => p.slug === 'nantong-card-dojo-cottonee-promo-release-news')!
const d = dojoOpening('cottonee')

// Sources (research only, never named in the post): Pokémon China's opening page for the Nantong dojo,
// pokemon.cn/tcg/campaign/25168.html (2026-12-16): opening Friday 2026-12-18, dates, quantity, rule, one per
// person, address. Upcoming dojo list incl. Nantong and Wuxi: pokemon.cn/tcg/campaign/24665.html (2026-11-08).
// Card details are the text printed on the official card image on the Nantong page (868x1212).

const FAQ: DojoFaq[] = [
  {
    q: 'When does the Nantong Pokémon card dojo open?',
    a: 'On Friday, December 18, 2026. Its opening event runs from December 18, 2026 to February 17, 2027.',
  },
  {
    q: 'What is the Nantong card dojo promo card?',
    a: 'Cottonee, numbered 497/SV-P. It is the opening gift of Pokémon China’s official card dojo in Nantong (宝可梦官方卡牌道馆-南通).',
  },
  {
    q: 'How do I get the Cottonee promo?',
    a: 'Make a single qualifying purchase at the Nantong dojo, scan the event QR code, and show that day’s paper receipt to the staff. They hand you the card on the spot. It is one per person.',
  },
  {
    q: 'How many Cottonee promo cards are there?',
    a: 'Pokémon China made 30,000 for the Nantong opening, handed out while stocks last.',
  },
  {
    q: 'Where is the Nantong card dojo?',
    a: 'On L2 of the Nantong MixC mall (南通万象城) in Chongchuan district. Pokémon China gives the address as 江苏省南通市崇川区永和路南、北大街西 南通万象城L2.',
  },
  {
    q: 'Who illustrated the Cottonee promo?',
    a: 'Kyoko Umemoto, as printed on the card.',
  },
  {
    q: 'Can I get the Cottonee promo from outside China?',
    a: 'Only through someone who visits the dojo for you, such as a friend or a shopping agent, or on the secondhand market. Pokémon China hands it out in person at the Nantong dojo only.',
  },
  {
    q: 'Is a Wuxi dojo coming too?',
    a: 'Pokémon China listed a Wuxi dojo among its upcoming dojos in November 2026, but has not announced an opening date or a promo for it.',
  },
]

export const Route = createFileRoute('/blog/nantong-card-dojo-cottonee-promo-release-news')({
  loader: () => getBlogPostStatus({ data: post.slug }),
  head: ({ loaderData }) => dojoPostHead(post, loaderData),
  component: NantongDojoPost,
})

function NantongDojoPost() {
  const status = Route.useLoaderData()
  return (
    <DojoPromoPost
      post={post}
      d={d}
      liveAt={status.liveAt}
      lede="Cottonee is the promo card of Pokémon China’s next card dojo. The official dojo in Nantong opens on Friday, December 18, 2026, and until February 17, 2027 it gives a Cottonee card, numbered 497/SV-P, to customers who make a qualifying purchase. Pokémon China made 30,000 of them."
      intro={
        <>
          <p>
            Pokémon China runs its own Pokémon card stores across mainland China and calls them official card dojos (
            <Zh>宝可梦官方卡牌道馆</Zh>). In English they are often called gyms. They sell official Pokémon cards in Simplified
            Chinese, which Pokémon has made since 2022, and they run organised play and beginner classes. Every new dojo opens with
            a gift of its own, and most of them are a promo card made for that dojo alone.
          </p>
          <p>
            Nantong, in Jiangsu province on the north bank of the Yangtze across from Shanghai, was on Pokémon China’s list of
            upcoming dojos in November. Pokémon China announced its opening on December 16: it opens on December 18, and its card
            is Cottonee.
          </p>
        </>
      }
      itemHeading="The Cottonee promo card"
      image={{
        src: `${SITE_URL}/assets/blog/${post.slug}-card-v1.webp`,
        alt: 'The Cottonee 497/SV-P promo card from Pokémon China’s Nantong card dojo, official image',
        caption: 'Cottonee 497/SV-P, the Nantong dojo’s opening card. Official image from Pokémon China.',
        width: 480,
        height: 670,
        maxWidth: 360,
      }}
      factImage={{ src: dojoCardThumb('cottonee'), alt: 'The Cottonee 497/SV-P promo card', width: 300, height: 419 }}
      item={
        <>
          <p>
            Cottonee is the Pokémon from Pokémon Black and White that evolves into Whimsicott. The Pokédex text printed on the card
            reads <Zh>会喷出棉花保护身体。有时会被台风吹到地球的另一边。</Zh> In English, it shoots out cotton to protect itself, and
            typhoons sometimes blow it to the other side of the world.
          </p>
          <p>
            At 497/SV-P it has the highest number of any 2026 dojo opening card so far. Here is what is printed on it:
          </p>
          <DojoCardDetails
            id="tbl-cottonee"
            caption="Details printed on the Cottonee 497/SV-P promo card"
            rows={[
              { label: 'Name', value: <>Cottonee (<Zh>木棉球</Zh>)</> },
              { label: 'Number', value: '497/SV-P, marked PROMO' },
              { label: 'Stage', value: 'Basic' },
              { label: 'Type', value: 'Grass' },
              { label: 'Regulation mark', value: 'H' },
              { label: 'Illustrator', value: 'Kyoko Umemoto' },
            ]}
          />
        </>
      }
      nearby={
        <p>
          Nantong opens the day before two more dojos: Xiamen, with a Brionne keyring, and Guangzhou Liwan, with a Steenee card,
          both on December 19. Here is every dojo opening gift still running or about to start:
        </p>
      }
      faq={FAQ}
      take={
        <p>
          Cottonee is a likeable pick for a new dojo, and it carries the highest number of the year’s opening cards. With 30,000
          cards and two months to claim one, there is no need to fight the opening weekend crowds to get it.
        </p>
      }
    />
  )
}
