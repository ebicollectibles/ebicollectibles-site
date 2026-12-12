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
const UPDATED = '2026-12-12T12:00:00.000Z'

/*
 * THE WHOLE COLLABORATION RANGE
 *
 * Every section, the lineup table, the photos, the at-a-glance numbers and the FAQ counts render from ITEMS.
 * To add a product later, add one entry to ITEMS and nothing else. A category with no items does not render,
 * and a `group` with no items does not render. Facts only from Starbucks China or Pokémon official material;
 * note the source in a comment on the entry. No prices anywhere (text, alt text, images).
 */
type Category = 'Drinkware' | 'Accessories' | 'Apparel' | 'Cards' | 'Food and drinks' | 'Other'
type Material = 'Titanium' | 'Stainless steel'
type Group = 'titanium' | 'pikachu' | 'kanto' | 'cup-buddies'

interface Item {
  id: string
  category: Category
  /** Optional sub-heading inside a category (drinkware only so far). */
  group?: Group
  zh: string
  en: string
  /** Capacity in ml, when Starbucks China lists one. */
  ml?: number
  /** Size or count for non-drinkware, shown in the table. */
  size?: string
  material?: Material
  pokemon: string[]
  /** Short list; the first one is shown in the lineup table. */
  features: string[]
  /** Extra pieces packed with it, listed in the buying checklist. */
  comesWith?: string
  /** How many designs this entry covers (counts toward the at-a-glance numbers). */
  designs?: number
  /** Official release date or wave, as Starbucks China states it. */
  release?: string
  /** One paragraph for the item's section. Chinese snippets are marked up automatically. */
  desc: string
  /** Starbucks China's own image. Items sharing a file show it once, after the last of them. */
  image?: { file: string; w: number; h: number; alt: string; caption: string; max?: number }
  /** How the item is named in the summary sentences, e.g. 'a magnetic desk calendar'. Falls back to the English name. */
  summary?: string
  /** Link instead of a full section (the cards have their own post). */
  link?: { to: '/blog/starbucks-china-pokemon-lenticular-cards'; label: string }
}

const KANTO = ['Bulbasaur', 'Charmander', 'Squirtle']

