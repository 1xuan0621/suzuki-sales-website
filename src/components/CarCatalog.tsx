import Link from "next/link";
import { homeCars } from "@/data/site";
import { siteUrl } from "@/data/content";
import { carCatalogContent } from "@/data/car-catalog";
import { catalogPrices, catalogPricesReviewedAt, catalogPriceSources } from "@/data/catalog-prices";
import { carCatalogNavigation, type SiteLocale } from "@/data/locales";
import { breadcrumbSchema, serializeJsonLd } from "@/data/seo";
import CarCards from "./CarCards";
import CatalogPriceTable from "./CatalogPriceTable";
import styles from "./CarCards.module.css";
import LocalizedShell from "./LocalizedShell";

const catalogLink = "font-bold text-brand underline underline-offset-4 hover:text-brand-hover";

function ChinesePrices() {
  return <CatalogPriceTable rows={catalogPrices}>
    <div className="border-t border-stroke px-3 py-3 text-xs leading-5 text-ink-muted sm:px-5">
      <p>年稅費含臺北市自用車全年牌照稅與公路養管費，Carry 按自用小貨車計。月付採本息平均攤還，實際條件依核貸結果。</p>
      <details className="mt-1">
        <summary className="cursor-pointer py-1 font-bold text-ink-body">價格與規格來源 · <time dateTime={catalogPricesReviewedAt}>{catalogPricesReviewedAt}</time> 核對</summary>
        <p>車價以各版本基本車色計，不含選配、領牌規費與保險。油耗與電耗採原廠規格表標示值，實際表現依路況與駕駛習慣而異。</p>
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          {catalogPriceSources.map(([title, url]) =>
            <li key={url}><a className={catalogLink} href={url}>{title}</a></li>)}
        </ul>
      </details>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] sm:gap-x-6 sm:text-sm">
        <Link className={catalogLink} href="/promotions">當月優惠</Link>
        <Link className={catalogLink} href="/tools/car-loan-calculator">車貸試算</Link>
        <Link className={catalogLink} href="/tools/car-ownership-cost">養車成本試算</Link>
      </div>
    </div>
  </CatalogPriceTable>;
}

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
      {chinese && <a href="#models" className={`${catalogLink} shrink-0 py-1 text-xs sm:text-sm`}>3D 賞車與比較 ↓</a>}
    </header>
    {chinese && <>
      <ChinesePrices />
      <h2 id="models" className="mb-3 scroll-mt-3 text-xl font-extrabold">3D 賞車與規格比較</h2>
    </>}
    <CarCards locale={locale} />
  </LocalizedShell>;
}
