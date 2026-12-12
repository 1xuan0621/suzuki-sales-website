import Link from "next/link";
import ContentShell, { ArticleSection } from "@/components/ContentShell";
import LoanCalculator from "@/components/LoanCalculator";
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
          <h1 className="text-3xl font-black leading-snug text-ink sm:text-4xl">汽車貸款試算：每月月付金與總支出計算機</h1>
          <p className="mt-3 max-w-3xl text-base leading-8 text-ink-body">
            可手動輸入任何新車或中古車價格，或直接選取 SUZUKI 車款帶入建議售價，依貸款成數、12–84 期數與年利率試算每月本息攤還金額與總支出。
          </p>
        </header>

        <LoanCalculator standalone />

        <ArticleSection title="比較車貸方案時，別只看月付金">
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong>比較「總支出」而非只比低月付</strong>：拉長期數（例如 72 期或 84 期）會降低每月負擔，但總利息會增加；比較現金價、零利率或低月付時，請把頭期款、全部月付、尾款與動保設定／手續費加總比較。
            </li>
            <li>
              <strong>留意總費用年百分率（APR）與綁約期</strong>：核貸條件出來後，建議用實際核准利率重算一次，並確認提前清償是否收違約金。
            </li>
            <li>
              <strong>把每月養車費一起算進去</strong>：除了月付金，交車後還有停車費、油電費、每年牌照稅／公路養管費、保險與保養。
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
