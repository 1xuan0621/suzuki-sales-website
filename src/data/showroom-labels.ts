import "server-only";

import { car3DConfigs, jimnyCustomPaint, shortColorLabel } from "@/components/car3d/configurations";
import type { ForeignLocale } from "./locales";
import { getCar, type CarId } from "./site";

type Translations = Record<string, Record<ForeignLocale, string>>;

const controls: Translations = {
  "切換視角": { en: "Camera views", ja: "視点の切り替え", ko: "시점 선택" },
  "車頭": { en: "Front", ja: "前方", ko: "전면" },
  "車側": { en: "Side", ja: "側面", ko: "측면" },
  "車尾": { en: "Rear", ja: "後方", ko: "후면" },
  "俯視": { en: "Above", ja: "上方", ko: "위에서" },
  "拖曳旋轉，雙指縮放。車色與配件為示意，請以實車為準。": {
    en: "Drag to rotate and pinch to zoom. Actual colors and accessories may vary.",
    ja: "ドラッグで回転、ピンチで拡大・縮小。色や装備は実車と異なる場合があります。",
    ko: "드래그로 회전하고 두 손가락으로 확대하거나 축소하세요. 색상과 액세서리는 실물과 다를 수 있습니다.",
  },
  "{model} 3D 線上賞車": { en: "{model} 3D showroom", ja: "{model} 3Dビューアー", ko: "{model} 3D 쇼룸" },
  "賞車場景": { en: "Showroom scene", ja: "背景を選択", ko: "배경 선택" },
  "{model} 原車 3D 外觀預覽": { en: "3D preview of the standard {model}", ja: "{model}の標準仕様の3Dプレビュー", ko: "{model} 기본 사양의 3D 미리보기" },
  "{model} 3D 車身視角，可拖曳上下左右 360 度旋轉，點選後用滾輪或雙指縮放，支援方向鍵操作": {
    en: "3D view of the {model}. Drag in any direction or use the arrow keys to rotate. Click before scrolling, or pinch to zoom.",
    ja: "{model}の3Dビュー。上下左右にドラッグするか、矢印キーで回転できます。クリック後にマウスホイールまたはピンチ操作で拡大・縮小できます。",
    ko: "{model} 3D 보기. 상하좌우로 드래그하거나 방향키로 회전하세요. 클릭 후 마우스 휠이나 두 손가락으로 확대하고 축소할 수 있습니다.",
  },
  "原車與{modified}比較": { en: "Compare configurations: Standard / {modified}", ja: "仕様を比較（標準仕様／{modified}）", ko: "사양 비교 (기본 사양 / {modified})" },
  "原車": { en: "Standard", ja: "標準仕様", ko: "기본 사양" },
  "目前顯示原車示意圖，未套用選色或配件。": {
    en: "This preview shows the standard car without your color or accessories.",
    ja: "標準車のイメージです。選択した色やアクセサリーは反映されていません。",
    ko: "선택한 색상과 액세서리가 반영되지 않은 기본 차량 이미지입니다.",
  },
  "3D 載入失敗": { en: "Couldn't load the 3D model", ja: "3Dモデルを読み込めませんでした", ko: "3D 모델을 불러올 수 없습니다" },
  "重試": { en: "Try again", ja: "再試行", ko: "다시 시도" },
  "載入 3D 中…": { en: "Loading 3D model…", ja: "3Dモデルを読み込み中…", ko: "3D 모델 불러오는 중…" },
  "模型縮放": { en: "Model zoom", ja: "表示倍率", ko: "모델 확대 및 축소" },
  "縮小": { en: "Zoom out", ja: "縮小", ko: "축소" },
  "放大": { en: "Zoom in", ja: "拡大", ko: "확대" },
  "重設縮放": { en: "Reset zoom", ja: "倍率を戻す", ko: "배율 초기화" },
  "重設視角": { en: "Reset view", ja: "視点を戻す", ko: "시점 초기화" },
  "{model} 外觀設定": { en: "{model} appearance settings", ja: "{model}の外観設定", ko: "{model} 외관 설정" },
  "設定項目": { en: "Appearance options", ja: "外観の設定項目", ko: "외관 설정 항목" },
  "車色選擇": { en: "Choose a body color", ja: "ボディカラーを選ぶ", ko: "차체 색상 선택" },
  "配件選擇": { en: "Choose accessories", ja: "アクセサリーを選ぶ", ko: "액세서리 선택" },
  "車身顏色": { en: "Body color", ja: "ボディカラー", ko: "차체 색상" },
  "官方車色": { en: "Official colors", ja: "公式カラー", ko: "공식 색상" },
  "清除": { en: "Clear", ja: "選択を解除", ko: "선택 해제" },
};

