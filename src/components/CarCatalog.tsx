import Link from "next/link";
import { homeCars } from "@/data/site";
import { siteUrl } from "@/data/content";
import { carCatalogContent } from "@/data/car-catalog";
import { carCatalogNavigation, type SiteLocale } from "@/data/locales";
import { breadcrumbSchema, serializeJsonLd } from "@/data/seo";
import CarCards from "./CarCards";
import styles from "./CarCards.module.css";
import LocalizedShell from "./LocalizedShell";

export default function CarCatalog({ locale = "zh-TW" }: { locale?: SiteLocale }) {
  const chinese = locale === "zh-TW";
  const prefix = chinese ? "" : `/${locale}`;
  const path = `${prefix}/cars`;
  const label = carCatalogNavigation[locale].label;
  const content = carCatalogContent[locale];
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "CollectionPage", name: label, url: `${siteUrl}${path}`, description: content.description,
        mainEntity: { "@type": "ItemList", itemListElement: homeCars.map((car, index) => ({ "@type": "ListItem", position: index + 1, name: `SUZUKI ${car.name}`, url: `${siteUrl}${path}/${car.id}` })) } },
      breadcrumbSchema(path, label),
    ],
  };
  return <LocalizedShell locale={locale} label={label} compactBodyClassName={styles.catalogBody}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }} />
    <header className="mb-3 flex items-baseline justify-between gap-2 sm:mb-4">
      <h1 className="text-[clamp(1.25rem,3.5vw,2rem)] font-black leading-tight text-ink">SUZUKI {label}</h1>
        {chinese && <Link href="/#loan-calculator" className="shrink-0 whitespace-nowrap py-1 text-xs font-bold text-brand underline underline-offset-4 hover:text-brand-hover sm:text-sm">貸款試算 →</Link>}
    </header>
    <CarCards locale={locale} />
  </LocalizedShell>;
}
