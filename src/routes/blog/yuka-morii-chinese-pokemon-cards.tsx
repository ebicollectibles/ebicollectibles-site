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

const post = BLOG_POSTS.find((p) => p.slug === 'yuka-morii-chinese-pokemon-cards')!

const asset = (name: string) => `${SITE_URL}/assets/blog/yuka-morii-${name}-v1.webp`
const r2 = (path: string) => `${R2_IMAGE_HOST}/Chinese/${path}`
/** 120px table thumbnails of official card images, for cards not in our set data. */
const thumb = (name: string) => `${SITE_URL}/assets/blog/yuka-morii-thumb-${name}-v1.webp`
/** Larger official card images (about 600px wide) for the tap-to-enlarge view, where Pokémon China publishes one. */
const zoomImg = (name: string) => `${SITE_URL}/assets/blog/yuka-morii-zoom-${name}.webp`

type Era = 'sm' | 'swsh' | 'sv'

interface MoriiCard {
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
  /** Larger image for the enlarged view, when a sharper official image exists */
  zoom?: string
}

// Every Simplified Chinese Pokémon TCG card credited to Yuka Morii, up to
// December 17, 2026. Built from Pokémon China's official card database
// (illustrator field, card number, rarity and product release date; data as
// of 2026-12-12), and every card checked against the "Illus. Yuka Morii"
// credit printed on the official card image. One row per card number per
// product: the same card in several products (Collect 151's four releases,
// the Radiant Energy theme pack in five gift boxes, the White Flare Coin
// Set) is one row, and holo, Poké Ball and Master Ball versions are listed
// under "versions" instead of as rows. Starter deck and promo cards carry no
// rarity mark. 30th Celebration is grouped with Scarlet & Violet here.
// Do not describe the artwork: only official text and what is printed on the card.
const CARDS: MoriiCard[] = [
  { era: 'sm', set: "Sun & Moon promo", zhSet: "特典卡·太阳&月亮", code: 'SM-P', no: '050/SM-P', en: "Rowlet", zh: "木木枭", rarity: 'No rarity mark', year: 2022, img: asset('rowlet-sm-p-050') },
  { era: 'sm', set: "Storming Emergence GX Starter Deck", zhSet: "起始卡组 横空出世GX", code: 'CSM1DC', no: '093/324', en: "Joltik", zh: "电电虫", rarity: 'No rarity mark', year: 2022, img: thumb('csm1dc-093') },
  { era: 'sm', set: "Storming Emergence GX Starter Deck", zhSet: "起始卡组 横空出世GX", code: 'CSM1DC', no: '103/324', en: "Gulpin", zh: "溶食兽", rarity: 'No rarity mark', year: 2022, img: thumb('csm1dc-103') },
  { era: 'sm', set: "Storming Emergence GX Starter Deck", zhSet: "起始卡组 横空出世GX", code: 'CSM1DC', no: '104/324', en: "Swalot", zh: "吞食兽", rarity: 'No rarity mark', year: 2022, img: thumb('csm1dc-104') },
  { era: 'sm', set: "Storming Emergence GX Starter Deck", zhSet: "起始卡组 横空出世GX", code: 'CSM1DC', no: '138/324', en: "Binacle", zh: "龟脚脚", rarity: 'No rarity mark', year: 2022, img: thumb('csm1dc-138') },
  { era: 'sm', set: "Storming Emergence GX Starter Deck", zhSet: "起始卡组 横空出世GX", code: 'CSM1DC', no: '164/324', en: "Alolan Dugtrio", zh: "阿罗拉 三地鼠", rarity: 'No rarity mark', year: 2022, img: thumb('csm1dc-164') },
  { era: 'sm', set: "Storming Emergence GX Starter Deck", zhSet: "起始卡组 横空出世GX", code: 'CSM1DC', no: '188/324', en: "Ralts", zh: "拉鲁拉丝", rarity: 'No rarity mark', year: 2022, img: thumb('csm1dc-188') },
  { era: 'sm', set: "Storming Emergence (赫)", zhSet: "补充包 横空出世 赫", code: 'CSM1aC', no: '046/151', en: "Trubbish", zh: "破破袋", rarity: 'Common', year: 2022, versions: 'Standard and random holo', img: thumb('csm1ac-046') },
  { era: 'sm', set: "Storming Emergence (赫)", zhSet: "补充包 横空出世 赫", code: 'CSM1aC', no: '097/151', en: "Shelgon", zh: "甲壳龙", rarity: 'Uncommon', year: 2022, versions: 'Standard and random holo', img: thumb('csm1ac-097') },
  { era: 'sm', set: "Storming Emergence (苍)", zhSet: "补充包 横空出世 苍", code: 'CSM1bC', no: '004/151', en: "Exeggcute", zh: "蛋蛋", rarity: 'Common', year: 2022, versions: 'Standard and random holo', img: thumb('csm1bc-004') },
  { era: 'sm', set: "Battle Elite", zhSet: "强化包 对战精英", code: 'CSM1.5C', no: '007/060', en: "Pachirisu", zh: "帕奇利兹", rarity: 'Common', year: 2022, versions: 'Standard and random holo', img: thumb('csm1-5c-007') },
  { era: 'sm', set: "Shining Synergy GX Starter Deck", zhSet: "起始卡组 交相辉映GX", code: 'CSM2DC', no: '003/342', en: "Kakuna", zh: "铁壳蛹", rarity: 'No rarity mark', year: 2023, img: thumb('csm2dc-003') },
  { era: 'sm', set: "Shining Synergy GX Starter Deck", zhSet: "起始卡组 交相辉映GX", code: 'CSM2DC', no: '009/342', en: "Venonat", zh: "毛球", rarity: 'No rarity mark', year: 2023, img: thumb('csm2dc-009') },
  { era: 'sm', set: "Shining Synergy GX Starter Deck", zhSet: "起始卡组 交相辉映GX", code: 'CSM2DC', no: '025/342', en: "Grubbin", zh: "强颚鸡母虫", rarity: 'No rarity mark', year: 2023, img: thumb('csm2dc-025') },
  { era: 'sm', set: "Shining Synergy GX Starter Deck", zhSet: "起始卡组 交相辉映GX", code: 'CSM2DC', no: '044/342', en: "Darumaka", zh: "火红不倒翁", rarity: 'No rarity mark', year: 2023, img: thumb('csm2dc-044') },
  { era: 'sm', set: "Shining Synergy GX Starter Deck", zhSet: "起始卡组 交相辉映GX", code: 'CSM2DC', no: '147/342', en: "Relicanth", zh: "古空棘鱼", rarity: 'No rarity mark', year: 2023, img: thumb('csm2dc-147') },
  { era: 'sm', set: "Shining Synergy GX Starter Deck", zhSet: "起始卡组 交相辉映GX", code: 'CSM2DC', no: '175/342', en: "Sandile", zh: "黑眼鳄", rarity: 'No rarity mark', year: 2023, img: thumb('csm2dc-175') },
  { era: 'sm', set: "Shining Synergy (沐)", zhSet: "补充包 交相辉映 沐", code: 'CSM2aC', no: '002/150', en: "Grubbin", zh: "强颚鸡母虫", rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: thumb('csm2ac-002') },
  { era: 'sm', set: "Shining Synergy (沐)", zhSet: "补充包 交相辉映 沐", code: 'CSM2aC', no: '058/150', en: "Alolan Geodude", zh: "阿罗拉 小拳石", rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: thumb('csm2ac-058') },
  { era: 'sm', set: "Shining Synergy (魁)", zhSet: "补充包 交相辉映 魁", code: 'CSM2bC', no: '008/150', en: "Kakuna", zh: "铁壳蛹", rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: thumb('csm2bc-008') },
  { era: 'sm', set: "Shining Synergy (唤)", zhSet: "补充包 交相辉映 唤", code: 'CSM2cC', no: '026/150', en: "Darumaka", zh: "火红不倒翁", rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: thumb('csm2cc-026') },
  { era: 'sm', set: "Shining Synergy (唤)", zhSet: "补充包 交相辉映 唤", code: 'CSM2cC', no: '059/150', en: "Sandile", zh: "黑眼鳄", rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: thumb('csm2cc-059') },
  { era: 'sm', set: "Striking Competition", zhSet: "强化包 炫奇争胜", code: 'CSM2.5C', no: '022/061', en: "Mimikyu", zh: "谜拟丘", rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: thumb('csm2-5c-022') },
  { era: 'sm', set: "Striking Competition", zhSet: "强化包 炫奇争胜", code: 'CSM2.5C', no: '063/061', en: "Venusaur & Snivy-GX", zh: "妙蛙花&藤藤蛇GX", rarity: 'Super Rare', year: 2023, img: asset('venusaur-snivy-gx-csm2-5-063') },
  { era: 'sm', set: "Battle Party Set: Darkness", zhSet: "对战派对组合 恶", code: 'CSMPgC', no: '002/024', en: "Larvitar", zh: "沙基拉斯", rarity: 'No rarity mark', year: 2023, versions: 'Standard and random holo', img: thumb('csmpgc-002') },
  { era: 'swsh', set: "Dynamax Clash V Starter Deck", zhSet: "起始卡组 极巨争锋V", code: 'CS1DC', no: '004/207', en: "Weedle", zh: "独角虫", rarity: 'No rarity mark', year: 2023, img: thumb('cs1dc-004') },
  { era: 'swsh', set: "Dynamax Clash V Starter Deck", zhSet: "起始卡组 极巨争锋V", code: 'CS1DC', no: '138/207', en: "Ferroseed", zh: "种子铁球", rarity: 'No rarity mark', year: 2023, img: thumb('cs1dc-138') },
  { era: 'swsh', set: "Dynamax Clash: Thunder", zhSet: "补充包 极巨争锋 雷", code: 'CS1aC', no: '067/135', en: "Sandygast", zh: "沙丘娃", rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs1a/Cards/0067.webp') },
  { era: 'swsh', set: "Dynamax Clash: Thunder", zhSet: "补充包 极巨争锋 雷", code: 'CS1aC', no: '116/135', en: "Bunnelby", zh: "掘掘兔", rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs1a/Cards/0116.webp') },
  { era: 'swsh', set: "Dynamax Clash: Flame", zhSet: "补充包 极巨争锋 焰", code: 'CS1bC', no: '022/136', en: "Bounsweet", zh: "甜竹竹", rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs1b/Cards/0022.webp') },
  { era: 'swsh', set: "Vivid Portrayals: Obsidian", zhSet: "补充包 浓墨重彩 黎", code: 'CS2aC', no: '053/115', en: "Drilbur", zh: "螺钉地鼠", rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs2a/Cards/0053.webp') },
  { era: 'swsh', set: "Vivid Portrayals: Indigo", zhSet: "补充包 浓墨重彩 靛", code: 'CS2bC', no: '064/115', en: "Dedenne", zh: "咚咚鼠", rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs2b/Cards/0064.webp') },
  { era: 'swsh', set: "Brilliant Counterattack", zhSet: "强化包 璀璨反击", code: 'CS2.5C', no: '006/059', en: "Torchic", zh: "火稚鸡", rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs2-5/Cards/0006.webp') },
  { era: 'swsh', set: "Brilliant Counterattack", zhSet: "强化包 璀璨反击", code: 'CS2.5C', no: '042/059', en: "Taillow", zh: "傲骨燕", rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs2-5/Cards/0042.webp') },
  { era: 'swsh', set: "Primordial Arts: Overgrow", zhSet: "补充包 洪荒演武 茂", code: 'CS3aC', no: '019/125', en: "Salandit", zh: "夜盗火蜥", rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs3a/Cards/0019.webp') },
  { era: 'swsh', set: "Primordial Arts: Overgrow", zhSet: "补充包 洪荒演武 茂", code: 'CS3aC', no: '068/125', en: "Clobbopus", zh: "拳拳蛸", rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs3a/Cards/0068.webp') },
  { era: 'swsh', set: "Scorching Skies", zhSet: "强化包 怒炎灼天", code: 'CS3.5C', no: '007/066', en: "Castform Sunny Form", zh: "飘浮泡泡 太阳的样子", rarity: 'Common', year: 2024, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs3-5/Cards/0007.webp'), zoom: zoomImg('cs3-5c-007-v1') },
  { era: 'swsh', set: "Scorching Skies", zhSet: "强化包 怒炎灼天", code: 'CS3.5C', no: '014/066', en: "Sizzlipede", zh: "烧火蚣", rarity: 'Common', year: 2024, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs3-5/Cards/0014.webp') },
  { era: 'swsh', set: "Scorching Skies", zhSet: "强化包 怒炎灼天", code: 'CS3.5C', no: '031/066', en: "Woobat", zh: "滚滚蝙蝠", rarity: 'Common', year: 2024, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs3-5/Cards/0031.webp') },
  { era: 'swsh', set: "Nine Colors Gathering: Friends", zhSet: "补充包 九彩汇聚 朋", code: 'CS4aC', no: '050/132', en: "Tynamo", zh: "麻麻小鱼", rarity: 'Common', year: 2024, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs4a/Cards/0050.webp') },
  { era: 'swsh', set: "Nine Colors Gathering: Friends", zhSet: "补充包 九彩汇聚 朋", code: 'CS4aC', no: '071/132', en: "Pumpkaboo", zh: "南瓜精", rarity: 'Common', year: 2024, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs4a/Cards/0071.webp') },
  { era: 'swsh', set: "Nine Colors Gathering: Origin", zhSet: "补充包 九彩汇聚 源", code: 'CS4bC', no: '035/132', en: "Snom", zh: "雪吞虫", rarity: 'Common', year: 2024, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs4b/Cards/0035.webp') },
  { era: 'swsh', set: "Radiant Energy theme pack", zhSet: "辉耀能量", code: 'CS4.1C', no: '001/004', en: "Ducklett", zh: "鸭宝宝", rarity: 'No rarity mark', year: 2024, note: 'In the Radiant Energy Art Sleeves and Collection Binder gift boxes', img: asset('ducklett-radiant-energy-001'), zoom: zoomImg('cs4-1c-001-v1') },
  { era: 'swsh', set: "Final Flame Dance", zhSet: "强化包 终末炎舞", code: 'CS4.5C', no: '029/063', en: "Sandshrew", zh: "穿山鼠", rarity: 'Common', year: 2024, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs4-5/Cards/0029.webp') },
  { era: 'swsh', set: "Starter Deck 100", zhSet: "起始卡组100", code: 'CS4DaC', no: '068/414', en: "Salandit", zh: "夜盗火蜥", rarity: 'No rarity mark', year: 2024, img: thumb('cs4dac-068') },
  { era: 'swsh', set: "Starter Deck 100", zhSet: "起始卡组100", code: 'CS4DaC', no: '074/414', en: "Sizzlipede", zh: "烧火蚣", rarity: 'No rarity mark', year: 2024, img: thumb('cs4dac-074') },
  { era: 'swsh', set: "Starter Deck 100", zhSet: "起始卡组100", code: 'CS4DaC', no: '085/414', en: "Staryu", zh: "海星星", rarity: 'No rarity mark', year: 2024, versions: 'Standard and random holo', img: thumb('cs4dac-085') },
  { era: 'swsh', set: "Starter Deck 100", zhSet: "起始卡组100", code: 'CS4DaC', no: '183/414', en: "Woobat", zh: "滚滚蝙蝠", rarity: 'No rarity mark', year: 2024, img: thumb('cs4dac-183') },
  { era: 'swsh', set: "Starter Deck 100", zhSet: "起始卡组100", code: 'CS4DaC', no: '205/414', en: "Sandshrew", zh: "穿山鼠", rarity: 'No rarity mark', year: 2024, img: thumb('cs4dac-205') },
  { era: 'swsh', set: "Starter Deck 100", zhSet: "起始卡组100", code: 'CS4DaC', no: '243/414', en: "Clobbopus", zh: "拳拳蛸", rarity: 'No rarity mark', year: 2024, img: thumb('cs4dac-243') },
  { era: 'swsh', set: "Brave Stars V Starter Deck", zhSet: "勇魅群星 V起始卡组", code: 'CS5DC', no: '028/153', en: "Staryu", zh: "海星星", rarity: 'No rarity mark', year: 2024, img: thumb('cs5dc-028') },
  { era: 'swsh', set: "Brave Stars V Starter Deck", zhSet: "勇魅群星 V起始卡组", code: 'CS5DC', no: '076/153', en: "Murkrow", zh: "黑暗鸦", rarity: 'No rarity mark', year: 2024, img: thumb('cs5dc-076') },
  { era: 'swsh', set: "Brave Stars: Brave", zhSet: "补充包 勇魅群星 勇", code: 'CS5bC', no: '026/128', en: "Wormadam", zh: "结草贵妇", rarity: 'Uncommon', year: 2024, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs5b/Cards/0026.webp') },
  { era: 'swsh', set: "Brave Stars: Brave", zhSet: "补充包 勇魅群星 勇", code: 'CS5bC', no: '089/128', en: "Shieldon", zh: "盾甲龙", rarity: 'Uncommon', year: 2024, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs5b/Cards/0089.webp') },
  { era: 'swsh', set: "Shadow of Glory", zhSet: "强化包 暗影夺辉", code: 'CS5.5C', no: '009/066', en: "Litwick", zh: "烛光灵", rarity: 'Common', year: 2024, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs5-5/Cards/0009.webp') },
  { era: 'swsh', set: "Shadow of Glory", zhSet: "强化包 暗影夺辉", code: 'CS5.5C', no: '043/066', en: "Machop", zh: "腕力", rarity: 'Common', year: 2024, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs5-5/Cards/0043.webp') },
  { era: 'swsh', set: "Shadow of the Blue Sea: Roar", zhSet: "补充包 碧海暗影 啸", code: 'CS6aC', no: '092/131', en: "Pawniard", zh: "驹刀小兵", rarity: 'Common', year: 2024, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs6a/Cards/0092.webp') },
  { era: 'swsh', set: "Shadow of the Blue Sea: Banish", zhSet: "补充包 碧海暗影 逐", code: 'CS6bC', no: '067/131', en: "Baltoy", zh: "天秤偶", rarity: 'Common', year: 2024, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs6b/Cards/0067.webp'), zoom: zoomImg('cs6bc-067-v1') },
  { era: 'swsh', set: "Shadow of the Blue Sea: Banish", zhSet: "补充包 碧海暗影 逐", code: 'CS6bC', no: '156/131', en: "Drapion V", zh: "龙王蝎V", rarity: 'Special Art Rare', year: 2024, img: r2('Sword%20and%20Shield/cs6b/Cards/0156.webp') },
  { era: 'swsh', set: "Victory Stars", zhSet: "强化包 胜象星引", code: 'CS6.5C', no: '002/072', en: "Seedot", zh: "橡实果", rarity: 'Common', year: 2024, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs6-5/Cards/0002.webp') },
  { era: 'swsh', set: "Variety Treasure Box", zhSet: "收藏周边礼盒 百变宝盒", code: 'CSZC', no: '014/066', en: "Pumpkaboo", zh: "南瓜精", rarity: 'No rarity mark', year: 2024, img: thumb('cszc-014'), zoom: zoomImg('cszc-014-v2') },
  { era: 'sv', set: "Collect 151", zhSet: "收集啦151", code: '151C', no: '081/151', en: "Magnemite", zh: "小磁怪", rarity: 'Common', year: 2025, versions: 'Standard, Poké Ball and Master Ball pattern', note: 'In all four Collect 151 releases', img: r2('Collect%20151/Cards/0081.webp'), zoom: zoomImg('151c-081-v1') },
  { era: 'sv', set: "Collect 151", zhSet: "收集啦151", code: '151C', no: '082/151', en: "Magneton", zh: "三合一磁怪", rarity: 'Uncommon', year: 2025, versions: 'Standard, Poké Ball and Master Ball pattern', note: 'In all four Collect 151 releases', img: r2('Collect%20151/Cards/0082.webp'), zoom: zoomImg('151c-082-v1') },
  { era: 'sv', set: "Eternal Birth", zhSet: "补充包 亘古开来", code: 'CSV1C', no: '082/127', en: "Stonjourner", zh: "巨石丁", rarity: 'Common', year: 2025, versions: 'Standard, Poké Ball and Master Ball pattern', img: r2('Eternal%20Birth%20CSV1/Cards/0082.webp') },
  { era: 'sv', set: "Miracle Journey", zhSet: "补充包 奇迹启程", code: 'CSV2C', no: '066/128', en: "Sinistea", zh: "来悲茶", rarity: 'Common', year: 2025, versions: 'Standard, Poké Ball and Master Ball pattern', img: r2('Miracle%20Journey%20CSV2/Cards/0066.webp') },
  { era: 'sv', set: "Miracle Journey", zhSet: "补充包 奇迹启程", code: 'CSV2C', no: '102/128', en: "Starly", zh: "姆克儿", rarity: 'Common', year: 2025, versions: 'Standard, Poké Ball and Master Ball pattern', img: r2('Miracle%20Journey%20CSV2/Cards/0102.webp') },
  { era: 'sv', set: "Fearless Terastal", zhSet: "补充包 无畏太晶", code: 'CSV3C', no: '025/130', en: "Larvesta", zh: "燃烧虫", rarity: 'Common', year: 2025, versions: 'Standard, Poké Ball and Master Ball pattern', img: r2('Fearless%20Terastal%20CSV3/Cards/0025.webp') },
  { era: 'sv', set: "Reward Round", zhSet: "补充包 嘉奖回合", code: 'CSV4C', no: '035/129', en: "Pincurchin", zh: "啪嚓海胆", rarity: 'Common', year: 2025, versions: 'Standard, Poké Ball and Master Ball pattern', img: r2('Reward%20Round%20CSV4/Cards/0035.webp') },
  { era: 'sv', set: "Reward Round", zhSet: "补充包 嘉奖回合", code: 'CSV4C', no: '106/129', en: "Lillipup", zh: "小约克", rarity: 'Common', year: 2025, versions: 'Standard, Poké Ball and Master Ball pattern', img: r2('Reward%20Round%20CSV4/Cards/0106.webp') },
  { era: 'sv', set: "Black Crystal Blaze", zhSet: "补充包 黑晶炽诚", code: 'CSV5C', no: '025/129', en: "Octillery", zh: "章鱼桶", rarity: 'Common', year: 2025, versions: 'Standard, Poké Ball and Master Ball pattern', img: r2('Dark%20Crystal%20Blaze%20CSV5/Cards/0025.webp') },
  { era: 'sv', set: "Black Crystal Blaze", zhSet: "补充包 黑晶炽诚", code: 'CSV5C', no: '050/129', en: "Toxel", zh: "电音婴", rarity: 'Common', year: 2025, versions: 'Standard, Poké Ball and Master Ball pattern', img: r2('Dark%20Crystal%20Blaze%20CSV5/Cards/0050.webp') },
  { era: 'sv', set: "Travels theme pack", zhSet: "游历专题包", code: 'CSVL2C', no: '112/052', en: "Aipom", zh: "长尾怪手", rarity: 'No rarity mark', year: 2025, img: thumb('csvl2c-112') },
  { era: 'sv', set: "Blade Awakening", zhSet: "补充包 利刃猛醒", code: 'CSV7C', no: '064/204', en: "Froakie", zh: "呱呱泡蛙", rarity: 'Common', year: 2026, versions: 'Standard, Poké Ball and Master Ball pattern', img: r2('Blade%20Awakening/Cards/0064.webp') },
  { era: 'sv', set: "Blade Awakening", zhSet: "补充包 利刃猛醒", code: 'CSV7C', no: '170/204', en: "Minccino", zh: "泡沫栗鼠", rarity: 'Common', year: 2026, versions: 'Standard, Poké Ball and Master Ball pattern', img: r2('Blade%20Awakening/Cards/0170.webp') },
  { era: 'sv', set: "Battle Academy", zhSet: "对战学院", code: 'CSVSC', no: '040/066', en: "Melmetal", zh: "美录坦", rarity: 'No rarity mark', year: 2026, img: thumb('csvsc-040') },
  { era: 'sv', set: "Event Special Pack Vol. 1", zhSet: "活动特别包 第一弹", code: 'SV-P', no: '134/SV-P', en: "Octillery", zh: "章鱼桶", rarity: 'No rarity mark', year: 2026, versions: 'Standard, Poké Ball and Master Ball pattern', img: thumb('sv-p-134') },
  { era: 'sv', set: "Gem Vol 4", zhSet: "宝石包 VOL.4", code: 'CBB4C', no: '1501/07 to 1506/07', en: "Minccino", zh: "泡沫栗鼠", rarity: 'Common to Double Rare', year: 2026, versions: 'Gem Pack versions 01 to 06 (the 07 full art is by another artist)', img: r2('Gem%204/Cards/1501.webp') },
  { era: 'sv', set: "Brilliant Fantasy", zhSet: "补充包 璀璨诡幻", code: 'CSV8C', no: '060/207', en: "Chewtle", zh: "咬咬龟", rarity: 'Common', year: 2026, versions: 'Standard, Poké Ball and Master Ball pattern', img: r2('Brilliant%20Fantasy/Cards/0060.webp') },
  { era: 'sv', set: "Stellar Crystal", zhSet: "补充包 星彩晶璃", code: 'CSV9C', no: '148/208', en: "Applin", zh: "啃果虫", rarity: 'Common', year: 2026, versions: 'Standard, Poké Ball and Master Ball pattern', img: r2('Stellar%20Crystal/Cards/0148.webp') },
  { era: 'sv', set: "Mission Reward Pack Vol. 8", zhSet: "任务奖赏包 第八弹", code: 'SV-P', no: '247/SV-P', en: "Froakie", zh: "呱呱泡蛙", rarity: 'No rarity mark', year: 2026, img: thumb('sv-p-247') },
  { era: 'sv', set: "Chasing Glory", zhSet: "补充包 共逐荣光", code: 'CSV10C', no: '020/222', en: "Smoliv", zh: "迷你芙", rarity: 'Common', year: 2026, versions: 'Standard, Poké Ball and Master Ball pattern', img: r2('Chasing%20Glory/Cards/0020.webp') },
  { era: 'sv', set: "Happy Set: Dragonite, Mewtwo, Camerupt and Poltchageist", zhSet: "嗨皮组合 快龙&超梦&喷火驼&来悲粗茶", code: 'CSVH5eC', no: '006/049', en: "Karrablast", zh: "盖盖虫", rarity: 'No rarity mark', year: 2026, versions: 'Standard, Poké Ball and Master Ball pattern', img: thumb('csvh5ec-006') },
  { era: 'sv', set: "30th Celebration", zhSet: "补充包 30周年庆典", code: '30thC', no: '101/103', en: "Ultra Ball", zh: "高级球", rarity: 'Common', year: 2026, img: r2('30th%20Celebration/Cards/0101.webp'), zoom: zoomImg('30thc-101-v1') },
  { era: 'sv', set: "30th Celebration", zhSet: "补充包 30周年庆典", code: '30thC', no: '102/103', en: "Poké Pad", zh: "宝可平板", rarity: 'Common', year: 2026, img: r2('30th%20Celebration/Cards/0102.webp'), zoom: zoomImg('30thc-102-v1') },
  { era: 'sv', set: "30th Celebration", zhSet: "补充包 30周年庆典", code: '30thC', no: '103/103', en: "Switch", zh: "宝可梦交替", rarity: 'Common', year: 2026, img: r2('30th%20Celebration/Cards/0103.webp'), zoom: zoomImg('30thc-103-v1') },
  { era: 'sv', set: "White Flare", zhSet: "补充包 白焰迸涌", code: 'CSV10.6C', no: '068/086', en: "Durant", zh: "铁蚁", rarity: 'Uncommon', year: 2026, versions: 'Standard, Poké Ball and Master Ball pattern', note: 'Also in the White Flare Coin Set', img: r2('White%20Flare/Cards/0068.webp') },
  { era: 'sv', set: "White Flare", zhSet: "补充包 白焰迸涌", code: 'CSV10.6C', no: '148/086', en: "Klinklang", zh: "齿轮怪", rarity: 'Art Rare', year: 2026, img: r2('White%20Flare/Cards/0148.webp') },
]

const ERAS: { era: Era; id: string; label: string }[] = [
  { era: 'sm', id: 'sun-moon', label: 'Sun & Moon era, 2022 to 2023' },
  { era: 'swsh', id: 'sword-shield', label: 'Sword & Shield era, 2023 to 2024' },
  { era: 'sv', id: 'scarlet-violet', label: 'Scarlet & Violet era and 30th Celebration, 2025 to 2026' },
]

/** Printings of one row: each version counts once (Gem Pack Minccino has six). */
const printings = (c: MoriiCard) =>
  c.code === 'CBB4C' ? 6 : c.versions?.startsWith('Standard, Poké Ball') ? 3 : c.versions?.startsWith('Standard and') ? 2 : 1
const TOTAL = CARDS.length
const PRINTINGS = CARDS.reduce((n, c) => n + printings(c), 0)
const PRODUCTS = new Set(CARDS.map((c) => c.set)).size
const byEra = (e: Era) => CARDS.filter((c) => c.era === e)
const YEARS = [2022, 2023, 2024, 2025, 2026].map((y) => ({ year: y, n: CARDS.filter((c) => c.year === y).length }))

// The cards worth knowing. Images: Pokémon China's official card images.
const HIGHLIGHTS: { src: string; name: string; line: string; alt: string }[] = [
  {
    src: r2('Sword%20and%20Shield/cs6b/Cards/0156.webp'),
    name: 'Drapion V',
    line: 'Special Art Rare · 156/131 · Shadow of the Blue Sea: Banish',
    alt: 'Drapion V Special Art Rare 156/131 from the Simplified Chinese Shadow of the Blue Sea: Banish, illustrated by Yuka Morii',
  },
  {
    src: asset('venusaur-snivy-gx-csm2-5-063'),
    name: 'Venusaur & Snivy-GX',
    line: 'Super Rare · 063/061 · Striking Competition',
    alt: 'Venusaur & Snivy-GX Super Rare 063/061 from the Simplified Chinese Striking Competition, illustrated by Yuka Morii',
  },
  {
    src: r2('White%20Flare/Cards/0148.webp'),
    name: 'Klinklang',
    line: 'Art Rare · 148/086 · White Flare',
    alt: 'Klinklang Art Rare 148/086 from the Simplified Chinese White Flare, illustrated by Yuka Morii',
  },
  {
    src: r2('30th%20Celebration/Cards/0101.webp'),
    name: 'Ultra Ball',
    line: '101/103 · 30th Celebration',
    alt: 'Ultra Ball 101/103 from the Simplified Chinese 30th Celebration, illustrated by Yuka Morii',
  },
  {
    src: r2('Gem%204/Cards/1506.webp'),
    name: 'Minccino',
    line: 'Double Rare version · 1506/07 · Gem Vol 4',
    alt: 'Minccino 1506/07, the Double Rare version from Gem Vol 4, illustrated by Yuka Morii',
  },
  {
    src: r2('Collect%20151/Cards/0081.webp'),
    name: 'Magnemite',
    line: '081/151 · Collect 151',
    alt: 'Magnemite 081/151 from the Simplified Chinese Collect 151, illustrated by Yuka Morii',
  },
  {
    src: asset('ducklett-radiant-energy-001'),
    name: 'Ducklett',
    line: '001/004 · Radiant Energy theme pack',
    alt: 'Ducklett 001/004 from the Simplified Chinese Radiant Energy theme pack, illustrated by Yuka Morii',
  },
  {
    src: asset('rowlet-sm-p-050'),
    name: 'Rowlet',
    line: 'Promo · 050/SM-P',
    alt: 'Rowlet promo 050/SM-P in Simplified Chinese, illustrated by Yuka Morii',
  },
]

// Booster sets (not decks or gift boxes) with the most Yuka Morii cards, and where to read more.
const TOP_SETS: { set: string; n: number; note: string; to?: string; label?: string }[] = [
  { set: 'Shining Synergy', n: 5, note: 'Across its three packs: Grubbin and Alolan Geodude (沐), Kakuna (魁), Darumaka and Sandile (唤)' },
  { set: '30th Celebration', n: 3, note: 'Ultra Ball, Poké Pad and Switch, 101 to 103/103', to: '/blog/30th-celebration-set-guide', label: '30th Celebration set guide' },
  { set: 'Scorching Skies', n: 3, note: 'Castform Sunny Form, Sizzlipede and Woobat' },
  { set: 'Storming Emergence', n: 3, note: 'Trubbish and Shelgon (赫), Exeggcute (苍)' },
  { set: 'Collect 151', n: 2, note: 'Magnemite and Magneton, in every release' },
  { set: 'White Flare', n: 2, note: 'Durant and the Klinklang Art Rare', to: '/blog/white-flare-set-guide', label: 'White Flare set guide' },
]

const TOC = [
  { id: 'who', label: 'Who is Yuka Morii?' },
  { id: 'highlights', label: 'The cards to know' },
  { id: 'at-a-glance', label: 'Her Chinese cards at a glance' },
  ...ERAS.map((e) => ({ id: e.id, label: e.label })),
  { id: 'spot', label: 'How to spot a Yuka Morii card' },
  { id: 'most', label: 'Which sets have the most' },
  { id: 'collecting', label: 'Collecting them' },
  { id: 'at-ebi', label: 'Her cards in sets we stock' },
  { id: 'faq', label: 'FAQ' },
  { id: 'our-take', label: 'Our take' },
]

const FAQ = [
  {
    q: 'How many Simplified Chinese Pokémon cards has Yuka Morii illustrated?',
    a: `${TOTAL} card numbers up to December 2026, from the Rowlet promo 050/SM-P in October 2022 to the White Flare cards of November 2026. Counting the random holo, Poké Ball pattern and Master Ball pattern versions and the six Gem Pack versions of Minccino, that is ${PRINTINGS} different printings, spread over ${PRODUCTS} sets, decks and products.`,
  },
  {
    q: "What is Yuka Morii's rarest Simplified Chinese card?",
    a: 'Drapion V 156/131, a Special Art Rare from Shadow of the Blue Sea: Banish (碧海暗影 逐, CS6bC). It is her only Special Art Rare in Simplified Chinese. She also has one Super Rare, Venusaur & Snivy-GX 063/061 from Striking Competition, and one Art Rare, Klinklang 148/086 from White Flare.',
  },
  {
    q: 'How do I know a Chinese card is by Yuka Morii?',
    a: 'Look at the bottom left of the card, just above the set code and card number. Simplified Chinese cards print the illustrator credit in Latin letters, so her cards read "Illus. Yuka Morii", the same as in English or Japanese.',
  },
  {
    q: 'Does 30th Celebration have Yuka Morii cards?',
    a: 'Yes, three. The last three cards in the main set are hers: Ultra Ball 101/103, Poké Pad 102/103 and Switch 103/103, all Trainer items.',
  },
  {
    q: 'Which Gem Pack has a Yuka Morii card?',
    a: 'Gem Vol 4. Minccino, pocket 15, is hers in versions 01 to 06 (1501/07 to 1506/07, Common to Double Rare). The full art version 07 is by a different artist.',
  },
  {
    q: 'Did Yuka Morii illustrate any Chinese Exclusive cards?',
    a: 'No. None of her Simplified Chinese cards is a Chinese Exclusive, the cards only released in China. Her Chinese cards are the Simplified Chinese printings of her illustrations.',
  },
  {
    q: 'Which Chinese set has the most Yuka Morii cards?',
    a: 'Among booster sets, 30th Celebration and Scorching Skies have three each, and Shining Synergy has five across its three packs. The starter decks have the most: the Storming Emergence GX deck, the Shining Synergy GX deck and Starter Deck 100 have six each.',
  },
  {
    q: 'Has Yuka Morii been in Simplified Chinese cards from the start?',
    a: 'Yes. Simplified Chinese Pokémon cards launched on October 28, 2022, and six of her cards are in the Storming Emergence GX Starter Deck (起始卡组 横空出世GX) released that day, with three more in the Storming Emergence booster packs.',
  },
]

export const Route = createFileRoute('/blog/yuka-morii-chinese-pokemon-cards')({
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
  component: YukaMoriiPost,
})

function CardTable({ era, id }: { era: Era; id: string }) {
  const rows = byEra(era)
  return (
    <div className="table-scroll" role="group" aria-labelledby={`tbl-${id}`} tabIndex={0}>
      <table className="data-table origins-table">
        <caption id={`tbl-${id}`} className="sr-only">
          Yuka Morii cards in Simplified Chinese: {ERAS.find((e) => e.era === era)!.label}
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
                      full={c.zoom ?? c.img.replace('yuka-morii-thumb-', 'yuka-morii-zoom-')}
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

function YukaMoriiPost() {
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
    name: 'Simplified Chinese Pokémon cards illustrated by Yuka Morii',
    numberOfItems: TOTAL,
    itemListElement: CARDS.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: `${c.en} ${c.no}, ${c.set} (${c.code}), illustrated by Yuka Morii`,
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
        backdrop={`${SITE_URL}/assets/blog/yuka-morii-backdrop-v1.webp`}
        lede={`Yuka Morii has been sculpting Pokémon in clay for the card game since around 2000, and her cards have been part of Simplified Chinese Pokémon since the day it launched. Her Drapion V Special Art Rare, Venusaur & Snivy-GX and Klinklang are the big ones. Here are all ${TOTAL} of her Chinese cards, with the set, number and rarity of each.`}
        cta={{
          heading: 'Collect Chinese Pokémon cards',
          body: 'Browse every Simplified Chinese set, or shop the Chinese Pokémon products we stock, including White Flare and 30th Celebration.',
          links: [
            { to: '/sets/chinese', label: 'Chinese card lists' },
            { to: '/shop', search: { category: 'Chinese Pokémon Products' }, label: 'All Chinese products', variant: 'ghost' },
          ],
        }}
      >
        <p>
          Official Pokémon cards have been printed in Simplified Chinese for mainland China since October 2022. Yuka Morii is in that
          story from launch day: six of her cards are in the Storming Emergence GX Starter Deck released at launch. By December
          2026 there are {TOTAL} Simplified Chinese cards with her name on them, across {PRODUCTS} sets, decks and products, from
          Sun &amp; Moon through Sword &amp; Shield to Scarlet &amp; Violet and 30th Celebration.
        </p>
        <p>
          Most of them are Commons, which is part of the fun. A Yuka Morii Ducklett or Magnemite is just as much hers as the Special
          Art Rare, and a full run takes some looking. This guide lists every card, checked against Pokémon China&apos;s official card
          database and the credit printed on each card.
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

        <h2 id="who">Who is Yuka Morii?</h2>
        <p>
          Yuka Morii (<span lang="ja">森井ユカ</span>) is a Japanese artist and designer, and one of the longest-serving names in the
          Pokémon card game. She has been making Pokémon cards since around 2000, in the Neo era, and her work reached English players
          in Neo Discovery in 2001. More than 25 years later she is still on new sets.
        </p>
        <p>
          Her cards are not drawn. She sculpts each Pokémon in clay, builds a small scene around it and photographs it, which is why
          her cards look like nothing else in a binder. Cards are only part of her work: she trained in design, creates mascots and
          toys, has written books on design and everyday objects, and teaches design. Her clay Pokémon have also been shown in
          exhibitions of their own. As of December 2026, Japan&apos;s official card database lists 160 cards credited to her.
        </p>
        <p>
          Her Chinese cards carry her credit the same way as in other languages, in Latin letters at the bottom left. The illustrations
          are hers; the card text is in Simplified Chinese.
        </p>

        <h2 id="highlights">The cards to know</h2>
        <p>
          Drapion V 156/131 is her only Special Art Rare in Simplified Chinese and her highest rarity Chinese card. It is in Shadow of the Blue Sea: Banish (<Zh>碧海暗影 逐</Zh>), and in English the same illustration is Crown Zenith&apos;s Galarian
          Gallery GG49. Her other two higher rarity cards are the Venusaur &amp; Snivy-GX Super Rare 063/061 from Striking Competition
          and the Klinklang Art Rare 148/086 from White Flare.
        </p>
        <p>
          Beyond those, a few stand out for where they are. 30th Celebration ends on three of her cards. Gem Vol 4 has her Minccino in
          six of its seven versions. Magnemite and Magneton are in every Collect 151 release, each with Poké Ball and Master Ball pattern
          versions, and her Ducklett is card 001/004 in the Radiant Energy theme pack.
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

        <h2 id="at-a-glance">Her Chinese cards at a glance</h2>
        <div className="table-scroll" role="group" aria-labelledby="tbl-glance" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-glance" className="sr-only">
              Yuka Morii Simplified Chinese cards by year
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
            <strong>By rarity:</strong> {CARDS.filter((c) => c.rarity === 'Common').length} Commons,{' '}
            {CARDS.filter((c) => c.rarity === 'Uncommon').length} Uncommons, one Super Rare, one Special Art Rare, one Art Rare, the Gem
            Vol 4 Minccino in six versions from Common to Double Rare, and {CARDS.filter((c) => c.rarity === 'No rarity mark').length} starter deck, gift box and
            promo cards with no rarity mark.
          </li>
          <li>
            <strong>Printings:</strong> {PRINTINGS} once you count every random holo, Poké Ball pattern and Master Ball pattern version.
          </li>
        </ul>
        <p className="table-note">
          One row per card number per product. When the same card is in several products, such as Collect 151&apos;s four releases or
          the Radiant Energy theme pack in its gift boxes, it is one row with a note.
        </p>

        {ERAS.map((e) => (
          <section key={e.id} aria-labelledby={e.id}>
            <h2 id={e.id}>{e.label}</h2>
            {e.era === 'sm' && (
              <p>
                Simplified Chinese launched with Sun &amp; Moon cards. Her {byEra('sm').length} cards from this era include the
                Venusaur &amp; Snivy-GX Super Rare and the Rowlet promo, and both GX starter decks have six of her cards each.
              </p>
            )}
            {e.era === 'swsh' && (
              <p>
                Sword &amp; Shield ran in Simplified Chinese from May 2023 to the end of 2024 and gave her the most cards of any era,{' '}
                {byEra('swsh').length}, including the Drapion V Special Art Rare. Read more in{' '}
                <Link to="/sets/chinese">our Chinese set lists</Link>, which include every Sword &amp; Shield set.
              </p>
            )}
            {e.era === 'sv' && (
              <p>
                From January 2025 Simplified Chinese moved to Scarlet &amp; Violet, and in September 2026 came 30th Celebration. Her{' '}
                {byEra('sv').length} cards here include the Klinklang Art Rare, the Gem Vol 4 Minccino and two promos. See{' '}
                <Link to="/blog/chinese-pokemon-sets-in-order">every Chinese set in order</Link> for where each set fits.
              </p>
            )}
            <CardTable era={e.era} id={e.id} />
          </section>
        ))}

        <h2 id="spot">How to spot a Yuka Morii card</h2>
        <p>
          Modern Pokémon cards name the illustrator at the bottom left, just above the set code and card number. Simplified Chinese
          cards print the credit in Latin letters, so you are looking for <strong>Illus. Yuka Morii</strong>. Next to it you will find
          the set code (for example <Zh>CS6bC</Zh> or CSV10.6C) and the card number, which is how each card in the tables above is
          listed.
        </p>
        <ol>
          <li>Find the credit line at the bottom left: Illus. Yuka Morii.</li>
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
          The starter decks have the most: the Storming Emergence GX Starter Deck, the Shining Synergy GX Starter Deck and Starter
          Deck 100 have six of her cards each. Among the sets sold in booster packs, these have the most:
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-most" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-most" className="sr-only">
              Simplified Chinese booster sets with the most Yuka Morii cards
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
          those packs.
        </p>

        <h2 id="collecting">Collecting them</h2>
        <p>
          The Commons and Uncommons turn up in booster packs and are easy to find as singles. The starter decks, the Battle Party Set,
          Starter Deck 100 and the gift boxes are another matter: those cards only come with the product, and the Radiant Energy
          Ducklett only comes in its gift boxes. Her two Scarlet &amp; Violet promos came in Pokémon China&apos;s Event Special Pack Vol. 1
          and Mission Reward Pack Vol. 8.
        </p>
        <p>
          For a master set of her Scarlet &amp; Violet cards, remember the versions. Each of her booster Commons and Uncommons has a Poké Ball
          pattern and a Master Ball pattern version, so Magnemite alone is three cards in each Collect 151 release. The Gem Vol 4 Minccino
          adds six more; our <Link to="/blog/what-is-a-gem-pack">guide to Gem Packs</Link> explains how those versions work.
        </p>

        <h2 id="at-ebi">Her cards in sets we stock</h2>
        <p>
          Several of the sets with her cards are in our shop. Her three Trainer items are in the{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-30th-celebration-booster-box' }}>
            30th Celebration booster box
          </Link>
          , Durant and the Klinklang Art Rare are in{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-white-flare-slim-booster-box' }}>
            White Flare
          </Link>
          , and the Minccino is in the{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-gem-volume-4-booster-box' }}>
            Gem Vol 4 booster box
          </Link>
          . Her Commons are also in{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-chasing-glory-slim-booster-box' }}>
            Chasing Glory
          </Link>{' '}
          (Smoliv),{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-blade-awakening-slim-booster-box' }}>
            Blade Awakening
          </Link>{' '}
          (Froakie and Minccino) and{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-reward-round-booster-box' }}>
            Reward Round
          </Link>{' '}
          (Pincurchin and Lillipup).
        </p>
        <p>More guides:</p>
        <ul>
          <li>
            <Link to="/blog/white-flare-set-guide">White Flare set guide</Link>
          </li>
          <li>
            <Link to="/blog/30th-celebration-set-guide">30th Celebration set guide</Link>
          </li>
          <li>
            <Link to="/blog/gem-vol-4-set-guide">Gem Vol 4 set guide</Link>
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
          Yuka Morii&apos;s cards are some of the most recognisable in the game, and it is good to see them in Simplified Chinese from
          launch day. The Drapion V Special Art Rare is the card to chase. For a fun side project, her Commons are a great one:
          there are {TOTAL} cards to find, most of them Commons that are easy to pick up, and a binder page of her clay Pokémon looks great.
        </p>

        <h2 id="release-alerts">New release alerts</h2>
        <BlogEmailSignup
          heading="Get email alerts for new releases"
          body="Leave your email and we will let you know about new Simplified Chinese Pokémon sets and products."
          source="blog-yuka-morii-chinese-pokemon-cards"
          doneText="You're on the list."
        />
      </BlogPostLayout>
    </>
  )
}
