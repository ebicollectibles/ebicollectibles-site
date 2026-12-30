// Pokémon China's official card gyms (宝可梦官方卡牌道馆), in opening order.
// Coordinates are approximate, to the shopping centre's district, and are
// only used to place a marker on the illustrated map.

export type ChinaGym = {
  /** URL-safe id, e.g. "beijing-xihongmen". */
  id: string
  /** 1 = the first gym to open. */
  order: number
  city: string
  /** District or neighbourhood, for cities with more than one gym. */
  area?: string
  province: string
  /** The gym's own Chinese name. */
  nameZh: string
  /** The Pokémon on the gym's logo, next to Pikachu. */
  mascot: string
  mascotZh: string
  /** Opening date, YYYY-MM-DD. */
  opened: string
  /** The gym's promo card in the Simplified Chinese SV-P promo series. */
  promoNumber?: string
  /** Opening gifts that are not cards. */
  otherGifts: string[]
  addressZh: string
  lat: number
  lon: number
  note?: string
}

export const CHINA_GYMS: ChinaGym[] = [
  { id: "shanghai-zhongshan-park", order: 1, city: "Shanghai", area: "Zhongshan Park", province: "Shanghai", nameZh: "宝可梦官方卡牌道馆-上海 中山公园", mascot: "Cramorant", mascotZh: "古月鸟", opened: "2023-12-06", promoNumber: "170/SV-P", otherGifts: [], addressZh: "上海市长宁区长宁路1018号龙之梦城市生活中心3层", lat: 31.22, lon: 121.417, note: "The first official card gym. It closed for a refit on December 1, 2025 and reopened on January 25, 2026, and its Cramorant promo card marks the reopening." },
  { id: "shenzhen-qianhai", order: 2, city: "Shenzhen", area: "Qianhai", province: "Guangdong", nameZh: "宝可梦官方卡牌道馆-深圳 前海", mascot: "Magnemite", mascotZh: "小磁怪", opened: "2024-12-27", otherGifts: ["Special bookmark"], addressZh: "广东省深圳市宝安区新湖路99号前海壹方城B2层 捣谷岛谷街区内", lat: 22.556, lon: 113.888 },
  { id: "hangzhou-west-lake", order: 3, city: "Hangzhou", area: "West Lake", province: "Zhejiang", nameZh: "宝可梦官方卡牌道馆-杭州 西湖", mascot: "Goldeen", mascotZh: "角金鱼", opened: "2025-07-11", promoNumber: "065/SV-P", otherGifts: [], addressZh: "浙江省杭州市上城区延安路292号工联CC次元站B1层201", lat: 30.253, lon: 120.164 },
  { id: "guangzhou-tianhe", order: 4, city: "Guangzhou", area: "Tianhe", province: "Guangdong", nameZh: "宝可梦官方卡牌道馆-广州 天河", mascot: "Lilligant", mascotZh: "裙儿小姐", opened: "2025-08-25", promoNumber: "422/SV-P", otherGifts: ["Scented paper card"], addressZh: "广东省广州市天河区天河路228号正佳广场2F", lat: 23.134, lon: 113.327, note: "Opening visitors got a scented paper card. The Lilligant promo card came later, with the gym's Lilligant garden event." },
  { id: "beijing-xihongmen", order: 5, city: "Beijing", area: "Xihongmen", province: "Beijing", nameZh: "宝可梦官方卡牌道馆-北京 西红门", mascot: "Onix", mascotZh: "大岩蛇", opened: "2025-09-10", promoNumber: "086/SV-P", otherGifts: [], addressZh: "北京市大兴区欣宁街15号荟聚购物中心2F", lat: 39.79, lon: 116.33 },
  { id: "shanghai-wujiaochang", order: 6, city: "Shanghai", area: "Wujiaochang", province: "Shanghai", nameZh: "宝可梦官方卡牌道馆-上海 五角场", mascot: "Veluza", mascotZh: "轻身鳕", opened: "2025-10-30", promoNumber: "115/SV-P", otherGifts: [], addressZh: "上海市杨浦区淞沪路77号五角场万达广场B1层A馆", lat: 31.3, lon: 121.514 },
  { id: "chongqing-daping", order: 7, city: "Chongqing", area: "Daping", province: "Chongqing", nameZh: "宝可梦官方卡牌道馆-重庆 大坪", mascot: "Fletchinder", mascotZh: "火箭雀", opened: "2025-11-21", promoNumber: "116/SV-P", otherGifts: [], addressZh: "重庆市渝中区大坪龙湖时代天街A馆UG层", lat: 29.541, lon: 106.52 },
  { id: "shenzhen-longhua", order: 8, city: "Shenzhen", area: "Longhua", province: "Guangdong", nameZh: "宝可梦官方卡牌道馆-深圳 龙华", mascot: "Charjabug", mascotZh: "虫电宝", opened: "2025-12-04", promoNumber: "169/SV-P", otherGifts: [], addressZh: "广东省深圳市龙华区龙华街道人民路4022号壹方天地A区L1层", lat: 22.657, lon: 114.023 },
  { id: "changsha-tianxin", order: 9, city: "Changsha", area: "Tianxin", province: "Hunan", nameZh: "宝可梦官方卡牌道馆-长沙 天心", mascot: "Scovillain", mascotZh: "狠辣椒", opened: "2025-12-19", promoNumber: "122/SV-P", otherGifts: [], addressZh: "湖南省长沙市天心区黄兴中路78号国金街A层A033-39", lat: 28.196, lon: 112.977 },
  { id: "shenyang", order: 10, city: "Shenyang", province: "Liaoning", nameZh: "宝可梦官方卡牌道馆-沈阳", mascot: "Eiscue", mascotZh: "冰砌鹅", opened: "2025-12-19", promoNumber: "121/SV-P", otherGifts: [], addressZh: "辽宁省沈阳市铁西区建设东路158号铁西万象汇B1层", lat: 41.795, lon: 123.375 },
  { id: "beijing-zhongguancun", order: 11, city: "Beijing", area: "Zhongguancun", province: "Beijing", nameZh: "宝可梦官方卡牌道馆-北京 中关村", mascot: "Larvitar", mascotZh: "幼基拉斯", opened: "2026-01-30", promoNumber: "242/SV-P", otherGifts: [], addressZh: "北京市海淀区丹棱街甲1号北京中关村领展广场B1层", lat: 39.978, lon: 116.309 },
  { id: "xian", order: 12, city: "Xi'an", province: "Shaanxi", nameZh: "宝可梦官方卡牌道馆-西安", mascot: "Regidrago", mascotZh: "雷吉铎拉戈", opened: "2026-04-24", otherGifts: ["Opening sticky notes", "Damage counter case"], addressZh: "陕西省西安市雁塔区长安中路123号赛格国际购物中心B2西中庭南侧", lat: 34.224, lon: 108.947 },
  { id: "fuzhou", order: 13, city: "Fuzhou", province: "Fujian", nameZh: "宝可梦官方卡牌道馆-福州", mascot: "Spritzee", mascotZh: "粉香香", opened: "2026-04-30", promoNumber: "245/SV-P", otherGifts: [], addressZh: "福建省福州市鼓楼区八一七北路90号B2层东街口大洋地铁商城", lat: 26.088, lon: 119.298 },
  { id: "ningbo", order: 14, city: "Ningbo", province: "Zhejiang", nameZh: "宝可梦官方卡牌道馆-宁波", mascot: "Uxie", mascotZh: "由克希", opened: "2026-04-30", promoNumber: "244/SV-P", otherGifts: [], addressZh: "浙江省宁波市鄞州区钱湖北路267号宁波万象汇B1层", lat: 29.818, lon: 121.553 },
  { id: "wuhan-wuchang", order: 15, city: "Wuhan", area: "Wuchang", province: "Hubei", nameZh: "宝可梦官方卡牌道馆-武汉 武昌", mascot: "Bronzong", mascotZh: "青铜钟", opened: "2026-04-30", promoNumber: "300/SV-P", otherGifts: [], addressZh: "湖北省武汉市武昌区和平大道619号武昌万象城B1层", lat: 30.586, lon: 114.343 },
  { id: "chengdu-wuhou", order: 16, city: "Chengdu", area: "Wuhou", province: "Sichuan", nameZh: "宝可梦官方卡牌道馆-成都 武侯", mascot: "Spinda", mascotZh: "晃晃斑", opened: "2026-05-15", promoNumber: "243/SV-P", otherGifts: [], addressZh: "四川省成都市武侯区大悦路518号 成都大悦城LG层", lat: 30.617, lon: 104.004 },
  { id: "wuhan-optics-valley", order: 17, city: "Wuhan", area: "Optics Valley", province: "Hubei", nameZh: "宝可梦官方卡牌道馆-武汉 光谷", mascot: "Klang", mascotZh: "齿轮组", opened: "2026-07-03", promoNumber: "365/SV-P", otherGifts: [], addressZh: "湖北省武汉市洪山区珞喻路766号世界城广场GCB B1层", lat: 30.506, lon: 114.398 },
  { id: "dalian", order: 18, city: "Dalian", province: "Liaoning", nameZh: "宝可梦官方卡牌道馆-大连", mascot: "Shellder", mascotZh: "大舌贝", opened: "2026-07-11", promoNumber: "366/SV-P", otherGifts: [], addressZh: "辽宁省大连市甘井子区山东路235号华南亿合城一层", lat: 38.975, lon: 121.58 },
  { id: "wenzhou", order: 19, city: "Wenzhou", province: "Zhejiang", nameZh: "宝可梦官方卡牌道馆-温州", mascot: "Sawsbuck", mascotZh: "萌芽鹿", opened: "2026-07-18", otherGifts: ["Wooden bookmark"], addressZh: "浙江省温州市瓯海区南白象街道瓯越大道1999号温州万象城B108", lat: 27.965, lon: 120.66 },
  { id: "dongguan", order: 20, city: "Dongguan", province: "Guangdong", nameZh: "宝可梦官方卡牌道馆-东莞", mascot: "Beldum", mascotZh: "铁哑铃", opened: "2026-07-25", promoNumber: "423/SV-P", otherGifts: [], addressZh: "广东省东莞市东城街道鸿福东路1号民盈•国贸城B1层", lat: 23.02, lon: 113.77 },
  { id: "qingdao", order: 21, city: "Qingdao", province: "Shandong", nameZh: "宝可梦官方卡牌道馆-青岛", mascot: "Staryu", mascotZh: "海星星", opened: "2026-08-02", promoNumber: "424/SV-P", otherGifts: [], addressZh: "山东省青岛市市北区黑龙江南路18号 凯德MALL·新都心 B2层", lat: 36.105, lon: 120.375 },
  { id: "nanjing", order: 22, city: "Nanjing", province: "Jiangsu", nameZh: "宝可梦官方卡牌道馆-南京", mascot: "Togekiss", mascotZh: "波克基斯", opened: "2026-08-22", promoNumber: "367/SV-P", otherGifts: [], addressZh: "江苏省南京市江宁区双龙大道1698号 景枫中心B1层", lat: 31.945, lon: 118.822 },
  { id: "harbin", order: 23, city: "Harbin", province: "Heilongjiang", nameZh: "宝可梦官方卡牌道馆-哈尔滨", mascot: "Articuno", mascotZh: "急冻鸟", opened: "2026-08-22", promoNumber: "433/SV-P", otherGifts: [], addressZh: "黑龙江省哈尔滨市南岗区哈西大街95号 西城红场B1", lat: 45.705, lon: 126.58 },
  { id: "hefei", order: 24, city: "Hefei", province: "Anhui", nameZh: "宝可梦官方卡牌道馆-合肥", mascot: "Solrock", mascotZh: "太阳岩", opened: "2026-08-29", promoNumber: "434/SV-P", otherGifts: [], addressZh: "安徽省合肥市包河区 包河万象汇B1层", lat: 31.8, lon: 117.3 },
  { id: "chengdu-jinniu", order: 25, city: "Chengdu", area: "Jinniu", province: "Sichuan", nameZh: "宝可梦官方卡牌道馆-成都 金牛", mascot: "Slakoth", mascotZh: "懒人獭", opened: "2026-08-29", promoNumber: "429/SV-P", otherGifts: [], addressZh: "四川省成都市金牛区交大路183号 凯德广场·金牛 B1层", lat: 30.701, lon: 104.047 },
  { id: "chongqing-chaotianmen", order: 26, city: "Chongqing", area: "Chaotianmen", province: "Chongqing", nameZh: "宝可梦官方卡牌道馆-重庆 朝天门", mascot: "Volcarona", mascotZh: "火神蛾", opened: "2026-09-05", promoNumber: "425/SV-P", otherGifts: [], addressZh: "重庆市渝中区朝天门街道接圣街8号 来福士购物中心01层08号", lat: 29.567, lon: 106.587 },
  { id: "tianjin", order: 27, city: "Tianjin", province: "Tianjin", nameZh: "宝可梦官方卡牌道馆-天津", mascot: "Chatot", mascotZh: "聒噪鸟", opened: "2026-09-12", promoNumber: "430/SV-P", otherGifts: [], addressZh: "天津市和平区和平路263号 天津天河城购物中心1F 2F", lat: 39.127, lon: 117.195 },
  { id: "shanghai-nanxiang", order: 28, city: "Shanghai", area: "Nanxiang", province: "Shanghai", nameZh: "宝可梦官方卡牌道馆-上海 南翔", mascot: "Poliwhirl", mascotZh: "蚊香君", opened: "2026-09-12", promoNumber: "426/SV-P", otherGifts: [], addressZh: "上海市嘉定区陈翔公路2299号 上海南翔印象城MEGA L2层", lat: 31.296, lon: 121.318 },
  { id: "hangzhou-gongshu", order: 29, city: "Hangzhou", area: "Gongshu", province: "Zhejiang", nameZh: "宝可梦官方卡牌道馆-杭州 拱墅", mascot: "Surskit", mascotZh: "溜溜糖球", opened: "2026-09-12", promoNumber: "427/SV-P", otherGifts: [], addressZh: "浙江省杭州市拱墅区隐秀路1号 杭州大悦城B1F", lat: 30.307, lon: 120.129 },
  { id: "beijing-chaoyang", order: 30, city: "Beijing", area: "Chaoyang", province: "Beijing", nameZh: "宝可梦官方卡牌道馆-北京 朝阳", mascot: "Nosepass", mascotZh: "朝北鼻", opened: "2026-09-12", promoNumber: "428/SV-P", otherGifts: [], addressZh: "北京市朝阳区朝阳北路101号 朝阳大悦城B1层", lat: 39.925, lon: 116.518 },
  { id: "wuhan-jianghan", order: 31, city: "Wuhan", area: "Jianghan", province: "Hubei", nameZh: "宝可梦官方卡牌道馆-武汉 江汉", mascot: "Mawile", mascotZh: "大嘴娃", opened: "2026-10-13", promoNumber: "488/SV-P", otherGifts: [], addressZh: "湖北省武汉市江汉区中山大道与前进二路交叉口 楚宝天地M101+M201", lat: 30.585, lon: 114.283 },
  { id: "shenzhen-futian", order: 32, city: "Shenzhen", area: "Futian", province: "Guangdong", nameZh: "宝可梦官方卡牌道馆-深圳 福田", mascot: "Blitzle", mascotZh: "斑斑马", opened: "2026-11-08", promoNumber: "436/SV-P", otherGifts: [], addressZh: "广东省深圳市福田区福华一路3号领展中心城G层", lat: 22.535, lon: 114.055 },
  { id: "foshan", order: 33, city: "Foshan", province: "Guangdong", nameZh: "宝可梦官方卡牌道馆-佛山", mascot: "Mienfoo", mascotZh: "功夫鼬", opened: "2026-11-14", promoNumber: "368/SV-P", otherGifts: [], addressZh: "广东省佛山市禅城区季华四路70号 佛山王府井紫薇港一期LG层LG002", lat: 23.012, lon: 113.115 },
  { id: "zhuhai", order: 34, city: "Zhuhai", province: "Guangdong", nameZh: "宝可梦官方卡牌道馆-珠海", mascot: "Palafin", mascotZh: "海豚侠", opened: "2026-12-05", promoNumber: "491/SV-P", otherGifts: [], addressZh: "广东省珠海市香洲区珠海大道8号华发商都C馆L1层C1018号商铺", lat: 22.228, lon: 113.51 },
  { id: "nanchang", order: 35, city: "Nanchang", province: "Jiangxi", nameZh: "宝可梦官方卡牌道馆-南昌", mascot: "Magmar", mascotZh: "鸭嘴火兽", opened: "2026-12-05", promoNumber: "492/SV-P", otherGifts: [], addressZh: "江西省南昌市红谷滩区庐山南大道369号南昌铜锣湾广场（T.16MALL）A馆LG1层LG1-02、LG1-04", lat: 28.69, lon: 115.86 },
  { id: "nantong", order: 36, city: "Nantong", province: "Jiangsu", nameZh: "宝可梦官方卡牌道馆-南通", mascot: "Cottonee", mascotZh: "木棉球", opened: "2026-12-18", promoNumber: "497/SV-P", otherGifts: [], addressZh: "江苏省南通市崇川区永和路南、北大街西 南通万象城南通万象城L2", lat: 31.985, lon: 120.9 },
  { id: "xiamen", order: 37, city: "Xiamen", province: "Fujian", nameZh: "宝可梦官方卡牌道馆-厦门", mascot: "Brionne", mascotZh: "花漾海狮", opened: "2026-12-19", otherGifts: ["Acrylic keychain"], addressZh: "福建省厦门市思明区金山路1号 厦门宝龙一城B1层", lat: 24.485, lon: 118.17 },
  { id: "guangzhou-liwan", order: 38, city: "Guangzhou", area: "Liwan", province: "Guangdong", nameZh: "宝可梦官方卡牌道馆-广州 荔湾", mascot: "Steenee", mascotZh: "甜舞妮", opened: "2026-12-19", promoNumber: "435/SV-P", otherGifts: [], addressZh: "广东省广州市荔湾区黄沙大道8号 广州荔湾领展广场L1层", lat: 23.112, lon: 113.243 },
  { id: "guangzhou-panyu", order: 39, city: "Guangzhou", area: "Panyu", province: "Guangdong", nameZh: "宝可梦官方卡牌道馆-广州 番禺", mascot: "Lurantis", mascotZh: "兰螳花", opened: "2026-12-25", promoNumber: "495/SV-P", otherGifts: [], addressZh: "广东省广州市番禺区汉溪大道东366号番禺天河城B1层B1138铺", lat: 23.008, lon: 113.336 },
  { id: "wuxi", order: 40, city: "Wuxi", province: "Jiangsu", nameZh: "宝可梦官方卡牌道馆-无锡", mascot: "Swanna", mascotZh: "舞天鹅", opened: "2026-12-26", promoNumber: "493/SV-P", otherGifts: [], addressZh: "江苏省无锡市经开区金石路88号无锡万象城B1层B136N", lat: 31.49, lon: 120.31 },
  { id: "changsha-yanghu", order: 41, city: "Changsha", area: "Yanghu", province: "Hunan", nameZh: "宝可梦官方卡牌道馆-长沙 洋湖", mascot: "Darumaka", mascotZh: "火红不倒翁", opened: "2026-12-26", promoNumber: "490/SV-P", otherGifts: [], addressZh: "湖南省长沙市岳麓区洋湖路253号长沙荟聚L2层", lat: 28.134, lon: 112.925 },
  { id: "hangzhou-binkang", order: 42, city: "Hangzhou", area: "Binkang", province: "Zhejiang", nameZh: "宝可梦官方卡牌道馆-杭州 滨康", mascot: "Lotad", mascotZh: "莲叶童子", opened: "2026-12-26", promoNumber: "432/SV-P", otherGifts: [], addressZh: "浙江省杭州市滨安路33号 龙湖杭州滨康天街B1层", lat: 30.18, lon: 120.228 },
  { id: "beijing-dongzhimen", order: 43, city: "Beijing", area: "Dongzhimen", province: "Beijing", nameZh: "宝可梦官方卡牌道馆-北京 东直门", mascot: "Bastiodon", mascotZh: "护城龙", opened: "2026-12-31", otherGifts: ["Phone stand"], addressZh: "北京市东城区东外39Mall南区B1层", lat: 39.942, lon: 116.441 },
]

/** Display name: "Beijing · Xihongmen" or just "Shenyang". */
export function gymLabel(g: ChinaGym): string {
  return g.area ? `${g.city} · ${g.area}` : g.city
}

/** Gyms open on or before the given YYYY-MM-DD date. */
export function gymsOpenBy(date: string): ChinaGym[] {
  return CHINA_GYMS.filter((g) => g.opened <= date)
}

/** One entry per city, with its gyms in opening order. */
export function gymsByCity(gyms: ChinaGym[] = CHINA_GYMS): { city: string; gyms: ChinaGym[] }[] {
  const map = new Map<string, ChinaGym[]>()
  for (const g of gyms) map.set(g.city, [...(map.get(g.city) ?? []), g])
  return [...map.entries()].map(([city, list]) => ({ city, gyms: list }))
}
