import { cars, contentReviewedAt, eVitaraVersions, type CarId } from "./site";
import { guideIndex, guides, guideTitle } from "./guides";
import { faqPage } from "./faq";
import { carCatalogTitle } from "./car-catalog";
import { toolPageList, toolsHubMeta, toolsUpdatedAt } from "./tools";

export type { Guide } from "./guides";

export const siteUrl = "https://suzuki-taipei.com";
const startingPrice = (id: CarId) => cars.find((car) => car.id === id)!.price;
export const homeContent = {
  updatedAt: "2026-12-12",
  title: "SUZUKI 台北購車與試乘諮詢｜汽車顧問張鈺漣",
  description: "SUZUKI 台北汽車顧問張鈺漣（凱騰鈴木北投所），提供 Jimny、Swift、Carry、eVitara、Vitara、S-Cross 售價比較、3D 賞車、貸款試算與全台購車諮詢，預約北投試乘免費停車。",
  introduction: "外縣市也能遠端詢價、協助安排跨縣市交車。想看實車或試乘，歡迎預約凱騰鈴木北投所，或先用 LINE 聊聊車款與預算。",
  mobileIntroduction: "我是鈺漣，2018 年起做汽車業務，2025 年加入 Suzuki。全台都能線上諮詢，北投賞車試乘歡迎先預約。",
  jimnyTopics: [
    { href: "/guides/jimny-history", title: "歷代車型", description: "1970 年起的四代演進" },
    { href: "/guides/jimny-modifications", title: "改裝指南", description: "輪胎、升高與車頂架" },
    { href: "/tools/jimny-3d", title: "3D 改裝模擬", description: "自選車色與配件分享" },
  ],
  jimnyPhoto: {
    src: "/personal/dealer-jimny-outdoor-door.jpg",
    alt: "鈺漣倚在綠色 Jimny 車門旁，身後是戶外樹蔭",
    width: 1000,
    height: 1419,
  },
};

export const showroom = {
  name: "凱騰鈴木北投所",
  address: "台北市北投區承德路六段337號",
  phone: "(02) 2821-1128",
  phoneHref: "tel:0228211128",
  hours: ["週一至週五 08:30–21:00", "週六、週日 09:00–21:00"],
  sourceUrl: "https://www.taiwansuzuki.com.tw/jt/locator?type=1",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("凱騰鈴木北投所 台北市北投區承德路六段337號"),
  transit: {
    reviewedAt: "2026-10-26",
    bus: "搭乘 756 或 757，在「建民里」站下車，再步行前往承德路六段337號。南北向站牌位置不同，請依下車位置開啟步行導航。",
    connections: [
      { title: "從臺北車站出發", description: "在「臺北車站（承德）」站搭 756 往淡江大學，於「建民里」下車。", href: "https://pda5284.gov.taipei/MQS/route.jsp?rid=16504", linkLabel: "756 路線與到站資訊" },
      { title: "從捷運大橋頭站轉乘", description: "在「捷運大橋頭站」公車站搭 757 往淡海，於「建民里」下車。", href: "https://pda5284.gov.taipei/MQS/route.jsp?rid=16707", linkLabel: "757 路線與到站資訊" },
    ],
    walkingUrl: "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent("凱騰鈴木北投所 台北市北投區承德路六段337號") + "&travelmode=walking",
    note: "下車後沿行人穿越道過街，認明「凱騰鈴木北投」招牌與337號門牌。",
  },
  reviewedAt: "2026-09-08",
  updatedAt: "2026-12-06",
  title: "SUZUKI 台北到店賞車與試乘｜北投所交通及預約｜張鈺漣",
  description: "預約 SUZUKI 凱騰鈴木北投所（台北市北投區承德路六段337號）賞車與試乘，現場免費停車。查看營業時間、公車轉乘與預約方式，外縣市也能先用 LINE 諮詢。",
};

export interface CarPageContent {
  updatedAt: string;
  specsReviewedAt: string;
  pricesReviewedAt: string;
  description: string;
  introduction: string;
  considerations: string[];
  testDrive: string[];
  relatedCars: CarId[];
  relatedGuides: string[];
  buyingFocus?: {
    heading: string;
    faqHeading: string;
    faqIds: string[];
    priceNote: string;
  };
}

