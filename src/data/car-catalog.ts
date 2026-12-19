import type { SiteLocale } from "./locales";
import { dealer } from "./site";

export const carCatalogTitle = `鈴木汽車價格表｜SUZUKI 全車系售價、稅費與月付試算｜${dealer.fullName}`;

export const carCatalogContent: Record<SiteLocale, { description: string; browse: string }> = {
  "zh-TW": {
    description: "預算內能買哪款 Suzuki？一次比較台灣六款新車的建議售價、每年稅費與預估月付。選好車款，再用自己的頭期款和期數試算，或進入 3D 賞車看車色。",
    browse: "車款總覽與比較",
  },
  en: {
    description: "Explore Taiwan's six Suzuki models, starting prices and everyday features. Compare your shortlist and read each model's specifications.",
    browse: "Browse & compare models",
  },
  ja: {
    description: "台湾で販売されるSUZUKIの6車種を、価格と使い方から比較。各車種の仕様や室内空間も確認できます。",
    browse: "車種一覧・比較",
  },
  ko: {
    description: "대만에서 판매되는 스즈키 6개 차종의 시작 가격과 특징을 비교하고, 각 차종의 사양과 공간 정보를 확인하세요.",
    browse: "전체 차종 보기·비교",
  },
};

export const showroomLinks = {
  "zh-TW": { short: "3D 賞車", model: (name: string) => `${name} 3D 賞車` },
  en: { short: "View in 3D", model: (name: string) => `View ${name} in 3D` },
  ja: { short: "3Dで見る", model: (name: string) => `${name}を3Dで見る` },
  ko: { short: "3D 보기", model: (name: string) => `${name} 3D로 보기` },
} satisfies Record<SiteLocale, { short: string; model: (name: string) => string }>;
