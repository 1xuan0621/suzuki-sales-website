import type { CarId, ColorOption } from "@/data/site";

import { accessories as jimnyAccessories, customColors as jimnyPaints, environments as jimnyEnvironments } from "../jimny3d/configuration";
export { views } from "../jimny3d/configuration";

export type Car3DView = "front" | "side" | "rear" | "roof";

export type Car3DEnvironmentId = "trail" | "sand" | "urban" | "studio";

export interface Car3DPaintOption extends ColorOption {
  custom?: boolean;
  defaultAccessoryId?: string;
}

export interface Car3DAccessoryOption {
  id: string;
  label: string;
  view: Car3DView;
  custom?: boolean;
  mount?: "roofCargo";
}

export interface Car3DEnvironmentOption {
  id: Car3DEnvironmentId;
  label: string;
}

export interface Car3DConfig {
  defaultColorName: string;
  environments: Car3DEnvironmentOption[];
  accessories: Car3DAccessoryOption[];
  accessoriesTitle: string;
  compareModLabel: string;
}

export const jimnyCustomPaint: Car3DPaintOption = {
  ...jimnyPaints[0],
  defaultAccessoryId: jimnyPaints[0].defaultHeartWheels ? "heartWheels" : undefined,
};

export const minZoomPercent = 50;
export const maxZoomPercent = 200;

export const defaultCarEnvironment: Car3DEnvironmentId = "urban";

function roadEnvironments(streetLabel: string): Car3DEnvironmentOption[] {
  return [
    { id: "urban", label: streetLabel },
    { id: "trail", label: "郊區山路" },
    { id: "studio", label: "棚拍" },
  ];
}

export const car3DConfigs: Record<CarId, Car3DConfig> = {
  jimny: {
    defaultColorName: "軍綠",
    environments: jimnyEnvironments,
    accessories: jimnyAccessories,
    accessoriesTitle: "改裝配件",
    compareModLabel: "改裝版",
  },
  swift: {
    defaultColorName: "橘",
    environments: roadEnvironments("市區路口"),
    accessories: [
      { id: "spoiler", label: "運動尾翼", view: "rear" },
      { id: "aeroKit", label: "空力套件", view: "front" },
      { id: "roofBox", label: "車頂置物架", view: "roof" },
      { id: "blackWheels", label: "燻黑鋁圈", view: "side" },
      { id: "visors", label: "晴雨窗", view: "side" },
    ],
    accessoriesTitle: "配件示意",
    compareModLabel: "加裝後",
  },
  "e-vitara": {
    defaultColorName: "ALLGRIP-e 綠（單色）",
    environments: roadEnvironments("充電站"),
    accessories: [
      { id: "charging", label: "充電情境", view: "front" },
      { id: "roofBox", label: "車頂行李箱", view: "roof" },
      { id: "sideSteps", label: "側踏板", view: "side" },
      { id: "skidPlates", label: "前後護板", view: "front" },
      { id: "mudFlaps", label: "防泥擋板", view: "side" },
    ],
    accessoriesTitle: "配件示意",
    compareModLabel: "加裝後",
  },
  vitara: {
    defaultColorName: "灰藍黑（雙色）",
    environments: roadEnvironments("郵局"),
    accessories: [
      { id: "roofBox", label: "車頂行李箱", view: "roof", mount: "roofCargo" },
      { id: "roofBasket", label: "露營車頂籃", view: "roof", mount: "roofCargo" },
      { id: "sideSteps", label: "側踏板", view: "side" },
      { id: "skidPlates", label: "前後護板", view: "front" },
      { id: "bikeRack", label: "車尾單車架", view: "rear" },
    ],
    accessoriesTitle: "戶外配件示意",
    compareModLabel: "加裝後",
  },
  "s-cross": {
    defaultColorName: "藍",
    environments: roadEnvironments("河畔拱橋"),
    accessories: [
      { id: "roofBox", label: "車頂箱（含橫桿）", view: "roof" },
      { id: "crossBars", label: "車頂橫桿", view: "roof" },
      { id: "sideSteps", label: "側踏板", view: "side" },
      { id: "bumperGuard", label: "後保桿護板", view: "rear" },
      { id: "visors", label: "晴雨窗", view: "side" },
    ],
    accessoriesTitle: "配件示意",
    compareModLabel: "加裝後",
  },
  carry: {
    defaultColorName: "白",
    environments: [
      { id: "urban", label: "市場卸貨區" },
      { id: "sand", label: "沙地峽谷" },
      { id: "studio", label: "棚拍" },
    ],
    accessories: [
      { id: "openGates", label: "三邊全開", view: "rear" },
      { id: "cargoLoad", label: "載貨示意", view: "rear" },
      { id: "canopy", label: "高棚帆布架", view: "side" },
      { id: "bedLiner", label: "花紋鋁板", view: "roof" },
      { id: "workLights", label: "LED 工作燈", view: "rear" },
    ],
    accessoriesTitle: "商用載貨配置",
    compareModLabel: "改裝版",
  },
};

export function shortColorLabel(name: string) {
  return name
    .replace(/^ALLGRIP-e\s+/, "")
    .replace(/^2WD\s+/, "")
    .replace(/（[單雙]色）$/, "");
}
