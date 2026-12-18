import { BlogEmailSignup } from '~/components/blog/BlogEmailSignup'
import { CardZoom } from '~/components/blog/CardZoom'
import { Zh, zh } from '~/components/blog/Zh'
import { createFileRoute, Link } from '@tanstack/react-router'
import blogCssUrl from '~/styles/blog.css?url'
import { BLOG_POSTS, BLOG_SITE_URL, blogSeoDescription, blogSeoTitle, blogShareImage } from '~/data/blog-posts'
import { BlogPostLayout } from '~/components/blog/BlogPostLayout'
import { getBlogPostStatus } from '~/server/blog-status'
import { safeJsonLd } from '~/lib/gem-sets/head'
import { R2_IMAGE_HOST, SITE_URL } from '~/lib/gem-sets/constants'

const post = BLOG_POSTS.find((p) => p.slug === 'shinji-kanda-chinese-pokemon-cards')!

const r2 = (path: string) => `${R2_IMAGE_HOST}/Chinese/${path}`
/** 120px table thumbnails of official card images, for cards not in our set data. */
const thumb = (name: string) => `${SITE_URL}/assets/blog/shinji-kanda-thumb-${name}-v1.webp`
/** 330px official card images (the tap-to-enlarge view), for cards not in our set data. */
const zoom = (name: string) => `${SITE_URL}/assets/blog/shinji-kanda-zoom-${name}-v1.webp`

type Era = 'swsh' | 'sv'

interface KandaCard {
  era: Era
  /** The set or product, by the English name we use (Chinese subset names kept in Chinese) */
  set: string
  /** The Chinese product name, as Pokémon China writes it */
  zhSet: string
  /** Set code printed on the card */
  code: string
  /** Card number as printed */
  no: string
  en: string
  zh: string
  rarity: string
  /** Year the product was released in mainland China */
  year: number
  /** Other printings of the same card number in the same product */
  versions?: string
  note?: string
  /** Small card image for the table: our R2 set images, or a thumbnail of the official card image */
  img?: string
}

const SV3 = 'Standard, Poké Ball and Master Ball pattern'
const SW2 = 'Standard and random holo'

