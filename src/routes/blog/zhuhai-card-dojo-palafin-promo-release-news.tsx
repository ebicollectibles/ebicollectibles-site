import { createFileRoute } from '@tanstack/react-router'
import { Zh } from '~/components/blog/Zh'
import { DojoCardDetails, DojoPromoPost, dojoPostHead, type DojoFaq } from '~/components/blog/dojo/DojoPromoPost'
import { BLOG_POSTS } from '~/data/blog-posts'
import { dojoCardThumb, dojoOpening } from '~/data/dojo-openings-2026'
import { SITE_URL } from '~/lib/gem-sets/constants'
import { getBlogPostStatus } from '~/server/blog-status'

const post = BLOG_POSTS.find((p) => p.slug === 'zhuhai-card-dojo-palafin-promo-release-news')!
const d = dojoOpening('palafin')

// Source (research only, never named in the post): Pokémon China's opening page for the Zhuhai dojo,
// pokemon.cn/tcg/campaign/24968.html (2026-12-02): dates, quantity, rule, one per person, address.
// Card details are the text printed on the official card image on that page (868x1212).

const FAQ: DojoFaq[] = [
  {
    q: 'What is the Zhuhai card dojo promo card?',
    a: 'Palafin, numbered 491/SV-P. It is the opening gift of Pokémon China’s official card dojo in Zhuhai (宝可梦官方卡牌道馆-珠海), handed out from December 5, 2026 to February 4, 2027.',
  },
  {
    q: 'How do I get the Palafin promo?',
    a: 'Make a single qualifying purchase at the Zhuhai dojo, scan the event QR code, and show that day’s paper receipt to the staff. They hand you the card on the spot. It is one per person.',
  },
  {
    q: 'How many Palafin promo cards are there?',
    a: 'Pokémon China made 30,000 for the Zhuhai opening, handed out while stocks last.',
  },
  {
    q: 'When does the Palafin promo end?',
    a: 'On February 4, 2027, or sooner if all 30,000 cards are gone.',
  },
  {
    q: 'Where is the Zhuhai card dojo?',
    a: 'On the ground floor of building 3 of the Huafa mall at 8 Zhuhai Avenue, Xiangzhou district. Pokémon China gives the address as 广东省珠海市香洲区珠海大道8号华发商都3#楼1层C1018号商铺.',
  },
  {
    q: 'Who illustrated the Palafin promo?',
    a: 'DOM, as printed on the card.',
  },
  {
    q: 'Can I get the Palafin promo from outside China?',
    a: 'Only through someone who visits the dojo for you, such as a friend or a shopping agent, or on the secondhand market. Pokémon China hands it out in person at the Zhuhai dojo only.',
  },
  {
    q: 'What is a Pokémon official card dojo?',
    a: 'A Pokémon card store run by Pokémon China (宝可梦官方卡牌道馆), often called a gym in English. Dojos sell Simplified Chinese Pokémon cards and run organised play and beginner classes.',
  },
]

export const Route = createFileRoute('/blog/zhuhai-card-dojo-palafin-promo-release-news')({
  loader: () => getBlogPostStatus({ data: post.slug }),
  head: ({ loaderData }) => dojoPostHead(post, loaderData),
  component: ZhuhaiDojoPost,
})

function ZhuhaiDojoPost() {
  const status = Route.useLoaderData()
  return (
    <DojoPromoPost
      post={post}
      d={d}
      liveAt={status.liveAt}
      lede="Palafin is the promo card of Pokémon China’s new card dojo in Zhuhai. The official dojo opened on December 5, 2026, and until February 4, 2027 it gives a Palafin card, numbered 491/SV-P, to customers who make a qualifying purchase. Pokémon China made 30,000 of them."
      intro={
        <>
          <p>
            Pokémon China runs its own Pokémon card stores across mainland China and calls them official card dojos (
            <Zh>宝可梦官方卡牌道馆</Zh>). In English they are often called gyms. They sell official Pokémon cards in Simplified
            Chinese, which Pokémon has made since 2022, and they run organised play and beginner classes. Every new dojo opens with
            a gift of its own, and most of them are a promo card made for that dojo alone.
          </p>
          <p>
            The Zhuhai dojo, in Guangdong province, opened on Saturday, December 5, 2026. Its opening card is Palafin.
          </p>
        </>
      }
      itemHeading="The Palafin promo card"
      image={{
        src: `${SITE_URL}/assets/blog/${post.slug}-card-v1.webp`,
        alt: 'The Palafin 491/SV-P promo card from Pokémon China’s Zhuhai card dojo, official image',
        caption: 'Palafin 491/SV-P, the Zhuhai dojo’s opening card. Official image from Pokémon China.',
        width: 480,
        height: 670,
        maxWidth: 360,
      }}
      factImage={{ src: dojoCardThumb('palafin'), alt: 'The Palafin 491/SV-P promo card', width: 300, height: 419 }}
      item={
        <>
          <p>
            Palafin is the Water-type Pokémon from Pokémon Scarlet and Violet that evolves from Finizen. The Pokédex text printed
            on the card is the entry for its Hero Form: <Zh>太古基因觉醒之后的样子。力气之大，用单边的鳍就能轻松举起游轮。</Zh> In
            English, this is how it looks once its ancient genes have awakened, and it is strong enough to lift a cruise ship with
            one fin.
          </p>
          <p>Here is what is printed on the card:</p>
          <DojoCardDetails
            id="tbl-palafin"
            caption="Details printed on the Palafin 491/SV-P promo card"
            rows={[
              { label: 'Name', value: <>Palafin (<Zh>海豚侠</Zh>)</> },
              { label: 'Number', value: '491/SV-P, marked PROMO' },
              { label: 'Stage', value: 'Stage 1' },
              { label: 'Type', value: 'Water' },
              { label: 'Regulation mark', value: 'H' },
              { label: 'Illustrator', value: 'DOM' },
            ]}
          />
        </>
      }
      nearby={
        <p>
          Zhuhai is one of four dojos in Guangdong with an opening promo running this winter. Once the Guangzhou Liwan dojo opens
          on December 19, Blitzle in Shenzhen, Mienfoo in Foshan, Palafin in Zhuhai and Steenee in Guangzhou can all be picked up
          in the same few weeks, until the Shenzhen event ends on January 7. Here is every dojo opening gift still running or about
          to start:
        </p>
      }
      faq={FAQ}
      take={
        <p>
          Palafin is a strong Pokémon to give a new dojo, and with 30,000 cards and two months to claim one, anyone who visits the
          Zhuhai dojo this winter has a good chance of taking one home. It also completes a set of four Guangdong dojo promos that
          a collector in the Pearl River Delta can pick up in the same few weeks.
        </p>
      }
    />
  )
}