const ITEMS: Item[] = [
  // Starbucks China product poster "740ml醇钛吸管杯配洞洞造型底垫" (© 2026 Starbucks Coffee Company). Image: un-watermarked 1080x1350 copy of the poster, cropped below the taglines.
  {
    id: 'titanium-straw-cup',
    category: 'Drinkware',
    group: 'titanium',
    zh: '740ml醇钛吸管杯配洞洞造型底垫',
    en: '740 ml titanium straw cup',
    ml: 740,
    material: 'Titanium',
    pokemon: ['Pikachu', 'Eevee', ...KANTO],
    features: ['Champagne gold pure titanium body', 'Two-way lid for sipping or a straw', 'Yellow base with metal Kanto starter pins'],
    comesWith: 'the yellow base',
    release: 'December 1',
    desc: 'The largest piece (740ml醇钛吸管杯配洞洞造型底垫) has a champagne gold pure titanium body with a fine crystal texture, Pikachu and Eevee on the front and a yellow handle. Its lid works both ways, for sipping or with the straw, and it sits in a yellow base fitted with metal Bulbasaur, Charmander and Squirtle pins and a Poké Ball.',
    image: {
      file: 'merch-titanium-straw-cup-740ml-v1',
      w: 1080,
      h: 970,
      alt: 'Starbucks China Pokémon 740 ml champagne gold titanium straw cup with Pikachu and Eevee, a yellow handle and a yellow base with metal Bulbasaur, Charmander and Squirtle pins',
      caption: 'The 740 ml titanium straw cup in its yellow base. Image: Starbucks China.',
    },
  },
  // Starbucks China product poster "335ml小巧醇钛杯配钛金属挂饰". Image: un-watermarked 1080x1350 copy, cropped below the taglines.
  {
    id: 'titanium-cup',
    category: 'Drinkware',
    group: 'titanium',
    zh: '335ml小巧醇钛杯配钛金属挂饰',
    en: '335 ml small titanium cup',
    ml: 335,
    material: 'Titanium',
    pokemon: ['Pikachu'],
    features: ['All-titanium body with gold flecks', 'Pikachu in different poses all over', 'Titanium Pikachu charm, bag charm or bracelet'],
    comesWith: 'the titanium Pikachu charm',
    release: 'December 1',
    desc: 'A compact titanium cup (335ml小巧醇钛杯配钛金属挂饰) with gold flecks through its all-titanium body and Pikachu in different poses all over it. It comes with a titanium Pikachu charm that works as a bag charm or a bracelet.',
    image: {
      file: 'merch-titanium-cup-335ml-v1',
      w: 1080,
      h: 972,
      alt: 'Starbucks China Pokémon 335 ml gold-flecked titanium cup covered in small Pikachu, with its gold titanium Pikachu charm',
      caption: 'The 335 ml titanium cup and its Pikachu charm. Image: Starbucks China.',
    },
  },
  // Starbucks China product poster "400ml皮卡丘造型马克杯配磁吸发光装饰杯盖".
  {
    id: 'light-up-mug',
    category: 'Drinkware',
    group: 'pikachu',
    zh: '400ml皮卡丘造型马克杯配磁吸发光装饰杯盖',
    en: '400 ml Pikachu light-up mug',
    ml: 400,
    pokemon: ['Pikachu'],
    features: ['Magnetic lightning bolt on the lid that lights up', 'Raised half-3D Pikachu', 'Star-shaped handle'],
    comesWith: 'the cloud lid and its lightning bolt',
    release: 'December 1',
    desc: 'A yellow mug (400ml皮卡丘造型马克杯配磁吸发光装饰杯盖) with a raised, half-3D Pikachu and a star-shaped handle. The white cloud lid carries a magnetic lightning bolt that lights up.',
  },
  // Starbucks China product poster "370ml奶瓶造型不锈钢保温杯配挂件" (owner's copy, shown).
  {
    id: 'milk-bottle',
    category: 'Drinkware',
    group: 'pikachu',
    zh: '370ml奶瓶造型不锈钢保温杯配挂件',
    en: '370 ml milk-bottle tumbler',
    ml: 370,
    material: 'Stainless steel',
    pokemon: ['Pikachu', 'Eevee', ...KANTO],
    features: ['Five Pikachu poses all the way round in fine gold line', 'Metal star charm with a Pikachu piece that turns', '316 stainless steel liner'],
    comesWith: 'the metal star charm',
    release: 'December 1',
    desc: 'A stainless steel tumbler (370ml奶瓶造型不锈钢保温杯配挂件) in a new small milk-bottle shape, with a cheese yellow body and five Pikachu poses running 360 degrees around it in fine gold line. It comes with a metal star charm that brings together Pikachu, Eevee, Bulbasaur, Charmander and Squirtle, and the Pikachu piece on the charm turns by hand. Inside is a 316 stainless steel liner.',
    image: {
      file: 'merch-pikachu-milk-bottle-370ml-v1',
      w: 1206,
      h: 1542,
      alt: 'Starbucks China Pokémon 370 ml milk-bottle stainless steel tumbler in cheese yellow with Pikachu, and its metal star charm with Pikachu, Eevee, Bulbasaur, Charmander and Squirtle',
      caption: 'The 370 ml milk-bottle tumbler and its star charm. Image: Starbucks China.',
    },
  },
  // Starbucks China product poster "300ml芝星萌友小巧不锈钢保温杯". Image: un-watermarked 1080x1350 copy of the poster.
  {
    id: 'mini-tumbler',
    category: 'Drinkware',
    group: 'pikachu',
    zh: '300ml芝星萌友小巧不锈钢保温杯',
    en: '300 ml Pikachu mini tumbler',
    ml: 300,
    material: 'Stainless steel',
    pokemon: ['Pikachu'],
    features: ['Lightning-tail topper that swings side to side', 'Cheese yellow body', '316 stainless steel liner'],
    release: 'December 1',
    desc: 'The smallest piece (300ml芝星萌友小巧不锈钢保温杯), a new compact shape in cheese yellow stainless steel with Pikachu on the body, a lightning-tail topper on the lid that swings from side to side, and a carry loop. It has a 316 stainless steel liner for hot drinks on the go.',
    image: {
      file: 'merch-pikachu-mini-tumbler-300ml-v1',
      w: 1080,
      h: 1350,
      alt: 'Starbucks China Pokémon 300 ml cheese yellow mini tumbler with Pikachu on the body, a lightning-tail topper on the lid and a carry loop',
      caption: 'The 300 ml mini tumbler with its lightning-tail topper. Image: Starbucks China.',
    },
  },
  // Starbucks China product poster "405ml芝星萌友马克杯配杯垫" (owner's copy, shown).
  {
    id: 'mug-coaster',
    category: 'Drinkware',
    group: 'kanto',
    zh: '405ml芝星萌友马克杯配杯垫',
    en: '405 ml mug with Poké Ball coaster',
    ml: 405,
    pokemon: ['Pikachu', 'Charmander', 'Bulbasaur'],
    features: ['Hidden Pikachu at the bottom of the inside wall, seen as you drink', 'Non-slip Poké Ball coaster', 'Green inside'],
    comesWith: 'the Poké Ball coaster',
    release: 'December 1',
    desc: 'A white mug (405ml芝星萌友马克杯配杯垫) with a green inside, showing Charmander, Bulbasaur and Pikachu. A hidden Pikachu sits at the bottom of the inside wall and comes into view as you drink. It comes with a Poké Ball coaster with a non-slip design that holds the base and stops the mug sliding on the table.',
    image: {
      file: 'merch-kanto-mug-coaster-405ml-v1',
      w: 1206,
      h: 1580,
      alt: 'Starbucks China Pokémon 405 ml mug with Charmander, Bulbasaur and Pikachu on a red and white Poké Ball coaster, with the hidden Pikachu inside the mug shown in a close-up',
      caption: 'The 405 ml mug on its Poké Ball coaster, with the hidden Pikachu in the close-up. Image: Starbucks China.',
    },
  },
  // Starbucks China product poster "470ml不锈钢保温杯配迷你杯型挂件". Image: un-watermarked 1080x1350 copy of the poster.
  {
    id: 'twin-bottle',
    category: 'Drinkware',
    group: 'kanto',
    zh: '470ml不锈钢保温杯配迷你杯型挂件',
    en: '470 ml bottle with mini bottle',
    ml: 470,
    material: 'Stainless steel',
    pokemon: KANTO,
    features: ['Matching mini bottle charm that seals for small things', 'Rope strap with detachable metal Kanto starter tags', '316 stainless steel liners in both'],
    comesWith: 'the mini bottle and the rope strap',
    release: 'December 1',
    desc: 'A white stainless steel bottle (470ml不锈钢保温杯配迷你杯型挂件) in a new rounded milk-bottle shape, with Squirtle, Charmander and Bulbasaur over a star in 3D gold outline. A matching mini bottle clips on as a charm and seals to hold small things; both have 316 stainless steel liners. The soft rope strap carries the bottle or a phone and has detachable metal Charmander, Bulbasaur and Squirtle tags.',
    image: {
      file: 'merch-kanto-bottle-470ml-v1',
      w: 1080,
      h: 1350,
      alt: 'Starbucks China Pokémon 470 ml white stainless steel bottle with Squirtle, Charmander and Bulbasaur, its matching mini bottle and the rope strap with metal Kanto starter tags',
      caption: 'The 470 ml bottle, its mini bottle and the rope strap. Image: Starbucks China.',
    },
  },
  // Starbucks China product poster "620ml不锈钢吸管杯配多面毛绒小包". Image: un-watermarked 1080x1350 copy of the poster.
  {
    id: 'straw-cup-pouch',
    category: 'Drinkware',
    group: 'kanto',
    zh: '620ml不锈钢吸管杯配多面毛绒小包',
    en: '620 ml straw cup with plush pouch',
    ml: 620,
    material: 'Stainless steel',
    pokemon: KANTO,
    features: ['Plush pouch that flips between Charmander, Squirtle and Bulbasaur', 'Poké Ball straw cap tied to the lid', 'Three-colour body'],
    comesWith: 'the plush pouch',
    release: 'December 1',
    desc: 'A three-colour stainless steel straw cup (620ml不锈钢吸管杯配多面毛绒小包) with Charmander, Squirtle and Bulbasaur in gold outline and a Poké Ball straw cap tied to the lid so it does not get lost. The plush pouch flips between three faces, Charmander, Squirtle and Bulbasaur, and has an inner divider and a strap for carrying.',
    image: {
      file: 'merch-kanto-straw-cup-pouch-620ml-v1',
      w: 1080,
      h: 1350,
      alt: 'Starbucks China Pokémon 620 ml three-colour stainless steel straw cup with Charmander, Squirtle and Bulbasaur and a Poké Ball straw cap, in front of the plush pouch showing Charmander',
      caption: 'The 620 ml straw cup and its plush pouch. Image: Starbucks China.',
    },
  },
  // Starbucks China product poster "510ml芝星萌友不锈钢桌面杯配发光镜挂饰".
  {
    id: 'desk-tumbler',
    category: 'Drinkware',
    group: 'kanto',
    zh: '510ml芝星萌友不锈钢桌面杯配发光镜挂饰',
    en: '510 ml desk tumbler with mirror charm',
    ml: 510,
    material: 'Stainless steel',
    pokemon: ['Pikachu', 'Eevee', ...KANTO],
    features: ['USB-C rechargeable light-up mirror charm', 'Hold a magnetic charm near the mirror and Eevee appears', 'Hidden PIKAPIKA on the back'],
    comesWith: 'the mirror charm',
    release: 'December 1',
    desc: 'A white stainless steel tumbler (510ml芝星萌友不锈钢桌面杯配发光镜挂饰) in Starbucks’ classic desk cup shape with a 316 stainless steel liner, showing Pikachu, Eevee, Squirtle, Bulbasaur and Charmander in gold outline, with a hidden PIKAPIKA on the back. It comes with a USB-C rechargeable light-up mirror that clips onto a bag, plus magnetic Poké Ball and holiday red cup charms: hold a charm near the right spot and Eevee appears in the mirror.',
  },
  // Cup Buddies (杯杯好朋友): Starbucks China's group image "杯杯好朋友 宝可梦联名款星杯上新" (owner's copy, shown).
  // The image lists no capacities, materials or date, so none are given.
  {
    id: 'snorlax-bottle',
    category: 'Drinkware',
    group: 'cup-buddies',
    zh: '杯杯好朋友',
    en: 'Snorlax bottle',
    pokemon: ['Snorlax'],
    features: ['Blue lid, rope shoulder strap'],
    desc: 'A white bottle with a blue lid, Snorlax on the front and a blue and white rope strap.',
    image: CUP_BUDDIES_IMAGE(),
  },
  {
    id: 'eevee-pikachu-tumbler',
    category: 'Drinkware',
    group: 'cup-buddies',
    zh: '杯杯好朋友',
    en: 'Eevee and Pikachu straw tumbler',
    pokemon: ['Eevee', 'Pikachu'],
    features: ['Straw lid, sleeve with Eevee and Pikachu patches'],
    desc: 'A cream tumbler with a brown lid and straw, and a brown sleeve with Eevee and Pikachu patches.',
    image: CUP_BUDDIES_IMAGE(),
  },
  {
    id: 'psyduck-slowpoke-tumbler',
    category: 'Drinkware',
    group: 'cup-buddies',
    zh: '杯杯好朋友',
    en: 'Psyduck and Slowpoke tumbler',
    pokemon: ['Psyduck', 'Slowpoke'],
    features: ['Handle, pink strap with a Poké Ball charm'],
    comesWith: 'the Poké Ball charm',
    desc: 'A cream tumbler with a pink flip lid and a handle, Psyduck and Slowpoke on the body, and a pink strap with a Poké Ball charm.',
    image: CUP_BUDDIES_IMAGE(),
  },
  {
    id: 'kanto-starters-mug',
    category: 'Drinkware',
    group: 'cup-buddies',
    zh: '杯杯好朋友',
    en: 'Kanto starters mug',
    pokemon: KANTO,
    features: ['Raised Pokémon faces, round yellow handle'],
    desc: 'A mug with raised Charmander, Bulbasaur and Squirtle faces and a round yellow handle.',
    image: CUP_BUDDIES_IMAGE(),
  },

  // Starbucks China Weibo post of December 3, 2026 (images 2304x3072).
  {
    id: 'card-holders',
    summary: 'plush card holders',
    category: 'Accessories',
    zh: '联名卡套',
    en: 'Plush card holders',
    size: '3 designs',
    designs: 3,
    pokemon: ['Pikachu', 'Psyduck', 'Slowpoke'],
    features: ['Coffee mug shape with a Pokémon climbing out, on a lanyard'],
    release: 'In the member gift pack, with a gift card',
    desc: 'Three card holders (联名卡套) shaped like white coffee mugs, with Pikachu, Psyduck or Slowpoke climbing out of the top, each on its own coloured lanyard. They come in Starbucks China’s Pokémon member gift pack (冒险挚友会员星礼包), with a matching Starbucks gift card.',
    image: {
      file: 'merch-plush-card-holders-v1',
      w: 900,
      h: 1200,
      max: 480,
      alt: 'The three Starbucks China Pokémon plush card holders, shaped like coffee mugs with Pikachu, Psyduck and Slowpoke, held up outside a Starbucks store',
      caption: 'The Pikachu, Psyduck and Slowpoke card holders. Image: Starbucks China.',
    },
  },
  // Starbucks China Weibo post of December 3, 2026, and the gift pack poster ("12月1日 星巴克门店上市").
  {
    id: 'fridge-magnets',
    summary: 'spinning fridge magnets',
    category: 'Accessories',
    zh: '可旋转冰箱贴',
    en: 'Spinning fridge magnets',
    size: '2 designs',
    designs: 2,
    pokemon: ['Pikachu', ...KANTO],
    features: ['Poké Ball in the middle that spins'],
    release: 'December 1, in a gift pack with a gift card',
    desc: 'Two magnets with a Poké Ball that spins: the Halo Spin design (光环旋转款), with Pikachu in several poses around the ball, and the Celebration Moment design (欢聚时刻款), with Pikachu, Bulbasaur, Charmander and Squirtle. Each comes in a Pokémon gift pack with a Starbucks gift card, in stores from December 1.',
    image: {
      file: 'merch-fridge-magnets-v1',
      w: 900,
      h: 1200,
      max: 480,
      alt: 'The two Starbucks China Pokémon spinning fridge magnets on a white fridge: a Poké Ball ringed by Pikachu, and a Poké Ball with Pikachu, Bulbasaur, Charmander and Squirtle',
      caption: 'The Halo Spin and Celebration Moment magnets. Image: Starbucks China.',
    },
  },
  // Starbucks China calendar poster "宝可梦联名磁吸日历" (from December 8).
  {
    id: 'desk-calendar',
    summary: 'a magnetic desk calendar',
    category: 'Accessories',
    zh: '宝可梦联名磁吸日历',
    en: 'Magnetic desk calendar',
    pokemon: ['Squirtle', 'Charmander', 'Bulbasaur', 'Eevee', 'Meowth', 'Pikachu'],
    features: ['House-shaped, with reusable magnetic date pieces'],
    release: 'December 8, in a combo with a large cheese series drink',
    desc: 'A house-shaped calendar (宝可梦联名磁吸日历) with Squirtle, Charmander, Bulbasaur and Eevee at the windows and Meowth and Pikachu at the door, and magnetic date pieces that can be used again each year. From December 8 it comes in a combo with a large drink from the cheese series, in store and through Starbucks China’s order-ahead and delivery services.',
  },

  // Starbucks China hoodie images.
  {
    id: 'hoodies',
    summary: 'two Pikachu zip hoodies',
    category: 'Apparel',
    zh: '宝可梦联名连帽卫衣',
    en: 'Pikachu zip hoodies',
    size: '2 colours',
    designs: 2,
    pokemon: ['Pikachu'],
    features: ['Yellow or black, with Pikachu'],
    desc: 'A yellow and a black zip hoodie, both with Pikachu.',
  },

  // Live sibling post has the full card list; only a short link section here.
  {
    id: 'lenticular-cards',
    category: 'Cards',
    zh: '宝可梦光栅卡',
    en: 'Lenticular cards',
    size: '11 designs',
    designs: 11,
    pokemon: ['Pikachu', 'Gengar', 'Mew', 'Eevee', 'Psyduck', 'Charmander', 'Jigglypuff', 'Primarina', 'Meowth', 'Ditto', 'Mimikyu'],
    features: ['Given with designated combos while 110,000 blind boxes last'],
    release: 'December 1, while stocks last',
    desc: 'The collaboration’s collectible giveaway is a set of 11 Pokémon lenticular cards, including Pikachu, Gengar, Mew, Eevee and Psyduck, handed out with designated combos from December 1 while 110,000 blind boxes last. Every design, the two sets and how the packs work are in our post',
    link: { to: '/blog/starbucks-china-pokemon-lenticular-cards', label: 'Pokémon and Starbucks China give away 11 lenticular cards' },
  },

  // Starbucks China cup sleeve poster "宝可梦联名杯套" (14 designs, large hot 芝士醇拿铁).
  {
    id: 'cup-sleeves',
    summary: 'Pokémon paper cups with 14 Poké Ball sleeve designs',
    category: 'Food and drinks',
    zh: '宝可梦联名杯套',
    en: 'Pokémon paper cups and Poké Ball sleeves',
    size: '14 sleeve designs',
    designs: 14,
    pokemon: ['Pikachu', 'Eevee', 'Mew', ...KANTO],
    features: ['Poké Ball sleeve opens to one of 14 designs at random'],
    release: 'With a large hot cheese latte series drink',
    desc: 'Drinks come in yellow Pokémon paper cups, and a large hot drink from the cheese latte series (芝士醇拿铁) comes with a Poké Ball sleeve that opens to show one of 14 designs at random, including Pikachu, Eevee, Mew and the Kanto starters.',
  },
]

