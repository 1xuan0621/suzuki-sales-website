import type { ReactNode } from "react";
import type { SiteLocale } from "@/data/locales";
import SiteFrameShell from "./SiteFrameShell";
import SiteHeader from "./SiteHeader";

export default function SiteFrame({ children, locale = "zh-TW" }: { children: ReactNode; locale?: SiteLocale }) {
  return <SiteFrameShell locale={locale} header={<SiteHeader locale={locale} />}>{children}</SiteFrameShell>;
}