// Every Simplified Chinese Pokémon TCG card credited to Shinji Kanda, up to
// December 18, 2026. Built from Pokémon China's official card database
// (illustrator field, card number, rarity and product release date; data to
// the December 4, 2026 products), and every card checked against the
// "Illus. Shinji Kanda" credit printed on the official card image. One row per
// card number per product: the same card in several products (Collect 151's
// releases, both halves of Battle Party 共梦, the Eternal Birth Slowbro in the
// Dream Painting Water figure set) is one row, and holo, Poké Ball and Master
// Ball versions are listed under "versions" instead of as rows. Starter, deck,
// gift box and promo cards carry no rarity mark. 30th Celebration is grouped
// with Scarlet & Violet here.
// Do not describe the artwork: only official text and what is printed on the card.
const CARDS: KandaCard[] = [
  { era: 'swsh', set: 'Brave Stars: Charm', zhSet: '补充包 勇魅群星 魅', code: 'CS5aC', no: '072/127', en: 'Ariados', zh: '阿利多斯', rarity: 'Uncommon', year: 2024, versions: SW2, img: r2('Sword%20and%20Shield/cs5a/Cards/0072.webp') },
  { era: 'swsh', set: 'Brave Stars: Brave', zhSet: '补充包 勇魅群星 勇', code: 'CS5bC', no: '079/128', en: 'Sawk', zh: '打击鬼', rarity: 'Common', year: 2024, versions: SW2, img: r2('Sword%20and%20Shield/cs5b/Cards/0079.webp') },
  { era: 'swsh', set: 'Pokémon Art Illustration Festival: Scene gift boxes', zhSet: '精灵球/高级球礼盒：宝可梦艺术插画庆典 景', code: 'CSJC', no: '007/011', en: 'Galarian Moltres', zh: '伽勒尔 火焰鸟', rarity: 'No rarity mark', year: 2024, img: thumb('csjc-007') },
  { era: 'swsh', set: 'Shadow of the Blue Sea: Roar', zhSet: '补充包 碧海暗影 啸', code: 'CS6aC', no: '035/131', en: 'Magmar', zh: '鸭嘴火兽', rarity: 'Common', year: 2024, versions: SW2, img: r2('Sword%20and%20Shield/cs6a/Cards/0035.webp') },
  { era: 'swsh', set: 'Shadow of the Blue Sea: Roar', zhSet: '补充包 碧海暗影 啸', code: 'CS6aC', no: '070/131', en: 'Stunfisk', zh: '泥巴鱼', rarity: 'Common', year: 2024, versions: SW2, img: r2('Sword%20and%20Shield/cs6a/Cards/0070.webp') },
  { era: 'swsh', set: 'Shadow of the Blue Sea: Roar', zhSet: '补充包 碧海暗影 啸', code: 'CS6aC', no: '088/131', en: 'Bronzong', zh: '青铜钟', rarity: 'Uncommon', year: 2024, versions: SW2, img: r2('Sword%20and%20Shield/cs6a/Cards/0088.webp') },
  { era: 'swsh', set: 'Shadow of the Blue Sea: Banish', zhSet: '补充包 碧海暗影 逐', code: 'CS6bC', no: '030/131', en: 'Hypno', zh: '引梦貘人', rarity: 'Uncommon', year: 2024, versions: SW2, img: r2('Sword%20and%20Shield/cs6b/Cards/0030.webp') },
  { era: 'swsh', set: 'Shadow of the Blue Sea: Banish', zhSet: '补充包 碧海暗影 逐', code: 'CS6bC', no: '048/131', en: 'Beheeyem', zh: '大宇怪', rarity: 'Uncommon', year: 2024, versions: SW2, img: r2('Sword%20and%20Shield/cs6b/Cards/0048.webp') },
  { era: 'swsh', set: 'Shadow of the Blue Sea: Banish', zhSet: '补充包 碧海暗影 逐', code: 'CS6bC', no: '150/131', en: 'Giratina V', zh: '骑拉帝纳V', rarity: 'Super Rare', year: 2024, img: r2('Sword%20and%20Shield/cs6b/Cards/0150.webp') },
  { era: 'sv', set: 'Collect 151', zhSet: '收集啦151', code: '151C', no: '142/151', en: 'Aerodactyl', zh: '化石翼龙', rarity: 'Rare', year: 2025, versions: SV3, note: 'In every Collect 151 release', img: r2('Collect%20151/Cards/0142.webp') },
  { era: 'sv', set: 'Eternal Birth', zhSet: '补充包 亘古开来', code: 'CSV1C', no: '030/127', en: 'Slowbro', zh: '呆壳兽', rarity: 'Rare', year: 2025, versions: SV3, note: 'Also in the Dream Painting Water figure set (2026)', img: r2('Eternal%20Birth%20CSV1/Cards/0030.webp') },
  { era: 'sv', set: 'Eternal Birth', zhSet: '补充包 亘古开来', code: 'CSV1C', no: '031/127', en: 'Alomomola', zh: '保姆曼波', rarity: 'Common', year: 2025, versions: SV3, img: r2('Eternal%20Birth%20CSV1/Cards/0031.webp') },
  { era: 'sv', set: 'Battle Party (共梦)', zhSet: '对战派对 共梦 上 / 下', code: 'CSVE1C', no: '016/177', en: 'Moltres', zh: '火焰鸟', rarity: 'No rarity mark', year: 2025, note: 'In both halves, 上 (February) and 下 (April)', img: thumb('csve1c-016') },
  { era: 'sv', set: 'Fearless Terastal', zhSet: '补充包 无畏太晶', code: 'CSV3C', no: '089/130', en: 'Bronzor', zh: '铜镜怪', rarity: 'Common', year: 2025, versions: SV3, img: r2('Fearless%20Terastal%20CSV3/Cards/0089.webp') },
  { era: 'sv', set: 'Journey theme pack', zhSet: '启程专题包', code: 'CSVL1C', no: '014/049', en: 'Slowbro', zh: '呆壳兽', rarity: 'No rarity mark', year: 2025, note: 'In the Journey gift boxes', img: thumb('csvl1c-014') },
  { era: 'sv', set: 'Pokémon Metal Deck Box Set', zhSet: '宝可梦金属卡组收纳盒套装', code: 'SV-P', no: '024/SV-P', en: 'Magikarp', zh: '鲤鱼王', rarity: 'No rarity mark', year: 2025, img: thumb('sv-p-024') },
  { era: 'sv', set: 'Black Crystal Blaze', zhSet: '补充包 黑晶炽诚', code: 'CSV5C', no: '083/129', en: 'Absol', zh: '阿勃梭鲁', rarity: 'Uncommon', year: 2025, versions: SV3, img: r2('Dark%20Crystal%20Blaze%20CSV5/Cards/0083.webp') },
  { era: 'sv', set: 'Gem Vol 3', zhSet: '宝石包 VOL.3', code: 'CBB3C', no: '0801/07 to 0806/07', en: 'Absol', zh: '阿勃梭鲁', rarity: 'Common to Double Rare', year: 2025, versions: 'Gem Pack versions 01 to 06 (the 07 card, Absol ex, is by another artist)', img: r2('Gem%203/Cards/0801.webp') },
  { era: 'sv', set: 'Battle Party (耀梦)', zhSet: '对战派对 耀梦 下', code: 'CSVE2C', no: '080/207', en: 'Sawk', zh: '打击鬼', rarity: 'No rarity mark', year: 2025, img: thumb('csve2c-080') },
  { era: 'sv', set: 'True Mystery', zhSet: '补充包 真实玄虚', code: 'CSV6C', no: '046/128', en: 'Blitzle', zh: '斑斑马', rarity: 'Common', year: 2025, versions: SV3, img: r2('True%20Mystic/Cards/0046.webp') },
  { era: 'sv', set: 'Blade Awakening', zhSet: '补充包 利刃猛醒', code: 'CSV7C', no: '056/204', en: 'Sharpedo', zh: '巨牙鲨', rarity: 'Uncommon', year: 2026, versions: SV3, img: r2('Blade%20Awakening/Cards/0056.webp') },
  { era: 'sv', set: 'Brilliant Fantasy', zhSet: '补充包 璀璨诡幻', code: 'CSV8C', no: '042/207', en: 'Iron Moth', zh: '铁毒蛾', rarity: 'Uncommon', year: 2026, versions: SV3, img: r2('Brilliant%20Fantasy/Cards/0042.webp') },
  { era: 'sv', set: 'Brilliant Fantasy', zhSet: '补充包 璀璨诡幻', code: 'CSV8C', no: '078/207', en: 'Girafarig', zh: '麒麟奇', rarity: 'Common', year: 2026, versions: SV3, img: r2('Brilliant%20Fantasy/Cards/0078.webp') },
  { era: 'sv', set: 'Brilliant Fantasy', zhSet: '补充包 璀璨诡幻', code: 'CSV8C', no: '119/207', en: 'Slither Wing', zh: '爬地翅', rarity: 'Uncommon', year: 2026, versions: SV3, img: r2('Brilliant%20Fantasy/Cards/0119.webp') },
  { era: 'sv', set: 'Gem Vol 5', zhSet: '宝石包 VOL.5', code: 'CBB5C', no: '0307/07', en: 'Magneton', zh: '三合一磁怪', rarity: 'Triple Rare', year: 2026, versions: 'Gem Pack version 07, the full art (versions 01 to 06 are by another artist)', img: r2('Gem%205/Cards/0307.webp') },
  { era: 'sv', set: 'Stellar Crystal', zhSet: '补充包 星彩晶璃', code: 'CSV9C', no: '160/208', en: 'Kecleon', zh: '变隐龙', rarity: 'Common', year: 2026, versions: SV3, img: r2('Stellar%20Crystal/Cards/0160.webp') },
  { era: 'sv', set: 'Terastal Gathering', zhSet: '补充包 太晶盛聚', code: 'CSV9.5C', no: '098/208', en: 'Slither Wing', zh: '爬地翅', rarity: 'Uncommon', year: 2026, versions: SV3, img: r2('Crystal%20Gathering/Cards/0098.webp') },
  { era: 'sv', set: 'Terastal Gathering', zhSet: '补充包 太晶盛聚', code: 'CSV9.5C', no: '240/208', en: 'Roaring Moon ex', zh: '轰鸣月ex', rarity: 'Special Art Rare', year: 2026, img: r2('Crystal%20Gathering/Cards/0240.webp') },
  { era: 'sv', set: 'Happy Set: Dragonite, Mewtwo, Camerupt and Poltchageist', zhSet: '嗨皮组合 快龙&超梦&喷火驼&来悲粗茶 改造包', code: 'CSVH5aC', no: '002/023', en: 'Kecleon', zh: '变隐龙', rarity: 'No rarity mark', year: 2026, img: thumb('csvh5ac-002') },
  { era: 'sv', set: 'Gem Vol 6', zhSet: '宝石包 VOL.6', code: 'CBB6C', no: '1101/07 to 1106/07', en: 'Kecleon', zh: '变隐龙', rarity: 'Common to Double Rare', year: 2026, versions: 'Gem Pack versions 01 to 06 (the 07 full art is by another artist)', img: r2('Gem%206/Cards/1101.webp') },
  { era: 'sv', set: '30th Celebration', zhSet: '补充包 30周年庆典', code: '30thC', no: '034/103', en: 'Pikachu', zh: '皮卡丘', rarity: 'Pikachu Rare', year: 2026, note: 'Pikachu 18/30', img: r2('30th%20Celebration/Cards/0034.webp') },
  { era: 'sv', set: '30th Celebration', zhSet: '补充包 30周年庆典', code: '30thC', no: '165/103', en: 'Magikarp', zh: '鲤鱼王', rarity: 'No rarity mark', year: 2026, note: 'One of the Classic cards, 136 to 165', img: r2('30th%20Celebration/Cards/0165.webp') },
  { era: 'sv', set: 'Black Bolt', zhSet: '补充包 黑雷奔流', code: 'CSV10.5C', no: '109/086', en: 'Seismitoad', zh: '蟾蜍王', rarity: 'Art Rare', year: 2026, img: r2('Black%20Bolt/Cards/0109.webp') },
]

