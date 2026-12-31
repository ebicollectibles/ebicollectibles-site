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

const post = BLOG_POSTS.find((p) => p.slug === 'asako-ito-chinese-pokemon-cards')!

const r2 = (path: string) => `${R2_IMAGE_HOST}/Chinese/${path}`
/** 120px table thumbnails of official card images, for cards not in our set data. */
const thumb = (name: string) => `${SITE_URL}/assets/blog/asako-ito-thumb-${name}-v1.webp`
/** The larger (330px) copy of the same official card image, used for tap-to-enlarge and the highlights. */
const zoom = (name: string) => `${SITE_URL}/assets/blog/asako-ito-zoom-${name}-v1.webp`

type Era = 'sm' | 'swsh' | 'sv'

interface ItoCard {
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

// Every Simplified Chinese Pokémon TCG card credited to Asako Ito, up to
// December 18, 2026. Built from Pokémon China's official card database
// (illustrator field, card number, rarity and product release date), and
// every card checked against the "Illus. Asako Ito" credit printed on the
// official card image. One row per card number per product; random holo,
// Poké Ball and Master Ball versions are listed under "versions" instead of
// as rows. Starter deck, gift box and promo cards carry no rarity mark.
// 30th Celebration is grouped with Scarlet & Violet here.
// Note: a plain text search for "Asako" also matches Masako Tomii; those
// cards are not hers and are left out.
// Do not describe the artwork: only official text and what is printed on the card.
const CARDS: ItoCard[] = [
  { era: 'sm', set: 'Sun & Moon promo', zhSet: '特典卡·太阳&月亮', code: 'SM-P', no: '042/SM-P', en: 'Tynamo', zh: '麻麻小鱼', rarity: 'No rarity mark', year: 2022, versions: 'Standard and holo', img: thumb('sm-p-042') },
  { era: 'sm', set: 'Storming Emergence GX Starter Deck', zhSet: '起始卡组 横空出世GX', code: 'CSM1DC', no: '061/324', en: 'Luvdisc', zh: '爱心鱼', rarity: 'No rarity mark', year: 2022, img: thumb('csm1dc-061') },
  { era: 'sm', set: 'Storming Emergence GX Starter Deck', zhSet: '起始卡组 横空出世GX', code: 'CSM1DC', no: '107/324', en: 'Drifloon', zh: '飘飘球', rarity: 'No rarity mark', year: 2022, img: thumb('csm1dc-107') },
  { era: 'sm', set: 'Storming Emergence GX Starter Deck', zhSet: '起始卡组 横空出世GX', code: 'CSM1DC', no: '110/324', en: 'Litwick', zh: '烛光灵', rarity: 'No rarity mark', year: 2022, img: thumb('csm1dc-110') },
  { era: 'sm', set: 'Storming Emergence (苍)', zhSet: '补充包 横空出世 苍', code: 'CSM1bC', no: '023/151', en: 'Cherubi', zh: '樱花宝', rarity: 'Common', year: 2022, versions: 'Standard and random holo', img: thumb('csm1bc-023') },
  { era: 'sm', set: 'Storming Emergence (泽)', zhSet: '补充包 横空出世 泽', code: 'CSM1cC', no: '006/151', en: 'Poliwag', zh: '蚊香蝌蚪', rarity: 'Common', year: 2022, versions: 'Standard and random holo', img: thumb('csm1cc-006') },
  { era: 'sm', set: 'Shining Synergy GX Starter Deck', zhSet: '起始卡组 交相辉映GX', code: 'CSM2DC', no: '076/342', en: 'Pyukumuku', zh: '拳海参', rarity: 'No rarity mark', year: 2023, img: thumb('csm2dc-076') },
  { era: 'sm', set: 'Shining Synergy GX Starter Deck', zhSet: '起始卡组 交相辉映GX', code: 'CSM2DC', no: '149/342', en: 'Gible', zh: '圆陆鲨', rarity: 'No rarity mark', year: 2023, img: thumb('csm2dc-149') },
  { era: 'sm', set: 'Shining Synergy (沐)', zhSet: '补充包 交相辉映 沐', code: 'CSM2aC', no: '052/150', en: 'Pyukumuku', zh: '拳海参', rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: thumb('csm2ac-052') },
  { era: 'sm', set: 'Shining Synergy (沐)', zhSet: '补充包 交相辉映 沐', code: 'CSM2aC', no: '065/150', en: 'Electrode', zh: '顽皮雷弹', rarity: 'Rare', year: 2023, versions: 'Standard and random holo', img: thumb('csm2ac-065') },
  { era: 'sm', set: 'Shining Synergy (唤)', zhSet: '补充包 交相辉映 唤', code: 'CSM2cC', no: '082/150', en: 'Azurill', zh: '露力丽', rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: thumb('csm2cc-082') },
  { era: 'sm', set: 'Striking Competition', zhSet: '强化包 炫奇争胜', code: 'CSM2.5C', no: '033/061', en: 'Cottonee', zh: '木棉球', rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: thumb('csm2-5c-033') },
  { era: 'swsh', set: 'Dynamax Clash: Thunder', zhSet: '补充包 极巨争锋 雷', code: 'CS1aC', no: '062/135', en: 'Munna', zh: '食梦梦', rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs1a/Cards/0062.webp') },
  { era: 'swsh', set: 'Dynamax Clash: Flame', zhSet: '补充包 极巨争锋 焰', code: 'CS1bC', no: '002/136', en: 'Metapod', zh: '铁甲蛹', rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs1b/Cards/0002.webp') },
  { era: 'swsh', set: 'Vivid Portrayals: Obsidian', zhSet: '补充包 浓墨重彩 黎', code: 'CS2aC', no: '045/115', en: 'Trapinch', zh: '大颚蚁', rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs2a/Cards/0045.webp') },
  { era: 'swsh', set: 'Vivid Portrayals: Indigo', zhSet: '补充包 浓墨重彩 靛', code: 'CS2bC', no: '054/115', en: 'Chimecho', zh: '风铃铃', rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs2b/Cards/0054.webp') },
  { era: 'swsh', set: 'Primordial Arts: Overgrow', zhSet: '补充包 洪荒演武 茂', code: 'CS3aC', no: '073/125', en: 'Zubat', zh: '超音蝠', rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs3a/Cards/0073.webp') },
  { era: 'swsh', set: 'Scorching Skies', zhSet: '强化包 怒炎灼天', code: 'CS3.5C', no: '051/066', en: 'Castform', zh: '飘浮泡泡', rarity: 'Common', year: 2024, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs3-5/Cards/0051.webp') },
  { era: 'swsh', set: 'Nine Colors Gathering: Friends', zhSet: '补充包 九彩汇聚 朋', code: 'CS4aC', no: '014/132', en: 'Grubbin', zh: '强颚鸡母虫', rarity: 'Common', year: 2024, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs4a/Cards/0014.webp') },
  { era: 'swsh', set: 'Final Flame Dance', zhSet: '强化包 终末炎舞', code: 'CS4.5C', no: '020/063', en: 'Wigglytuff', zh: '胖可丁', rarity: 'Common', year: 2024, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs4-5/Cards/0020.webp') },
  { era: 'swsh', set: 'Starter Deck 100', zhSet: '起始卡组100', code: 'CS4DaC', no: '249/414', en: 'Zubat', zh: '超音蝠', rarity: 'No rarity mark', year: 2024, versions: 'Standard and random holo', img: thumb('cs4dac-249') },
  { era: 'swsh', set: 'Starter Deck 100', zhSet: '起始卡组100', code: 'CS4DaC', no: '342/414', en: 'Snorlax', zh: '卡比兽', rarity: 'No rarity mark', year: 2024, img: thumb('cs4dac-342') },
  { era: 'swsh', set: 'Brave Stars V Starter Deck', zhSet: '勇魅群星 V起始卡组', code: 'CS5DC', no: '098/153', en: 'Snorlax', zh: '卡比兽', rarity: 'No rarity mark', year: 2024, img: thumb('cs5dc-098') },
  { era: 'swsh', set: 'Brave Stars: Brave', zhSet: '补充包 勇魅群星 勇', code: 'CS5bC', no: '036/128', en: 'Blipbug', zh: '索侦虫', rarity: 'Common', year: 2024, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs5b/Cards/0036.webp') },
  { era: 'swsh', set: 'Pokémon Art Illustration Festival: Scene gift boxes', zhSet: '精灵球/高级球礼盒：宝可梦艺术插画庆典 景', code: 'CSJC', no: '008/011', en: 'Altaria', zh: '七夕青鸟', rarity: 'No rarity mark', year: 2024, note: 'In the Poké Ball and Ultra Ball gift boxes', img: thumb('csjc-008') },
  { era: 'swsh', set: 'Shadow of the Blue Sea: Banish', zhSet: '补充包 碧海暗影 逐', code: 'CS6bC', no: '049/131', en: 'Swirlix', zh: '绵绵泡芙', rarity: 'Common', year: 2024, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs6b/Cards/0049.webp') },
  { era: 'swsh', set: 'Victory Stars', zhSet: '强化包 胜象星引', code: 'CS6.5C', no: '034/072', en: 'Espurr', zh: '妙喵', rarity: 'Common', year: 2024, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs6-5/Cards/0034.webp') },
  { era: 'sv', set: 'Battle Party: Shared Dreams (下)', zhSet: '对战派对 共梦 下', code: 'CSVE1C', no: '060/177', en: 'Espurr', zh: '妙喵', rarity: 'No rarity mark', year: 2025, img: thumb('csve1c2-060') },
  { era: 'sv', set: 'Blade Awakening', zhSet: '补充包 利刃猛醒', code: 'CSV7C', no: '010/204', en: 'Seedot', zh: '橡实果', rarity: 'Common', year: 2026, versions: 'Standard, Poké Ball and Master Ball pattern', img: r2('Blade%20Awakening/Cards/0010.webp') },
  { era: 'sv', set: 'Event Special Pack Vol. 2', zhSet: '活动特别包 第二弹', code: 'SV-P', no: '188/SV-P', en: 'Sandygast', zh: '沙丘娃', rarity: 'No rarity mark', year: 2026, versions: 'Standard, Poké Ball and Master Ball pattern', img: thumb('sv-p-188') },
  { era: 'sv', set: 'Chasing Glory', zhSet: '补充包 共逐荣光', code: 'CSV10C', no: '178/222', en: 'Dunsparce', zh: '土龙弟弟', rarity: 'Common', year: 2026, versions: 'Standard, Poké Ball and Master Ball pattern', img: r2('Chasing%20Glory/Cards/0178.webp') },
  { era: 'sv', set: '30th Celebration', zhSet: '补充包 30周年庆典', code: '30thC', no: '021/103', en: 'Pikachu', zh: '皮卡丘', rarity: 'Pikachu Rare', year: 2026, note: 'Pikachu 05/30 of the 30 in the set', img: r2('30th%20Celebration/Cards/0021.webp') },
  { era: 'sv', set: 'Black Bolt', zhSet: '补充包 黑雷奔流', code: 'CSV10.5C', no: '156/086', en: 'Audino', zh: '差不多娃娃', rarity: 'Art Rare', year: 2026, img: r2('Black%20Bolt/Cards/0156.webp') },
]

const ERAS: { era: Era; id: string; label: string }[] = [
  { era: 'sm', id: 'sun-moon', label: 'Sun & Moon era, 2022 to 2023' },
  { era: 'swsh', id: 'sword-shield', label: 'Sword & Shield era, 2023 to 2024' },
  { era: 'sv', id: 'scarlet-violet', label: 'Scarlet & Violet era and 30th Celebration, 2025 to 2026' },
]

/** Printings of one row: each version counts once. */
const printings = (c: ItoCard) =>
  c.versions?.startsWith('Standard, Poké Ball') ? 3 : c.versions?.startsWith('Standard and') ? 2 : 1
const TOTAL = CARDS.length
const PRINTINGS = CARDS.reduce((n, c) => n + printings(c), 0)
const PRODUCTS = new Set(CARDS.map((c) => c.set)).size
const byEra = (e: Era) => CARDS.filter((c) => c.era === e)
const YEARS = [2022, 2023, 2024, 2025, 2026].map((y) => ({ year: y, n: CARDS.filter((c) => c.year === y).length }))

// The cards worth knowing. Images: Pokémon China's official card images.
const HIGHLIGHTS: { src: string; name: string; line: string; alt: string }[] = [
  {
    src: r2('Black%20Bolt/Cards/0156.webp'),
    name: 'Audino',
    line: 'Art Rare · 156/086 · Black Bolt',
    alt: 'Audino Art Rare 156/086 from the Simplified Chinese Black Bolt, illustrated by Asako Ito',
  },
  {
    src: r2('30th%20Celebration/Cards/0021.webp'),
    name: 'Pikachu',
    line: 'Pikachu Rare · 021/103 · 30th Celebration',
    alt: 'Pikachu 021/103, Pikachu 05/30, from the Simplified Chinese 30th Celebration, illustrated by Asako Ito',
  },
  {
    src: zoom('csjc-008'),
    name: 'Altaria',
    line: '008/011 · Art Illustration Festival: Scene',
    alt: 'Altaria 008/011 from the Simplified Chinese Pokémon Art Illustration Festival Scene gift boxes, illustrated by Asako Ito',
  },
  {
    src: zoom('csm2ac-065'),
    name: 'Electrode',
    line: 'Rare · 065/150 · Shining Synergy (沐)',
    alt: 'Electrode Rare 065/150 from the Simplified Chinese Shining Synergy, illustrated by Asako Ito',
  },
  {
    src: zoom('cs5dc-098'),
    name: 'Snorlax',
    line: '098/153 · Brave Stars V Starter Deck',
    alt: 'Snorlax 098/153 from the Simplified Chinese Brave Stars V Starter Deck, illustrated by Asako Ito',
  },
  {
    src: r2('Sword%20and%20Shield/cs6b/Cards/0049.webp'),
    name: 'Swirlix',
    line: 'Common · 049/131 · Shadow of the Blue Sea: Banish',
    alt: 'Swirlix 049/131 from the Simplified Chinese Shadow of the Blue Sea: Banish, illustrated by Asako Ito',
  },
  {
    src: r2('Chasing%20Glory/Cards/0178.webp'),
    name: 'Dunsparce',
    line: 'Common · 178/222 · Chasing Glory',
    alt: 'Dunsparce 178/222 from the Simplified Chinese Chasing Glory, illustrated by Asako Ito',
  },
  {
    src: zoom('sm-p-042'),
    name: 'Tynamo',
    line: 'Promo · 042/SM-P',
    alt: 'Tynamo promo 042/SM-P in Simplified Chinese, illustrated by Asako Ito',
  },
]

// Booster sets (not decks or gift boxes) with the most Asako Ito cards, and where to read more.
const TOP_SETS: { set: string; n: number; note: string; to?: string; label?: string }[] = [
  { set: 'Shining Synergy', n: 3, note: 'Pyukumuku and the Electrode Rare (沐), Azurill (唤)' },
  { set: 'Storming Emergence', n: 2, note: 'Cherubi (苍), Poliwag (泽)' },
  { set: 'Black Bolt', n: 1, note: 'The Audino Art Rare, 156/086', to: '/blog/black-bolt-set-guide', label: 'Black Bolt set guide' },
  { set: '30th Celebration', n: 1, note: 'Pikachu 021/103, one of the 30 Pikachu', to: '/blog/30th-celebration-set-guide', label: '30th Celebration set guide' },
  { set: 'Chasing Glory', n: 1, note: 'Dunsparce 178/222', to: '/blog/chasing-glory-set-guide', label: 'Chasing Glory set guide' },
  { set: 'Blade Awakening', n: 1, note: 'Seedot 010/204', to: '/blog/blade-awakening-set-guide', label: 'Blade Awakening set guide' },
]

const TOC = [
  { id: 'who', label: 'Who is Asako Ito?' },
  { id: 'highlights', label: 'The cards to know' },
  { id: 'at-a-glance', label: 'Her Chinese cards at a glance' },
  ...ERAS.map((e) => ({ id: e.id, label: e.label })),
  { id: 'spot', label: 'How to spot an Asako Ito card' },
  { id: 'most', label: 'Which sets have the most' },
  { id: 'collecting', label: 'Collecting them' },
  { id: 'at-ebi', label: 'Her cards in sets we stock' },
  { id: 'faq', label: 'FAQ' },
  { id: 'our-take', label: 'Our take' },
]

const FAQ = [
  {
    q: 'How many Simplified Chinese Pokémon cards has Asako Ito illustrated?',
    a: `${TOTAL} card numbers up to December 2026, from the Tynamo promo 042/SM-P in October 2022 to the Black Bolt Audino Art Rare of November 2026. Counting the random holo, Poké Ball pattern and Master Ball pattern versions, that is ${PRINTINGS} different printings, spread over ${PRODUCTS} sets, decks and products.`,
  },
  {
    q: "What is Asako Ito's rarest Simplified Chinese card?",
    a: 'Audino 156/086, an Art Rare from Black Bolt (黑雷奔流, CSV10.5C). It is her only Art Rare in Simplified Chinese. Her Pikachu 021/103 in 30th Celebration has its own rarity, Pikachu Rare, and her only Rare is Electrode 065/150 from Shining Synergy (沐).',
  },
  {
    q: 'How do I know a Chinese card is by Asako Ito?',
    a: 'Look at the bottom left of the card, just above the set code and card number. Simplified Chinese cards print the illustrator credit in Latin letters, so her cards read "Illus. Asako Ito", the same as in English or Japanese.',
  },
  {
    q: 'Does 30th Celebration have an Asako Ito card?',
    a: 'Yes. Pikachu 021/103 is hers. It is Pikachu 05/30 of the 30 Pikachu in the set, each by a different illustrator, and every 30th Celebration pack has one of the 30.',
  },
  {
    q: 'Is Asako Ito the same artist as Keiichiro Ito?',
    a: 'No. They are two different illustrators. Keiichiro Ito is credited on cards as "KEIICHIRO ITO". Asako Ito is the crochet artist, credited as "Asako Ito".',
  },
  {
    q: 'Did Asako Ito illustrate any Chinese Exclusive cards?',
    a: 'No. None of her Simplified Chinese cards is a Chinese Exclusive, the cards only released in China. Her Chinese cards are the Simplified Chinese printings of her illustrations. She also has no card in the Gem Packs so far.',
  },
  {
    q: 'Which Chinese set has the most Asako Ito cards?',
    a: 'Among booster sets, Shining Synergy has three across its packs: Pyukumuku and Electrode (沐) and Azurill (唤). The Storming Emergence GX Starter Deck has three as well: Luvdisc, Drifloon and Litwick.',
  },
  {
    q: 'Has Asako Ito been in Simplified Chinese cards from the start?',
    a: 'Yes. Simplified Chinese Pokémon cards launched on October 28, 2022. Her Tynamo promo 042/SM-P came out with the launch, three of her cards are in the Storming Emergence GX Starter Deck (起始卡组 横空出世GX) released at launch, and Cherubi and Poliwag are in the Storming Emergence booster packs.',
  },
]

export const Route = createFileRoute('/blog/asako-ito-chinese-pokemon-cards')({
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
  component: AsakoItoPost,
})

function CardTable({ era, id }: { era: Era; id: string }) {
  const rows = byEra(era)
  return (
    <div className="table-scroll" role="group" aria-labelledby={`tbl-${id}`} tabIndex={0}>
      <table className="data-table origins-table">
        <caption id={`tbl-${id}`} className="sr-only">
          Asako Ito cards in Simplified Chinese: {ERAS.find((e) => e.era === era)!.label}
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
                      full={c.img.replace('asako-ito-thumb-', 'asako-ito-zoom-')}
                      alt={`${c.en} ${c.no}, Simplified Chinese card`}
                      label={`${c.en} ${c.no}`}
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

function AsakoItoPost() {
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
    name: 'Simplified Chinese Pokémon cards illustrated by Asako Ito',
    numberOfItems: TOTAL,
    itemListElement: CARDS.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: `${c.en} ${c.no}, ${c.set} (${c.code}), illustrated by Asako Ito`,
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
        backdrop={`${SITE_URL}/assets/blog/asako-ito-backdrop-v1.webp`}
        lede={`Asako Ito makes Pokémon cards in crochet, and her cards have been part of Simplified Chinese Pokémon since the day it launched. Her Audino Art Rare from Black Bolt, her Pikachu in 30th Celebration and her Altaria are the big ones. Here are all ${TOTAL} of her Chinese cards, with the set, number and rarity of each.`}
        cta={{
          heading: 'Collect Chinese Pokémon cards',
          body: 'Browse every Simplified Chinese set, or shop the Chinese Pokémon products we stock, including Black Bolt and 30th Celebration.',
          links: [
            { to: '/sets/chinese', label: 'Chinese card lists' },
            { to: '/shop', search: { category: 'Chinese Pokémon Products' }, label: 'All Chinese products', variant: 'ghost' },
          ],
        }}
      >
        <p>
          Official Pokémon cards have been printed in Simplified Chinese for mainland China since October 2022. Asako Ito is part of
          that from launch day: three of her cards are in the Storming Emergence GX Starter Deck released at launch. By December 2026
          there are {TOTAL} Simplified Chinese cards with her name on them, across {PRODUCTS} sets, decks and products, from Sun &amp;
          Moon through Sword &amp; Shield to Scarlet &amp; Violet and 30th Celebration.
        </p>
        <p>
          Most of them are Commons and deck cards, which makes her a good artist to collect. A small Pokémon like Cherubi or Chimecho
          is just as much her work as the Art Rare, and a full run takes some looking. This guide lists every card, checked against
          Pokémon China&apos;s official card database and the credit printed on each card.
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

        <h2 id="who">Who is Asako Ito?</h2>
        <p>
          Asako Ito is a Japanese artist who makes her Pokémon card art in crochet. Each Pokémon is crocheted by hand in the style
          known as amigurumi, small stuffed figures made with a crochet hook, and the card shows a photograph of the finished piece.
          That is why her cards look so different from the drawn and painted cards around them.
        </p>
        <p>
          She has been making Pokémon cards since 2016, starting with a Poliwag in the Sun &amp; Moon era, and she is still on new sets
          today. In English, her best-known cards include the Altaria from Crown Zenith and the Audino from Black Bolt. Little
          else about her is public. As of December 2026, Japan&apos;s official card
          database lists 43 cards credited to her.
        </p>
        <p>
          Her Chinese cards carry her credit the same way as in other languages, in Latin letters at the bottom left. The illustrations
          are hers; the card text is in Simplified Chinese.
        </p>

        <h2 id="highlights">The cards to know</h2>
        <p>
          Audino 156/086 is her only Art Rare in Simplified Chinese and her highest rarity Chinese card. It is in Black Bolt (
          <Zh>黑雷奔流</Zh>), released in November 2026. Her Pikachu 021/103 in 30th Celebration is one of the set&apos;s 30 Pikachu,
          each by a different illustrator, and it is marked 05/30 on the card.
        </p>
        <p>
          Beyond those, a few stand out for where they are. Her Altaria is card 008/011 in the Pokémon Art Illustration Festival: Scene
          gift boxes (<Zh>宝可梦艺术插画庆典 景</Zh>), Electrode 065/150 from Shining Synergy is her only Rare, and her Snorlax is in two
          starter decks. Her Tynamo promo, 042/SM-P, came out with the launch.
        </p>
        <ul className="card-grid cols-4">
          {HIGHLIGHTS.map((c) => (
            <li key={c.name}>
              <figure>
                <img src={c.src} alt={c.alt} loading="lazy" width={300} height={419} />
                <figcaption>
                  <strong>{c.name}</strong>
                  {zh(c.line)}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <p>
          Want to hear when new Chinese sets come out? <a href="#release-alerts">Get email alerts for new releases</a>.
        </p>

        <h2 id="at-a-glance">Her Chinese cards at a glance</h2>
        <div className="table-scroll" role="group" aria-labelledby="tbl-glance" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-glance" className="sr-only">
              Asako Ito Simplified Chinese cards by year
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
            <strong>By era:</strong> {byEra('sm').length} Sun &amp; Moon, {byEra('swsh').length} Sword &amp; Shield and{' '}
            {byEra('sv').length} Scarlet &amp; Violet and 30th Celebration.
          </li>
          <li>
            <strong>By rarity:</strong> {CARDS.filter((c) => c.rarity === 'Common').length} Commons, one Rare, one Art Rare, one
            Pikachu Rare, and {CARDS.filter((c) => c.rarity === 'No rarity mark').length} starter deck, gift box and promo cards with
            no rarity mark.
          </li>
          <li>
            <strong>Printings:</strong> {PRINTINGS} once you count every random holo, Poké Ball pattern and Master Ball pattern version.
          </li>
          <li>
            <strong>Repeat Pokémon:</strong> Pyukumuku, Zubat, Snorlax and Espurr have two Chinese cards each.
          </li>
        </ul>
        <p className="table-note">
          One row per card number per product. Holo and pattern versions of the same card number are noted under the rarity instead
          of getting rows of their own.
        </p>

        {ERAS.map((e) => (
          <section key={e.id} aria-labelledby={e.id}>
            <h2 id={e.id}>{e.label}</h2>
            {e.era === 'sm' && (
              <p>
                Simplified Chinese launched with Sun &amp; Moon cards. Her {byEra('sm').length} cards from this era include the
                Electrode Rare and the Tynamo promo, and the two GX starter decks have five of her cards between them.
              </p>
            )}
            {e.era === 'swsh' && (
              <p>
                Sword &amp; Shield ran in Simplified Chinese from May 2023 to the end of 2024 and gave her the most cards of any era,{' '}
                {byEra('swsh').length}, including the Altaria and both Snorlax. Read more in{' '}
                <Link to="/sets/chinese">our Chinese set lists</Link>, which include every Sword &amp; Shield set.
              </p>
            )}
            {e.era === 'sv' && (
              <p>
                From January 2025 Simplified Chinese moved to Scarlet &amp; Violet, and in September 2026 came 30th Celebration. Her{' '}
                {byEra('sv').length} cards here include the Audino Art Rare, the 30th Celebration Pikachu and a promo. See{' '}
                <Link to="/blog/chinese-pokemon-sets-in-order">every Chinese set in order</Link> for where each set fits.
              </p>
            )}
            <CardTable era={e.era} id={e.id} />
          </section>
        ))}

        <h2 id="spot">How to spot an Asako Ito card</h2>
        <p>
          Modern Pokémon cards name the illustrator at the bottom left, just above the set code and card number. Simplified Chinese
          cards print the credit in Latin letters, so you are looking for <strong>Illus. Asako Ito</strong>. Next to it you will find
          the set code (for example <Zh>CS6bC</Zh> or CSV10.5C) and the card number, which is how each card in the tables above is
          listed.
        </p>
        <ol>
          <li>Find the credit line at the bottom left: Illus. Asako Ito.</li>
          <li>Read the set code and number on the line below it, and match them to the tables above.</li>
          <li>
            Check for a version: on Common and Rare cards, a random holo or a Poké Ball or Master Ball pattern holo has the same number
            as the standard card.
          </li>
          <li>
            Mind the name. KEIICHIRO ITO is a different illustrator, and so is Masako Tomii, whose name is easy to misread at a glance.
          </li>
        </ol>
        <p>
          New to Chinese cards? Our <Link to="/blog/chinese-pokemon-sets-in-order">Chinese sets in order</Link> guide explains how the
          sets fit together, and every <Link to="/sets/chinese">Chinese set list</Link> shows each card&apos;s number and rarity.
        </p>

        <h2 id="most">Which sets have the most</h2>
        <p>
          The Storming Emergence GX Starter Deck has three of her cards, and the Shining Synergy GX Starter Deck and Starter Deck 100
          have two each. Among the sets sold in booster packs, these have the most:
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-most" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-most" className="sr-only">
              Simplified Chinese booster sets with the most Asako Ito cards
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
          Shining Synergy and Storming Emergence were each split into packs with their own card lists, so their totals are spread over
          those packs. Every other booster set has one card of hers at most.
        </p>

        <h2 id="collecting">Collecting them</h2>
        <p>
          The Commons turn up in booster packs and are easy to find as singles. The starter decks, the Battle Party product and the
          Art Illustration Festival gift boxes are another matter: those cards only come with the product. Her Scarlet &amp; Violet
          promo, Sandygast 188/SV-P, came in Pokémon China&apos;s Event Special Pack Vol. 2.
        </p>
        <p>
          For a master set of her Scarlet &amp; Violet cards, remember the versions. Seedot, Dunsparce and the Sandygast promo each have
          a Poké Ball pattern and a Master Ball pattern version, so each is three cards. The Audino Art Rare and the Pikachu have one
          version each. Her Sun &amp; Moon and Sword &amp; Shield Commons have a random holo version alongside the standard card.
        </p>

        <h2 id="at-ebi">Her cards in sets we stock</h2>
        <p>
          Several of the sets with her cards are in our shop. The Audino Art Rare is in{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-black-bolt-slim-booster-box' }}>
            Black Bolt
          </Link>
          , and her Pikachu is in the{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-30th-celebration-booster-box' }}>
            30th Celebration booster box
          </Link>
          . Her Commons are also in{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-chasing-glory-slim-booster-box' }}>
            Chasing Glory
          </Link>{' '}
          (Dunsparce) and{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-blade-awakening-slim-booster-box' }}>
            Blade Awakening
          </Link>{' '}
          (Seedot).
        </p>
        <p>More guides:</p>
        <ul>
          <li>
            <Link to="/blog/black-bolt-set-guide">Black Bolt set guide</Link>
          </li>
          <li>
            <Link to="/blog/30th-celebration-set-guide">30th Celebration set guide</Link>
          </li>
          <li>
            <Link to="/blog/chasing-glory-set-guide">Chasing Glory set guide</Link>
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
          Asako Ito&apos;s crochet cards are some of the easiest to pick out in a binder, and it is good to see them in Simplified
          Chinese from launch day. The Audino Art Rare is the card to chase, and her 30th Celebration Pikachu belongs in any run of all 30
          Pikachu. With {TOTAL} cards, most of them Commons and deck cards, a full page of her Chinese cards is a project you
          can finish.
        </p>

        <h2 id="release-alerts">New release alerts</h2>
        <BlogEmailSignup
          heading="Get email alerts for new releases"
          body="Leave your email and we will let you know about new Simplified Chinese Pokémon sets and products."
          source="blog-asako-ito-chinese-pokemon-cards"
          doneText="You're on the list."
        />
      </BlogPostLayout>
    </>
  )
}
