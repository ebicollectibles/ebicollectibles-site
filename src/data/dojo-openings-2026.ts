// Pokémon China official card dojo (宝可梦官方卡牌道馆) openings in 2026 and their opening gifts.
// Every fact here comes from the dojo's own opening page on pokemon.cn (tcg/campaign/<source>.html),
// checked 2026-12-17. Card names, numbers, illustrators and regulation marks are read from the text
// printed on the official card images on those pages. Research only: the source ids are not shown
// in the posts. No prices: the qualifying spend is left out on purpose (owner rule).
import { SITE_URL } from '~/lib/gem-sets/constants'

export type DojoRegion = 'North' | 'East' | 'Central' | 'South' | 'Southwest' | 'Northwest'

export interface DojoOpening {
  key: string
  /** Dojo name as Pokémon China writes it, in English. */
  dojo: string
  /** Official Chinese name. */
  zh: string
  city: string
  province: string
  region: DojoRegion
  /** Start and end day of the opening event (ISO). */
  from: string
  until: string
  kind: 'card' | 'gift'
  reopening?: boolean
  /** Promo card (kind 'card') or gift (kind 'gift'). */
  item: string
  itemZh: string
  number?: string
  illustrator?: string
  regulation?: string
  quantity: string
  /** Address exactly as the official page gives it. */
  address: string
  source: number
  /** Our post about this opening, if there is one. */
  post?: string
}

