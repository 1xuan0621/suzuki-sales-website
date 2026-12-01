import type { ReactNode } from "react";
import { translator } from "@/data/translations";
import { carCatalogNavigation, type SiteLocale } from "@/data/locales";
import Link from "next/link";
import { dealer } from "@/data/site";
import PrivacyNotice from "./PrivacyNotice";
import SiteFrame from "./SiteFrame";
import CompareBar from "./CompareBar";

export type BreadcrumbLink = { href: string; label: string };

export default function LocalizedShell({ children, hero, label, carId, locale, parentCrumb, compactBodyClassName }: { locale: SiteLocale; children: ReactNode; hero?: ReactNode; label?: string; carId?: string; parentCrumb?: BreadcrumbLink; compactBodyClassName?: string }) {
  const t = translator(locale);
  const chinese = locale === "zh-TW";
  const parent = parentCrumb ?? (carId ? {
    href: chinese ? `/cars#${carId}` : `/${locale}/cars#${carId}`,
    label: carCatalogNavigation[locale].label,
  } : undefined);
  const bodySpacing = hero ? "px-[14px] pt-5 sm:px-11 sm:pt-[34px]"
    : compactBodyClassName ? `mx-auto px-4 pt-2 sm:px-11 sm:pt-3 ${compactBodyClassName}`
    : `px-6 sm:px-11 ${carId ? "pt-2 sm:pt-3" : "pt-6 sm:pt-8"}`;
  const breadcrumbSpacing = carId ? "mb-2 gap-x-1.5 text-xs leading-5"
    : `gap-x-2 text-sm leading-6 ${compactBodyClassName ? "mb-1" : "mb-7"}`;
  const crumbLink = `inline-flex items-center underline underline-offset-4 ${carId ? "min-h-8 sm:min-h-7" : compactBodyClassName ? "min-h-7" : "min-h-11"}`;
  return <><SiteFrame locale={locale}>
      <main className="pb-12">
        {hero}
        <div className={bodySpacing}>
          {label && <nav aria-label={chinese ? "麵包屑" : t("Breadcrumb")} className={`flex flex-wrap items-center text-[#666] ${breadcrumbSpacing}`}>
            <Link href={chinese ? "/" : `/${locale}`} className={crumbLink}>{chinese ? "首頁" : t("Home")}</Link>
            <span aria-hidden="true">/</span>
            {parent && <><Link href={parent.href} className={crumbLink}>{parent.label}</Link><span aria-hidden="true">/</span></>}
            <span aria-current="page">{label}</span>
          </nav>}
          {children}
        </div>
      </main>
      <footer className="border-t border-[#ddd] px-6 py-6 text-center text-xs leading-6 text-[#666]">
        <PrivacyNotice locale={locale} />
        <p>{chinese ? `© 2026 SUZUKI 汽車顧問 ${dealer.fullName}｜凱騰鈴木北投所` : t("© 2026 SUZUKI Sales Advisor {name} · Beitou, Taipei", { name: dealer.fullName })}</p>
      </footer>
  </SiteFrame><CompareBar locale={locale} showContactActions={false} /></>;
}