const options: Translations = {
  "山間觀景台": { en: "Mountain lookout", ja: "峠の展望台", ko: "산길 전망대" },
  "市區路口": { en: "City intersection", ja: "街の交差点", ko: "도심 교차로" },
  "市場卸貨區": { en: "Market loading bay", ja: "市場の荷降ろし場", ko: "시장 하역장" },
  "充電站": { en: "Charging station", ja: "充電スタンド", ko: "충전소" },
  "郵局": { en: "Post office", ja: "郵便局", ko: "우체국" },
  "河畔拱橋": { en: "Riverside bridge", ja: "川辺のアーチ橋", ko: "강변 아치교" },
  "棚拍": { en: "Studio", ja: "スタジオ", ko: "스튜디오" },
  "改裝版": { en: "Custom", ja: "カスタム", ko: "커스텀" },
  "加裝後": { en: "Equipped", ja: "装着後", ko: "장착 후" },
  "改裝配件": { en: "Custom parts", ja: "カスタムパーツ", ko: "튜닝 부품" },
  "配件示意": { en: "Accessory preview", ja: "装着イメージ", ko: "액세서리 미리보기" },
  "戶外配件示意": { en: "Outdoor accessories", ja: "アウトドア用品", ko: "아웃도어 액세서리" },
  "商用載貨配置": { en: "Cargo setups", ja: "荷台の装備", ko: "적재함 구성" },
  "車頂架": { en: "Roof rack", ja: "ルーフラック", ko: "루프 랙" },
  "側踏板": { en: "Side steps", ja: "サイドステップ", ko: "사이드 스텝" },
  "舉升兩吋": { en: "2-inch lift", ja: "2インチリフトアップ", ko: "2인치 리프트업" },
  "燻黑頭燈": { en: "Smoked headlights", ja: "スモークヘッドライト", ko: "스모크 헤드램프" },
  "後尾門樓梯": { en: "Rear ladder", ja: "リアラダー", ko: "후면 사다리" },
  "粉色輪框": { en: "Pink rim accents", ja: "ピンクのリムライン", ko: "핑크 림 라인" },
  "運動尾翼": { en: "Sport spoiler", ja: "スポーツスポイラー", ko: "스포츠 스포일러" },
  "空力套件": { en: "Aero kit", ja: "エアロキット", ko: "에어로 키트" },
  "車頂置物架": { en: "Roof rack", ja: "ルーフラック", ko: "루프 랙" },
  "燻黑鋁圈": { en: "Dark alloy wheels", ja: "ダークアルミホイール", ko: "다크 알로이 휠" },
  "晴雨窗": { en: "Window visors", ja: "ドアバイザー", ko: "윈도우 바이저" },
  "充電情境": { en: "Charging setup", ja: "充電イメージ", ko: "충전 모습" },
  "車頂行李箱": { en: "Roof box", ja: "ルーフボックス", ko: "루프 박스" },
  "前後護板": { en: "Skid plates", ja: "前後スキッドプレート", ko: "앞뒤 스키드 플레이트" },
  "防泥擋板": { en: "Mud flaps", ja: "マッドフラップ", ko: "머드 플랩" },
  "露營車頂籃": { en: "Roof basket", ja: "ルーフバスケット", ko: "루프 바스켓" },
  "車尾單車架": { en: "Rear bike rack", ja: "リアサイクルキャリア", ko: "후면 자전거 캐리어" },
  "車頂箱（含橫桿）": { en: "Roof box with bars", ja: "バー付きルーフボックス", ko: "루프 박스와 가로바" },
  "僅裝車頂橫桿": { en: "Crossbars only", ja: "ルーフバーのみ", ko: "루프 가로바만" },
  "後保桿護板": { en: "Rear bumper guard", ja: "リアバンパーガード", ko: "뒤 범퍼 가드" },
  "三邊全開": { en: "Open all bed sides", ja: "三方のあおりを開く", ko: "적재함 3면 열기" },
  "載貨示意": { en: "Show cargo", ja: "積載イメージ", ko: "적재 모습" },
  "高棚帆布架": { en: "Canvas canopy", ja: "幌付きフレーム", ko: "적재함 천막" },
  "花紋鋁板": { en: "Aluminum tread plate", ja: "アルミ縞板", ko: "무늬 알루미늄 판" },
  "LED 工作燈": { en: "LED work lights", ja: "LED作業灯", ko: "LED 작업등" },
  "白": { en: "White", ja: "ホワイト", ko: "화이트" },
  "藍": { en: "Blue", ja: "ブルー", ko: "블루" },
  "綠": { en: "Green", ja: "グリーン", ko: "그린" },
  "銀": { en: "Silver", ja: "シルバー", ko: "실버" },
  "灰": { en: "Gray", ja: "グレー", ko: "그레이" },
  "橘": { en: "Orange", ja: "オレンジ", ko: "오렌지" },
  "軍綠": { en: "Olive green", ja: "オリーブグリーン", ko: "올리브 그린" },
  "黑": { en: "Black", ja: "ブラック", ko: "블랙" },
  "米": { en: "Beige", ja: "ベージュ", ko: "베이지" },
  "黃灰": { en: "Yellow / gray", ja: "イエロー／グレー", ko: "옐로 / 그레이" },
  "紅黑": { en: "Red / black", ja: "レッド／ブラック", ko: "레드 / 블랙" },
  "黃黑": { en: "Yellow / black", ja: "イエロー／ブラック", ko: "옐로 / 블랙" },
  "米黑": { en: "Beige / black", ja: "ベージュ／ブラック", ko: "베이지 / 블랙" },
  "藍黑": { en: "Blue / black", ja: "ブルー／ブラック", ko: "블루 / 블랙" },
  "灰藍黑": { en: "Blue-gray / black", ja: "ブルーグレー／ブラック", ko: "블루 그레이 / 블랙" },
  "白黑": { en: "White / black", ja: "ホワイト／ブラック", ko: "화이트 / 블랙" },
  "綠黑": { en: "Green / black", ja: "グリーン／ブラック", ko: "그린 / 블랙" },
  "櫻花嫩粉": { en: "Cherry blossom pink", ja: "桜ピンク", ko: "벚꽃 핑크" },
  "特製": { en: "Custom", ja: "特別色", ko: "특별 색상" },
  "{color}特製": { en: "{color} custom paint", ja: "{color}（特別色）", ko: "{color} 특별 색상" },
};

