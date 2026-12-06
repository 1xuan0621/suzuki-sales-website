import type { JimnyView } from "./scene";

export type JimnyAccessoryId = "rack" | "steps" | "lift" | "lights" | "ladder" | "pinkRims";

export const accessories: {
  id: JimnyAccessoryId;
  label: string;
  view: JimnyView;
}[] = [
  { id: "rack", label: "車頂架", view: "roof" },
  { id: "steps", label: "側踏板", view: "side" },
  { id: "lift", label: "舉升兩吋", view: "side" },
  { id: "lights", label: "燻黑頭燈", view: "front" },
  { id: "ladder", label: "後尾門樓梯", view: "rear" },
  { id: "pinkRims", label: "粉色輪框", view: "side" },
];
