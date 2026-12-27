import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route("**/api/notify", (route) => route.fulfill({ status: 503, json: { ok: false, error: "本機測試：暫時無法收件" } }));
  await page.goto("/");
});

test("loan calculator updates payments and rejects negative prices", async ({ page }) => {
  await page.locator('a[href="#loan-calculator"]').click();
  const calculator = page.locator("#loan-calculator");
  await expect(calculator).toBeInViewport();
  const price = page.getByRole("spinbutton", { name: "車價（元）", exact: true });
  await price.fill("800000");
  await expect(calculator.getByText("11,500", { exact: true })).toBeVisible();
  const rate = page.getByRole("spinbutton", { name: "年利率（百分比）" });
  await rate.fill("3.19");
  await rate.press("Tab");
  await page.getByRole("button", { name: "84 期", exact: true }).click();
  await expect(calculator.getByText("8,511", { exact: true })).toBeVisible();
  await price.fill("-800000");
  await expect(price).toHaveValue("0");
  await expect(calculator.getByText("0 元", { exact: true })).toHaveCount(2);

  // A monthly payment belongs to the quoted trim, not every version of a model.
  await calculator.locator("#loan-car").selectOption("1230000");
  await calculator.getByRole("button", { name: /帶入月付.*ALLGRIP-e/ }).click();
  const loan = page.getByLabel(/每月車貸/);
  await expect(loan).toHaveValue("13086");
  await page.getByRole("button", { name: "eVitara 2WD", exact: true }).click();
  await expect(loan).toHaveValue("0");
});