export const DOJO_OPENINGS_2026: DojoOpening[] = [
  { key: 'cramorant', dojo: 'Shanghai Zhongshan Park (Cramorant)', zh: '宝可梦官方卡牌道馆-上海 中山公园（古月鸟）', city: 'Shanghai', province: 'Shanghai', region: 'East', from: '2026-01-25', until: '2026-02-15', kind: 'card', reopening: true, item: 'Cramorant', itemZh: '古月鸟', number: '170/SV-P', illustrator: 'OKACHEKE', regulation: 'H', quantity: '30,000', address: '上海市长宁区长宁路1018号（上海龙之梦购物中心三楼红中庭）', source: 20479 },
  { key: 'larvitar', dojo: 'Beijing Zhongguancun (Larvitar)', zh: '宝可梦官方卡牌道馆-北京 中关村（幼基拉斯）', city: 'Beijing', province: 'Beijing', region: 'North', from: '2026-01-30', until: '2026-03-30', kind: 'card', item: 'Larvitar', itemZh: '幼基拉斯', number: '242/SV-P', illustrator: 'KYUPIYAMA', quantity: '30,000', address: '北京市海淀区丹棱街甲1号北京中关村领展广场B1层', source: 20494 },
  { key: 'xian', dojo: 'Xi’an', zh: '宝可梦官方卡牌道馆-西安', city: 'Xi’an', province: 'Shaanxi', region: 'Northwest', from: '2026-04-24', until: '2026-06-24', kind: 'gift', item: 'Stamp rally: opening sticky notes and a damage counter box', itemZh: '开业纪念便利贴 / 宝可梦伤害指示物收纳盒-西安', quantity: '30,000 sets of sticky notes, 10,000 boxes', address: '西安市赛格国际购物中心B2西中庭南侧', source: 21668 },
  { key: 'uxie', dojo: 'Ningbo', zh: '宝可梦官方卡牌道馆-宁波', city: 'Ningbo', province: 'Zhejiang', region: 'East', from: '2026-04-30', until: '2026-06-30', kind: 'card', item: 'Uxie', itemZh: '由克希', number: '244/SV-P', illustrator: 'HYOGONOSUKE', regulation: 'H', quantity: '30,000', address: '浙江省宁波市鄞州区钱湖北路267号宁波万象汇B1层', source: 21706 },
  { key: 'bronzong', dojo: 'Wuhan', zh: '宝可梦官方卡牌道馆-武汉', city: 'Wuhan', province: 'Hubei', region: 'Central', from: '2026-04-30', until: '2026-06-30', kind: 'card', item: 'Bronzong', itemZh: '青铜钟', number: '300/SV-P', illustrator: 'Nobuhiro Imagawa', regulation: 'G', quantity: '30,000', address: '湖北省武汉市武昌区和平大道619号武昌万象城B1层', source: 21718 },
  { key: 'spritzee', dojo: 'Fuzhou', zh: '宝可梦官方卡牌道馆-福州', city: 'Fuzhou', province: 'Fujian', region: 'East', from: '2026-04-30', until: '2026-06-30', kind: 'card', item: 'Spritzee', itemZh: '粉香香', number: '245/SV-P', illustrator: 'ryoma uratsuka', regulation: 'H', quantity: '30,000', address: '福州市鼓楼区八一七北路90号B2层 东街口大洋地铁商城', source: 21721 },
  { key: 'spinda', dojo: 'Chengdu', zh: '宝可梦官方卡牌道馆-成都', city: 'Chengdu', province: 'Sichuan', region: 'Southwest', from: '2026-05-15', until: '2026-07-14', kind: 'card', item: 'Spinda', itemZh: '晃晃斑', number: '243/SV-P', illustrator: 'Masakazu Fukuda', regulation: 'G', quantity: '30,000', address: '四川省成都市武侯区大悦路518号 成都大悦城LG层', source: 21816, post: 'spinda-mass-outbreak-release-news' },
  { key: 'klang', dojo: 'Wuhan Optics Valley (Klang)', zh: '宝可梦官方卡牌道馆-武汉 光谷（齿轮组）', city: 'Wuhan', province: 'Hubei', region: 'Central', from: '2026-07-03', until: '2026-09-02', kind: 'card', item: 'Klang', itemZh: '齿轮组', number: '365/SV-P', illustrator: 'Mina Nakai', regulation: 'H', quantity: '30,000', address: '湖北省武汉市洪山区珞喻路766号世界城广场GCB B1层', source: 22494 },
  { key: 'shellder', dojo: 'Dalian', zh: '宝可梦官方卡牌道馆-大连', city: 'Dalian', province: 'Liaoning', region: 'North', from: '2026-07-11', until: '2026-09-10', kind: 'card', item: 'Shellder', itemZh: '大舌贝', number: '366/SV-P', illustrator: 'Nelnal', regulation: 'G', quantity: '30,000', address: '辽宁省大连市华南亿合城一层', source: 22781 },
  { key: 'wenzhou', dojo: 'Wenzhou', zh: '宝可梦官方卡牌道馆-温州', city: 'Wenzhou', province: 'Zhejiang', region: 'East', from: '2026-07-18', until: '2026-09-17', kind: 'gift', item: 'Wooden opening bookmark', itemZh: '温州道馆开业纪念木质书签', quantity: '15,000', address: '浙江省温州市瓯海区南白象街道瓯越大道1999号温州万象城B1层', source: 22771 },
  { key: 'beldum', dojo: 'Dongguan', zh: '宝可梦官方卡牌道馆-东莞', city: 'Dongguan', province: 'Guangdong', region: 'South', from: '2026-07-25', until: '2026-09-24', kind: 'card', item: 'Beldum', itemZh: '铁哑铃', number: '423/SV-P', illustrator: 'hatachu', regulation: 'H', quantity: '30,000', address: '广东省东莞市东莞民盈•国贸城B1层', source: 23103 },
  { key: 'staryu', dojo: 'Qingdao', zh: '宝可梦官方卡牌道馆-青岛', city: 'Qingdao', province: 'Shandong', region: 'East', from: '2026-08-02', until: '2026-10-01', kind: 'card', item: 'Staryu', itemZh: '海星星', number: '424/SV-P', illustrator: 'Arai Kiriko', regulation: 'G', quantity: '30,000', address: '山东省青岛市市北区黑龙江南路18号 青岛凯德MALL B2层', source: 23243 },
  { key: 'articuno', dojo: 'Harbin', zh: '宝可梦官方卡牌道馆-哈尔滨', city: 'Harbin', province: 'Heilongjiang', region: 'North', from: '2026-08-22', until: '2026-10-21', kind: 'card', item: 'Articuno', itemZh: '急冻鸟', number: '433/SV-P', illustrator: 'Takumi Wada', regulation: 'I', quantity: '30,000', address: '黑龙江省哈尔滨市南岗区哈西大街95号西城红场B1', source: 23484 },
  { key: 'togekiss', dojo: 'Nanjing', zh: '宝可梦官方卡牌道馆-南京', city: 'Nanjing', province: 'Jiangsu', region: 'East', from: '2026-08-22', until: '2026-10-21', kind: 'card', item: 'Togekiss', itemZh: '波克基斯', number: '367/SV-P', illustrator: 'Narano', regulation: 'H', quantity: '30,000', address: '江苏省南京市江宁区双龙大道1698号景枫中心B1层', source: 23472 },
  { key: 'solrock', dojo: 'Hefei', zh: '宝可梦官方卡牌道馆-合肥', city: 'Hefei', province: 'Anhui', region: 'East', from: '2026-08-29', until: '2026-10-28', kind: 'card', item: 'Solrock', itemZh: '太阳岩', number: '434/SV-P', illustrator: 'Tetsu Kayama', regulation: 'G', quantity: '30,000', address: '安徽省合肥市包河区包河万象汇B1层', source: 23534 },
  { key: 'slakoth', dojo: 'Chengdu Jinniu (Slakoth)', zh: '宝可梦官方卡牌道馆-成都 金牛（懒人獭）', city: 'Chengdu', province: 'Sichuan', region: 'Southwest', from: '2026-08-29', until: '2026-10-28', kind: 'card', item: 'Slakoth', itemZh: '懒人獭', number: '429/SV-P', illustrator: 'Aya Kusube', regulation: 'H', quantity: '30,000', address: '四川省成都市金牛区交大路183号凯德广场·金牛 B1层', source: 23544 },
  { key: 'volcarona', dojo: 'Chongqing Chaotianmen (Volcarona)', zh: '宝可梦官方卡牌道馆-重庆 朝天门（火神蛾）', city: 'Chongqing', province: 'Chongqing', region: 'Southwest', from: '2026-09-05', until: '2026-11-04', kind: 'card', item: 'Volcarona', itemZh: '火神蛾', number: '425/SV-P', illustrator: 'Mitsuhiro Arita', regulation: 'H', quantity: '30,000', address: '重庆市渝中区朝天门街道接圣街8号01层08号', source: 23708 },
  { key: 'poliwhirl', dojo: 'Shanghai Nanxiang (Poliwhirl)', zh: '宝可梦官方卡牌道馆-上海 南翔（蚊香君）', city: 'Shanghai', province: 'Shanghai', region: 'East', from: '2026-09-12', until: '2026-11-11', kind: 'card', item: 'Poliwhirl', itemZh: '蚊香君', number: '426/SV-P', illustrator: 'OKACHEKE', regulation: 'H', quantity: '30,000', address: '上海市嘉定区陈翔公路2299号上海南翔印象城MEGA 2层', source: 23724 },
  { key: 'chatot', dojo: 'Tianjin', zh: '宝可梦官方卡牌道馆-天津', city: 'Tianjin', province: 'Tianjin', region: 'North', from: '2026-09-12', until: '2026-11-11', kind: 'card', item: 'Chatot', itemZh: '聒噪鸟', number: '430/SV-P', illustrator: 'GOTO minori', regulation: 'H', quantity: '30,000', address: '天津市天津天河城购物中心1F 2F', source: 23750 },
  { key: 'surskit', dojo: 'Hangzhou Gongshu (Surskit)', zh: '宝可梦官方卡牌道馆-杭州 拱墅（溜溜糖球）', city: 'Hangzhou', province: 'Zhejiang', region: 'East', from: '2026-09-12', until: '2026-11-11', kind: 'card', item: 'Surskit', itemZh: '溜溜糖球', number: '427/SV-P', illustrator: 'Yoriyuki Ikegami', regulation: 'G', quantity: '30,000', address: '浙江省杭州市拱墅区隐秀路1号大悦城B1F', source: 23780 },
  { key: 'nosepass', dojo: 'Beijing Chaoyang (Nosepass)', zh: '宝可梦官方卡牌道馆-北京 朝阳（朝北鼻）', city: 'Beijing', province: 'Beijing', region: 'North', from: '2026-09-12', until: '2026-11-11', kind: 'card', item: 'Nosepass', itemZh: '朝北鼻', number: '428/SV-P', illustrator: 'AKIRA EGAWA', regulation: 'H', quantity: '30,000', address: '北京市朝阳区朝阳大悦城B1', source: 23834 },
  { key: 'mawile', dojo: 'Wuhan Jianghan (Mawile)', zh: '宝可梦官方卡牌道馆-武汉 江汉（大嘴娃）', city: 'Wuhan', province: 'Hubei', region: 'Central', from: '2026-10-13', until: '2026-12-12', kind: 'card', item: 'Mawile', itemZh: '大嘴娃', number: '488/SV-P', illustrator: 'aspara', regulation: 'H', quantity: '30,000', address: '武汉市江汉区中山大道与前进二路交叉口楚宝天地M101+M201', source: 24025 },
  { key: 'blitzle', dojo: 'Shenzhen Futian (Blitzle)', zh: '宝可梦官方卡牌道馆-深圳 福田（斑斑马）', city: 'Shenzhen', province: 'Guangdong', region: 'South', from: '2026-11-08', until: '2027-01-07', kind: 'card', item: 'Blitzle', itemZh: '斑斑马', number: '436/SV-P', illustrator: 'kamonabe', regulation: 'H', quantity: '30,000', address: '深圳市福田区福华一路3号领展中心城G层', source: 24632, post: 'shenzhen-futian-card-dojo-blitzle-promo-release-news' },
  { key: 'mienfoo', dojo: 'Foshan', zh: '宝可梦官方卡牌道馆-佛山', city: 'Foshan', province: 'Guangdong', region: 'South', from: '2026-11-14', until: '2027-01-13', kind: 'card', item: 'Mienfoo', itemZh: '功夫鼬', number: '368/SV-P', illustrator: 'Kariya', regulation: 'H', quantity: '30,000', address: '佛山市禅城区季华四路70号王府井紫薇港一期LG层', source: 24701, post: 'foshan-card-dojo-mienfoo-promo-release-news' },
  { key: 'palafin', dojo: 'Zhuhai', zh: '宝可梦官方卡牌道馆-珠海', city: 'Zhuhai', province: 'Guangdong', region: 'South', from: '2026-12-05', until: '2027-02-04', kind: 'card', item: 'Palafin', itemZh: '海豚侠', number: '491/SV-P', illustrator: 'DOM', regulation: 'H', quantity: '30,000', address: '广东省珠海市香洲区珠海大道8号华发商都3#楼1层C1018号商铺', source: 24968, post: 'zhuhai-card-dojo-palafin-promo-release-news' },
  { key: 'magmar', dojo: 'Nanchang', zh: '宝可梦官方卡牌道馆-南昌', city: 'Nanchang', province: 'Jiangxi', region: 'East', from: '2026-12-05', until: '2027-02-04', kind: 'card', item: 'Magmar', itemZh: '鸭嘴火兽', number: '492/SV-P', illustrator: 'Naoyo Kimura', regulation: 'I', quantity: '30,000', address: '江西省南昌市红谷滩区庐山南大道369号南昌铜锣湾广场（T.16MALL）LG1层LG1-02、LG1-04', source: 24979, post: 'nanchang-card-dojo-magmar-promo-release-news' },
  { key: 'cottonee', dojo: 'Nantong', zh: '宝可梦官方卡牌道馆-南通', city: 'Nantong', province: 'Jiangsu', region: 'East', from: '2026-12-18', until: '2027-02-17', kind: 'card', item: 'Cottonee', itemZh: '木棉球', number: '497/SV-P', illustrator: 'Kyoko Umemoto', regulation: 'H', quantity: '30,000', address: '江苏省南通市崇川区永和路南、北大街西 南通万象城L2', source: 25168, post: 'nantong-card-dojo-cottonee-promo-release-news' },
  { key: 'xiamen', dojo: 'Xiamen', zh: '宝可梦官方卡牌道馆-厦门', city: 'Xiamen', province: 'Fujian', region: 'East', from: '2026-12-19', until: '2027-02-18', kind: 'gift', item: 'Brionne acrylic keyring', itemZh: '“花漾海狮”亚克力钥匙扣', quantity: '12,000', address: '福建省厦门市思明区金山路1号厦门宝龙一城B1层', source: 25043, post: 'xiamen-card-dojo-brionne-keyring-release-news' },
  { key: 'steenee', dojo: 'Guangzhou Liwan (Steenee)', zh: '宝可梦官方卡牌道馆-广州 荔湾（甜舞妮）', city: 'Guangzhou', province: 'Guangdong', region: 'South', from: '2026-12-19', until: '2027-02-18', kind: 'card', item: 'Steenee', itemZh: '甜舞妮', number: '435/SV-P', illustrator: 'Kariya', regulation: 'G', quantity: '30,000', address: '广州市荔湾区黄沙大道路8号广州荔湾领展广场 L1层', source: 25125, post: 'guangzhou-liwan-card-dojo-steenee-promo-release-news' },
  { key: 'bastiodon', dojo: 'Beijing Dongzhimen (Bastiodon)', zh: '宝可梦官方卡牌道馆-北京 东直门（护城龙）', city: 'Beijing', province: 'Beijing', region: 'North', from: '2026-12-31', until: '2027-02-28', kind: 'gift', item: 'Bastiodon phone stand', itemZh: '“护城龙”手机支架', quantity: '15,000', address: '北京市东城区东外39Mall南区B1层', source: 25319, post: 'beijing-dongzhimen-card-dojo-bastiodon-phone-stand-release-news' },
]

