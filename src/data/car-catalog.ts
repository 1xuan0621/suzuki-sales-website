import type { SiteLocale } from "./locales";
import { dealer } from "./site";

export const carCatalogTitle = `SUZUKI 全車款總覽｜價格比較與 3D 線上賞車｜${dealer.fullName}`;

export const carCatalogContent: Record<SiteLocale, { description: string; browse: string }> = {
  "zh-TW": {
    description: "比較台灣 SUZUKI 六款車的建議售價與規格。點選車款進入 3D 線上賞車，360° 旋轉車身、切換車色，從不同角度看外觀。",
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
