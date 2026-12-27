import type { Metadata } from "next";
import "./globals.css";
import { siteSchema, localizedSiteSchema, serializeJsonLd } from "@/data/seo";
import { dealer } from "@/data/site";
import { contentRoutes, siteUrl } from "@/data/content";
import { localizedRoutes } from "@/data/locales";
import SiteProviders from "@/components/SiteProviders";
import Analytics from "@/components/Analytics";
import RootDocument from "@/components/RootDocument";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `SUZUKI 汽車顧問 ${dealer.fullName}`,
  icons: {
    icon: [{ url: "/favicon.ico", sizes: "48x48" }, { url: "/favicon.svg", sizes: "any", type: "image/svg+xml" }],
    apple: "/apple-touch-icon.png",
  },
};
export const viewport = { width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <RootDocument schemas={{ "zh-TW": serializeJsonLd(siteSchema), en: serializeJsonLd(localizedSiteSchema("en")), ja: serializeJsonLd(localizedSiteSchema("ja")), ko: serializeJsonLd(localizedSiteSchema("ko")) }}>
    <SiteProviders>{children}</SiteProviders>
    <Analytics content={{ siteUrl, routes: [...contentRoutes, ...localizedRoutes].map(({ path, title }) => ({ path, title })) }} />
  </RootDocument>;
}
