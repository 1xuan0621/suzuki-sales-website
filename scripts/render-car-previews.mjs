import { writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";

// Local usage: node scripts/render-car-previews.mjs http://localhost:3000 swift e-vitara
const cars = ["swift", "e-vitara", "vitara", "s-cross", "carry", "jimny"];
export async function renderCarPreviews(baseUrl = "http://localhost:3000", selected = []) {
  const targets = selected.length ? selected : cars;
  if (targets.some((id) => !cars.includes(id))) throw new Error("Unknown car ID");

  const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
    for (const id of targets) {
      const url = new URL(`/cars/${id}?preview3d=1#${id}-3d`, baseUrl);
      await page.goto(url.href);
      const section = page.locator(`#${id}-3d`);
      await section.getByRole("button", { name: "車頭", exact: true }).click();
      const canvas = section.locator("canvas");
      await canvas.evaluate((element) =>
        Object.assign(element.parentElement.style, { width: "960px", height: "540px" }),
      );
      await page.waitForFunction((selector) => {
        const element = document.querySelector(selector);
        return element?.width === 960 && element.height === 540 && element.dataset.environment && element.dataset.environment !== "studio";
      }, `#${id}-3d canvas`);

      const dataUrl = await canvas.evaluate(async (element) => {
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        return element.toDataURL("image/webp", 0.91);
      });
      const output = new URL(`../public/images/${id}-3d.webp`, import.meta.url);
      await writeFile(output, Buffer.from(dataUrl.split(",")[1], "base64"));
      console.log(`Saved public/images/${id}-3d.webp`);
    }
  } finally {
    await browser.close();
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  await renderCarPreviews(process.argv[2], process.argv.slice(3));
}
