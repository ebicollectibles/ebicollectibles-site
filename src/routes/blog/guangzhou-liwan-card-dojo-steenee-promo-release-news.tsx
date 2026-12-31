import { createFileRoute, Link } from '@tanstack/react-router'
import { Zh } from '~/components/blog/Zh'
import { DojoCardDetails, DojoPromoPost, dojoPostHead, type DojoFaq } from '~/components/blog/dojo/DojoPromoPost'
import { BLOG_POSTS } from '~/data/blog-posts'
import { dojoCardThumb, dojoOpening } from '~/data/dojo-openings-2026'
import { SITE_URL } from '~/lib/gem-sets/constants'
import { getBlogPostStatus } from '~/server/blog-status'

const post = BLOG_POSTS.find((p) => p.slug === 'guangzhou-liwan-card-dojo-steenee-promo-release-news')!
const d = dojoOpening('steenee')

// Sources (research only, never named in the post): Pokémon China's opening page for the Guangzhou Liwan
// (Steenee) dojo, pokemon.cn/tcg/campaign/25125.html (2026-12-15): opening Saturday 2026-12-19, dates,
// quantity, rule, one per person, address. Upcoming dojo list incl. Guangzhou (Lurantis):
// pokemon.cn/tcg/campaign/24665.html (2026-11-08). Card details are the text printed on the official card
// image on the Liwan page (868x1212). Mienfoo 368/SV-P (Foshan) is also printed "Illus. Kariya".

const FAQ: DojoFaq[] = [
  {
    q: 'When does the Guangzhou Liwan Pokémon card dojo open?',
    a: 'On Saturday, December 19, 2026. Its opening event runs from December 19, 2026 to February 18, 2027.',
  },
  {
    q: 'What is the Guangzhou Liwan card dojo promo card?',
    a: 'Steenee, numbered 435/SV-P. The dojo carries Steenee’s name: its official name is 宝可梦官方卡牌道馆-广州 荔湾（甜舞妮）.',
  },
  {
    q: 'How do I get the Steenee promo?',
    a: 'Make a single qualifying purchase at the Liwan dojo, scan the event QR code, and show that day’s paper receipt to the staff. They hand you the card on the spot. It is one per person.',
  },
  {
    q: 'How many Steenee promo cards are there?',
    a: 'Pokémon China made 30,000 for the Liwan opening, handed out while stocks last.',
  },
  {
    q: 'Where is the Guangzhou Liwan card dojo?',
    a: 'On L1 of the 广州荔湾领展广场 mall at 8 Huangsha Avenue, Liwan district. Pokémon China gives the address as 广州市荔湾区黄沙大道路8号广州荔湾领展广场 L1层.',
  },
  {
    q: 'Is there a second new dojo in Guangzhou?',
    a: 'Pokémon China has listed a second upcoming Guangzhou dojo named after Lurantis (宝可梦官方卡牌道馆-广州（兰螳花）), but has not announced its opening date or promo.',
  },
  {
    q: 'Who illustrated the Steenee promo?',
    a: 'Kariya, as printed on the card. Kariya also illustrated Mienfoo 368/SV-P, the promo of the Foshan dojo.',
  },
  {
    q: 'Can I get the Steenee promo from outside China?',
    a: 'Only through someone who visits the dojo for you, such as a friend or a shopping agent, or on the secondhand market. Pokémon China hands it out in person at the Liwan dojo only.',
  },
]

export const Route = createFileRoute('/blog/guangzhou-liwan-card-dojo-steenee-promo-release-news')({
  loader: () => getBlogPostStatus({ data: post.slug }),
  head: ({ loaderData }) => dojoPostHead(post, loaderData),
  component: GuangzhouLiwanDojoPost,
})

function GuangzhouLiwanDojoPost() {
  const status = Route.useLoaderData()
  return (
    <DojoPromoPost
      post={post}
      d={d}
      liveAt={status.liveAt}
      lede="Steenee gets a Pokémon card dojo of its own in Guangzhou. Pokémon China’s Liwan dojo, named after Steenee, opens on Saturday, December 19, 2026, and until February 18, 2027 it gives a Steenee card, numbered 435/SV-P, to customers who make a qualifying purchase. Pokémon China made 30,000 of them."
      intro={
        <>
          <p>
            Pokémon China runs its own Pokémon card stores across mainland China and calls them official card dojos (
            <Zh>宝可梦官方卡牌道馆</Zh>). In English they are often called gyms. They sell official Pokémon cards in Simplified
            Chinese, which Pokémon has made since 2022, and they run organised play and beginner classes. Every new dojo opens with
            a gift of its own, and most of them are a promo card made for that dojo alone.
          </p>
          <p>
            Pokémon China listed two new Guangzhou dojos in November, one named after Steenee and one after Lurantis. The Steenee
            dojo, in Liwan district (<Zh>广州 荔湾（甜舞妮）</Zh>), is the one opening now, and like every dojo named after a
            Pokémon this year, its card is that Pokémon.
          </p>
        </>
      }
      itemHeading="The Steenee promo card"
      image={{
        src: `${SITE_URL}/assets/blog/${post.slug}-card-v1.webp`,
        alt: 'The Steenee 435/SV-P promo card from Pokémon China’s Guangzhou Liwan card dojo, official image',
        caption: 'Steenee 435/SV-P, the Liwan dojo’s opening card. Official image from Pokémon China.',
        width: 480,
        height: 670,
        maxWidth: 360,
      }}
      factImage={{ src: dojoCardThumb('steenee'), alt: 'The Steenee 435/SV-P promo card', width: 300, height: 419 }}
      item={
        <>
          <p>
            Steenee is the Grass-type Pokémon from Pokémon Sun and Moon that evolves from Bounsweet and into Tsareena. The Pokédex
            text printed on the card reads <Zh>会散发出能振奋心情的香甜气味。这种香味作为止汗剂非常受欢迎。</Zh> In English, it
            gives off a sweet scent that lifts your mood, and the scent is very popular as an antiperspirant.
          </p>
          <p>Here is what is printed on the card:</p>
          <DojoCardDetails
            id="tbl-steenee"
            caption="Details printed on the Steenee 435/SV-P promo card"
            rows={[
              { label: 'Name', value: <>Steenee (<Zh>甜舞妮</Zh>)</> },
              { label: 'Number', value: '435/SV-P, marked PROMO' },
              { label: 'Stage', value: 'Stage 1' },
              { label: 'Type', value: 'Grass' },
              { label: 'Regulation mark', value: 'G' },
              { label: 'Illustrator', value: 'Kariya' },
            ]}
          />
          <p>
            Kariya also drew Mienfoo 368/SV-P for the <Link to="/blog/foshan-card-dojo-mienfoo-promo-release-news">Foshan dojo</Link>,
            so two of this winter’s Guangdong promos share an illustrator.
          </p>
        </>
      }
      nearby={
        <p>
          Liwan’s opening makes four Guangdong dojos with a promo running at once. From December 19, Blitzle in Shenzhen, Mienfoo in
          Foshan, Palafin in Zhuhai and Steenee in Guangzhou can all be picked up in the same few weeks, until the Shenzhen event
          ends on January 7. Foshan is the closest of the three to Liwan. Here is every dojo opening gift still running or about to
          start:
        </p>
      }
      faq={FAQ}
      take={
        <p>
          Steenee joins the list of dojos that carry a Pokémon’s name and hand out its card, and its timing could hardly be better
          for Guangdong collectors: four dojo promos in the region overlap from December 19 to January 7.
        </p>
      }
    />
  )
}
