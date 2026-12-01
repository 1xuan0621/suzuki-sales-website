import { writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";

// Run against the local site after changing the model, camera or lighting.
const url = new URL("/cars/jimny#jimny-3d", process.argv[2] ?? "http://localhost:3000");
const output = new URL("../public/images/jimny-3d.webp", import.meta.url);
const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(url.href);
  const section = page.locator("#jimny-3d");
  await section.scrollIntoViewIfNeeded();
  await section.getByRole("button", { name: "軍綠", exact: true }).click();
  const canvas = section.locator("canvas");
  await canvas.evaluate(element => Object.assign(element.parentElement.style, { width: "960px", height: "600px" }));
  await page.waitForFunction(() => document.querySelector("#jimny-3d canvas")?.height === 600);

  // Capture the transparent WebGL canvas in the same frame as the requested view.
  const dataUrl = await section.getByRole("button", { name: "車頭", exact: true }).evaluate(button => {
    button.click();
    return new Promise(resolve => requestAnimationFrame(() => {
      resolve(document.querySelector("#jimny-3d canvas").toDataURL("image/webp", 0.92));
    }));
  });
  await writeFile(output, Buffer.from(dataUrl.split(",")[1], "base64"));
  console.log("Saved public/images/jimny-3d.webp");
} finally {
  await browser.close();
}