const paintFinishes = {
  single: { en: "single-tone", ja: "モノトーン", ko: "원톤" },
  twoTone: { en: "two-tone", ja: "ツートーン", ko: "투톤" },
};

export function getShowroomLabels(locale: ForeignLocale, carId: CarId): Record<string, string> {
  const config = car3DConfigs[carId];
  const labels: Record<string, string> = Object.fromEntries(
    Object.entries(controls).map(([key, values]) => [key, values[locale]]),
  );
  const optionKeys = [
    config.accessoriesTitle,
    config.compareModLabel,
    ...config.environments.map(environment => environment.label),
    ...config.accessories.map(accessory => accessory.label),
  ];
  if (carId === "jimny") optionKeys.push(jimnyCustomPaint.name, "特製", "{color}特製");
  for (const key of optionKeys) labels[key] = options[key]?.[locale] ?? key;

  for (const { name } of getCar(carId)?.detail.colors ?? []) {
    const shortName = shortColorLabel(name);
    const color = options[shortName]?.[locale] ?? shortName;
    labels[shortName] = color;
    const trim = name.match(/^(ALLGRIP-e|2WD) /)?.[0] ?? "";
    const finish = name.endsWith("（雙色）") ? paintFinishes.twoTone : name.endsWith("（單色）") ? paintFinishes.single : undefined;
    labels[name] = trim + color + (finish ? ` (${finish[locale]})` : "");
  }
  return labels;
}
