import { createFileRoute } from '@tanstack/react-router'
import { Zh } from '~/components/blog/Zh'
import { DojoPromoPost, dojoPostHead, type DojoFaq } from '~/components/blog/dojo/DojoPromoPost'
import { BLOG_POSTS } from '~/data/blog-posts'
import { dojoOpening } from '~/data/dojo-openings-2026'
import { SITE_URL } from '~/lib/gem-sets/constants'
import { getBlogPostStatus } from '~/server/blog-status'

const post = BLOG_POSTS.find((p) => p.slug === 'xiamen-card-dojo-brionne-keyring-release-news')!
const d = dojoOpening('xiamen')

// Sources (research only, never named in the post): Pokémon China's opening page for the Xiamen dojo,
// pokemon.cn/tcg/campaign/25043.html (2026-12-10): opening Saturday 2026-12-19, event to 2027-02-18,
// 开业赠品 “花漾海狮”亚克力钥匙扣, 12,000, one per person, rule, address. The keyring image is the official
// 1344x1792 product image on that page, cut out of its white background. Xi'an (campaign 21668) and
// Wenzhou (campaign 22771) are the other 2026 openings with a gift instead of a card.
// No description of the keyring from the photo (owner rule): only what the official text says.

const img = (name: string) => `${SITE_URL}/assets/blog/${post.slug}-${name}-v1.webp`

const FAQ: DojoFaq[] = [
  {
    q: 'When does the Xiamen Pokémon card dojo open?',
    a: 'On Saturday, December 19, 2026. Its opening event runs from December 19, 2026 to February 18, 2027.',
  },
  {
    q: 'Is there a Xiamen dojo promo card?',
    a: 'No promo card has been announced for the Xiamen opening. Its opening gift is a Brionne acrylic keyring (“花漾海狮”亚克力钥匙扣).',
  },
  {
    q: 'How do I get the Brionne keyring?',
    a: 'Make a single qualifying purchase at the Xiamen dojo, scan the event QR code, and show that day’s paper receipt to the staff. They hand you the keyring on the spot. It is one per person.',
  },
  {
    q: 'How many Brionne keyrings are there?',
    a: 'Pokémon China made 12,000, handed out while stocks last. That is fewer than the 30,000 cards most 2026 dojo openings gave out.',
  },
  {
    q: 'Where is the Xiamen card dojo?',
    a: 'On B1 of the 厦门宝龙一城 mall at 1 Jinshan Road, Siming district. Pokémon China gives the address as 福建省厦门市思明区金山路1号厦门宝龙一城B1层.',
  },
  {
    q: 'Which other dojos gave a gift instead of a card?',
    a: 'In 2026, Xi’an (a stamp rally for opening sticky notes and a damage counter box) and Wenzhou (a wooden bookmark). Xiamen is the third.',
  },
  {
    q: 'Can I get the Brionne keyring from outside China?',
    a: 'Only through someone who visits the dojo for you, such as a friend or a shopping agent, or on the secondhand market. Pokémon China hands it out in person at the Xiamen dojo only.',
  },
  {
    q: 'Is there another Pokémon card dojo in Fujian?',
    a: 'Yes. Pokémon China’s Fuzhou dojo opened on April 30, 2026, with a Spritzee promo card, 245/SV-P.',
  },
]

export const Route = createFileRoute('/blog/xiamen-card-dojo-brionne-keyring-release-news')({
  loader: () => getBlogPostStatus({ data: post.slug }),
  head: ({ loaderData }) => dojoPostHead(post, loaderData),
  component: XiamenDojoPost,
})

function XiamenDojoPost() {
  const status = Route.useLoaderData()
  return (
    <DojoPromoPost
      post={post}
      d={d}
      liveAt={status.liveAt}
      lede="Brionne is the face of Pokémon China’s new card dojo in Xiamen. The official dojo opened on Saturday, December 19, 2026, and instead of a promo card, its opening gift is a Brionne acrylic keyring. There are 12,000 of them, handed out until February 18, 2027."
      intro={
        <>
          <p>
            Pokémon China runs its own Pokémon card stores across mainland China and calls them official card dojos (
            <Zh>宝可梦官方卡牌道馆</Zh>). In English they are often called gyms. They sell official Pokémon cards in Simplified
            Chinese, which Pokémon has made since 2022, and they run organised play and beginner classes. Every new dojo opens with
            a gift of its own, and most of them are a promo card made for that dojo alone.
          </p>
          <p>
            Xiamen is one of the exceptions. Pokémon China calls its gift an opening present (<Zh>开业赠品</Zh>) rather than a promo
            card, and it is an acrylic keyring of Brionne (<Zh>“花漾海狮”亚克力钥匙扣</Zh>).
          </p>
        </>
      }
      itemHeading="The Brionne keyring"
      image={{
        src: img('keyring'),
        alt: 'The Brionne acrylic keyring, the Xiamen card dojo’s opening gift, from Pokémon China’s official image',
        caption: 'The Brionne acrylic keyring. Official image from Pokémon China.',
        width: 440,
        height: 696,
        maxWidth: 320,
      }}
      factImage={{ src: img('keyring'), alt: 'The Brionne acrylic keyring', width: 440, height: 696 }}
      item={
        <>
          <p>
            Brionne is the Water-type Pokémon from Pokémon Sun and Moon, the middle stage of the Popplio line: it evolves from
            Popplio and into Primarina. Pokémon China names the gift as a Brionne acrylic keyring, one per person, and has not
            published its size.
          </p>
          <p>
            At 12,000 keyrings, Xiamen’s gift is a smaller run than the 30,000 cards most 2026 openings gave out. It is the third
            dojo this year to open with a gift instead of a card, after Xi’an, which ran a stamp rally for opening sticky notes and a
            damage counter box, and Wenzhou, which gave a wooden bookmark.
          </p>
        </>
      }
      nearby={
        <p>
          Xiamen is the second Pokémon card dojo in Fujian, after Fuzhou, which opened on April 30 with a Spritzee card. Guangzhou
          Liwan opens the same day with a Steenee card, and Nantong the day before with Cottonee. Here is every dojo opening gift
          still running or about to start:
        </p>
      }
      faq={FAQ}
      take={
        <p>
          A keyring is a change from the usual promo card, and with 12,000 made it is one of the smaller dojo gifts of the year.
          Brionne collectors and anyone who keeps a piece from each dojo will want to get to Xiamen before February 18.
        </p>
      }
    />
  )
}
