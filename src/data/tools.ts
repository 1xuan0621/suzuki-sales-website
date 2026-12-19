import { dealer, type CarId } from "./site";

export interface ToolMeta {
  path: string;
  updatedAt: string;
  shortTitle: string;
  title: string;
  description: string;
  badge: string;
  summary: string;
  image?: string;
}

export const toolsHubMeta = {
  path: "/tools",
  title: "買車試算與 3D 賞車工具｜車貸、養車成本、機械車位與 Jimny 改裝模擬｜張鈺漣",
  description: "免費使用 SUZUKI 3D 線上賞車與 Jimny 改裝配色模擬器，並提供台灣汽車貸款試算、養車成本計算機與機械車位尺寸檢測工具，買車前把車色、空間與花費一次算清楚。",
  updatedAt: "2026-12-20",
};

export const toolPages: Record<
  "jimny3d" | "showroom3d" | "loan" | "ownership" | "parking",
  ToolMeta
> = {
  jimny3d: {
    path: "/tools/jimny-3d",
    updatedAt: "2026-12-12",
    shortTitle: "Jimny 3D 改裝模擬器",
    title: "Jimny 3D 改裝模擬器與配色預覽｜車色、舉升兩吋、車頂架一鍵分享｜張鈺漣",
    description: "線上 360 度試配 SUZUKI Jimny 8 種官方車色與櫻花嫩粉特製漆，自由切換舉升兩吋、車頂架、側踏板、燻黑頭燈與後尾門樓梯，支援一鍵複製分享連結與下載 16:9 配置圖卡。",
    badge: "3D 互動",
    summary: "自選 8 種官方車色與櫻花嫩粉，自由搭舉升、車頂架與爬梯，一鍵分享或下載配置圖卡。",
    image: "/images/jimny-3d.webp",
  },
  showroom3d: {
    path: "/tools/3d-showroom",
    updatedAt: "2026-12-12",
    shortTitle: "全車系 3D 線上賞車",
    title: "SUZUKI 全車系 3D 線上賞車與選色模擬｜Jimny、Swift、eVitara、Vitara、S-Cross、Carry｜張鈺漣",
    description: "免安裝線上 360 度預覽 SUZUKI 台灣 6 款現行車型 3D 外觀、官方車色與配件示意，支援街景與棚拍切換、複製分享連結與下載配置圖卡。",
    badge: "3D 互動",
    summary: "一次切換 Jimny、Swift、Carry、eVitara、Vitara、S-Cross 3D 外觀、車色與配件。",
    image: "/images/swift-3d.webp",
  },
  loan: {
    path: "/tools/car-loan-calculator",
    updatedAt: "2026-12-20",
    shortTitle: "汽車貸款與月付試算",
    title: `車貸試算｜月付金、總利息與零利率方案比較｜${dealer.fullName}`,
    description: "車貸 50 萬、60 萬、80 萬每月繳多少？輸入任一品牌車價，比較 12–84 期的月付金和總利息，也能用月付預算反推車價，試算零利率與現金折扣的總支出。",
    badge: "財務試算",
    summary: "輸入車價算月付，或用月付預算反推車價。比較不同期數的總利息、零利率與現金折扣。",
    image: "/og-image.png",
  },
  ownership: {
    path: "/tools/car-ownership-cost",
    updatedAt: "2026-12-20",
    shortTitle: "台灣養車成本計算機",
    title: `2026 台灣養車成本計算機｜牌照稅、燃料費、油電、保險與每月花費試算｜${dealer.fullName}`,
    description: "養一台車每月要多少錢？選擇 Suzuki 車款或自訂排氣量與能耗，依台灣牌照稅與公路養管費級距，試算每年的油電、保險、保養、停車與車貸支出。",
    badge: "養車試算",
    summary: "整合台灣牌照稅、公路養管費（原汽燃費）、油電、保險、保養與停車費，算出每月養車花費。",
    image: "/og-image.png",
  },
  parking: {
    path: "/tools/parking-check",
    updatedAt: "2026-12-12",
    shortTitle: "機械車位尺寸檢測",
    title: "機械車位停得下嗎？車身尺寸與限高檢測工具｜SUZUKI 全車系對照｜張鈺漣",
    description: "輸入自家機械車位或平面車位的限長、限寬與限高，立即對照 SUZUKI Swift、Jimny、Vitara、S-Cross、eVitara、Carry 官方車身尺寸並算出各方向餘裕公分。",
    badge: "空間檢測",
    summary: "輸入車位限長、限寬與限高，快速對照 Suzuki 全車系官方尺碼與剩餘公分。",
    image: "/images/usage/swift-parking.svg",
  },
};