const ERAS: { era: Era; id: string; label: string }[] = [
  { era: 'swsh', id: 'sword-shield', label: 'Sword & Shield era, 2024' },
  { era: 'sv', id: 'scarlet-violet', label: 'Scarlet & Violet era and 30th Celebration, 2025 to 2026' },
]

/** Printings of one row: each version counts once (the Gem Pack Absol and Kecleon have six each). */
const printings = (c: KandaCard) =>
  c.code === 'CBB3C' || c.code === 'CBB6C' ? 6 : c.versions?.startsWith('Standard, Poké Ball') ? 3 : c.versions?.startsWith('Standard and') ? 2 : 1
const TOTAL = CARDS.length
const PRINTINGS = CARDS.reduce((n, c) => n + printings(c), 0)
const PRODUCTS = new Set(CARDS.map((c) => c.set)).size
const byEra = (e: Era) => CARDS.filter((c) => c.era === e)
const YEARS = [2024, 2025, 2026].map((y) => ({ year: y, n: CARDS.filter((c) => c.year === y).length }))

// The cards worth knowing. Images: Pokémon China's official card images.
const HIGHLIGHTS: { src: string; name: string; line: string; alt: string }[] = [
  {
    src: r2('Sword%20and%20Shield/cs6b/Cards/0150.webp'),
    name: 'Giratina V',
    line: 'Super Rare · 150/131 · Shadow of the Blue Sea: Banish',
    alt: 'Giratina V Super Rare 150/131 from the Simplified Chinese Shadow of the Blue Sea: Banish, illustrated by Shinji Kanda',
  },
  {
    src: r2('Crystal%20Gathering/Cards/0240.webp'),
    name: 'Roaring Moon ex',
    line: 'Special Art Rare · 240/208 · Terastal Gathering',
    alt: 'Roaring Moon ex Special Art Rare 240/208 from the Simplified Chinese Terastal Gathering, illustrated by Shinji Kanda',
  },
  {
    src: r2('Black%20Bolt/Cards/0109.webp'),
    name: 'Seismitoad',
    line: 'Art Rare · 109/086 · Black Bolt',
    alt: 'Seismitoad Art Rare 109/086 from the Simplified Chinese Black Bolt, illustrated by Shinji Kanda',
  },
  {
    src: r2('30th%20Celebration/Cards/0034.webp'),
    name: 'Pikachu',
    line: 'Pikachu 18/30 · 034/103 · 30th Celebration',
    alt: 'Pikachu 034/103, Pikachu 18/30, from the Simplified Chinese 30th Celebration, illustrated by Shinji Kanda',
  },
  {
    src: r2('Gem%205/Cards/0307.webp'),
    name: 'Magneton',
    line: 'Triple Rare full art · 0307/07 · Gem Vol 5',
    alt: 'Magneton 0307/07, the Triple Rare full art version from Gem Vol 5, illustrated by Shinji Kanda',
  },
  {
    src: r2('30th%20Celebration/Cards/0165.webp'),
    name: 'Magikarp',
    line: 'Classic · 165/103 · 30th Celebration',
    alt: 'Magikarp 165/103 from the Simplified Chinese 30th Celebration, illustrated by Shinji Kanda',
  },
  {
    src: zoom('csjc-007'),
    name: 'Galarian Moltres',
    line: '007/011 · Art Illustration Festival: Scene',
    alt: 'Galarian Moltres 007/011 from the Simplified Chinese Pokémon Art Illustration Festival: Scene gift boxes, illustrated by Shinji Kanda',
  },
  {
    src: r2('Collect%20151/Cards/0142.webp'),
    name: 'Aerodactyl',
    line: 'Rare · 142/151 · Collect 151',
    alt: 'Aerodactyl 142/151 from the Simplified Chinese Collect 151, illustrated by Shinji Kanda',
  },
]

