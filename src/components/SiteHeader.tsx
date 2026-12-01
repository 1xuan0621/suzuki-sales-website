import Link from "next/link";
import LanguageSwitcher from "./LanguageSwitcher";
import SiteNavLinks from "./SiteNavLinks";
import { dealer } from "@/data/site";
import type { SiteLocale } from "@/data/locales";
import { translator } from "@/data/translations";

export default function SiteHeader({ carId, locale = "zh-TW" }: { carId?: string; locale?: SiteLocale }) {
  const foreign = locale !== "zh-TW";
  const t = translator(locale);
  const prefix = foreign ? `/${locale}` : "";
  const home = prefix || "/";
  const navigationLabel = { "zh-TW": "主要導覽", en: "Main navigation", ja: "メインナビゲーション", ko: "주 메뉴" }[locale];
  const advisorTitle = foreign ? t("SUZUKI Sales Advisor") : "SUZUKI 汽車顧問";
  return <header className="sticky top-0 z-50 flex min-h-(--site-header-height) items-center border-b border-[#ddd] bg-white px-3 sm:px-6 lg:px-11">
    <nav aria-label={navigationLabel} className="flex w-full items-center gap-2 whitespace-nowrap md:gap-4 lg:gap-5">
      <Link href={home} aria-label={`${foreign ? t("Home") : "回首頁"} — ${advisorTitle} ${dealer.fullName}`} className="mr-auto inline-flex min-h-11 items-center text-sm font-bold text-[#b9000e] no-underline focus-visible:outline-2 focus-visible:outline-offset-4 sm:text-lg">
        <span className="sm:hidden">{foreign ? "SUZUKI" : advisorTitle}</span><span className="hidden sm:inline">{advisorTitle}</span>&nbsp;{dealer.fullName}
      </Link>
      <SiteNavLinks carId={carId} locale={locale} />
      <LanguageSwitcher />
    </nav>
  </header>;
}
