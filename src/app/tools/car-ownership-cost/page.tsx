import Link from "next/link";
import { Suspense } from "react";
import ContentShell, { ArticleSection } from "@/components/ContentShell";
import OwnershipCostCalculator, { CatalogOwnershipCostCalculator } from "@/components/tools/OwnershipCostCalculator";
import ReferenceDetails from "@/components/ReferenceDetails";
import SourceLinks from "@/components/SourceLinks";
import { taiwanTaxBrackets, toolPages } from "@/data/tools";
import { pageMetadata, serializeJsonLd, toolSchema } from "@/data/seo";

const meta = toolPages.ownership;
export const metadata = pageMetadata(meta.path, meta.title, meta.description, meta.image);

export default function CarOwnershipCostPage() {
  const schema = toolSchema(meta.path, meta.shortTitle, meta.description, { path: "/tools", name: "購車工具" });

  return (
    <ContentShell label={meta.shortTitle} parentCrumb={{ href: "/tools", label: "購車工具" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }} />
      <div className="mx-auto max-w-5xl max-sm:-mx-2">
        <header>
          <h1 className="text-2xl font-black leading-snug text-ink sm:text-4xl">台灣養車成本計算機</h1>
          <p className="mt-2 text-sm leading-6 text-ink-body sm:text-base">
            先選車款帶入稅費和油耗或電耗，再改成自己的里程、停車費與保險預算。月付車貸可另外加進來。
          </p>
        </header>

        <Suspense fallback={<OwnershipCostCalculator />}>
          <CatalogOwnershipCostCalculator />
        </Suspense>

        <ArticleSection title="自用車每年稅費（元）">
          <div className="max-sm:-mx-3">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-y border-stroke bg-surface-muted">
                  <th scope="col" className="px-1 py-3 sm:px-3 font-bold text-ink">車種與排氣量</th>
                  <th scope="col" className="whitespace-nowrap px-1 py-3 text-right sm:px-3 font-bold text-ink">牌照稅<span className="block font-normal sm:inline">（4 月）</span></th>
                  <th scope="col" className="whitespace-nowrap px-1 py-3 text-right sm:px-3 font-bold text-ink">公路養管費<span className="block font-normal sm:inline">（7 月）</span></th>
                  <th scope="col" className="whitespace-nowrap px-1 py-3 text-right sm:px-3 font-bold text-ink">全年合計</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stroke">
                {taiwanTaxBrackets.map((item) => (
                  <tr key={item.id}>
                    <th scope="row" className="px-1 py-3 sm:px-3 font-medium text-ink">{item.label.split("（")[0]}</th>
                    <td className="whitespace-nowrap px-1 py-3 text-right sm:px-3 tabular-nums">{item.licenseTax.toLocaleString("zh-TW")}</td>
                    <td className="whitespace-nowrap px-1 py-3 text-right sm:px-3 tabular-nums">{item.fuelFee.toLocaleString("zh-TW")}</td>
                    <td className="whitespace-nowrap px-1 py-3 text-right sm:px-3 font-bold tabular-nums text-brand">
                      {(item.licenseTax + item.fuelFee).toLocaleString("zh-TW")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-ink-muted">
            表列自用汽油車與臺北市純電動車。公路養管費原稱汽車燃料使用費，純電動車依現行規定免徵。臺北市純電動車牌照稅免徵至 2030 年底，其他縣市以車籍地公告為準。稅費與原廠能耗於 2026-12-28 核對。
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-sm font-bold text-brand">
            <Link href="/tools/car-loan-calculator" className="underline underline-offset-4 hover:text-brand-hover">
              搭配試算汽車貸款月付金 →
            </Link>
            <Link href="/guides/powertrain-choice" className="underline underline-offset-4 hover:text-brand-hover">
              汽油、輕油電與純電持有成本怎麼比 →
            </Link>
            <Link href="/guides/car-tax-subsidy" className="underline underline-offset-4 hover:text-brand-hover">
              買新車貨物稅減徵最高 10 萬怎麼算 →
            </Link>
          </div>
          <ReferenceDetails className="mt-4">
            <SourceLinks ids={["licenseTaxTable", "fuelFeeRules", "thbFuelFee", "taipeiEvTax", "energyLabel"]} />
          </ReferenceDetails>
        </ArticleSection>
      </div>
    </ContentShell>
  );
}