// The Cup Buddies share one Starbucks China image; it renders once, after the last of them.
function CUP_BUDDIES_IMAGE(): Item['image'] {
  return {
    file: 'merch-cup-buddies-lineup-v1',
    w: 1206,
    h: 1177,
    max: 640,
    alt: 'Starbucks China Pokémon Cup Buddies lineup: Snorlax bottle with rope strap, Eevee and Pikachu straw tumbler, Psyduck and Slowpoke tumbler with a Poké Ball charm, and a mug with Charmander, Bulbasaur and Squirtle',
    caption: 'The Cup Buddies group (杯杯好朋友). Image: Starbucks China.',
  }
}

// Section headings and order. Only categories and groups that have items render.
const CATEGORIES: { cat: Category; id: string; heading: string }[] = [
  { cat: 'Drinkware', id: 'drinkware', heading: 'Drinkware' },
  { cat: 'Accessories', id: 'more-merch', heading: 'Card holders, magnets and calendar' },
  { cat: 'Apparel', id: 'apparel', heading: 'Hoodies' },
  { cat: 'Food and drinks', id: 'food-drinks', heading: 'Pokémon cups and sleeves with drinks' },
  { cat: 'Other', id: 'other', heading: 'More from the collaboration' },
  { cat: 'Cards', id: 'cards', heading: 'The lenticular card giveaway' },
]
const GROUPS: Record<Group, { heading: string; intro?: string }> = {
  titanium: { heading: 'The titanium cups' },
  pikachu: { heading: 'The Pikachu pieces' },
  kanto: { heading: 'The Kanto starters and friends' },
  'cup-buddies': {
    heading: 'The Cup Buddies: Snorlax, Eevee, Psyduck and Slowpoke',
    intro:
      'Starbucks China’s newer group of Pokémon cups goes out under the name 杯杯好朋友 宝可梦联名款星杯上新 (“cup buddies: new Pokémon collaboration cups”) and brings in Pokémon the earlier pieces left out. Starbucks China’s image for this group does not list capacities.',
  },
}

