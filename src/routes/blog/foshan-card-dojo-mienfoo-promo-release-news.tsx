import { createFileRoute, Link } from '@tanstack/react-router'
import { Zh } from '~/components/blog/Zh'
import { DojoCardDetails, DojoPromoPost, dojoPostHead, type DojoFaq } from '~/components/blog/dojo/DojoPromoPost'
import { BLOG_POSTS } from '~/data/blog-posts'
import { dojoCardThumb, dojoOpening } from '~/data/dojo-openings-2026'
import { SITE_URL } from '~/lib/gem-sets/constants'
import { getBlogPostStatus } from '~/server/blog-status'

const post = BLOG_POSTS.find((p) => p.slug === 'foshan-card-dojo-mienfoo-promo-release-news')!
const d = dojoOpening('mienfoo')

// Source (research only, never named in the post): Pokémon China's opening page for the Foshan dojo,
// pokemon.cn/tcg/campaign/24701.html (2026-11-11): dates, quantity, rule, one per person, address.
// Card details are the text printed on the official card image on that page (868x1212). Steenee 435/SV-P
// (Guangzhou Liwan, campaign 25125) is also printed "Illus. Kariya".

const FAQ: DojoFaq[] = [
  {
    q: 'What is the Foshan card dojo promo card?',
    a: 'Mienfoo, numbered 368/SV-P. It is the opening gift of Pokémon China’s official card dojo in Foshan (宝可梦官方卡牌道馆-佛山), handed out from November 14, 2026 to January 13, 2027.',
  },
  {
    q: 'How do I get the Mienfoo promo?',
    a: 'Make a single qualifying purchase at the Foshan dojo, scan the event QR code, and show that day’s paper receipt to the staff. They hand you the card on the spot. It is one per person.',
  },
  {
    q: 'How many Mienfoo promo cards are there?',
    a: 'Pokémon China made 30,000 for the Foshan opening, handed out while stocks last.',
  },
  {
    q: 'When does the Mienfoo promo end?',
    a: 'On January 13, 2027, or sooner if all 30,000 cards are gone.',
  },
  {
    q: 'Where is the Foshan card dojo?',
    a: 'On the LG floor of phase 1 of the 王府井紫薇港 mall at 70 Jihua 4th Road, Chancheng district. Pokémon China gives the address as 佛山市禅城区季华四路70号王府井紫薇港一期LG层.',
  },
  {
    q: 'What does Mienfoo’s Chinese name mean?',
    a: 'Mienfoo is 功夫鼬 in Chinese, which reads as “kung fu weasel”.',
  },
  {
    q: 'Who illustrated the Mienfoo promo?',
    a: 'Kariya, as printed on the card. Kariya also illustrated Steenee 435/SV-P, the promo of the Guangzhou Liwan dojo that opened on December 19, 2026.',
  },
  {
    q: 'Can I get the Mienfoo promo from outside China?',
    a: 'Only through someone who visits the dojo for you, such as a friend or a shopping agent, or on the secondhand market. Pokémon China hands it out in person at the Foshan dojo only.',
  },
]

export const Route = createFileRoute('/blog/foshan-card-dojo-mienfoo-promo-release-news')({
  loader: () => getBlogPostStatus({ data: post.slug }),
  head: ({ loaderData }) => dojoPostHead(post, loaderData),
  component: FoshanDojoPost,
})

function FoshanDojoPost() {
  const status = Route.useLoaderData()
  return (
    <DojoPromoPost
      post={post}
      d={d}
      liveAt={status.liveAt}
      lede="Foshan’s Pokémon card dojo opened with a kung fu Pokémon. Pokémon China’s official dojo in Foshan opened on November 14, 2026, and until January 13, 2027 it gives a Mienfoo card, numbered 368/SV-P, to customers who make a qualifying purchase. There are 30,000 of them."
      intro={
        <>
          <p>
            Pokémon China runs its own Pokémon card stores across mainland China and calls them official card dojos (
            <Zh>宝可梦官方卡牌道馆</Zh>). In English they are often called gyms. They sell official Pokémon cards in Simplified
            Chinese, which Pokémon has made since 2022, and they run organised play and beginner classes. Every new dojo opens with
            a gift of its own, and most of them are a promo card made for that dojo alone.
          </p>
          <p>
            Foshan, in Guangdong province, is known for its kung fu heritage, and Mienfoo’s Chinese name, <Zh>功夫鼬</Zh>, reads as
            “kung fu weasel”. Its dojo opened on November 14, 2026.
          </p>
        </>
      }
      itemHeading="The Mienfoo promo card"
      image={{
        src: `${SITE_URL}/assets/blog/${post.slug}-card-v1.webp`,
        alt: 'The Mienfoo 368/SV-P promo card from Pokémon China’s Foshan card dojo, official image',
        caption: 'Mienfoo 368/SV-P, the Foshan dojo’s opening card. Official image from Pokémon China.',
        width: 480,
        height: 670,
        maxWidth: 360,
      }}
      factImage={{ src: dojoCardThumb('mienfoo'), alt: 'The Mienfoo 368/SV-P promo card', width: 300, height: 419 }}
      item={
        <>
          <p>
            Mienfoo is the Fighting-type Pokémon from Pokémon Black and White that evolves into Mienshao. The Pokédex text printed on
            the card reads <Zh>在山中闭关，与群体的伙伴们潜心修行。根据群体的不同，踢和劈的技法也不一样。</Zh> In English, it
            shuts itself away in the mountains to train with the rest of its group, and its kicks and chops differ from one group to
            the next.
          </p>
          <p>Here is what is printed on the card:</p>
          <DojoCardDetails
            id="tbl-mienfoo"
            caption="Details printed on the Mienfoo 368/SV-P promo card"
            rows={[
              { label: 'Name', value: <>Mienfoo (<Zh>功夫鼬</Zh>)</> },
              { label: 'Number', value: '368/SV-P, marked PROMO' },
              { label: 'Stage', value: 'Basic' },
              { label: 'Type', value: 'Fighting' },
              { label: 'Regulation mark', value: 'H' },
              { label: 'Illustrator', value: 'Kariya' },
            ]}
          />
          <p>
            Kariya also drew Steenee 435/SV-P, the card for the{' '}
            <Link to="/blog/guangzhou-liwan-card-dojo-steenee-promo-release-news">Guangzhou Liwan dojo</Link>, so two of this
            winter’s Guangdong promos share an illustrator.
          </p>
        </>
      }
      nearby={
        <p>
          Foshan is one of four Guangdong cities with a dojo promo running this winter. From December 19, when the Guangzhou Liwan
          dojo opens, Blitzle in Shenzhen, Mienfoo in Foshan, Palafin in Zhuhai and Steenee in Guangzhou can all be picked up in the
          same few weeks, until the Shenzhen event ends on January 7. Here is every dojo opening gift still running or about to
          start:
        </p>
      }
      faq={FAQ}
      take={
        <p>
          Mienfoo in Foshan is one of the best matches of a Pokémon and a city this year. With Guangzhou’s new dojo a short trip
          away from December 19, Foshan and Liwan make an easy pair for anyone who wants both of Kariya’s cards.
        </p>
      }
    />
  )
}
