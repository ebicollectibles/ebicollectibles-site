import { createFileRoute } from '@tanstack/react-router'
import { Zh } from '~/components/blog/Zh'
import { DojoCardDetails, DojoPromoPost, dojoPostHead, type DojoFaq } from '~/components/blog/dojo/DojoPromoPost'
import { BLOG_POSTS } from '~/data/blog-posts'
import { dojoCardThumb, dojoOpening } from '~/data/dojo-openings-2026'
import { SITE_URL } from '~/lib/gem-sets/constants'
import { getBlogPostStatus } from '~/server/blog-status'

const post = BLOG_POSTS.find((p) => p.slug === 'nanchang-card-dojo-magmar-promo-release-news')!
const d = dojoOpening('magmar')

// Source (research only, never named in the post): Pokémon China's opening page for the Nanchang dojo,
// pokemon.cn/tcg/campaign/24979.html (2026-12-03): dates, quantity, rule, one per person, address.
// Card details are the text printed on the official card image on that page (868x1212).

const FAQ: DojoFaq[] = [
  {
    q: 'What is the Nanchang card dojo promo card?',
    a: 'Magmar, numbered 492/SV-P. It is the opening gift of Pokémon China’s official card dojo in Nanchang (宝可梦官方卡牌道馆-南昌), handed out from December 5, 2026 to February 4, 2027.',
  },
  {
    q: 'How do I get the Magmar promo?',
    a: 'Make a single qualifying purchase at the Nanchang dojo, scan the event QR code, and show that day’s paper receipt to the staff. They hand you the card on the spot. It is one per person.',
  },
  {
    q: 'How many Magmar promo cards are there?',
    a: 'Pokémon China made 30,000 for the Nanchang opening, handed out while stocks last.',
  },
  {
    q: 'When does the Magmar promo end?',
    a: 'On February 4, 2027, or sooner if all 30,000 cards are gone.',
  },
  {
    q: 'Where is the Nanchang card dojo?',
    a: 'On the LG1 floor of the T.16 Mall (南昌铜锣湾广场) at 369 Lushan South Avenue, Honggutan district. Pokémon China gives the address as 江西省南昌市红谷滩区庐山南大道369号南昌铜锣湾广场（T.16MALL）LG1层LG1-02、LG1-04.',
  },
  {
    q: 'Who illustrated the Magmar promo?',
    a: 'Naoyo Kimura, as printed on the card.',
  },
  {
    q: 'Can I get the Magmar promo from outside China?',
    a: 'Only through someone who visits the dojo for you, such as a friend or a shopping agent, or on the secondhand market. Pokémon China hands it out in person at the Nanchang dojo only.',
  },
  {
    q: 'Did any other dojo open on the same day?',
    a: 'Yes. Pokémon China’s Zhuhai dojo opened on December 5, 2026 as well, with a Palafin promo card, 491/SV-P.',
  },
]

export const Route = createFileRoute('/blog/nanchang-card-dojo-magmar-promo-release-news')({
  loader: () => getBlogPostStatus({ data: post.slug }),
  head: ({ loaderData }) => dojoPostHead(post, loaderData),
  component: NanchangDojoPost,
})

function NanchangDojoPost() {
  const status = Route.useLoaderData()
  return (
    <DojoPromoPost
      post={post}
      d={d}
      liveAt={status.liveAt}
      lede="Magmar is the promo card of Pokémon China’s new card dojo in Nanchang. The official dojo opened on December 5, 2026, and until February 4, 2027 it gives a Magmar card, numbered 492/SV-P, to customers who make a qualifying purchase. Pokémon China made 30,000 of them."
      intro={
        <>
          <p>
            Pokémon China runs its own Pokémon card stores across mainland China and calls them official card dojos (
            <Zh>宝可梦官方卡牌道馆</Zh>). In English they are often called gyms. They sell official Pokémon cards in Simplified
            Chinese, which Pokémon has made since 2022, and they run organised play and beginner classes. Every new dojo opens with
            a gift of its own, and most of them are a promo card made for that dojo alone.
          </p>
          <p>
            Nanchang, the capital of Jiangxi province, got its dojo on Saturday, December 5, 2026, the same day as Zhuhai. Its
            opening card is Magmar.
          </p>
        </>
      }
      itemHeading="The Magmar promo card"
      image={{
        src: `${SITE_URL}/assets/blog/${post.slug}-card-v1.webp`,
        alt: 'The Magmar 492/SV-P promo card from Pokémon China’s Nanchang card dojo, official image',
        caption: 'Magmar 492/SV-P, the Nanchang dojo’s opening card. Official image from Pokémon China.',
        width: 480,
        height: 670,
        maxWidth: 360,
      }}
      factImage={{ src: dojoCardThumb('magmar'), alt: 'The Magmar 492/SV-P promo card', width: 300, height: 419 }}
      item={
        <>
          <p>
            Magmar is one of the original 151 Pokémon from Pokémon Red and Blue. It evolves from Magby and into Magmortar. The
            Pokédex text printed on the card reads <Zh>它是在火山口附近被发现的。会从嘴里吐出火焰。体温高达1200度。</Zh> In
            English, it was found near the crater of a volcano, it breathes fire from its mouth, and its body temperature reaches
            1,200 degrees.
          </p>
          <p>Here is what is printed on the card:</p>
          <DojoCardDetails
            id="tbl-magmar"
            caption="Details printed on the Magmar 492/SV-P promo card"
            rows={[
              { label: 'Name', value: <>Magmar (<Zh>鸭嘴火兽</Zh>)</> },
              { label: 'Number', value: '492/SV-P, marked PROMO' },
              { label: 'Stage', value: 'Basic' },
              { label: 'Type', value: 'Fire' },
              { label: 'Regulation mark', value: 'I' },
              { label: 'Illustrator', value: 'Naoyo Kimura' },
            ]}
          />
        </>
      }
      nearby={
        <p>
          Nanchang’s event runs side by side with Zhuhai’s, and two more dojos open in the days before Christmas: Nantong in
          Jiangsu on December 18 with a Cottonee card, and Xiamen in Fujian on December 19 with a Brionne keyring. Here is every
          dojo opening gift still running or about to start:
        </p>
      }
      faq={FAQ}
      take={
        <p>
          Magmar is a Pokémon from the original 151 with a long history in the card game, which makes this one of the more
          recognisable dojo promos of the year. With 30,000 cards and two months to claim one, a visit to the Nanchang dojo this
          winter should be enough to get it.
        </p>
      }
    />
  )
}