// Booster sets (not decks or gift boxes) with the most Shinji Kanda cards, and where to read more.
const TOP_SETS: { set: string; n: number; note: string; to?: string; label?: string }[] = [
  { set: 'Shadow of the Blue Sea', n: 6, note: 'Across its two packs: Magmar, Stunfisk and Bronzong (啸), Hypno, Beheeyem and the Giratina V Super Rare (逐)' },
  { set: 'Brilliant Fantasy', n: 3, note: 'Iron Moth, Girafarig and Slither Wing', to: '/blog/brilliant-fantasy-set-guide', label: 'Brilliant Fantasy set guide' },
  { set: 'Terastal Gathering', n: 2, note: 'Slither Wing and the Roaring Moon ex Special Art Rare', to: '/blog/terastal-gathering-set-guide', label: 'Terastal Gathering set guide' },
  { set: '30th Celebration', n: 2, note: 'Pikachu 034/103 and Magikarp 165/103', to: '/blog/30th-celebration-set-guide', label: '30th Celebration set guide' },
  { set: 'Eternal Birth', n: 2, note: 'Slowbro and Alomomola', to: '/blog/eternal-birth-set-guide', label: 'Eternal Birth set guide' },
  { set: 'Brave Stars', n: 2, note: 'Ariados (魅) and Sawk (勇)' },
]