const carDates = { updatedAt: "2026-12-06", specsReviewedAt: contentReviewedAt, pricesReviewedAt: "2026-09-08" };
export const carPages: Record<CarId, CarPageContent> = {
  swift: {
    ...carDates,
    specsReviewedAt: "2026-09-20",
    pricesReviewedAt: "2026-09-20",
    description: `SUZUKI Swift 台灣建議售價 ${startingPrice("swift")}，日本進口 1.2L 輕油電不用插電、油耗 24.5 km/L。查看機械車位尺寸、後座行李廂空間與 3D 車色，向鈺漣預約台北北投試乘或線上詢價。`,
    introduction: "1.2L 輕油電搭配 CVT，不用外接充電。Swift 車身小巧，適合市區通勤與雙人出遊；後座可 6／4 分離傾倒，採買、旅行都能彈性安排。",
    considerations: ["經常全家出遊又帶嬰兒車，可一起比較行李廂更大的 S-Cross。", "在意油錢的話，可以用「每月公里數 ÷ 實際油耗 × 油價」抓看看，順便和車價、稅金一起算。"],
    testDrive: ["停等時感受怠速與重新啟動的振動，低速轉彎時看看 A 柱與後照鏡視野。", "前座調好後，讓家人坐後座；有嬰兒車就帶來試放，保留安全座椅要用的位置。"],
    relatedCars: ["s-cross"],
    relatedGuides: ["first-car", "powertrain-choice"],
    buyingFocus: {
      heading: "價格、輕油電選購與台北試乘",
      faqHeading: "Swift 輕油電、停車與後座空間",
      faqIds: ["swift-hybrid", "swift-parking", "swift-rear-seat"],
      priceNote: "比較兩張 Swift 菜單時，先看同年式、同付款方式的空車折後價，再問清楚政府減稅有沒有先扣、車險是不是必搭、哪些配件另計，最後加上領牌費比總支出。詢價時告訴鈺漣想要的車色跟預計用車月份就好。",
    },
  },
  jimny: {
    ...carDates,
    updatedAt: "2026-12-12",
    specsReviewedAt: "2026-09-20",
    pricesReviewedAt: "2026-09-20",
    description: `SUZUKI Jimny 2026 改款建議售價 ${startingPrice("jimny")}。對照 2024 型錄了解 ACC、DSBS II 與 9 吋車機升級，查看三門四座日常空間與 3D 改裝預覽，向鈺漣詢問報價、交期與台北北投試乘。`,
    introduction: "三門四人座、大樑底盤與加力箱四驅，是 Jimny 的招牌。2026 改款加入 ACC、DSBS II 與 9 吋車機；想知道日常好不好開，就從後座進出、行李空間與試乘感受看起。",
    considerations: ["常載三、四人跑長途，可一起試坐五門的 Vitara 或 S-Cross，比較後座進出與乘坐感受。"],
    testDrive: ["停車時先試連手機與 9 吋車機，也可請鈺漣示範四驅模式怎麼切換。", "常有四人同行，就保留兩張後座，讓家人從前門進出，再試放平常最大的行李箱，確認尾門能關。", "想知道車內隔音合不合用，試乘時先關音響，讓平常坐後座的家人在市區與較快的路段各說幾句話，聽聽前後座交談需不需要提高音量。"],
    relatedCars: ["vitara"],
    relatedGuides: ["jimny-history", "jimny-modifications", "first-car", "suv-selection"],
    buyingFocus: {
      heading: "改款重點、價格與台北試乘",
      faqHeading: "Jimny 2026 改款差異",
      faqIds: ["jimny-model-update"],
      priceNote: "完整報價分列車價、配件、保險與領牌稅費。想詢問車色與交期，告訴鈺漣希望哪個月用車，也可一併比較現金與貸款方案。",
    },
  },
  "e-vitara": {
    ...carDates,
    description: `SUZUKI eVitara 純電休旅 ${startingPrice("e-vitara")}（2WD／ALLGRIP-e 四驅），支援 Type 1 慢充與 CCS1 快充。查看續航、充電時間與 3D 外觀，全台購車諮詢與台北北投試乘預約。`,
    introduction: "eVitara 是純電休旅，提供 2WD 前驅與 ALLGRIP-e 四驅。家裡或公司能充電，日常使用最省心；如果以公共快充為主，可先看看通勤沿途有哪些 CCS1 快充站。",
    considerations: ["跑高速、開冷氣或滿載都會比較耗電；開長途時看車上剩餘電量，提早安排沿途快充站最安心。"],
    testDrive: ["感受起步加速與鬆開踏板後的減速，試試低速停車是否好掌握。", "請鈺漣示範充電槍插拔、充電狀態與中控上的電量資訊。", "說明每天通勤里程，以及在家或公司停車的時間，討論適合的補電方式。"],
    relatedCars: ["vitara"],
    relatedGuides: ["powertrain-choice", "car-maintenance"],
  },
  vitara: {
    ...carDates,
    description: `SUZUKI Vitara 台灣建議售價 ${startingPrice("vitara")}，1.4L 渦輪 48V 輕油電搭 ALLGRIP 四驅。查看四驅模式、與 S-Cross 空間比較及 3D 車色，向鈺漣預約台北北投試乘或線上詢價。`,
    introduction: "1.4L 渦輪搭配 48V 輕油電，不用外接充電。Vitara 的 ALLGRIP 四驅提供四種行車模式，適合想兼顧日常通勤與戶外出遊的人。",
    considerations: ["想要四驅可優先看 Vitara；以家庭載物為主，可一起比較 S-Cross。"],
    testDrive: ["試試市區起步、轉向與倒車，留意前方視野與後照鏡範圍。", "家人一起試坐，帶最大件行李或嬰兒車看看尾門開口是否順手。", "看看 ALLGRIP 模式選鈕的位置與儀表顯示，再與 S-Cross 比較乘坐感受。"],
    relatedCars: ["s-cross", "e-vitara"],
    relatedGuides: ["suv-selection", "powertrain-choice"],
  },
  "s-cross": {
    ...carDates,
    description: `SUZUKI S-Cross 台灣建議售價 ${startingPrice("s-cross")}，1.4L 渦輪 48V 輕油電、430–440 L 行李廂與 360° 環景。查看家庭載物實測、與 Vitara 比較及 3D 外觀，預約台北北投試乘。`,
    introduction: "S-Cross 搭載 1.4L 渦輪與 48V 輕油電，採前輪驅動。430–440 L 行李廂與 6／4 分離後座適合家庭採買、接送與旅行，停車時也有 360° 環景輔助。",
    considerations: ["以通勤和家庭載物為主可先看 S-Cross；需要 ALLGRIP 四驅則看 Vitara。"],
    testDrive: ["家人坐好後，試試後座椅背角度、冷氣與中央扶手的位置。", "倒車時看看 360° 環景的畫面與後照鏡，感受車身寬度。", "將嬰兒車或最大件行李先放進去，再放平常會帶的其他物品。"],
    relatedCars: ["vitara", "swift"],
    relatedGuides: ["suv-selection", "powertrain-choice"],
  },
  carry: {
    ...carDates,
    description: `SUZUKI Carry 商用貨車 ${startingPrice("carry")}，載重 915 kg、三邊可開大貨台。查看貨台尺寸算法、公司購車流程與 3D 載貨示意，全台購車諮詢與台北北投賞車預約。`,
    introduction: "Carry 的貨台可從左、右與後方開啟，搬長料、箱貨或園藝工具更方便。選工作車，除了貨台，也別漏了每天坐的駕駛室與上下貨動線。",
    considerations: ["連同貨箱、工具和設備若超過 915 kg 核定載重，建議分趟運送或改看載重更大的貨車。"],
    testDrive: ["預約時提供貨物照片、長寬高與重量，告訴鈺漣想試放哪一件。", "坐進駕駛座，將手機、水壺與工作單據放到平常會用的位置。", "說明配送巷道、坡道與停車方式，預約合適的賞車或試乘時段。"],
    relatedCars: [],
    relatedGuides: ["trade-in", "car-maintenance"],
  },
};