// ---- Numbers worked out from ITEMS ----
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty']
const word = (n: number) => WORDS[n] ?? String(n)
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
/** English name without the leading capacity: '740 ml titanium straw cup' -> 'Titanium straw cup'. */
const bare = (it: Item) => cap(it.en.replace(/^\d+ ml /, ''))
const lowerBare = (it: Item) => it.en.replace(/^\d+ ml /, '')
const withArticle = (s: string) => `${/^[AEIOU]/i.test(s) ? 'an' : 'a'} ${s}`

const byCat = (c: Category) => ITEMS.filter((i) => i.category === c)
const DRINKWARE = byCat('Drinkware')
const SIZED = DRINKWARE.filter((i) => i.ml).sort((a, b) => a.ml! - b.ml!)
const ML_MIN = SIZED[0]?.ml ?? 0
const ML_MAX = SIZED[SIZED.length - 1]?.ml ?? 0
const TITANIUM = DRINKWARE.filter((i) => i.material === 'Titanium')
const STEEL = DRINKWARE.filter((i) => i.material === 'Stainless steel').sort((a, b) => (a.ml ?? 0) - (b.ml ?? 0))
const designsOf = (id: string) => ITEMS.find((i) => i.id === id)?.designs ?? 0
const CARD_COUNT = byCat('Cards').reduce((n, i) => n + (i.designs ?? 0), 0)
const SLEEVE_COUNT = designsOf('cup-sleeves')
const uniq = (xs: string[]) => [...new Set(xs)]
const MERCH_POKEMON = uniq(ITEMS.filter((i) => i.category !== 'Cards').flatMap((i) => i.pokemon))
const CARD_ONLY_POKEMON = uniq(byCat('Cards').flatMap((i) => i.pokemon)).filter((p) => !MERCH_POKEMON.includes(p))

