import { Zh, zh } from '~/components/blog/Zh'
import { BlogEmailSignup } from '~/components/blog/BlogEmailSignup'
import { createFileRoute, Link } from '@tanstack/react-router'
import blogCssUrl from '~/styles/blog.css?url'
import { BLOG_POSTS, BLOG_SITE_URL, blogSeoDescription, blogSeoTitle, blogShareImage } from '~/data/blog-posts'
import { BlogPostLayout } from '~/components/blog/BlogPostLayout'
import { getBlogPostStatus } from '~/server/blog-status'
import { safeJsonLd } from '~/lib/gem-sets/head'
import { SITE_URL } from '~/lib/gem-sets/constants'

const post = BLOG_POSTS.find((p) => p.slug === 'starbucks-china-pokemon-collaboration-merch')!

// Content last updated.
const UPDATED = '2026-12-11T12:00:00.000Z'

const GLANCE = [
  { num: '13', label: 'Cups, tumblers and mugs' },
  { num: '300 to 740', label: 'Millilitres, smallest to largest' },
  { num: '2', label: 'Titanium cups' },
  { num: '14', label: 'Cup sleeve designs' },
  { num: '11', label: 'Lenticular cards, given away' },
]

// Every drinkware piece. Capacities, materials and features are from Starbucks China's own
// product images; the Cup Buddies group (杯杯好朋友) is shown without capacities.
const LINEUP: { item: string; zh: string; ml: string; pokemon: string; feature: string; id: string }[] = [
  { item: 'Titanium straw cup', zh: '醇钛吸管杯', ml: '740 ml', pokemon: 'Pikachu, Eevee, Bulbasaur, Charmander, Squirtle', feature: 'Champagne gold titanium, two-way lid, base with metal Pokémon pins', id: 'titanium-straw-cup' },
  { item: 'Small titanium cup', zh: '小巧醇钛杯', ml: '335 ml', pokemon: 'Pikachu', feature: 'Gold-fleck titanium, star handle, titanium Pikachu charm', id: 'titanium-cup' },
  { item: 'Pikachu mini tumbler', zh: '芝星萌友小巧不锈钢保温杯', ml: '300 ml', pokemon: 'Pikachu', feature: 'Lightning-tail topper that swings, carry loop', id: 'mini-tumbler' },
  { item: 'Milk-bottle tumbler', zh: '奶瓶造型不锈钢保温杯', ml: '370 ml', pokemon: 'Pikachu (five poses); charm adds Eevee and the Kanto starters', feature: 'Metal star charm with a Pikachu piece that spins', id: 'milk-bottle' },
  { item: 'Pikachu light-up mug', zh: '皮卡丘造型马克杯', ml: '400 ml', pokemon: 'Pikachu', feature: 'Raised Pikachu, star handle, cloud lid with a magnetic light-up bolt', id: 'light-up-mug' },
  { item: 'Mug with Poké Ball coaster', zh: '芝星萌友马克杯配杯垫', ml: '405 ml', pokemon: 'Pikachu, Charmander, Bulbasaur', feature: 'Hidden Pikachu inside the base, non-slip Poké Ball coaster', id: 'mug-coaster' },
  { item: 'Bottle with mini bottle', zh: '不锈钢保温杯配迷你杯型挂件', ml: '470 ml', pokemon: 'Bulbasaur, Charmander, Squirtle', feature: 'Matching mini bottle charm, rope strap with metal Kanto starter tags', id: 'twin-bottle' },
  { item: 'Desk tumbler with mirror', zh: '芝星萌友不锈钢桌面杯', ml: '510 ml', pokemon: 'Pikachu, Eevee, Bulbasaur, Charmander, Squirtle', feature: 'Rechargeable USB-C light-up mirror charm, hidden Eevee', id: 'desk-tumbler' },
  { item: 'Straw cup with plush pouch', zh: '不锈钢吸管杯配多面毛绒小包', ml: '620 ml', pokemon: 'Bulbasaur, Charmander, Squirtle', feature: 'Poké Ball straw cap, plush pouch with three flip faces', id: 'straw-cup-pouch' },
  { item: 'Snorlax bottle', zh: '杯杯好朋友', ml: 'Not listed', pokemon: 'Snorlax', feature: 'Blue lid, rope shoulder strap', id: 'cup-buddies' },
  { item: 'Eevee and Pikachu straw tumbler', zh: '杯杯好朋友', ml: 'Not listed', pokemon: 'Eevee, Pikachu', feature: 'Straw lid, sleeve with Eevee and Pikachu patches', id: 'cup-buddies' },
  { item: 'Psyduck and Slowpoke tumbler', zh: '杯杯好朋友', ml: 'Not listed', pokemon: 'Psyduck, Slowpoke', feature: 'Handle, pink strap with a Poké Ball charm', id: 'cup-buddies' },
  { item: 'Kanto starters mug', zh: '杯杯好朋友', ml: 'Not listed', pokemon: 'Bulbasaur, Charmander, Squirtle', feature: 'Raised Pokémon faces, round yellow handle', id: 'cup-buddies' },
]