const TOC = [
  { id: 'who', label: 'Who is Shinji Kanda?' },
  { id: 'highlights', label: 'The cards to know' },
  { id: 'at-a-glance', label: 'His Chinese cards at a glance' },
  ...ERAS.map((e) => ({ id: e.id, label: e.label })),
  { id: 'spot', label: 'How to spot a Shinji Kanda card' },
  { id: 'most', label: 'Which sets have the most' },
  { id: 'collecting', label: 'Collecting them' },
  { id: 'at-ebi', label: 'His cards in sets we stock' },
  { id: 'faq', label: 'FAQ' },
  { id: 'our-take', label: 'Our take' },
]

const FAQ = [
  {
    q: 'How many Simplified Chinese Pokémon cards has Shinji Kanda illustrated?',
    a: `${TOTAL} card numbers up to December 2026, from Ariados and Sawk in Brave Stars in June 2024 to the Seismitoad Art Rare in Black Bolt in November 2026. Counting the random holo, Poké Ball pattern and Master Ball pattern versions and the Gem Pack versions, that is ${PRINTINGS} different printings, spread over ${PRODUCTS} sets, decks and products.`,
  },
  {
    q: "What is Shinji Kanda's rarest Simplified Chinese card?",
    a: 'By rarity, Roaring Moon ex 240/208, a Special Art Rare from Terastal Gathering (太晶盛聚, CSV9.5C). It is his only Special Art Rare in Simplified Chinese. The card most collectors know him for is Giratina V 150/131, a Super Rare from Shadow of the Blue Sea: Banish. He also has one Art Rare, Seismitoad 109/086 from Black Bolt, and the Triple Rare full art Magneton in Gem Vol 5.',
  },
  {
    q: 'Is the Shinji Kanda Giratina V in Chinese?',
    a: 'Yes. It is Giratina V 150/131, a Super Rare in Shadow of the Blue Sea: Banish (碧海暗影 逐, CS6bC), released in China on September 20, 2024. In English the same illustration is Lost Origin\'s Giratina V 186/196, and in Japanese it is Lost Abyss 111/100.',
  },
  {
    q: 'How do I know a Chinese card is by Shinji Kanda?',
    a: 'Look at the bottom left of the card, just above the set code and card number. Simplified Chinese cards print the illustrator credit in Latin letters, so his cards read "Illus. Shinji Kanda", the same as in English or Japanese.',
  },
  {
    q: 'Does 30th Celebration have Shinji Kanda cards?',
    a: 'Yes, two. Pikachu 034/103 is one of the 30 Pikachu in the set, marked 18/30, and Magikarp 165/103 is one of the Classic cards numbered 136 to 165.',
  },
  {
    q: 'Which Gem Packs have a Shinji Kanda card?',
    a: 'Three. Gem Vol 3 has his Absol in pocket 08, versions 01 to 06 (0801/07 to 0806/07). Gem Vol 5 has his Magneton as the full art version 07 of pocket 03 (0307/07, Triple Rare). Gem Vol 6 has his Kecleon in pocket 11, versions 01 to 06 (1101/07 to 1106/07). The other versions of those pockets are by other artists.',
  },
  {
    q: 'Did Shinji Kanda illustrate any Chinese Exclusive cards?',
    a: 'No. None of his Simplified Chinese cards is a Chinese Exclusive, the cards only released in China. His Chinese cards are the Simplified Chinese printings of his illustrations.',
  },
  {
    q: 'When did Shinji Kanda cards start in Simplified Chinese?',
    a: 'In June 2024. Ariados and Sawk came out on June 18, 2024 in Brave Stars (勇魅群星), and the Giratina V followed in September 2024. Since then his cards have been in most of the main Scarlet & Violet sets in Chinese.',
  },
]

export const Route = createFileRoute('/blog/shinji-kanda-chinese-pokemon-cards')({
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
      ...(loaderData?.liveAt ? [{ property: 'article:modified_time', content: loaderData.liveAt.slice(0, 10) }] : []),
      { property: 'og:type', content: 'article' },
      { property: 'og:url', content: `${BLOG_SITE_URL}${post.path}` },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    links: [
      { rel: 'stylesheet', href: blogCssUrl },
      { rel: 'canonical', href: `${BLOG_SITE_URL}${post.path}` },
    ],
  }),
  component: ShinjiKandaPost,
})