/** Opening events that began in December 2025 and ran into 2026 (pokemon.cn campaign 19670 and 19958). */
export const DOJO_OPENINGS_CARRIED_INTO_2026 = [
  { dojo: 'Shenzhen Longhua (Charjabug)', item: 'Charjabug', itemZh: '虫电宝', number: '169/SV-P', from: '2025-12-04', until: '2026-01-04' },
  { dojo: 'Changsha', item: 'Scovillain', itemZh: '狠辣椒', number: '122/SV-P', from: '2025-12-19', until: '2026-02-19' },
  { dojo: 'Shenyang', item: 'Eiscue', itemZh: '冰砌鹅', number: '121/SV-P', from: '2025-12-19', until: '2026-02-19' },
]

/** Announced on 2026-11-08 (campaign 24665) with no opening date or promo announced as of 2026-12-30.
 * Beijing (护城龙, Bastiodon) from that list opened 2026-12-31 (tcg/25319). */
export const DOJOS_ANNOUNCED_NO_PROMO = [
  { dojo: 'Wuxi', zh: '宝可梦官方卡牌道馆-无锡' },
  { dojo: 'Changsha (Darmanitan)', zh: '宝可梦官方卡牌道馆-长沙（火红不倒翁）' },
  { dojo: 'Guangzhou (Lurantis)', zh: '宝可梦官方卡牌道馆-广州（兰螳花）' },
]

export const DOJO_HUB_SLUG = 'pokemon-china-card-dojo-openings-2026'

export const dojoCardThumb = (key: string) => `${SITE_URL}/assets/blog/${DOJO_HUB_SLUG}-${key}-v1.webp`

export function dojoOpening(key: string): DojoOpening {
  const d = DOJO_OPENINGS_2026.find((o) => o.key === key)
  if (!d) throw new Error(`Unknown dojo opening ${key}`)
  return d
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "December 5, 2026" */
export function dojoDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  return `${MONTHS[m - 1]} ${d}, ${y}`
}

/** "Dec 5" (or "Dec 5, 2026" with year) */
export function dojoShortDate(iso: string, withYear = false): string {
  const [y, m, d] = iso.split('-').map(Number)
  return `${SHORT[m - 1]} ${d}${withYear ? `, ${y}` : ''}`
}