const GLANCE = [
  { num: String(DRINKWARE.length), label: 'Cups, tumblers and mugs' },
  { num: `${ML_MIN} to ${ML_MAX}`, label: 'Millilitres, smallest to largest' },
  { num: String(TITANIUM.length), label: 'Titanium cups' },
  ...(SLEEVE_COUNT ? [{ num: String(SLEEVE_COUNT), label: 'Cup sleeve designs' }] : []),
  ...(CARD_COUNT ? [{ num: String(CARD_COUNT), label: 'Lenticular cards, given away' }] : []),
].filter((g) => g.num !== '0')

// Categories other than drinkware and cards, named for the summary lines.
const OTHER_MERCH = ITEMS.filter((i) => !['Drinkware', 'Cards'].includes(i.category)).map((i) => i.summary ?? i.en)

const IMG = (f: string) => `${SITE_URL}/assets/blog/starbucks-china/${f}.webp`

function Photo({ image }: { image: NonNullable<Item['image']> }) {
  return (
    <figure style={{ margin: '24px auto 28px', maxWidth: image.max ?? 560 }}>
      <img src={IMG(image.file)} alt={image.alt} loading="lazy" width={image.w} height={image.h} style={{ display: 'block', width: '100%', height: 'auto', borderRadius: 8 }} />
      <figcaption className="table-note" style={{ marginTop: 8, textAlign: 'center' }}>
        {zh(image.caption)}
      </figcaption>
    </figure>
  )
}