function CardTable({ era, id }: { era: Era; id: string }) {
  const rows = byEra(era)
  return (
    <div className="table-scroll" role="group" aria-labelledby={`tbl-${id}`} tabIndex={0}>
      <table className="data-table origins-table">
        <caption id={`tbl-${id}`} className="sr-only">
          Shinji Kanda cards in Simplified Chinese: {ERAS.find((e) => e.era === era)!.label}
        </caption>
        <thead>
          <tr>
            <th scope="col">Card</th>
            <th scope="col">Set or product</th>
            <th scope="col">Rarity</th>
            <th scope="col">Year</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((c) => (
            <tr key={c.code + c.no + c.zh + c.set}>
              <th scope="row">
                <div className="card-cell">
                  {c.img && (
                    <CardZoom
                      thumb={c.img}
                      full={c.img.replace('shinji-kanda-thumb-', 'shinji-kanda-zoom-')}
                      alt={`${c.en} ${c.no.split(' to ')[0]}, Simplified Chinese card`}
                      label={`${c.en} ${c.no.split(' to ')[0]}`}
                    />
                  )}
                  <div>
                    {c.en} <Zh>{c.zh}</Zh>
                    <span className="cell-sub">{c.no}</span>
                  </div>
                </div>
              </th>
              <td>
                {zh(c.set)}
                <span className="cell-sub">
                  <Zh>{c.zhSet}</Zh> · {c.code}
                </span>
                {c.note && <span className="cell-sub">{c.note}</span>}
              </td>
              <td>
                {c.rarity}
                {c.versions && <span className="cell-sub">{c.versions}</span>}
              </td>
              <td>{c.year}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function ShinjiKandaPost() {
  const status = Route.useLoaderData()
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: status.liveAt?.slice(0, 10) ?? post.date,
    image: post.heroImage,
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
  const listJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Simplified Chinese Pokémon cards illustrated by Shinji Kanda',
    numberOfItems: TOTAL,
    itemListElement: CARDS.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: `${c.en} ${c.no}, ${c.set} (${c.code}), illustrated by Shinji Kanda`,
    })),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(articleJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(listJsonLd) }} />
      <BlogPostLayout
        updated={status.liveAt}
        wide
        post={post}
        backdrop={`${SITE_URL}/assets/blog/shinji-kanda-backdrop-v1.webp`}
        lede={`Shinji Kanda is the artist behind the Lost Origin Giratina V, and that illustration is in Simplified Chinese too. His Giratina V, the Roaring Moon ex Special Art Rare and the Seismitoad Art Rare are the big ones. Here are all ${TOTAL} of his Chinese cards, with the set, number and rarity of each.`}
        cta={{
          heading: 'Collect Chinese Pokémon cards',
          body: 'Browse every Simplified Chinese set, or shop the Chinese Pokémon products we stock, including Terastal Gathering, Black Bolt and 30th Celebration.',
          links: [
            { to: '/sets/chinese', label: 'Chinese card lists' },
            { to: '/shop', search: { category: 'Chinese Pokémon Products' }, label: 'All Chinese products', variant: 'ghost' },
          ],
        }}
      >
        <p>
          Official Pokémon cards have been printed in Simplified Chinese for mainland China since October 2022. Shinji Kanda&apos;s
          cards joined in June 2024, with Ariados and Sawk in Brave Stars, and his Giratina V came out in Chinese three months later.
          By December 2026 there are {TOTAL} Simplified Chinese cards with his name on them, across {PRODUCTS} sets, decks and
          products, from Sword &amp; Shield through Scarlet &amp; Violet to 30th Celebration and Black Bolt.
        </p>
        <p>
          Most of them are Commons and Uncommons, and a few only come in decks, theme packs and gift boxes. That makes a full run a
          good project. This guide lists every card, checked against Pokémon China&apos;s official card database and the credit
          printed on each card.
        </p>

        <nav className="toc" aria-label="In this article">
          <p className="toc-title">In this article</p>
          <ol>
            {TOC.map((t) => (
              <li key={t.id}>
                <a href={`#${t.id}`}>{t.label}</a>
              </li>
            ))}
          </ol>
        </nav>

        <h2 id="who">Who is Shinji Kanda?</h2>
        <p>
          Shinji Kanda is a Japanese illustrator who has drawn for the Pokémon card game since early 2022. His cards started in
          Japan&apos;s Star Birth set in January 2022, with Magmar and Sawk, and reached English players the following month in
          Brilliant Stars.
        </p>
        <p>
          His Giratina V from Lost Origin (Lost Abyss in Japan) is the card that made his name with collectors. Since then he has illustrated everything from Commons to
          Special Art Rares, and his work is also in Pokémon TCG Pocket. As of December 2026, Japan&apos;s official card database
          lists 43 cards credited to him.
        </p>
        <p>
          His Chinese cards carry his credit the same way as in other languages, in Latin letters at the bottom left. The
          illustrations are his; the card text is in Simplified Chinese.
        </p>

        <h2 id="highlights">The cards to know</h2>
        <p>
          Giratina V 150/131 is the one most people look for. It is a Super Rare in Shadow of the Blue Sea: Banish (
          <Zh>碧海暗影 逐</Zh>), and in English the same illustration is Lost Origin&apos;s Giratina V 186/196. His highest rarity
          Chinese card is the Roaring Moon ex Special Art Rare 240/208 from Terastal Gathering (<Zh>太晶盛聚</Zh>), and his Seismitoad
          109/086 is an Art Rare in Black Bolt.
        </p>
        <p>
          A few more stand out for where they are. 30th Celebration has his Pikachu, number 18 of the set&apos;s 30 Pikachu, and his
          Magikarp among the Classic cards. Gem Vol 5&apos;s Magneton full art is his, and his Absol and Kecleon fill six of the seven
          versions of their pockets in Gem Vol 3 and Gem Vol 6. His Aerodactyl is in every Collect 151 release.
        </p>
        <ul className="card-grid cols-4">
          {HIGHLIGHTS.map((c) => (
            <li key={c.name}>
              <figure>
                <img src={c.src} alt={c.alt} loading="lazy" width={300} height={419} />
                <figcaption>
                  <strong>{c.name}</strong>
                  {c.line}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <p>
          Want to hear when new Chinese sets come out? <a href="#release-alerts">Get email alerts for new releases</a>.
        </p>

        <h2 id="at-a-glance">His Chinese cards at a glance</h2>
        <div className="table-scroll" role="group" aria-labelledby="tbl-glance" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-glance" className="sr-only">
              Shinji Kanda Simplified Chinese cards by year
            </caption>
            <thead>
              <tr>
                <th scope="col">Year</th>
                <th scope="col">Cards</th>
              </tr>
            </thead>
            <tbody>
              {YEARS.map((y) => (
                <tr key={y.year}>
                  <th scope="row">{y.year}</th>
                  <td>{y.n}</td>
                </tr>
              ))}
              <tr>
                <th scope="row">Total</th>
                <td>{TOTAL}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <ul>
          <li>
            <strong>By era:</strong> {byEra('swsh').length} Sword &amp; Shield and {byEra('sv').length} Scarlet &amp; Violet and 30th
            Celebration.
          </li>
          <li>
            <strong>By rarity:</strong> {CARDS.filter((c) => c.rarity === 'Common').length} Commons,{' '}
            {CARDS.filter((c) => c.rarity === 'Uncommon').length} Uncommons, {CARDS.filter((c) => c.rarity === 'Rare').length} Rares,
            one Super Rare, one Special Art Rare, one Art Rare, one Pikachu Rare, three Gem Pack cards (Absol and Kecleon in six
            versions each, Magneton as a Triple Rare) and {CARDS.filter((c) => c.rarity === 'No rarity mark').length} deck, gift box,
            promo and Classic cards with no rarity mark.
          </li>
          <li>
            <strong>Printings:</strong> {PRINTINGS} once you count every random holo, Poké Ball pattern, Master Ball pattern and Gem
            Pack version.
          </li>
        </ul>
        <p className="table-note">
          One row per card number per product. When the same card is in several products, such as Collect 151&apos;s releases or
          both halves of Battle Party <Zh>共梦</Zh>, it is one row with a note.
        </p>

        {ERAS.map((e) => (
          <section key={e.id} aria-labelledby={e.id}>
            <h2 id={e.id}>{e.label}</h2>
            {e.era === 'swsh' && (
              <p>
                Sword &amp; Shield ran in Simplified Chinese from May 2023 to the end of 2024, and his {byEra('swsh').length} cards
                from this era all came out in 2024: Brave Stars, the Art Illustration Festival gift boxes and both packs of Shadow of
                the Blue Sea, which holds the Giratina V Super Rare. See <Link to="/sets/chinese">our Chinese set lists</Link> for
                every card in these sets.
              </p>
            )}
            {e.era === 'sv' && (
              <p>
                From January 2025 Simplified Chinese moved to Scarlet &amp; Violet, and in September 2026 came 30th Celebration. His{' '}
                {byEra('sv').length} cards here include the Roaring Moon ex Special Art Rare, the Seismitoad Art Rare, three Gem
                Pack cards and a 30th Celebration Pikachu. See{' '}
                <Link to="/blog/chinese-pokemon-sets-in-order">every Chinese set in order</Link> for where each set fits.
              </p>
            )}
            <CardTable era={e.era} id={e.id} />
          </section>
        ))}

        <h2 id="spot">How to spot a Shinji Kanda card</h2>
        <p>
          Modern Pokémon cards name the illustrator at the bottom left, just above the set code and card number. Simplified Chinese
          cards print the credit in Latin letters, so you are looking for <strong>Illus. Shinji Kanda</strong>. Next to it you will
          find the set code (for example <Zh>CS6bC</Zh> or CSV9.5C) and the card number, which is how each card in the tables above
          is listed.
        </p>
        <ol>
          <li>Find the credit line at the bottom left: Illus. Shinji Kanda.</li>
          <li>Read the set code and number on the line below it, and match them to the tables above.</li>
          <li>
            Check for a version: on Common, Uncommon and Rare cards, a random holo or a Poké Ball or Master Ball pattern holo has the
            same number as the standard card.
          </li>
        </ol>
        <p>
          New to Chinese cards? Our <Link to="/blog/chinese-pokemon-sets-in-order">Chinese sets in order</Link> guide explains how the
          sets fit together, and every <Link to="/sets/chinese">Chinese set list</Link> shows each card&apos;s number and rarity.
        </p>

        <h2 id="most">Which sets have the most</h2>
        <p>
          Shadow of the Blue Sea has the most of his cards, six across its two packs. Among the sets sold in booster packs, these
          have the most:
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-most" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-most" className="sr-only">
              Simplified Chinese booster sets with the most Shinji Kanda cards
            </caption>
            <thead>
              <tr>
                <th scope="col">Set</th>
                <th scope="col">Cards</th>
                <th scope="col">Which ones</th>
              </tr>
            </thead>
            <tbody>
              {TOP_SETS.map((s) => (
                <tr key={s.set}>
                  <th scope="row">
                    {s.set}
                    {s.to && (
                      <span className="cell-sub">
                        <Link to={s.to}>{s.label}</Link>
                      </span>
                    )}
                  </th>
                  <td>{s.n}</td>
                  <td>{zh(s.note)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="table-note">
          Shadow of the Blue Sea and Brave Stars were each split into two packs with their own card lists, so their totals are spread
          over those packs.
        </p>

        <h2 id="collecting">Collecting them</h2>
        <p>
          The Commons and Uncommons turn up in booster packs and are easy to find as singles. The deck and gift box cards are another
          matter: Moltres and the second Sawk only come in the Battle Party products, the 014/049 Slowbro in the Journey theme pack
          (sold in the <Link to="/blog/journey-gift-boxes-release-news">Journey gift boxes</Link>), the Magikarp promo 024/SV-P in the
          Pokémon Metal Deck Box Set, the 002/023 Kecleon in the Happy Set, and the Galarian Moltres in the Art Illustration
          Festival: Scene gift boxes. His Eternal Birth Slowbro is also in the{' '}
          <Link to="/blog/dream-painting-water-vol-2-release-news">Dream Painting Water figure set</Link>.
        </p>
        <p>
          For a master set of his Scarlet &amp; Violet cards, remember the versions. Each of his booster Commons, Uncommons and Rares
          has a Poké Ball pattern and a Master Ball pattern version, so Aerodactyl alone is three cards in each Collect 151 release.
          The Gem Pack Absol and Kecleon add six versions each; our <Link to="/blog/what-is-a-gem-pack">guide to Gem Packs</Link>{' '}
          explains how those versions work.
        </p>

        <h2 id="at-ebi">His cards in sets we stock</h2>
        <p>
          Several of the sets with his cards are in our shop. The Roaring Moon ex Special Art Rare and Slither Wing are in the{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-terastal-gathering-booster-box' }}>
            Terastal Gathering booster box
          </Link>
          , the Seismitoad Art Rare is in{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-black-bolt-slim-booster-box' }}>
            Black Bolt
          </Link>
          , and his Pikachu and Magikarp are in the{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-30th-celebration-booster-box' }}>
            30th Celebration booster box
          </Link>
          . His Gem Pack cards are in{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-gem-volume-3-booster-box' }}>
            Gem Vol 3
          </Link>{' '}
          (Absol),{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-gem-volume-5-booster-box' }}>
            Gem Vol 5
          </Link>{' '}
          (Magneton) and{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-gem-volume-6-booster-box' }}>
            Gem Vol 6
          </Link>{' '}
          (Kecleon). His Commons and Uncommons are also in{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-brilliant-fantasy-slim-booster-box' }}>
            Brilliant Fantasy
          </Link>{' '}
          (Iron Moth, Girafarig and Slither Wing),{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-blade-awakening-slim-booster-box' }}>
            Blade Awakening
          </Link>{' '}
          (Sharpedo) and{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-true-mystery-slim-booster-box' }}>
            True Mystery
          </Link>{' '}
          (Blitzle).
        </p>
        <p>More guides:</p>
        <ul>
          <li>
            <Link to="/blog/terastal-gathering-set-guide">Terastal Gathering set guide</Link>
          </li>
          <li>
            <Link to="/blog/black-bolt-set-guide">Black Bolt set guide</Link>
          </li>
          <li>
            <Link to="/blog/30th-celebration-set-guide">30th Celebration set guide</Link>
          </li>
          <li>
            <Link to="/blog/gem-vol-6-set-guide">Gem Vol 6 set guide</Link>
          </li>
          <li>
            <Link to="/blog/chinese-pokemon-sets-in-order">Every Simplified Chinese Pokémon set in order</Link>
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

        <h2 id="our-take">Our take</h2>
        <p>
          Shinji Kanda&apos;s Giratina V is the card most collectors know him for, and it is good to have it in Simplified Chinese
          alongside his Roaring Moon ex and Seismitoad. Those three are the cards to chase. For a side project, the rest of his run is
          a good one: {TOTAL} cards, most of them Commons and Uncommons that are easy to pick up, plus a few deck and gift box cards
          that take some finding.
        </p>

        <h2 id="release-alerts">New release alerts</h2>
        <BlogEmailSignup
          heading="Get email alerts for new releases"
          body="Leave your email and we will let you know about new Simplified Chinese Pokémon sets and products."
          source="blog-shinji-kanda-chinese-pokemon-cards"
          doneText="You're on the list."
        />
      </BlogPostLayout>
    </>
  )
}
