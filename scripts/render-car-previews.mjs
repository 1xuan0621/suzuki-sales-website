import { writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";

// Local usage: node scripts/render-car-previews.mjs http://localhost:3000 swift e-vitara
// The catalog center-crops this taller frame so even its narrowest two-column
// cards can reveal another 20 CSS pixels of scenery above and below the car.
const frame = { width: 960, height: 840 };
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
      await canvas.evaluate((element, { width, height }) => {
        Object.assign(element.parentElement.style, { width: `${width}px`, height: `${height}px` });
      }, frame);
      await page.waitForFunction(({ id, width, height }) => {
        const element = document.querySelector(`#${id}-3d canvas`);
        return element?.width === width && element.height === height && element.dataset.environment === "urban";
      }, { id, ...frame });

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