/** Renders a run of items: each item's heading and paragraph, and each image once, after the last item that uses it. */
function ItemRun({ items, asList }: { items: Item[]; asList?: boolean }) {
  const lastUse = new Map<string, string>()
  for (const it of items) if (it.image) lastUse.set(it.image.file, it.id)
  const photoAfter = (it: Item) => (it.image && lastUse.get(it.image.file) === it.id ? <Photo image={it.image} /> : null)
  if (asList) {
    const photos = items.filter((it) => it.image && lastUse.get(it.image.file) === it.id)
    return (
      <>
        <ul>
          {items.map((it) => (
            <li key={it.id} id={it.id}>
              <strong>{it.en}:</strong> {zh(it.desc.charAt(0).toLowerCase() + it.desc.slice(1))}
            </li>
          ))}
        </ul>
        {photos.map((it) => (
          <Photo key={it.image!.file} image={it.image!} />
        ))}
      </>
    )
  }
  return (
    <>
      {items.map((it) => (
        <div key={it.id}>
          <h3 id={it.id}>{it.en}</h3>
          <p>
            {zh(it.desc)}
            {it.link ? (
              <>
                {' '}
                <Link to={it.link.to}>{it.link.label}</Link>.
              </>
            ) : null}
          </p>
          {photoAfter(it)}
        </div>
      ))}
    </>
  )
}