// Images are Starbucks China's own promotional images, shown at their native size.
const IMG = (f: string) => `${SITE_URL}/assets/blog/starbucks-china/${f}-v1.webp`

function Photo({ file, w, h, alt, caption, max = 560 }: { file: string; w: number; h: number; alt: string; caption: string; max?: number }) {
  return (
    <figure style={{ margin: '24px auto 28px', maxWidth: max }}>
      <img src={IMG(file)} alt={alt} loading="lazy" width={w} height={h} style={{ display: 'block', width: '100%', height: 'auto', borderRadius: 8 }} />
      <figcaption className="table-note" style={{ marginTop: 8, textAlign: 'center' }}>
        {caption}
      </figcaption>
    </figure>
  )
}

const FAQ = [
  {
    q: 'What is in the Starbucks China Pokémon collaboration?',
    a: 'Thirteen pieces of Pokémon drinkware (titanium and stainless steel tumblers, bottles and ceramic mugs), plush card holders, spinning fridge magnets, a magnetic desk calendar, zip hoodies, Pokémon paper cups with 14 Poké Ball sleeve designs, and 11 lenticular cards given away with designated combos. It runs in mainland China from December 1, 2026.',
  },
  {
    q: 'Which Pokémon are in the Starbucks China collaboration?',
    a: 'Pikachu leads the range, with Eevee, Snorlax, Psyduck, Slowpoke, Meowth and the Kanto starters Bulbasaur, Charmander and Squirtle. The lenticular cards add Gengar, Mew, Jigglypuff, Primarina, Ditto and Mimikyu.',
  },
  {
    q: 'What sizes are the Starbucks China Pokémon tumblers?',
    a: 'From 300 ml (the Pikachu mini tumbler) to 740 ml (the titanium straw cup). In between are the 335 ml titanium cup, 370 ml milk-bottle tumbler, 400 ml light-up mug, 405 ml mug with coaster, 470 ml bottle, 510 ml desk tumbler and 620 ml straw cup.',
  },
  {
    q: 'Which Starbucks Pokémon cups are titanium?',
    a: 'Two: the 740 ml straw cup, with a champagne gold titanium body, and the 335 ml small titanium cup, with gold flecks and a titanium Pikachu charm. The other tumblers and bottles are stainless steel with 316 stainless steel liners, and the mugs are ceramic.',
  },
  {
    q: 'Does the Starbucks Pikachu mug light up?',
    a: 'Yes. The 400 ml Pikachu mug has a white cloud lid topped with a magnetic lightning bolt that lights up. The mug itself has a raised Pikachu and a star-shaped handle.',
  },
  {
    q: 'How do you get the Starbucks Pokémon cup sleeves?',
    a: 'Starbucks China gives a Pokémon paper cup and sleeve with any large hot drink from its cheese latte series (芝士醇拿铁). The sleeve is a Poké Ball that opens to show one of 14 designs at random, including Pikachu, Eevee, Mew and the Kanto starters.',
  },
  {
    q: 'Are the Starbucks Pokémon lenticular cards part of the same collaboration?',
    a: 'Yes. Starbucks China gives 11 Pokémon lenticular cards with designated combos while 110,000 blind boxes last, including Pikachu, Gengar, Mew, Eevee and Psyduck. Our Starbucks China lenticular cards post has every design.',
  },
  {
    q: 'Can I buy the Starbucks China Pokémon cups in the US or UK?',
    a: 'Not from Starbucks. The range is sold in mainland China, and Starbucks has not announced it for any other country. Outside China it is bought second hand or through a buying agent in China.',
  },
  {
    q: 'Is this the same as the Starbucks Japan Pokémon collaboration?',
    a: 'No. Starbucks Japan ran a different Pokémon range from September 30, 2026, with 41 items and a Pikachu Honey Cream Latte. The Starbucks China tumblers, mugs, card holders and lenticular cards are only from Starbucks China.',
  },
  {
    q: 'Does EBI Collectibles sell the Starbucks China Pokémon range?',
    a: 'We sell the Starbucks China Pokémon lenticular cards: sealed in-store packs, every single card and the sealed delivery set, alongside Simplified Chinese Pokémon TCG and official Pokémon China merchandise.',
  },
]

