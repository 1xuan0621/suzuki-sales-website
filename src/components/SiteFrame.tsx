import type { ReactNode } from "react";
import type { SiteLocale } from "@/data/locales";
import SiteFrameShell from "./SiteFrameShell";
import SiteHeader from "./SiteHeader";

export default function SiteFrame({ children, locale = "zh-TW", carId }: { children: ReactNode; locale?: SiteLocale; carId?: string }) {
  return <SiteFrameShell locale={locale} header={<SiteHeader locale={locale} carId={carId} />}>{children}</SiteFrameShell>;
}
