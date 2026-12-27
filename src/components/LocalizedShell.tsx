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
    : `pt-2 sm:px-11 sm:pt-3 ${compactBodyClassName ? `mx-auto px-4 ${compactBodyClassName}` : "px-6"}`;
  const crumbLink = "inline-flex min-h-8 items-center underline underline-offset-4 sm:min-h-7";
  return <><SiteFrame locale={locale}>
      <main className="pb-12">
        {hero}
        <div className={bodySpacing}>
          {label && <nav aria-label={chinese ? "麵包屑" : t("Breadcrumb")} className="mb-2 flex flex-wrap items-center gap-x-1.5 text-xs leading-5 text-ink-muted">
            <Link prefetch={false} href={chinese ? "/" : `/${locale}`} className={crumbLink}>{chinese ? "首頁" : t("Home")}</Link>
            <span aria-hidden="true">/</span>
            {parent && <><Link prefetch={false} href={parent.href} className={crumbLink}>{parent.label}</Link><span aria-hidden="true">/</span></>}
            <span aria-current="page">{label}</span>
          </nav>}
          {children}
        </div>
      </main>
      <footer className="border-t border-stroke px-6 py-6 text-center text-xs leading-6 text-ink-muted">
        <PrivacyNotice locale={locale} />
        <p>{chinese ? `© 2026 SUZUKI 汽車顧問 ${dealer.fullName}｜凱騰鈴木北投所` : t("© 2026 SUZUKI Sales Advisor {name} · Beitou, Taipei", { name: dealer.fullName })}</p>
      </footer>
  </SiteFrame><CompareBar locale={locale} showContactActions={false} /></>;
}