function CategorySection({ cat, id, heading }: { cat: Category; id: string; heading: string }) {
  const items = byCat(cat)
  if (!items.length) return null
  // The cards have their own post: one short paragraph and a link, no sub-headings.
  if (cat === 'Cards') {
    return (
      <>
        <h2 id={id}>{heading}</h2>
        {items.map((it) => (
          <p key={it.id} id={it.id}>
            {zh(it.desc)}
            {it.link ? (
              <>
                {' '}
                <Link to={it.link.to}>{it.link.label}</Link>.
              </>
            ) : null}
          </p>
        ))}
      </>
    )
  }
  const ungrouped = items.filter((i) => !i.group)
  const groups = (Object.keys(GROUPS) as Group[]).filter((g) => items.some((i) => i.group === g))
  if (cat === 'Drinkware') {
    // Drinkware has one h2 per group, as the series layout does.
    return (
      <>
        {groups.map((g) => {
          const gi = items.filter((i) => i.group === g)
          const isList = g === 'cup-buddies'
          return (
            <section key={g} aria-labelledby={`grp-${g}`}>
              <h2 id={`grp-${g}`}>{GROUPS[g].heading}</h2>
              {GROUPS[g].intro ? <p>{zh(GROUPS[g].intro!)}</p> : null}
              <ItemRun items={gi} asList={isList} />
            </section>
          )
        })}
        {ungrouped.length ? (
          <>
            <h2 id={id}>More drinkware</h2>
            <ItemRun items={ungrouped} />
          </>
        ) : null}
      </>
    )
  }
  return (
    <>
      <h2 id={id}>{heading}</h2>
      <ItemRun items={items} />
    </>
  )
}

const TABLE_CATS = CATEGORIES.map((c) => c.cat).filter((c) => byCat(c).length)