export const Route = createFileRoute('/blog/starbucks-china-pokemon-collaboration-merch')({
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
      { property: 'article:modified_time', content: UPDATED.slice(0, 10) },
      { property: 'og:type', content: 'article' },
      { property: 'og:url', content: `${BLOG_SITE_URL}${post.path}` },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    links: [
      { rel: 'stylesheet', href: blogCssUrl },
      { rel: 'canonical', href: `${BLOG_SITE_URL}${post.path}` },
    ],
  }),
  component: StarbucksCollaborationMerchPost,
})

function StarbucksCollaborationMerchPost() {
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: UPDATED.slice(0, 10),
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
        updated={UPDATED}
        wide
        post={post}
        lede="Pokémon and Starbucks China bring Pokémon cups, tumblers and mugs to mainland China, starring Pikachu, Snorlax, Eevee, Psyduck, Slowpoke and the Kanto starters Bulbasaur, Charmander and Squirtle. The range sells in mainland China only, alongside plush card holders, magnets and a free lenticular card giveaway."
        cta={{
          heading: 'Get the Starbucks China Pokémon cards',
          body: 'The collaboration’s lenticular cards are a China-only giveaway. We sell sealed packs, every single card and the sealed delivery set.',
          links: [
            { to: '/products/$id', params: { id: 'pokemon-chinese-starbucks-lenticular-cards' }, label: 'Shop the Starbucks cards' },
            { to: '/products/$id', params: { id: 'pokemon-chinese-30th-celebration-booster-box' }, label: 'Shop 30th Celebration', variant: 'ghost' },
          ],
        }}
      >
        <p>
          <strong>CHINA, December 11, 2026:</strong> The Starbucks China and Pokémon collaboration (<Zh>星巴克 x 宝可梦</Zh>), which launched
          across mainland China on December 1, now runs to 13 pieces of Pokémon drinkware: titanium cups, stainless steel tumblers and
          bottles, and ceramic mugs from 300 to 740 ml. Pikachu leads the range, with Eevee, Snorlax, Psyduck, Slowpoke and the Kanto
          starters on the rest. The newest group, which Starbucks China calls <Zh>杯杯好朋友</Zh> (roughly &ldquo;cup buddies&rdquo;), adds a
          Snorlax bottle, an Eevee and Pikachu straw tumbler, a Psyduck and Slowpoke tumbler and a Kanto starters mug.
        </p>
        <p>
          Beyond the cups, the collaboration brings plush card holders, spinning fridge magnets, a magnetic desk calendar, zip hoodies,
          Pokémon paper cups with 14 sleeve designs, and{' '}
          <Link to="/blog/starbucks-china-pokemon-lenticular-cards">11 lenticular cards given away with designated combos</Link>. Starbucks
          has announced none of it for any country outside mainland China.
        </p>

        <ul className="stat-row gold-glance" aria-label="The Starbucks China Pokémon collaboration at a glance">
          {GLANCE.map((g) => (
            <li key={g.label} className="stat">
              <div className="stat-num">{g.num}</div>
              <div className="stat-label">{g.label}</div>
            </li>
          ))}
        </ul>

        <h2 id="lineup">The full drinkware lineup</h2>
        <p>
          Every cup, tumbler, bottle and mug in the collaboration, with the capacity and Pokémon Starbucks China lists for each. The
          stainless steel pieces use 316 stainless steel liners.
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-lineup" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-lineup" className="sr-only">
              Starbucks China Pokémon drinkware: capacity, Pokémon and main feature of each piece
            </caption>
            <thead>
              <tr>
                <th scope="col">Item</th>
                <th scope="col">Capacity</th>
                <th scope="col">Pokémon</th>
                <th scope="col">Feature</th>
              </tr>
            </thead>
            <tbody>
              {LINEUP.map((r) => (
                <tr key={r.item}>
                  <th scope="row">
                    <a href={`#${r.id}`}>{r.item}</a>
                  </th>
                  <td>{r.ml}</td>
                  <td>{r.pokemon}</td>
                  <td>{r.feature}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 id="titanium">The titanium cups</h2>
        <h3 id="titanium-straw-cup">740 ml titanium straw cup</h3>
        <p>
          The largest piece (<Zh>740ml醇钛吸管杯配洞洞造型底垫</Zh>) has a champagne gold pure titanium body with Pikachu and Eevee on the
          front. Its lid works both ways, for sipping or with the straw, and it sits in a yellow base fitted with metal Bulbasaur, Charmander
          and Squirtle pins and a Poké Ball.
        </p>
        <h3 id="titanium-cup">335 ml small titanium cup</h3>
        <p>
          A compact titanium cup (<Zh>335ml小巧醇钛杯配钛金属挂饰</Zh>) with gold flecks through the body, Pikachu in different poses
          all over it and a star-shaped handle. It comes with a titanium Pikachu charm that works as a bag charm or a bracelet.
        </p>

        <h2 id="pikachu">The Pikachu pieces</h2>
        <h3 id="light-up-mug">400 ml Pikachu light-up mug</h3>
        <p>
          A yellow ceramic mug (<Zh>400ml皮卡丘造型马克杯配磁吸发光装饰杯盖</Zh>) with a raised, half-3D Pikachu and a star-shaped
          handle. The white cloud lid carries a magnetic lightning bolt that lights up.
        </p>
        <h3 id="milk-bottle">370 ml milk-bottle tumbler</h3>
        <p>
          A stainless steel tumbler (<Zh>370ml奶瓶造型不锈钢保温杯配挂件</Zh>) shaped like a small milk bottle, in cheese yellow, with
          five Pikachu poses running all the way around it in fine gold line. It comes with a metal star charm holding Pikachu, Eevee,
          Bulbasaur, Charmander and Squirtle, and the Pikachu piece on the charm turns by hand.
        </p>
        <Photo
          file="merch-pikachu-milk-bottle-370ml"
          w={1206}
          h={1542}
          alt="Starbucks China Pokémon 370 ml milk-bottle stainless steel tumbler in cheese yellow with Pikachu, and its metal star charm with Pikachu, Eevee, Bulbasaur, Charmander and Squirtle"
          caption="The 370 ml milk-bottle tumbler and its star charm. Image: Starbucks China."
        />
        <h3 id="mini-tumbler">300 ml Pikachu mini tumbler</h3>
        <p>
          The smallest piece (<Zh>300ml芝星萌友小巧不锈钢保温杯</Zh>), a cheese yellow stainless steel tumbler with Pikachu on the body,
          a lightning-tail topper on the lid that swings from side to side, and a brown carry loop.
        </p>

        <h2 id="kanto">The Kanto starters and friends</h2>
        <h3 id="mug-coaster">405 ml mug with Poké Ball coaster</h3>
        <p>
          A white ceramic mug (<Zh>405ml芝星萌友马克杯配杯垫</Zh>) with a green inside, showing Charmander, Bulbasaur and Pikachu. A hidden
          Pikachu sits at the bottom of the inside wall and comes into view as you drink, and the mug comes with a non-slip Poké Ball
          coaster.
        </p>
        <Photo
          file="merch-kanto-mug-coaster-405ml"
          w={1206}
          h={1580}
          alt="Starbucks China Pokémon 405 ml mug with Charmander, Bulbasaur and Pikachu on a red and white Poké Ball coaster, with the hidden Pikachu inside the mug shown in a close-up"
          caption="The 405 ml mug on its Poké Ball coaster, with the hidden Pikachu in the close-up. Image: Starbucks China."
        />
        <h3 id="twin-bottle">470 ml bottle with mini bottle</h3>
        <p>
          A white stainless steel bottle (<Zh>470ml不锈钢保温杯配迷你杯型挂件</Zh>) with Squirtle, Charmander and Bulbasaur in 3D gold
          outline over a star. A matching mini bottle clips on as a charm and seals to hold small things. The soft rope strap carries the
          bottle or a phone and has detachable metal Charmander, Bulbasaur and Squirtle tags.
        </p>
        <h3 id="straw-cup-pouch">620 ml straw cup with plush pouch</h3>
        <p>
          A three-colour stainless steel straw cup (<Zh>620ml不锈钢吸管杯配多面毛绒小包</Zh>) with Charmander, Squirtle and Bulbasaur in
          gold outline and a Poké Ball straw cap tied to the lid. The plush pouch flips between three faces, Charmander, Squirtle and
          Bulbasaur, and has an inner divider and a strap.
        </p>
        <h3 id="desk-tumbler">510 ml desk tumbler with mirror charm</h3>
        <p>
          A white stainless steel tumbler (<Zh>510ml芝星萌友不锈钢桌面杯配发光镜挂饰</Zh>) in Starbucks&rsquo; classic desk cup shape, with
          Pikachu, Eevee, Squirtle, Bulbasaur and Charmander in gold outline and a hidden PIKAPIKA on the back. It comes with a USB-C
          rechargeable light-up mirror charm and magnetic Poké Ball and red cup charms: hold a charm near the right spot and Eevee appears
          in the mirror.
        </p>

        <h2 id="cup-buddies">The Cup Buddies: Snorlax, Eevee, Psyduck and Slowpoke</h2>
        <p>
          Starbucks China&rsquo;s newer group of Pokémon cups goes out under the name <Zh>杯杯好朋友 宝可梦联名款星杯上新</Zh> (&ldquo;cup
          buddies: new Pokémon collaboration cups&rdquo;) and brings in Pokémon the earlier pieces left out:
        </p>
        <ul>
          <li>
            <strong>Snorlax bottle:</strong> a white bottle with a blue lid, Snorlax on the front and a blue and white rope strap.
          </li>
          <li>
            <strong>Eevee and Pikachu straw tumbler:</strong> a cream tumbler with a brown lid and straw, and a brown sleeve with Eevee
            and Pikachu patches.
          </li>
          <li>
            <strong>Psyduck and Slowpoke tumbler:</strong> a cream tumbler with a pink flip lid and a handle, Psyduck and Slowpoke on the
            body, and a pink strap with a Poké Ball charm.
          </li>
          <li>
            <strong>Kanto starters mug:</strong> a ceramic mug with raised Charmander, Bulbasaur and Squirtle faces and a round yellow
            handle.
          </li>
        </ul>
        <Photo
          file="merch-cup-buddies-lineup"
          w={1206}
          h={1177}
          max={640}
          alt="Starbucks China Pokémon Cup Buddies lineup: Snorlax bottle with rope strap, Eevee and Pikachu straw tumbler, Psyduck and Slowpoke tumbler with a Poké Ball charm, and a mug with Charmander, Bulbasaur and Squirtle"
          caption="The Cup Buddies group (杯杯好朋友). Image: Starbucks China."
        />
        <p>Starbucks China&rsquo;s image for this group does not list capacities, so they are left out of the table above.</p>

        <h2 id="more-merch">Card holders, magnets, calendar and hoodies</h2>
        <h3>Plush card holders</h3>
        <p>
          Three card holders (<Zh>联名卡套</Zh>) shaped like white coffee mugs, with Pikachu, Psyduck or Slowpoke climbing out of the top,
          each on its own coloured lanyard. They come in Starbucks China&rsquo;s Pokémon member gift pack (<Zh>冒险挚友会员星礼包</Zh>),
          with a matching Starbucks gift card.
        </p>
        <Photo
          file="merch-plush-card-holders"
          w={900}
          h={1200}
          max={480}
          alt="The three Starbucks China Pokémon plush card holders, shaped like coffee mugs with Pikachu, Psyduck and Slowpoke, held up outside a Starbucks store"
          caption="The Pikachu, Psyduck and Slowpoke card holders. Image: Starbucks China."
        />
        <h3>Spinning fridge magnets</h3>
        <p>
          Two magnets with a Poké Ball that spins: the Halo Spin design (<Zh>光环旋转款</Zh>), with Pikachu in several poses around the
          ball, and the Celebration Moment design (<Zh>欢聚时刻款</Zh>), with Pikachu, Bulbasaur, Charmander and Squirtle. Each comes in a
          Pokémon gift pack with a Starbucks gift card, in stores from December 1.
        </p>
        <Photo
          file="merch-fridge-magnets"
          w={900}
          h={1200}
          max={480}
          alt="The two Starbucks China Pokémon spinning fridge magnets on a white fridge: a Poké Ball ringed by Pikachu, and a Poké Ball with Pikachu, Bulbasaur, Charmander and Squirtle"
          caption="The Halo Spin and Celebration Moment magnets. Image: Starbucks China."
        />
        <h3>Magnetic desk calendar</h3>
        <p>
          A house-shaped calendar (<Zh>宝可梦联名磁吸日历</Zh>) with Squirtle, Charmander, Bulbasaur and Eevee at the windows and Meowth
          and Pikachu at the door, and magnetic date pieces that can be used again each year. From December 8 it comes in a combo with a
          large drink from the cheese series, in store and through Starbucks China&rsquo;s order-ahead and delivery services.
        </p>
        <h3>Hoodies, paper cups and bags</h3>
        <p>
          The range also has a yellow and a black zip hoodie, both with Pikachu. Drinks come in yellow Pokémon paper cups, and a large hot
          drink from the cheese latte series (<Zh>芝士醇拿铁</Zh>) comes with a Poké Ball sleeve that opens to show one of 14 designs at
          random, including Pikachu, Eevee, Mew and the Kanto starters. Delivery orders arrive in bags printed with Pikachu and Psyduck.
        </p>

        <h2 id="cards">The lenticular card giveaway</h2>
        <p>
          The collaboration&rsquo;s collectible giveaway is a set of 11 Pokémon lenticular cards, including Pikachu, Gengar, Mew, Eevee and
          Psyduck, handed out with designated combos from December 1 while 110,000 blind boxes last. Every design, the two sets and how
          the packs work are in our post{' '}
          <Link to="/blog/starbucks-china-pokemon-lenticular-cards">Pokémon and Starbucks China give away 11 lenticular cards</Link>.
        </p>

        <h2 id="japan">China&rsquo;s range and Japan&rsquo;s</h2>
        <p>
          Starbucks Japan ran its own Pokémon range from September 30, 2026, for Pokémon&rsquo;s 30th anniversary: 41 items and a Pikachu
          Honey Cream Latte. Starbucks China&rsquo;s range is a separate lineup. None of the cups, tumblers and mugs above are in
          Japan&rsquo;s range, and Starbucks has not announced the China range for any other country.
        </p>

        <h2 id="outside-china">Available outside China</h2>
        <p>
          Starbucks sells the collaboration in mainland China only, so outside China it is bought second hand or through a buying agent
          in China who orders the pieces and ships them on. When buying, check that the listing names the capacity in millilitres and
          shows the extras that come with each piece: the coaster with the 405 ml mug, the plush pouch with the 620 ml straw cup, the
          mirror charm with the 510 ml desk tumbler, the mini bottle with the 470 ml bottle, the base with the 740 ml titanium cup and the
          charms with the titanium cup and the milk-bottle tumbler. The gift card packs and the cup sleeves are given with purchases in
          China rather than sold on their own.
        </p>
        <p>
          For the lenticular cards, EBI Collectibles carries sealed in-store packs, every single card and the sealed delivery set on our{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-starbucks-lenticular-cards' }}>Starbucks China lenticular cards page</Link>.
        </p>

        <h2 id="news-signup">More Pokémon China news</h2>
        <p>Join our email list for more Pokémon China news like this.</p>
        <BlogEmailSignup
          heading="Get Pokémon China news by email"
          body="Leave your email to join the EBI Collectibles list."
          source="blog-starbucks-collaboration-merch"
          doneText="You're on the list."
        />

        <h2 id="at-ebi">Pokémon from China at EBI Collectibles</h2>
        <p>
          We sell the{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-starbucks-lenticular-cards' }}>
            Starbucks China Pokémon lenticular cards
          </Link>
          , plus official Simplified Chinese Pokémon TCG and Pokémon China merchandise. For more Pikachu from China, there is the{' '}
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
            <Link to="/blog/starbucks-china-pokemon-lenticular-cards">Pokémon and Starbucks China give away 11 lenticular cards</Link>
          </li>
          <li>
            <Link to="/blog/pokemon-30th-shanghai-gold-pikachu-cards-news">30 Pikachu cards made of real gold, on show in Shanghai</Link>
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
