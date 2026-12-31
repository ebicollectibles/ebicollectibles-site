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

const post = BLOG_POSTS.find((p) => p.slug === 'tomokazu-komiya-chinese-pokemon-cards')!

const r2 = (path: string) => `${R2_IMAGE_HOST}/Chinese/${path}`
/** 120px table thumbnails of official card images, for cards not in our set data. */
const thumb = (name: string) => `${SITE_URL}/assets/blog/tomokazu-komiya-thumb-${name}-v1.webp`
/** The same official card images at 330px, for the tap-to-enlarge view. */
const zoom = (name: string) => `${SITE_URL}/assets/blog/tomokazu-komiya-zoom-${name}-v1.webp`

type Era = 'sm' | 'swsh' | 'sv'

interface KomiyaCard {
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

// Every Simplified Chinese Pokémon TCG card credited to Tomokazu Komiya, up to
// December 18, 2026. Built from Pokémon China's official card database
// (illustrator field, card number, rarity and product release date; newest
// product in the data released 2026-12-04), and every card checked against
// the "Illus. Tomokazu Komiya" credit printed on the official card image.
// One row per card number per product: the same card in several products
// (Collect 151's four releases and its Dream Painting figure set, both halves
// of Battle Party: Shining Dreams) is one row, and holo, Poké Ball and Master
// Ball versions are listed under "versions" instead of as rows. Starter deck,
// gift box and promo cards carry no rarity mark. 30th Celebration is grouped
// with Scarlet & Violet here. Left out: the four-piece Pikachu V-UNION promo
// (109 to 112/S-P), which the database credits to 25 artists including him,
// because no credit can be read on the official card images.
// Do not describe the artwork: only official text and what is printed on the card.
const CARDS: KomiyaCard[] = [
  { era: 'sm', set: "Sun & Moon promo", zhSet: "特典卡·太阳&月亮", code: 'SM-P', no: '005/SM-P', en: "Plusle", zh: "正电拍拍", rarity: 'No rarity mark', year: 2022, img: thumb('sm-p-005') },
  { era: 'sm', set: "Sun & Moon promo", zhSet: "特典卡·太阳&月亮", code: 'SM-P', no: '010/SM-P', en: "Dedenne", zh: "咚咚鼠", rarity: 'No rarity mark', year: 2022, img: thumb('sm-p-010') },
  { era: 'sm', set: "Storming Emergence GX Starter Deck", zhSet: "起始卡组 横空出世GX", code: 'CSM1DC', no: '053/324', en: "Alolan Vulpix", zh: "阿罗拉 六尾", rarity: 'No rarity mark', year: 2022, img: thumb('csm1dc-053') },
  { era: 'sm', set: "Storming Emergence GX Starter Deck", zhSet: "起始卡组 横空出世GX", code: 'CSM1DC', no: '126/324', en: "Onix", zh: "大岩蛇", rarity: 'No rarity mark', year: 2022, img: thumb('csm1dc-126') },
  { era: 'sm', set: "Storming Emergence GX Starter Deck", zhSet: "起始卡组 横空出世GX", code: 'CSM1DC', no: '133/324', en: "Nosepass", zh: "朝北鼻", rarity: 'No rarity mark', year: 2022, img: thumb('csm1dc-133') },
  { era: 'sm', set: "Storming Emergence GX Starter Deck", zhSet: "起始卡组 横空出世GX", code: 'CSM1DC', no: '186/324', en: "Snubbull", zh: "布鲁", rarity: 'No rarity mark', year: 2022, img: thumb('csm1dc-186') },
  { era: 'sm', set: "Storming Emergence (赫)", zhSet: "补充包 横空出世 赫", code: 'CSM1aC', no: '101/151', en: "Sliggoo", zh: "黏美儿", rarity: 'Common', year: 2022, versions: 'Standard and random holo', img: thumb('csm1ac-101') },
  { era: 'sm', set: "Storming Emergence (苍)", zhSet: "补充包 横空出世 苍", code: 'CSM1bC', no: '078/151', en: "Alolan Persian", zh: "阿罗拉 猫老大", rarity: 'Uncommon', year: 2022, versions: 'Standard and random holo', img: thumb('csm1bc-078') },
  { era: 'sm', set: "Storming Emergence (泽)", zhSet: "补充包 横空出世 泽", code: 'CSM1cC', no: '010/151', en: "Slowpoke", zh: "呆呆兽", rarity: 'Common', year: 2022, versions: 'Standard and random holo', img: thumb('csm1cc-010') },
  { era: 'sm', set: "Storming Emergence (泽)", zhSet: "补充包 横空出世 泽", code: 'CSM1cC', no: '058/151', en: "Rockruff", zh: "岩狗狗", rarity: 'Common', year: 2022, versions: 'Standard and random holo', img: thumb('csm1cc-058') },
  { era: 'sm', set: "Shining Synergy GX Starter Deck", zhSet: "起始卡组 交相辉映GX", code: 'CSM2DC', no: '020/342', en: "Crustle", zh: "岩殿居蟹", rarity: 'No rarity mark', year: 2023, img: thumb('csm2dc-020') },
  { era: 'sm', set: "Shining Synergy GX Starter Deck", zhSet: "起始卡组 交相辉映GX", code: 'CSM2DC', no: '126/342', en: "Swoobat", zh: "心蝙蝠", rarity: 'No rarity mark', year: 2023, img: thumb('csm2dc-126') },
  { era: 'sm', set: "Shining Synergy GX Starter Deck", zhSet: "起始卡组 交相辉映GX", code: 'CSM2DC', no: '160/342', en: "Crabominable", zh: "好胜毛蟹", rarity: 'No rarity mark', year: 2023, img: thumb('csm2dc-160') },
  { era: 'sm', set: "Shining Synergy GX Starter Deck", zhSet: "起始卡组 交相辉映GX", code: 'CSM2DC', no: '170/342', en: "Sharpedo", zh: "巨牙鲨", rarity: 'No rarity mark', year: 2023, img: thumb('csm2dc-170') },
  { era: 'sm', set: "Shining Synergy (沐)", zhSet: "补充包 交相辉映 沐", code: 'CSM2aC', no: '028/150', en: "Wailmer", zh: "吼吼鲸", rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: thumb('csm2ac-028') },
  { era: 'sm', set: "Shining Synergy (沐)", zhSet: "补充包 交相辉映 沐", code: 'CSM2aC', no: '050/150', en: "Wimpod", zh: "胆小虫", rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: thumb('csm2ac-050') },
  { era: 'sm', set: "Shining Synergy (魁)", zhSet: "补充包 交相辉映 魁", code: 'CSM2bC', no: '084/150', en: "Hitmonlee", zh: "飞腿郎", rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: thumb('csm2bc-084') },
  { era: 'sm', set: "Shining Synergy (魁)", zhSet: "补充包 交相辉映 魁", code: 'CSM2bC', no: '085/150', en: "Hitmonchan", zh: "快拳郎", rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: thumb('csm2bc-085') },
  { era: 'sm', set: "Shining Synergy (魁)", zhSet: "补充包 交相辉映 魁", code: 'CSM2bC', no: '086/150', en: "Hitmontop", zh: "战舞郎", rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: thumb('csm2bc-086') },
  { era: 'sm', set: "Shining Synergy (魁)", zhSet: "补充包 交相辉映 魁", code: 'CSM2bC', no: '126/150', en: "Purugly", zh: "东施喵", rarity: 'Uncommon', year: 2023, versions: 'Standard and random holo', img: thumb('csm2bc-126') },
  { era: 'sm', set: "Shining Synergy (唤)", zhSet: "补充包 交相辉映 唤", code: 'CSM2cC', no: '053/150', en: "Sharpedo", zh: "巨牙鲨", rarity: 'Uncommon', year: 2023, versions: 'Standard and random holo', img: thumb('csm2cc-053') },
  { era: 'sm', set: "Shining Synergy (唤)", zhSet: "补充包 交相辉映 唤", code: 'CSM2cC', no: '171/150', en: "Eevee & Snorlax-GX", zh: "伊布&卡比兽GX", rarity: 'Super Rare', year: 2023, img: thumb('csm2cc-171') },
  { era: 'swsh', set: "Dynamax Clash V Starter Deck", zhSet: "起始卡组 极巨争锋V", code: 'CS1DC', no: '035/207', en: "Salazzle", zh: "焰后蜥", rarity: 'No rarity mark', year: 2023, img: thumb('cs1dc-035') },
  { era: 'swsh', set: "Dynamax Clash V Starter Deck", zhSet: "起始卡组 极巨争锋V", code: 'CS1DC', no: '069/207', en: "Flaaffy", zh: "茸茸羊", rarity: 'No rarity mark', year: 2023, img: thumb('cs1dc-069') },
  { era: 'swsh', set: "Dynamax Clash V Starter Deck", zhSet: "起始卡组 极巨争锋V", code: 'CS1DC', no: '120/207', en: "Spiritomb", zh: "花岩怪", rarity: 'No rarity mark', year: 2023, img: thumb('cs1dc-120') },
  { era: 'swsh', set: "Dynamax Clash: Thunder", zhSet: "补充包 极巨争锋 雷", code: 'CS1aC', no: '001/135', en: "Grubbin", zh: "强颚鸡母虫", rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs1a/Cards/0001.webp') },
  { era: 'swsh', set: "Dynamax Clash: Thunder", zhSet: "补充包 极巨争锋 雷", code: 'CS1aC', no: '094/135', en: "Claydol", zh: "念力土偶", rarity: 'Uncommon', year: 2023, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs1a/Cards/0094.webp') },
  { era: 'swsh', set: "Dynamax Clash: Flame", zhSet: "补充包 极巨争锋 焰", code: 'CS1bC', no: '063/136', en: "Spiritomb", zh: "花岩怪", rarity: 'Uncommon', year: 2023, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs1b/Cards/0063.webp') },
  { era: 'swsh', set: "Sword & Shield promo", zhSet: "特典卡·剑&盾", code: 'S-P', no: '170/S-P', en: "Seviper", zh: "饭匙蛇", rarity: 'No rarity mark', year: 2023, img: thumb('s-p-170') },
  { era: 'swsh', set: "Dynamax Tactics", zhSet: "强化包 极巨攻防", code: 'CS1.5C', no: '034/055', en: "Bunnelby", zh: "掘掘兔", rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs1-5/Cards/0034.webp') },
  { era: 'swsh', set: "Vivid Portrayals: Obsidian", zhSet: "补充包 浓墨重彩 黎", code: 'CS2aC', no: '010/115', en: "Pineco", zh: "榛果球", rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs2a/Cards/0010.webp') },
  { era: 'swsh', set: "Vivid Portrayals: Obsidian", zhSet: "补充包 浓墨重彩 黎", code: 'CS2aC', no: '012/115', en: "Ninjask", zh: "铁面忍者", rarity: 'Uncommon', year: 2023, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs2a/Cards/0012.webp') },
  { era: 'swsh', set: "Vivid Portrayals: Obsidian", zhSet: "补充包 浓墨重彩 黎", code: 'CS2aC', no: '038/115', en: "Shedinja", zh: "脱壳忍者", rarity: 'Uncommon', year: 2023, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs2a/Cards/0038.webp') },
  { era: 'swsh', set: "Vivid Portrayals: Indigo", zhSet: "补充包 浓墨重彩 靛", code: 'CS2bC', no: '015/115', en: "Mareanie", zh: "好坏星", rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs2b/Cards/0015.webp') },
  { era: 'swsh', set: "Primordial Arts V Starter Deck", zhSet: "起始卡组 洪荒演武V", code: 'CS3DC', no: '011/170', en: "Steenee", zh: "甜舞妮", rarity: 'No rarity mark', year: 2023, img: thumb('cs3dc-011') },
  { era: 'swsh', set: "Primordial Arts V Starter Deck", zhSet: "起始卡组 洪荒演武V", code: 'CS3DC', no: '061/170', en: "Grumpig", zh: "噗噗猪", rarity: 'No rarity mark', year: 2023, img: thumb('cs3dc-061') },
  { era: 'swsh', set: "Primordial Arts V Starter Deck", zhSet: "起始卡组 洪荒演武V", code: 'CS3DC', no: '174/170', en: "Galarian Slowking V", zh: "伽勒尔 呆呆王V", rarity: 'No rarity mark', year: 2023, img: thumb('cs3dc-174') },
  { era: 'swsh', set: "Primordial Arts: Overgrow", zhSet: "补充包 洪荒演武 茂", code: 'CS3aC', no: '011/125', en: "Cacturne", zh: "梦歌仙人掌", rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs3a/Cards/0011.webp') },
  { era: 'swsh', set: "Primordial Arts: Torrent", zhSet: "补充包 洪荒演武 激", code: 'CS3bC', no: '011/122', en: "Steenee", zh: "甜舞妮", rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs3b/Cards/0011.webp') },
  { era: 'swsh', set: "Primordial Arts: Torrent", zhSet: "补充包 洪荒演武 激", code: 'CS3bC', no: '042/122', en: "Jellicent", zh: "胖嘟嘟", rarity: 'Uncommon', year: 2023, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs3b/Cards/0042.webp') },
  { era: 'swsh', set: "Primordial Arts: Torrent", zhSet: "补充包 洪荒演武 激", code: 'CS3bC', no: '074/122', en: "Roggenrola", zh: "石丸子", rarity: 'Common', year: 2023, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs3b/Cards/0074.webp') },
  { era: 'swsh', set: "Primordial Arts: Torrent", zhSet: "补充包 洪荒演武 激", code: 'CS3bC', no: '097/122', en: "Porygon-Z", zh: "多边兽乙型", rarity: 'Rare', year: 2023, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs3b/Cards/0097.webp') },
  { era: 'swsh', set: "Nine Colors Gathering: Friends", zhSet: "补充包 九彩汇聚 朋", code: 'CS4aC', no: '023/132', en: "Simisear", zh: "爆香猿", rarity: 'Common', year: 2024, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs4a/Cards/0023.webp') },
  { era: 'swsh', set: "Nine Colors Gathering: Friends", zhSet: "补充包 九彩汇聚 朋", code: 'CS4aC', no: '042/132', en: "Pyukumuku", zh: "拳海参", rarity: 'Common', year: 2024, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs4a/Cards/0042.webp') },
  { era: 'swsh', set: "Nine Colors Gathering: Friends", zhSet: "补充包 九彩汇聚 朋", code: 'CS4aC', no: '046/132', en: "Voltorb", zh: "霹雳电球", rarity: 'Common', year: 2024, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs4a/Cards/0046.webp') },
  { era: 'swsh', set: "Nine Colors Gathering: Friends", zhSet: "补充包 九彩汇聚 朋", code: 'CS4aC', no: '105/132', en: "Drampa", zh: "老翁龙", rarity: 'Uncommon', year: 2024, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs4a/Cards/0105.webp') },
  { era: 'swsh', set: "Nine Colors Gathering: Origin", zhSet: "补充包 九彩汇聚 源", code: 'CS4bC', no: '028/132', en: "Croconaw", zh: "蓝鳄", rarity: 'Uncommon', year: 2024, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs4b/Cards/0028.webp') },
  { era: 'swsh', set: "Starter Deck 100", zhSet: "起始卡组100", code: 'CS4DaC', no: '011/414', en: "Cacturne", zh: "梦歌仙人掌", rarity: 'No rarity mark', year: 2024, img: thumb('cs4dac-011') },
  { era: 'swsh', set: "Starter Deck 100", zhSet: "起始卡组100", code: 'CS4DaC', no: '062/414', en: "Simisear", zh: "爆香猿", rarity: 'No rarity mark', year: 2024, img: thumb('cs4dac-062') },
  { era: 'swsh', set: "Starter Deck 100", zhSet: "起始卡组100", code: 'CS4DaC', no: '179/414', en: "Grumpig", zh: "噗噗猪", rarity: 'No rarity mark', year: 2024, img: thumb('cs4dac-179') },
  { era: 'swsh', set: "Starter Deck 100", zhSet: "起始卡组100", code: 'CS4DaC', no: '223/414', en: "Vibrava", zh: "超音波幼虫", rarity: 'No rarity mark', year: 2024, img: thumb('cs4dac-223') },
  { era: 'swsh', set: "Starter Deck 100", zhSet: "起始卡组100", code: 'CS4DaC', no: '324/414', en: "Drampa", zh: "老翁龙", rarity: 'No rarity mark', year: 2024, img: thumb('cs4dac-324') },
  { era: 'swsh', set: "Starter Deck 100", zhSet: "起始卡组100", code: 'CS4DaC', no: '340/414', en: "Porygon-Z", zh: "多边兽乙型", rarity: 'No rarity mark', year: 2024, img: thumb('cs4dac-340') },
  { era: 'swsh', set: "Brave Stars V Starter Deck", zhSet: "勇魅群星 V起始卡组", code: 'CS5DC', no: '053/153', en: "Grumpig", zh: "噗噗猪", rarity: 'No rarity mark', year: 2024, img: thumb('cs5dc-053') },
  { era: 'swsh', set: "Brave Stars V Starter Deck", zhSet: "勇魅群星 V起始卡组", code: 'CS5DC', no: '096/153', en: "Farfetch'd", zh: "大葱鸭", rarity: 'No rarity mark', year: 2024, img: thumb('cs5dc-096') },
  { era: 'swsh', set: "Brave Stars: Charm", zhSet: "补充包 勇魅群星 魅", code: 'CS5aC', no: '060/127', en: "Malamar", zh: "乌贼王", rarity: 'Uncommon', year: 2024, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs5a/Cards/0060.webp') },
  { era: 'swsh', set: "Brave Stars: Brave", zhSet: "补充包 勇魅群星 勇", code: 'CS5bC', no: '006/128', en: "Gloom", zh: "臭臭花", rarity: 'Common', year: 2024, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs5b/Cards/0006.webp') },
  { era: 'swsh', set: "Brave Stars: Brave", zhSet: "补充包 勇魅群星 勇", code: 'CS5bC', no: '101/128', en: "Pawniard", zh: "驹刀小兵", rarity: 'Common', year: 2024, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs5b/Cards/0101.webp') },
  { era: 'swsh', set: "Pokémon Art Illustration Festival Scene gift boxes", zhSet: "精灵球/高级球礼盒：宝可梦艺术插画庆典 景", code: 'CSJC', no: '001/011', en: "Oricorio", zh: "花舞鸟", rarity: 'No rarity mark', year: 2024, img: thumb('csjc-001') },
  { era: 'swsh', set: "Shadow of the Blue Sea: Roar", zhSet: "补充包 碧海暗影 啸", code: 'CS6aC', no: '087/131', en: "Bronzor", zh: "铜镜怪", rarity: 'Common', year: 2024, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs6a/Cards/0087.webp') },
  { era: 'swsh', set: "Shadow of the Blue Sea: Banish", zhSet: "补充包 碧海暗影 逐", code: 'CS6bC', no: '056/131', en: "Dreepy", zh: "多龙梅西亚", rarity: 'Common', year: 2024, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs6b/Cards/0056.webp') },
  { era: 'swsh', set: "Shadow of the Blue Sea: Banish", zhSet: "补充包 碧海暗影 逐", code: 'CS6bC', no: '097/131', en: "Skrelp", zh: "垃垃藻", rarity: 'Common', year: 2024, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs6b/Cards/0097.webp') },
  { era: 'swsh', set: "Victory Stars", zhSet: "强化包 胜象星引", code: 'CS6.5C', no: '026/072', en: "Jynx", zh: "迷唇姐", rarity: 'Uncommon', year: 2024, versions: 'Standard and random holo', img: r2('Sword%20and%20Shield/cs6-5/Cards/0026.webp') },
  { era: 'sv', set: "Collect 151", zhSet: "收集啦151", code: '151C', no: '092/151', en: "Gastly", zh: "鬼斯", rarity: 'Common', year: 2025, versions: 'Standard, Poké Ball and Master Ball pattern', note: "In all four Collect 151 releases", img: r2('Collect%20151/Cards/0092.webp') },
  { era: 'sv', set: "Collect 151", zhSet: "收集啦151", code: '151C', no: '093/151', en: "Haunter", zh: "鬼斯通", rarity: 'Uncommon', year: 2025, versions: 'Standard, Poké Ball and Master Ball pattern', note: "In all four Collect 151 releases", img: r2('Collect%20151/Cards/0093.webp') },
  { era: 'sv', set: "Collect 151", zhSet: "收集啦151", code: '151C', no: '094/151', en: "Gengar", zh: "耿鬼", rarity: 'Rare', year: 2025, versions: 'Standard, Poké Ball and Master Ball pattern', note: "In all four Collect 151 releases and the Collect 151 Dream Painting figure set", img: r2('Collect%20151/Cards/0094.webp') },
  { era: 'sv', set: "Eternal Birth", zhSet: "补充包 亘古开来", code: 'CSV1C', no: '006/127', en: "Rowlet", zh: "木木枭", rarity: 'Common', year: 2025, versions: 'Standard, Poké Ball and Master Ball pattern', img: r2('Eternal%20Birth%20CSV1/Cards/0006.webp') },
  { era: 'sv', set: "Eternal Birth", zhSet: "补充包 亘古开来", code: 'CSV1C', no: '076/127', en: "Sandile", zh: "黑眼鳄", rarity: 'Common', year: 2025, versions: 'Standard, Poké Ball and Master Ball pattern', img: r2('Eternal%20Birth%20CSV1/Cards/0076.webp') },
  { era: 'sv', set: "Happy Set: Pikachu, Clefairy, Turtwig and Gimmighoul", zhSet: "嗨皮组合 皮卡丘&皮皮&草苗龟&索财灵", code: 'CSVH1C', no: '030/059', en: "Farfetch'd", zh: "大葱鸭", rarity: 'No rarity mark', year: 2025, versions: 'Standard and random holo', img: thumb('csvh1c-030') },
  { era: 'sv', set: "Battle Party: Shared Dreams (下) reward pack", zhSet: "对战派对 共梦 下 奖赏包", code: 'CSVE1pC', no: '014/024', en: "Pyukumuku", zh: "拳海参", rarity: 'No rarity mark', year: 2025, img: thumb('csve1pc-014') },
  { era: 'sv', set: "Fearless Terastal", zhSet: "补充包 无畏太晶", code: 'CSV3C', no: '131/130', en: "Frigibax", zh: "凉脊龙", rarity: 'Art Rare', year: 2025, img: r2('Fearless%20Terastal%20CSV3/Cards/0131.webp') },
  { era: 'sv', set: "Fearless Terastal", zhSet: "补充包 无畏太晶", code: 'CSV3C', no: '132/130', en: "Arctibax", zh: "冻脊龙", rarity: 'Art Rare', year: 2025, img: r2('Fearless%20Terastal%20CSV3/Cards/0132.webp') },
  { era: 'sv', set: "Fearless Terastal", zhSet: "补充包 无畏太晶", code: 'CSV3C', no: '133/130', en: "Baxcalibur", zh: "戟脊龙", rarity: 'Art Rare', year: 2025, img: r2('Fearless%20Terastal%20CSV3/Cards/0133.webp') },
  { era: 'sv', set: "Journey theme pack", zhSet: "启程专题包", code: 'CSVL1C', no: '098/049', en: "Drowzee", zh: "催眠貘", rarity: 'No rarity mark', year: 2025, img: thumb('csvl1c-098') },
  { era: 'sv', set: "Battle Party: Shining Dreams", zhSet: "对战派对 耀梦", code: 'CSVE2C', no: '118/207', en: "Farfetch'd", zh: "大葱鸭", rarity: 'No rarity mark', year: 2025, note: "In both halves of the set (上 and 下)", img: thumb('csve2c-118') },
  { era: 'sv', set: "Black Crystal Blaze", zhSet: "补充包 黑晶炽诚", code: 'CSV5C', no: '008/129', en: "Toedscool", zh: "原野水母", rarity: 'Common', year: 2025, versions: 'Standard, Poké Ball and Master Ball pattern', img: r2('Dark%20Crystal%20Blaze%20CSV5/Cards/0008.webp') },
  { era: 'sv', set: "True Mystery", zhSet: "补充包 真实玄虚", code: 'CSV6C', no: '039/128', en: "Wiglett", zh: "海地鼠", rarity: 'Common', year: 2025, versions: 'Standard, Poké Ball and Master Ball pattern', img: r2('True%20Mystic/Cards/0039.webp') },
  { era: 'sv', set: "True Mystery", zhSet: "补充包 真实玄虚", code: 'CSV6C', no: '135/128', en: "Brute Bonnet", zh: "猛恶菇", rarity: 'Art Rare', year: 2025, img: r2('True%20Mystic/Cards/0135.webp') },
  { era: 'sv', set: "Mission Reward Pack Vol. 5", zhSet: "任务奖赏包 第五弹", code: 'SV-P', no: '110/SV-P', en: "Lechonk", zh: "爱吃豚", rarity: 'No rarity mark', year: 2025, img: thumb('sv-p-110') },
  { era: 'sv', set: "Event Special Pack Vol. 1", zhSet: "活动特别包 第一弹", code: 'SV-P', no: '136/SV-P', en: "Wiglett", zh: "海地鼠", rarity: 'No rarity mark', year: 2026, versions: 'Standard, Poké Ball and Master Ball pattern', img: thumb('sv-p-136') },
  { era: 'sv', set: "Brilliant Fantasy", zhSet: "补充包 璀璨诡幻", code: 'CSV8C', no: '017/207', en: "Morelull", zh: "睡睡菇", rarity: 'Common', year: 2026, versions: 'Standard, Poké Ball and Master Ball pattern', img: r2('Brilliant%20Fantasy/Cards/0017.webp') },
  { era: 'sv', set: "Brilliant Fantasy", zhSet: "补充包 璀璨诡幻", code: 'CSV8C', no: '128/207', en: "Venipede", zh: "百足蜈蚣", rarity: 'Common', year: 2026, versions: 'Standard, Poké Ball and Master Ball pattern', img: r2('Brilliant%20Fantasy/Cards/0128.webp') },
  { era: 'sv', set: "Happy Set: Decidueye, Melmetal, Koraidon and Miraidon", zhSet: "嗨皮组合 狙射树枭&美录梅塔&故勒顿&密勒顿", code: 'CSVH4C', no: '025/059', en: "Farfetch'd", zh: "大葱鸭", rarity: 'No rarity mark', year: 2026, versions: 'Standard and random holo', img: thumb('csvh4c-025') },
  { era: 'sv', set: "Stellar Crystal", zhSet: "补充包 星彩晶璃", code: 'CSV9C', no: '122/208', en: "Impidimp", zh: "捣蛋小妖", rarity: 'Common', year: 2026, versions: 'Standard, Poké Ball and Master Ball pattern', img: r2('Stellar%20Crystal/Cards/0122.webp') },
  { era: 'sv', set: "Chasing Glory", zhSet: "补充包 共逐荣光", code: 'CSV10C', no: '180/222', en: "Noibat", zh: "嗡蝠", rarity: 'Common', year: 2026, versions: 'Standard, Poké Ball and Master Ball pattern', img: r2('Chasing%20Glory/Cards/0180.webp') },
  { era: 'sv', set: "Happy Set: Dragonite, Mewtwo, Camerupt and Poltchageist", zhSet: "嗨皮组合 快龙&超梦&喷火驼&来悲粗茶", code: 'CSVH5eC', no: '018/049', en: "Snover", zh: "雪笠怪", rarity: 'No rarity mark', year: 2026, versions: 'Standard, Poké Ball and Master Ball pattern', img: thumb('csvh5ec-018') },
  { era: 'sv', set: "30th Celebration", zhSet: "补充包 30周年庆典", code: '30thC', no: '026/103', en: "Pikachu", zh: "皮卡丘", rarity: 'Pikachu Rare', year: 2026, img: r2('30th%20Celebration/Cards/0026.webp') },
  { era: 'sv', set: "Happy Set: Trainer's Pokémon", zhSet: "嗨皮组合 训练家的宝可梦", code: 'CSVH6eC', no: '024/049', en: "Elgyem", zh: "小灰怪", rarity: 'No rarity mark', year: 2026, versions: 'Standard, Poké Ball and Master Ball pattern', img: thumb('csvh6ec-024') },
  { era: 'sv', set: "Black Bolt", zhSet: "补充包 黑雷奔流", code: 'CSV10.5C', no: '094/086', en: "Karrablast", zh: "盖盖虫", rarity: 'Art Rare', year: 2026, img: r2('Black%20Bolt/Cards/0094.webp') },
]

const ERAS: { era: Era; id: string; label: string }[] = [
  { era: 'sm', id: 'sun-moon', label: 'Sun & Moon era, 2022 to 2023' },
  { era: 'swsh', id: 'sword-shield', label: 'Sword & Shield era, 2023 to 2024' },
  { era: 'sv', id: 'scarlet-violet', label: 'Scarlet & Violet era and 30th Celebration, 2025 to 2026' },
]

/** Printings of one row: each version counts once. */
const printings = (c: KomiyaCard) =>
  c.versions?.startsWith('Standard, Poké Ball') ? 3 : c.versions?.startsWith('Standard and') ? 2 : 1
const TOTAL = CARDS.length
const PRINTINGS = CARDS.reduce((n, c) => n + printings(c), 0)
const PRODUCTS = new Set(CARDS.map((c) => c.set)).size
const byEra = (e: Era) => CARDS.filter((c) => c.era === e)
const byRarity = (r: string) => CARDS.filter((c) => c.rarity === r).length
const YEARS = [2022, 2023, 2024, 2025, 2026].map((y) => ({ year: y, n: CARDS.filter((c) => c.year === y).length }))

// The cards worth knowing. Images: Pokémon China's official card images.
const HIGHLIGHTS: { src: string; name: string; line: string; alt: string }[] = [
  {
    src: zoom('csm2cc-171'),
    name: 'Eevee & Snorlax-GX',
    line: 'Super Rare · 171/150 · Shining Synergy (唤)',
    alt: 'Eevee & Snorlax-GX Super Rare 171/150 from the Simplified Chinese Shining Synergy, illustrated by Tomokazu Komiya',
  },
  {
    src: r2('30th%20Celebration/Cards/0026.webp'),
    name: 'Pikachu',
    line: 'Pikachu Rare · 026/103 · 30th Celebration',
    alt: 'Pikachu 026/103, badge 10/30, from the Simplified Chinese 30th Celebration, illustrated by Tomokazu Komiya',
  },
  {
    src: r2('Fearless%20Terastal%20CSV3/Cards/0133.webp'),
    name: 'Baxcalibur',
    line: 'Art Rare · 133/130 · Fearless Terastal',
    alt: 'Baxcalibur Art Rare 133/130 from the Simplified Chinese Fearless Terastal, illustrated by Tomokazu Komiya',
  },
  {
    src: r2('Fearless%20Terastal%20CSV3/Cards/0132.webp'),
    name: 'Arctibax',
    line: 'Art Rare · 132/130 · Fearless Terastal',
    alt: 'Arctibax Art Rare 132/130 from the Simplified Chinese Fearless Terastal, illustrated by Tomokazu Komiya',
  },
  {
    src: r2('Fearless%20Terastal%20CSV3/Cards/0131.webp'),
    name: 'Frigibax',
    line: 'Art Rare · 131/130 · Fearless Terastal',
    alt: 'Frigibax Art Rare 131/130 from the Simplified Chinese Fearless Terastal, illustrated by Tomokazu Komiya',
  },
  {
    src: r2('True%20Mystic/Cards/0135.webp'),
    name: 'Brute Bonnet',
    line: 'Art Rare · 135/128 · True Mystery',
    alt: 'Brute Bonnet Art Rare 135/128 from the Simplified Chinese True Mystery, illustrated by Tomokazu Komiya',
  },
  {
    src: r2('Black%20Bolt/Cards/0094.webp'),
    name: 'Karrablast',
    line: 'Art Rare · 094/086 · Black Bolt',
    alt: 'Karrablast Art Rare 094/086 from the Simplified Chinese Black Bolt, illustrated by Tomokazu Komiya',
  },
  {
    src: r2('Collect%20151/Cards/0094.webp'),
    name: 'Gengar',
    line: 'Rare · 094/151 · Collect 151',
    alt: 'Gengar 094/151 from the Simplified Chinese Collect 151, illustrated by Tomokazu Komiya',
  },
]

// Booster sets (not decks or gift boxes) with the most Tomokazu Komiya cards, and where to read more.
const TOP_SETS: { set: string; n: number; note: string; to?: string; label?: string }[] = [
  { set: 'Shining Synergy', n: 8, note: 'Across its three packs: Wailmer and Wimpod (沐), Hitmonlee, Hitmonchan, Hitmontop and Purugly (魁), Sharpedo and the Eevee & Snorlax-GX Super Rare (唤)' },
  { set: 'Storming Emergence', n: 4, note: 'Sliggoo (赫), Alolan Persian (苍), Slowpoke and Rockruff (泽)' },
  { set: 'Primordial Arts: Torrent', n: 4, note: 'Steenee, Jellicent, Roggenrola and the Porygon-Z Rare' },
  { set: 'Nine Colors Gathering: Friends', n: 4, note: 'Simisear, Pyukumuku, Voltorb and Drampa' },
  { set: 'Fearless Terastal', n: 3, note: 'The Frigibax, Arctibax and Baxcalibur Art Rares, 131 to 133/130', to: '/blog/fearless-terastal-set-guide', label: 'Fearless Terastal set guide' },
  { set: 'Collect 151', n: 3, note: 'Gastly, Haunter and Gengar, in every release' },
  { set: 'Vivid Portrayals: Obsidian', n: 3, note: 'Pineco, Ninjask and Shedinja' },
]

const TOC = [
  { id: 'who', label: 'Who is Tomokazu Komiya?' },
  { id: 'highlights', label: 'The cards to know' },
  { id: 'at-a-glance', label: 'His Chinese cards at a glance' },
  ...ERAS.map((e) => ({ id: e.id, label: e.label })),
  { id: 'spot', label: 'How to spot a Tomokazu Komiya card' },
  { id: 'most', label: 'Which sets have the most' },
  { id: 'collecting', label: 'Collecting them' },
  { id: 'at-ebi', label: 'His cards in sets we stock' },
  { id: 'faq', label: 'FAQ' },
  { id: 'our-take', label: 'Our take' },
]

const FAQ = [
  {
    q: 'How many Simplified Chinese Pokémon cards has Tomokazu Komiya illustrated?',
    a: `${TOTAL} card numbers up to December 2026, from the Plusle and Dedenne promos of October 2022 to the Karrablast Art Rare in Black Bolt in November 2026. Counting the random holo, Poké Ball pattern and Master Ball pattern versions, that is ${PRINTINGS} different printings, spread over ${PRODUCTS} sets, decks and products.`,
  },
  {
    q: "What is Tomokazu Komiya's rarest Simplified Chinese card?",
    a: 'Eevee & Snorlax-GX 171/150, a Super Rare from Shining Synergy (交相辉映 唤, CSM2cC), is his highest rarity Chinese card. He also has five Art Rares: Frigibax 131/130, Arctibax 132/130 and Baxcalibur 133/130 from Fearless Terastal, Brute Bonnet 135/128 from True Mystery and Karrablast 094/086 from Black Bolt.',
  },
  {
    q: 'How do I know a Chinese card is by Tomokazu Komiya?',
    a: 'Look at the bottom left of the card, just above the set code and card number. Simplified Chinese cards print the illustrator credit in Latin letters, so his cards read "Illus. Tomokazu Komiya", the same as in English or Japanese.',
  },
  {
    q: 'Does 30th Celebration have a Tomokazu Komiya card?',
    a: 'Yes, one. He drew Pikachu 026/103, number 10 of the 30 Pikachu Rares, with a 10/30 badge printed next to the card number.',
  },
  {
    q: 'Which Chinese set has the most Tomokazu Komiya cards?',
    a: 'Shining Synergy has eight across its three packs, including the Eevee & Snorlax-GX Super Rare. Among single booster sets, Primordial Arts: Torrent and Nine Colors Gathering: Friends have four each. Starter Deck 100 has six, the most of any deck.',
  },
  {
    q: 'Which Tomokazu Komiya cards are in Collect 151?',
    a: 'Gastly 092/151, Haunter 093/151 and Gengar 094/151, the whole Gengar line. They are in all four Collect 151 releases, each with a Poké Ball pattern and a Master Ball pattern version, and the Gengar is also in the Collect 151 Dream Painting figure set.',
  },
  {
    q: 'Has Tomokazu Komiya been in Simplified Chinese cards from the start?',
    a: 'Yes. Simplified Chinese Pokémon cards launched in October 2022. His Plusle 005/SM-P and Dedenne 010/SM-P promos came out with the launch, along with four of his cards in the Storming Emergence GX Starter Deck (起始卡组 横空出世GX) and four more in the Storming Emergence booster packs.',
  },
  {
    q: 'How long has Tomokazu Komiya worked on Pokémon cards?',
    a: 'He started on the Pokémon card game in 1996, at the age of 25, so he has been drawing Pokémon cards for about 30 years. As of December 2026, Japan’s official card database lists 186 cards credited to him.',
  },
]

export const Route = createFileRoute('/blog/tomokazu-komiya-chinese-pokemon-cards')({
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
  component: TomokazuKomiyaPost,
})

function CardTable({ era, id }: { era: Era; id: string }) {
  const rows = byEra(era)
  return (
    <div className="table-scroll" role="group" aria-labelledby={`tbl-${id}`} tabIndex={0}>
      <table className="data-table origins-table">
        <caption id={`tbl-${id}`} className="sr-only">
          Tomokazu Komiya cards in Simplified Chinese: {ERAS.find((e) => e.era === era)!.label}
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
                      full={c.img.replace('tomokazu-komiya-thumb-', 'tomokazu-komiya-zoom-')}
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
                {c.note && <span className="cell-sub">{zh(c.note)}</span>}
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

function TomokazuKomiyaPost() {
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
    name: 'Simplified Chinese Pokémon cards illustrated by Tomokazu Komiya',
    numberOfItems: TOTAL,
    itemListElement: CARDS.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: `${c.en} ${c.no}, ${c.set} (${c.code}), illustrated by Tomokazu Komiya`,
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
        backdrop={`${SITE_URL}/assets/blog/tomokazu-komiya-backdrop-v1.webp`}
        lede={`Tomokazu Komiya has been drawing for the Pokémon card game since 1996, and his cards have been part of Simplified Chinese Pokémon since launch. His Eevee & Snorlax-GX, the 30th Celebration Pikachu, Gengar and the Baxcalibur Art Rare are the big ones. Here are all ${TOTAL} of his Chinese cards, with the set, number and rarity of each.`}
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
          Official Pokémon cards have been printed in Simplified Chinese for mainland China since October 2022. Tomokazu Komiya is
          there from the start: his Plusle and Dedenne promos and four cards in the Storming Emergence GX Starter Deck came out at
          launch. By December 2026 there are {TOTAL} Simplified Chinese cards with his name on them, across {PRODUCTS} sets, decks and
          products, from Sun &amp; Moon through Sword &amp; Shield to Scarlet &amp; Violet and 30th Celebration.
        </p>
        <p>
          Most of them are Commons and deck cards, but the top end is strong: a Super Rare, five Art Rares and a 30th Celebration
          Pikachu. This guide lists every card, checked against Pokémon China&apos;s official card database and the credit printed on
          each card.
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

        <h2 id="who">Who is Tomokazu Komiya?</h2>
        <p>
          Tomokazu Komiya is a Japanese illustrator and one of the longest-serving artists in the Pokémon card game. He started on
          the card game in 1996, at the age of 25, the year the game launched in Japan, and he is still on new sets 30 years later.
          His art has also been on Pokémon Center merchandise, and he was one of the judges of the Pokémon TCG Illustration Contest
          2022.
        </p>
        <p>
          His style is loose and expressive, with bold shapes and lively colour, and it is easy to pick out in a binder. As of December
          2026, Japan&apos;s official card database lists 186 cards credited to him, and his work is in Pokémon TCG Pocket as well.
        </p>
        <p>
          His Chinese cards carry his credit the same way as in other languages, in Latin letters at the bottom left. The
          illustrations are his; the card text is in Simplified Chinese.
        </p>

        <h2 id="highlights">The cards to know</h2>
        <p>
          Eevee &amp; Snorlax-GX 171/150 is his highest rarity Simplified Chinese card, a TAG TEAM Super Rare in Shining Synergy (
          <Zh>交相辉映 唤</Zh>). In Scarlet &amp; Violet he has five Art Rares: the full Frigibax, Arctibax and Baxcalibur line at 131 to
          133/130 in Fearless Terastal, Brute Bonnet 135/128 in True Mystery and Karrablast 094/086 in Black Bolt.
        </p>
        <p>
          Beyond those, a few stand out for where they are. He drew one of the 30 Pikachu in 30th Celebration, 026/103 with the 10/30
          badge. Gastly, Haunter and Gengar are in every Collect 151 release, each with Poké Ball and Master Ball pattern versions. And
          the Primordial Arts V Starter Deck has his Galarian Slowking V, numbered 174/170.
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

        <h2 id="at-a-glance">His Chinese cards at a glance</h2>
        <div className="table-scroll" role="group" aria-labelledby="tbl-glance" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-glance" className="sr-only">
              Tomokazu Komiya Simplified Chinese cards by year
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
            <strong>By rarity:</strong> {byRarity('Common')} Commons, {byRarity('Uncommon')} Uncommons, {byRarity('Rare')} Rares, one
            Super Rare, {byRarity('Art Rare')} Art Rares, one Pikachu Rare, and {byRarity('No rarity mark')} starter deck, gift box and
            promo cards with no rarity mark.
          </li>
          <li>
            <strong>Printings:</strong> {PRINTINGS} once you count every random holo, Poké Ball pattern and Master Ball pattern version.
          </li>
        </ul>
        <p className="table-note">
          One row per card number per product. When the same card is in several products, such as Collect 151&apos;s four releases or
          the two halves of Battle Party: Shining Dreams, it is one row with a note.
        </p>

        {ERAS.map((e) => (
          <section key={e.id} aria-labelledby={e.id}>
            <h2 id={e.id}>{e.label}</h2>
            {e.era === 'sm' && (
              <p>
                Simplified Chinese launched with Sun &amp; Moon cards. His {byEra('sm').length} cards from this era include the
                Eevee &amp; Snorlax-GX Super Rare, the Plusle and Dedenne promos, and the Hitmonlee, Hitmonchan and Hitmontop trio in
                Shining Synergy (<Zh>魁</Zh>).
              </p>
            )}
            {e.era === 'swsh' && (
              <p>
                Sword &amp; Shield ran in Simplified Chinese from May 2023 to the end of 2024 and gave him the most cards of any era,{' '}
                {byEra('swsh').length}, including Galarian Slowking V and six cards in Starter Deck 100. Read more in{' '}
                <Link to="/sets/chinese">our Chinese set lists</Link>, which include every Sword &amp; Shield set.
              </p>
            )}
            {e.era === 'sv' && (
              <p>
                From January 2025 Simplified Chinese moved to Scarlet &amp; Violet, and in September 2026 came 30th Celebration. His{' '}
                {byEra('sv').length} cards here include all five of his Art Rares, the Gengar line, the 30th Celebration Pikachu and
                two promos. See <Link to="/blog/chinese-pokemon-sets-in-order">every Chinese set in order</Link> for where each set
                fits.
              </p>
            )}
            <CardTable era={e.era} id={e.id} />
          </section>
        ))}

        <h2 id="spot">How to spot a Tomokazu Komiya card</h2>
        <p>
          Modern Pokémon cards name the illustrator at the bottom left, just above the set code and card number. Simplified Chinese
          cards print the credit in Latin letters, so you are looking for <strong>Illus. Tomokazu Komiya</strong>. Next to it you will
          find the set code (for example CSM2cC or CSV3C) and the card number, which is how each card in the tables above is listed.
        </p>
        <ol>
          <li>Find the credit line at the bottom left: Illus. Tomokazu Komiya.</li>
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
          Starter Deck 100 has six of his cards, the most of any deck, and the Storming Emergence GX and Shining Synergy GX Starter
          Decks have four each. Among the sets sold in booster packs, these have the most:
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-most" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-most" className="sr-only">
              Simplified Chinese booster sets with the most Tomokazu Komiya cards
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
          The Commons and Uncommons turn up in booster packs and are easy to find as singles. The deck and gift box cards take more
          looking: they only come with their product. That covers the starter decks, the Happy Sets, the Battle Party products, the
          Journey theme pack and the Pokémon Art Illustration Festival Scene gift boxes, where his Oricorio is card 001/011. His
          Plusle and Dedenne promos came with the launch of Simplified Chinese, Seviper 170/S-P is a Sword &amp; Shield promo, and
          Lechonk and Wiglett came in Pokémon China&apos;s Mission Reward Pack Vol. 5 and Event Special Pack Vol. 1.
        </p>
        <p>
          For a master set of his Scarlet &amp; Violet cards, remember the versions. Each of his booster Commons, Uncommons and Rares
          has a Poké Ball pattern and a Master Ball pattern version, so the Collect 151 Gengar line alone is nine cards in each
          release. The five Art Rares come in one version each.
        </p>

        <h2 id="at-ebi">His cards in sets we stock</h2>
        <p>
          Several of the sets with his cards are in our shop. His Pikachu is in the{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-30th-celebration-booster-box' }}>
            30th Celebration booster box
          </Link>
          , the Karrablast Art Rare is in{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-black-bolt-slim-booster-box' }}>
            Black Bolt
          </Link>
          , and the Brute Bonnet Art Rare and Wiglett are in{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-true-mystery-slim-booster-box' }}>
            True Mystery
          </Link>
          . His Commons are also in{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-chasing-glory-slim-booster-box' }}>
            Chasing Glory
          </Link>{' '}
          (Noibat),{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-brilliant-fantasy-slim-booster-box' }}>
            Brilliant Fantasy
          </Link>{' '}
          (Morelull and Venipede) and{' '}
          <Link to="/products/$id" params={{ id: 'pokemon-chinese-black-crystal-blaze-booster-box' }}>
            Black Crystal Blaze
          </Link>{' '}
          (Toedscool).
        </p>
        <p>More guides:</p>
        <ul>
          <li>
            <Link to="/blog/fearless-terastal-set-guide">Fearless Terastal set guide</Link>
          </li>
          <li>
            <Link to="/blog/true-mystery-set-guide">True Mystery set guide</Link>
          </li>
          <li>
            <Link to="/blog/black-bolt-set-guide">Black Bolt set guide</Link>
          </li>
          <li>
            <Link to="/blog/30th-celebration-set-guide">30th Celebration set guide</Link>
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
          Tomokazu Komiya has drawn Pokémon cards for about 30 years, and his cards turn up in Simplified Chinese sets from launch
          to 30th Celebration. The Eevee &amp; Snorlax-GX is the card to chase, and the three
          Fearless Terastal Art Rares look good side by side. For a side project, his {TOTAL} cards are a good one: most are
          Commons and deck cards that are easy to pick up, with a few harder ones to hunt down.
        </p>

        <h2 id="release-alerts">New release alerts</h2>
        <BlogEmailSignup
          heading="Get email alerts for new releases"
          body="Leave your email and we will let you know about new Simplified Chinese Pokémon sets and products."
          source="blog-tomokazu-komiya-chinese-pokemon-cards"
          doneText="You're on the list."
        />
      </BlogPostLayout>
    </>
  )
}