const FAQ = [
  {
    q: 'What is in the Starbucks China Pokémon collaboration?',
    a: `${cap(word(DRINKWARE.length))} pieces of Pokémon drinkware (titanium and stainless steel tumblers, bottles and mugs), ${list([...OTHER_MERCH, ...(CARD_COUNT ? [`${CARD_COUNT} lenticular cards given away with designated combos`] : [])])}. It runs in mainland China from December 1, 2026.`,
  },
  {
    q: 'Which Pokémon are in the Starbucks China collaboration?',
    a: `Pikachu is on most of the range, with ${list(MERCH_POKEMON.filter((p) => p !== 'Pikachu'))} on the rest.${CARD_ONLY_POKEMON.length ? ` The lenticular cards add ${list(CARD_ONLY_POKEMON)}.` : ''}`,
  },
  {
    q: 'What sizes are the Starbucks China Pokémon tumblers?',
    a: `From ${ML_MIN} ml (the ${SIZED[0] ? lowerBare(SIZED[0]) : ''}) to ${ML_MAX} ml (the ${SIZED.length ? lowerBare(SIZED[SIZED.length - 1]) : ''}). In between are the ${list(SIZED.slice(1, -1).map((i) => i.en))}.`,
  },
  {
    q: 'Which Starbucks Pokémon cups are titanium?',
    a: `${cap(word(TITANIUM.length))}: ${list(TITANIUM.map((i) => `the ${i.en}`))}. The ${list(STEEL.map((i) => `${i.ml} ml`))} pieces are stainless steel, and Starbucks China lists 316 stainless steel liners for the ${list(STEEL.filter((i) => i.features.some((f) => f.includes('316')) || i.desc.includes('316')).map((i) => `${i.ml} ml`))}.`,
  },
  {
    q: 'Does the Starbucks Pikachu mug light up?',
    a: 'Yes. The 400 ml Pikachu mug has a white cloud lid topped with a magnetic lightning bolt that lights up. The mug itself has a raised Pikachu and a star-shaped handle.',
  },
  {
    q: 'Which Starbucks Pokémon mug has a hidden Pikachu?',
    a: 'The 405 ml mug with the Poké Ball coaster. A Pikachu sits at the bottom of the inside wall and comes into view as you drink. The 510 ml desk tumbler also hides a PIKAPIKA on the back, and its mirror charm shows Eevee.',
  },
  {
    q: 'How do you get the Starbucks Pokémon cup sleeves?',
    a: `Starbucks China gives a Pokémon paper cup and sleeve with any large hot drink from its cheese latte series (芝士醇拿铁). The sleeve is a Poké Ball that opens to show one of ${SLEEVE_COUNT} designs at random, including Pikachu, Eevee, Mew and the Kanto starters.`,
  },
  {
    q: 'Are the Starbucks Pokémon lenticular cards part of the same collaboration?',
    a: `Yes. Starbucks China gives ${CARD_COUNT} Pokémon lenticular cards with designated combos while 110,000 blind boxes last, including Pikachu, Gengar, Mew, Eevee and Psyduck. Our Starbucks China lenticular cards post has every design.`,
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
  const cupBuddies = DRINKWARE.filter((i) => i.group === 'cup-buddies')
  const extras = DRINKWARE.filter((i) => i.comesWith && i.ml)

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
          <strong>CHINA, December 12, 2026:</strong> The Starbucks China and Pokémon collaboration (<Zh>星巴克 x 宝可梦</Zh>), which launched
          across mainland China on December 1, now runs to {DRINKWARE.length} pieces of Pokémon drinkware: titanium cups, stainless steel
          tumblers and bottles, and mugs from {ML_MIN} to {ML_MAX} ml. Pikachu is on most of them, with Eevee, Snorlax, Psyduck, Slowpoke and
          the Kanto starters on the rest.
          {cupBuddies.length ? (
            <>
              {' '}
              The newest group, which Starbucks China calls <Zh>杯杯好朋友</Zh> (roughly &ldquo;cup buddies&rdquo;), adds{' '}
              {list(cupBuddies.map((i) => withArticle(i.en)))}.
            </>
          ) : null}
        </p>
        <p>
          Beyond the cups, the collaboration brings {CARD_COUNT ? OTHER_MERCH.join(', ') : list(OTHER_MERCH)}
          {CARD_COUNT ? (
            <>
              , and <Link to="/blog/starbucks-china-pokemon-lenticular-cards">{CARD_COUNT} lenticular cards given away with designated combos</Link>
            </>
          ) : null}
          . Starbucks has announced none of it for any country outside mainland China.
        </p>

        <ul className="stat-row gold-glance" aria-label="The Starbucks China Pokémon collaboration at a glance">
          {GLANCE.map((g) => (
            <li key={g.label} className="stat">
              <div className="stat-num">{g.num}</div>
              <div className="stat-label">{g.label}</div>
            </li>
          ))}
        </ul>

        <h2 id="lineup">The full lineup</h2>
        <p>
          Every piece in the collaboration, with the capacity or number of designs and the Pokémon Starbucks China lists for each. Tap a
          name to jump to its details.
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-lineup" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-lineup" className="sr-only">
              Starbucks China Pokémon collaboration: size, Pokémon and main feature of each piece
            </caption>
            <thead>
              <tr>
                <th scope="col">Item</th>
                <th scope="col">Size</th>
                <th scope="col">Pokémon</th>
                <th scope="col">Feature</th>
              </tr>
            </thead>
            {TABLE_CATS.map((c) => (
              <tbody key={c}>
                <tr>
                  <th scope="colgroup" colSpan={4}>
                    {c}
                  </th>
                </tr>
                {byCat(c).map((r) => (
                  <tr key={r.id}>
                    <th scope="row">
                      <a href={`#${r.id}`}>{bare(r)}</a>
                    </th>
                    <td>{r.ml ? `${r.ml} ml` : (r.size ?? 'Not listed')}</td>
                    <td>{r.pokemon.length > 6 ? `${r.pokemon.slice(0, 5).join(', ')} and more` : list(r.pokemon)}</td>
                    <td>{r.features[0]}</td>
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>

        {CATEGORIES.map((c) => (
          <CategorySection key={c.cat} {...c} />
        ))}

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
          shows the extras that come with each piece: {list(extras.map((i) => `${i.comesWith} with the ${i.en.replace(/ with .*/, '')}`))}.
          The gift card packs and the cup sleeves are given with purchases in China rather than sold on their own.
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
