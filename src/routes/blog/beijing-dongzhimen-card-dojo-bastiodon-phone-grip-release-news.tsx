import { createFileRoute } from '@tanstack/react-router'
import { Zh } from '~/components/blog/Zh'
import { DojoPromoPost, dojoPostHead, type DojoFaq } from '~/components/blog/dojo/DojoPromoPost'
import { BLOG_POSTS } from '~/data/blog-posts'
import { dojoOpening } from '~/data/dojo-openings-2026'
import { SITE_URL } from '~/lib/gem-sets/constants'
import { getBlogPostStatus } from '~/server/blog-status'

const post = BLOG_POSTS.find((p) => p.slug === 'beijing-dongzhimen-card-dojo-bastiodon-phone-grip-release-news')!
const d = dojoOpening('bastiodon')

// Sources (research only, never named in the post): Pokémon China's page for the Beijing Dongzhimen dojo,
// pokemon.cn/tcg/25319.html (2026-12-28): opening Thursday 2026-12-31, event to 2027-02-28, 开业赠品 “护城龙”手机支架,
// 15,000, single purchase of 99 yuan on the day (spend amount left out of the post: no prices, owner rule), QR code plus
// that day's paper receipt, one per person, address 北京市东城区东外39Mall南区B1层, hours 10:00-22:00. The phone stand
// image is the official 1760x1760 product image on that page, cut out of its white background. 护城龙 is Bastiodon.
// The dojo is the "Beijing (护城龙)" one from Pokémon China's 2026-11-08 list (campaign 24665).
// No description of the stand from the photo (owner rule): only what the official text says.

const img = (name: string) => `${SITE_URL}/assets/blog/${post.slug}-${name}-v1.webp`

const FAQ: DojoFaq[] = [
  {
    q: 'When does the Beijing Dongzhimen Pokémon card dojo open?',
    a: 'On Thursday, December 31, 2026. Its opening event runs from December 31, 2026 to February 28, 2027.',
  },
  {
    q: 'Is there a Beijing Dongzhimen dojo promo card?',
    a: 'No promo card has been announced for this opening. Its opening gift is a Bastiodon phone grip, which Pokémon China lists as a phone stand (“护城龙”手机支架).',
  },
  {
    q: 'How do I get the Bastiodon phone grip?',
    a: 'Make a single qualifying purchase at the Beijing Dongzhimen dojo, scan the event QR code, and show that day’s paper receipt to the staff. They hand you the phone grip on the spot. Only receipts from the same day count, and it is one per person.',
  },
  {
    q: 'How many Bastiodon phone grips are there?',
    a: 'Pokémon China made 15,000, handed out while stocks last.',
  },
  {
    q: 'Where is the Beijing Dongzhimen card dojo?',
    a: 'On B1 of the south zone of the 东外39Mall shopping centre in Dongcheng district, Beijing. Pokémon China gives the address as 北京市东城区东外39Mall南区B1层, and the dojo opens 10:00 to 22:00 every day.',
  },
  {
    q: 'Is the dojo named after Tyrantrum?',
    a: 'No. Its Chinese name, 护城龙, is Bastiodon, the Steel and Rock-type Shield Pokémon. Tyrantrum is 怪颚龙 in Chinese.',
  },
  {
    q: 'Which other dojos gave a gift instead of a card?',
    a: 'In 2026, Xi’an (a stamp rally for opening sticky notes and a damage counter box), Wenzhou (a wooden bookmark) and Xiamen (a Brionne acrylic keyring). Beijing Dongzhimen is the fourth.',
  },
  {
    q: 'How many Pokémon card dojos are in Beijing?',
    a: 'Beijing Dongzhimen is the third Beijing dojo to open in 2026, after Zhongguancun, which opened with a Larvitar card in January, and Chaoyang, which opened with a Nosepass card in September.',
  },
  {
    q: 'Can I get the Bastiodon phone grip from outside China?',
    a: 'Only through someone who visits the dojo for you, such as a friend or a shopping agent, or on the secondhand market. Pokémon China hands it out in person at the Beijing Dongzhimen dojo only.',
  },
]

export const Route = createFileRoute('/blog/beijing-dongzhimen-card-dojo-bastiodon-phone-grip-release-news')({
  loader: () => getBlogPostStatus({ data: post.slug }),
  head: ({ loaderData }) => dojoPostHead(post, loaderData),
  component: BeijingDongzhimenDojoPost,
})

function BeijingDongzhimenDojoPost() {
  const status = Route.useLoaderData()
  return (
    <DojoPromoPost
      post={post}
      d={d}
      liveAt={status.liveAt}
      lede="Bastiodon is the face of Pokémon China’s new card dojo in Beijing’s Dongzhimen. The official dojo opens on Thursday, December 31, 2026, and instead of a promo card, its opening gift is a Bastiodon phone grip. There are 15,000 of them, handed out until February 28, 2027."
      intro={
        <>
          <p>
            Pokémon China runs its own Pokémon card stores across mainland China and calls them official card dojos (
            <Zh>宝可梦官方卡牌道馆</Zh>). In English they are often called gyms. They sell official Pokémon cards in Simplified
            Chinese, which Pokémon has made since 2022, and they run organised play and beginner classes. Every new dojo opens with
            a gift of its own, and most of them are a promo card made for that dojo alone.
          </p>
          <p>
            Beijing Dongzhimen is one of the exceptions. In cities with more than one dojo, Pokémon China names each one after a
            Pokémon, and this one carries Bastiodon’s name (<Zh>北京 东直门（护城龙）</Zh>). Its opening present (<Zh>开业赠品</Zh>) is
            a Bastiodon phone grip. Pokémon China calls it a phone stand (<Zh>“护城龙”手机支架</Zh>).
          </p>
        </>
      }
      itemHeading="The Bastiodon phone grip"
      image={{
        src: img('phone-grip'),
        alt: 'The Bastiodon phone grip, the Beijing Dongzhimen card dojo’s opening gift, from Pokémon China’s official image',
        caption: 'The Bastiodon phone grip. Official image from Pokémon China.',
        width: 600,
        height: 694,
        maxWidth: 360,
      }}
      factImage={{ src: img('phone-grip'), alt: 'The Bastiodon phone grip', width: 600, height: 694 }}
      item={
        <>
          <p>
            Bastiodon is the Steel and Rock-type Shield Pokémon from Pokémon Diamond and Pearl, the evolution of Shieldon. Pokémon
            China lists the gift as a Bastiodon phone stand (<Zh>手机支架</Zh>), one per person, and has not published its size.
          </p>
          <p>
            It is the fourth dojo this year to open with a gift instead of a card, after Xi’an, which ran a stamp rally for opening
            sticky notes and a damage counter box, Wenzhou, which gave a wooden bookmark, and Xiamen, which gave a Brionne acrylic
            keyring.
          </p>
        </>
      }
      nearby={
        <p>
          Beijing Dongzhimen is the third Beijing dojo of 2026, after Zhongguancun, which opened with a Larvitar card, and Chaoyang,
          which opened with Nosepass. Here is every dojo opening gift still running or about to start:
        </p>
      }
      faq={FAQ}
      take={
        <p>
          A phone grip is a change from the usual promo card. Anyone who
          keeps a piece from each dojo will want to get to Dongzhimen before February 28.
        </p>
      }
    />
  )
}
