import Link from "next/link";
import { Suspense } from "react";
import ContentShell, { ArticleSection } from "@/components/ContentShell";
import LoanCalculator, { CatalogLoanCalculator } from "@/components/LoanCalculator";
import ReferenceDetails from "@/components/ReferenceDetails";
import SourceLinks from "@/components/SourceLinks";
import { toolPages } from "@/data/tools";
import { pageMetadata, serializeJsonLd, toolSchema } from "@/data/seo";

const meta = toolPages.loan;
export const metadata = pageMetadata(meta.path, meta.title, meta.description, meta.image);

export default function CarLoanCalculatorPage() {
  const schema = toolSchema(meta.path, meta.shortTitle, meta.description, { path: "/tools", name: "購車工具" });

  return (
    <ContentShell label={meta.shortTitle} parentCrumb={{ href: "/tools", label: "購車工具" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }} />
      <div className="mx-auto max-w-5xl">
        <header>
          <p className="mb-2 text-xs font-bold tracking-wide text-brand">財務試算 · 適用台灣任一品牌車價</p>
          <h1 className="text-balance text-2xl font-black leading-snug text-ink sm:text-4xl">車貸試算與方案比較</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-ink-body sm:text-base">
            輸入車價算月付，或用每月預算反推車價。也可以先看<a href="#loan-examples" className="font-bold text-brand underline underline-offset-4">車貸月付範例</a>，再<a href="#loan-offers" className="font-bold text-brand underline underline-offset-4">比較零利率與現金折扣</a>。
          </p>
        </header>

        <Suspense fallback={<LoanCalculator standalone />}>
          <CatalogLoanCalculator />
        </Suspense>

        <ArticleSection title="比較車貸方案時，別只看月付金">
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong>先確認交車和最後一期各要付多少。</strong>同樣的車價和利率，留下尾款能降低每月應繳金額，但尾款本金仍會計息。請確認最後一期有足夠預算。
            </li>
            <li>
              <strong>核對總費用年百分率（APR）與綁約期。</strong>試算請填貸款年利率，另列手續費。簽約前再向銀行確認總費用年百分率及提前清償條件。
            </li>
            <li>
              <strong>每月預算要留養車費。</strong>反推車價前，先預留停車、油電、稅費、保險與保養費用。
            </li>
          </ul>
          <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-sm font-bold text-brand">
            <Link href="/tools/car-ownership-cost" className="underline underline-offset-4 hover:text-brand-hover">
              接著試算每年養車成本 →
            </Link>
            <Link href="/guides/first-car#payment" className="underline underline-offset-4 hover:text-brand-hover">
              第一次買車：貸款與保險怎麼看 →
            </Link>
            <Link href="/promotions" className="underline underline-offset-4 hover:text-brand-hover">
              查看 SUZUKI 當月貸款優惠方案 →
            </Link>
          </div>
          <ReferenceDetails className="mt-4">
            <SourceLinks ids={["loan", "consumer"]} />
          </ReferenceDetails>
        </ArticleSection>
      </div>
    </ContentShell>
  );
}
