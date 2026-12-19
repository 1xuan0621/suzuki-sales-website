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
      <div className="mx-auto max-w-5xl">
        <header>
          <p className="mb-2 text-xs font-bold tracking-wide text-brand">養車試算 · 台灣 2026 現行稅費級距</p>
          <h1 className="text-3xl font-black leading-snug text-ink sm:text-4xl">2026 台灣養車成本計算機：牌照稅、燃料費與每月花費</h1>
          <p className="mt-3 max-w-3xl text-base leading-8 text-ink-body">
            把每年的使用牌照稅、公路養管費（原汽燃費）、油錢或充電費、保險、保養與停車費一次加總，快速估算養一台車平均每個月要預留多少預算。
          </p>
        </header>

        <Suspense fallback={<OwnershipCostCalculator />}>
          <CatalogOwnershipCostCalculator />
        </Suspense>

        <ArticleSection title="台灣常見排氣量與車種年度稅費對照表">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-y border-stroke bg-surface-muted">
                  <th scope="col" className="px-3 py-3 font-bold text-ink">車種與排氣量級距</th>
                  <th scope="col" className="px-3 py-3 text-right font-bold text-ink">使用牌照稅（4 月）</th>
                  <th scope="col" className="px-3 py-3 text-right font-bold text-ink">公路養管費（7 月）</th>
                  <th scope="col" className="px-3 py-3 text-right font-bold text-ink">全年合計</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stroke">
                {taiwanTaxBrackets.map((item) => (
                  <tr key={item.id}>
                    <th scope="row" className="px-3 py-3 font-medium text-ink">{item.label}</th>
                    <td className="px-3 py-3 text-right tabular-nums">{item.licenseTax.toLocaleString()} 元</td>
                    <td className="px-3 py-3 text-right tabular-nums">{item.fuelFee.toLocaleString()} 元</td>
                    <td className="px-3 py-3 text-right font-bold tabular-nums text-brand">
                      {(item.licenseTax + item.fuelFee).toLocaleString()} 元
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-ink-muted">
            原「汽車燃料使用費」已更名為「公路使用養護安全管理費」，現行自用汽車費額與每年 7 月開徵時程維持；純電動車免徵使用牌照稅與公路養管費至 2030 年 12 月 31 日。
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
            <SourceLinks ids={["licenseTaxTable", "fuelFeeRules", "thbFuelFee", "energyLabel"]} />
          </ReferenceDetails>
        </ArticleSection>
      </div>
    </ContentShell>
  );
}