export function carTitle(id: CarId) {
  if (id === "jimny") return "SUZUKI Jimny 2026 改款 84.9 萬｜3D 改裝配色、價格與台北試乘｜張鈺漣";
  if (id === "swift") return "SUZUKI Swift 73 萬起｜1.2L 輕油電油耗 24.5、3D 選色與台北試乘｜張鈺漣";
  if (id === "e-vitara") return "SUZUKI eVitara 115 萬起｜純電休旅充電規格、3D 賞車與台北試乘｜張鈺漣";
  if (id === "vitara") return "SUZUKI Vitara 104 萬起｜ALLGRIP 四驅輕油電規格與 3D 賞車｜張鈺漣";
  if (id === "s-cross") return "SUZUKI S-Cross 98 萬起｜440L 家庭休旅規格、3D 賞車與台北試乘｜張鈺漣";
  return "SUZUKI Carry 49.9 萬起｜載重 915 kg 貨台規格與 3D 賞車｜張鈺漣";
}

// Single-version starting prices continue to come from the existing shared car data.
// eVitara's two prices also feed its visible specification line and schema.
export function carVersions(id: CarId) {
  if (id === "e-vitara") return eVitaraVersions;
  const car = cars.find((item) => item.id === id)!;
  return [{ name: `${car.name} 台灣販售版本`, priceTwd: Math.round(Number(car.price.replace(/[^0-9.]/g, "")) * 10000) }];
}

export const contentRoutes = [
  { path: "/", updatedAt: homeContent.updatedAt, title: homeContent.title },
  { path: "/cars", updatedAt: "2026-12-06", title: carCatalogTitle },
  ...cars.map((car) => ({ path: `/cars/${car.id}`, updatedAt: carPages[car.id].updatedAt, title: carTitle(car.id) })),
  { path: "/visit/beitou", updatedAt: showroom.updatedAt, title: showroom.title },
  { path: toolsHubMeta.path, updatedAt: toolsHubMeta.updatedAt, title: toolsHubMeta.title },
  ...toolPageList.map((tool) => ({ path: tool.path, updatedAt: toolsUpdatedAt, title: tool.title })),
  { path: "/promotions", updatedAt: "2026-12-12", title: "SUZUKI 台灣最新購車優惠、試乘禮與貸款方案總整理｜張鈺漣" },
  { path: "/deliveries", updatedAt: "2026-12-12", title: "SUZUKI 台北交車實拍紀錄｜北投所交車照片牆｜張鈺漣" },
  { path: "/guides", updatedAt: guideIndex.updatedAt, title: guideIndex.title },
  ...guides.map((guide) => ({ path: `/guides/${guide.slug}`, updatedAt: guide.updatedAt, title: guideTitle(guide) })),
  { path: "/faq", updatedAt: faqPage.updatedAt, title: faqPage.title },
];
