import "server-only";
import { readdirSync } from "fs";
import path from "path";

export function getDeliveryImageIds(): string[] {
  const dir = path.join(process.cwd(), "public", "images");
  try {
    return readdirSync(dir)
      .filter((file) => /^delivery-\d+\.jpg$/.test(file))
      .map((file) => file.replace("delivery-", "").replace(".jpg", ""))
      .sort((a, b) => Number(b) - Number(a));
  } catch {
    return [];
  }
}
