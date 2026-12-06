import { test, expect } from "@playwright/test";
import { contentRoutes, siteUrl } from "../../src/data/content";
import { localizedRoutes, alternateLanguagePaths, localeForPath } from "../../src/data/locales";

test("published pages are readable, indexable and match the sitemap", async ({ request }) => {
  const routes = [...contentRoutes, ...localizedRoutes];
  for (const route of routes) {
    const response = await request.get(route.path);
    expect(response.status(), route.path).toBe(200);
    const html = await response.text();
    expect(html, route.path).toMatch(/<h1[\s>]/);
    expect(html, route.path).toContain(`<html lang="${localeForPath(route.path)}"`);
    const canonical = html.match(/<link[^>]*rel="canonical"[^>]*>/g) || [];
    expect(canonical, route.path).toHaveLength(1);
    expect(new URL((canonical[0] || "").match(/href="([^"]+)"/)![1]).href).toBe(siteUrl + route.path);
    expect(html).not.toMatch(/<meta[^>]*name="robots"[^>]*noindex/);
    const alternateLinks = html.match(/<link[^>]*rel="alternate"[^>]*hreflang="[^"]+"[^>]*>/gi) || [];
    const paths = alternateLanguagePaths(route.path);
    expect(alternateLinks, route.path).toHaveLength(paths ? Object.keys(paths).length : 0);
    for (const [locale, path] of Object.entries(paths || {})) {
      const alternate = alternateLinks.find((link) => link.match(/hreflang="([^"]+)"/i)?.[1] === locale);
      const href = alternate?.match(/\shref="([^"]+)"/i)?.[1];
      expect(href, `${route.path}: ${locale}`).toBeTruthy();
      expect(new URL(href!).href).toBe(new URL(path, siteUrl).href);
    }
  }
  const xml = await (await request.get("/sitemap.xml")).text();
  expect(xml.match(/<loc>/g)).toHaveLength(routes.length);
  for (const route of routes) {
    expect(xml).toContain(`<loc>${siteUrl}${route.path}</loc>`);
    const paths = alternateLanguagePaths(route.path);
    for (const [locale, path] of Object.entries(paths || {})) expect(xml).toContain(`hreflang="${locale}" href="${siteUrl}${path}"`);
  }
});