export const toolPageList: ToolMeta[] = [
  toolPages.jimny3d,
  toolPages.showroom3d,
  toolPages.loan,
  toolPages.ownership,
  toolPages.parking,
];

export interface TaxBracket {
  id: string;
  label: string;
  licenseTax: number;
  fuelFee: number;
  energy: "petrol" | "ev";
  note?: string;
}

export const taiwanTaxBrackets: TaxBracket[] = [
  {
    id: "passenger-1200",
    label: "自用小客車 601–1,200 cc（如 Swift 1.2）",
    licenseTax: 4320,
    fuelFee: 4320,
    energy: "petrol",
  },
  {
    id: "passenger-1800",
    label: "自用小客車 1,201–1,800 cc（如 Jimny／Vitara／S-Cross／FIT／Mazda2）",
    licenseTax: 7120,
    fuelFee: 4800,
    energy: "petrol",
  },
  {
    id: "passenger-2400",
    label: "自用小客車 1,801–2,400 cc",
    licenseTax: 11230,
    fuelFee: 6180,
    energy: "petrol",
  },
  {
    id: "passenger-3000",
    label: "自用小客車 2,401–3,000 cc",
    licenseTax: 15210,
    fuelFee: 7200,
    energy: "petrol",
  },
  {
    id: "truck-1800",
    label: "自用小貨車 1,201–1,800 cc（如 Carry 1.5）",
    licenseTax: 2700,
    fuelFee: 4800,
    energy: "petrol",
  },
  {
    id: "ev-passenger",
    label: "純電動自用小客車（如 eVitara，免徵至 2030/12/31）",
    licenseTax: 0,
    fuelFee: 0,
    energy: "ev",
    note: "依《使用牌照稅法》第 5 條及交通部公告，純電動車免徵牌照稅與公路養管費至 2030 年 12 月 31 日。",
  },
];

export const ownershipCarPresets: {
  carId: CarId;
  label: string;
  bracketId: string;
  efficiency: number;
  note: string;
}[] = [
  { carId: "swift", label: "Swift 1.2 輕油電", bracketId: "passenger-1200", efficiency: 24.5, note: "官方能源效率 24.5 km/L" },
  { carId: "jimny", label: "Jimny 1.5", bracketId: "passenger-1800", efficiency: 14.5, note: "官方能源效率 14.5 km/L" },
  { carId: "vitara", label: "Vitara 1.4 輕油電", bracketId: "passenger-1800", efficiency: 17.4, note: "官方能源效率 17.4 km/L" },
  { carId: "s-cross", label: "S-Cross 1.4 輕油電", bracketId: "passenger-1800", efficiency: 19.1, note: "官方能源效率 19.1 km/L" },
  { carId: "carry", label: "Carry 1.5 小貨車", bracketId: "truck-1800", efficiency: 14.7, note: "官方能源效率 14.7 km/L" },
  { carId: "e-vitara", label: "eVitara 純電", bracketId: "ev-passenger", efficiency: 6, note: "電耗預設 6 km/kWh，可依路況調整" },
];

export const parkingPresets = [
  { id: "mech-155", label: "常見機械車位（限高 155 cm）", lengthCm: 500, widthCm: 190, heightCm: 155 },
  { id: "mech-180", label: "休旅機械車位（限高 180 cm）", lengthCm: 520, widthCm: 195, heightCm: 180 },
  { id: "old-narrow", label: "老舊窄車位（限寬 180 / 限高 150 cm）", lengthCm: 480, widthCm: 180, heightCm: 150 },
  { id: "flat-std", label: "標準平面車位（550 × 250 cm）", lengthCm: 550, widthCm: 250, heightCm: 210 },
] as const;
