import type { ColorOption } from "@/data/site";
import type { JimnyView } from "./scene";
import type { Car3DEnvironmentOption } from "../car3d/configurations";

export type JimnyAccessoryId = "rack" | "steps" | "lift" | "lights" | "ladder" | "heartWheels";

export interface JimnyPaintOption extends ColorOption {
  custom?: boolean;
  defaultHeartWheels?: boolean;
}

export const customColors: JimnyPaintOption[] = [
  {
    name: "櫻花嫩粉",
    hex: "#f6b6cb",
    custom: true,
    defaultHeartWheels: true,
  },
];

export const accessories: {
  id: JimnyAccessoryId;
  label: string;
  view: JimnyView;
  custom?: boolean;
}[] = [
  { id: "rack", label: "車頂架", view: "roof" },
  { id: "steps", label: "側踏板", view: "side" },
  { id: "lift", label: "舉升兩吋", view: "side" },
  { id: "lights", label: "燻黑頭燈", view: "front" },
  { id: "ladder", label: "後尾門樓梯", view: "rear" },
  { id: "heartWheels", label: "愛心輪框", view: "side", custom: true },
];

export const views: { id: JimnyView; label: string }[] = [
  { id: "front", label: "車頭" },
  { id: "side", label: "車側" },
  { id: "rear", label: "車尾" },
  { id: "roof", label: "車頂" },
];

export const environments: Car3DEnvironmentOption[] = [
  { id: "urban", label: "山間觀景台" },
  { id: "trail", label: "越野山路" },
  { id: "sand", label: "沙地峽谷" },
  { id: "studio", label: "棚拍" },
];
