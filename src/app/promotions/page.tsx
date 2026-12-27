import Link from "next/link";
import ContentShell, { ArticleSection } from "@/components/ContentShell";
import PromotionsBoard from "@/components/PromotionsBoard";
import { dealer, homeCars } from "@/data/site";
import { carVersions } from "@/data/content";
import { collectionSchema, pageMetadata, serializeJsonLd } from "@/data/seo";

const title = `SUZUKI 台灣最新購車優惠、試乘禮與貸款方案總整理｜${dealer.fullName}`;
const description = "一次查看 SUZUKI Swift、Jimny、Carry、eVitara、Vitara、S-Cross 台灣現行建議售價、當期官方購車優惠、試乘禮、貸款專案與貨物稅減徵說明。";

export const metadata = pageMetadata("/promotions", title, description);

export default function PromotionsPage() {
  const schema = collectionSchema(
    "/promotions",
    "SUZUKI 當月購車優惠",
    description,
    homeCars.map((car) => ({ name: `SUZUKI ${car.name} 購車方案`, url: `/cars/${car.id}` })),
  );

  return (
    <ContentShell label="當月購車優惠">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }} />
      <div className="mx-auto max-w-5xl">
        <header>
          <p className="mb-2 text-xs font-bold tracking-wide text-brand">台灣 Suzuki 官方活動整理</p>
          <h1 className="text-3xl font-black leading-snug text-ink sm:text-4xl">SUZUKI 台灣最新購車優惠與貸款方案</h1>
          <p className="mt-3 max-w-3xl text-base leading-8 text-ink-body">
            先看適用車款及期限，再展開確認試乘、領牌和貸款條件。活動日期以台灣時間為準。
          </p>
        </header>

        <section aria-label="各車款當期優惠">
          <PromotionsBoard />
        </section>

        <ArticleSection title="SUZUKI 台灣全車系建議售價總覽">
          <div className="max-sm:-mx-3">
            <table className="w-full border-collapse text-left text-[13px] sm:text-sm">
              <thead>
                <tr className="border-y border-stroke bg-surface-muted">
                  <th scope="col" className="px-1 py-3 sm:px-3 font-bold text-ink">車款</th>
                  <th scope="col" className="hidden px-3 py-3 font-bold text-ink sm:table-cell">定位</th>
                  <th scope="col" className="px-1 py-3 sm:px-3 text-right font-bold text-ink">台灣建議售價</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stroke">
                {homeCars.map((car) => {
                  const versions = carVersions(car.id);
                  return (
                    <tr key={car.id}>
                      <th scope="row" className="px-1 py-3 sm:px-3 font-bold text-ink">
                        <Link prefetch={false} href={`/cars/${car.id}`} className="text-brand underline underline-offset-4 hover:text-brand-hover">
                          <span className="max-sm:hidden">SUZUKI </span>{car.name}
                        </Link>
                        <span className="block text-xs font-medium text-ink-muted sm:hidden">{car.subtitle}</span>
                      </th>
                      <td className="hidden px-3 py-3 text-ink-body sm:table-cell">{car.subtitle}</td>
                      <td className="px-1 py-3 sm:px-3 text-right font-bold tabular-nums text-ink">
                        {versions.length > 1
                          ? versions.map(v => <span key={v.name} className="block whitespace-nowrap">{v.name} {v.priceTwd / 10000} 萬</span>)
                          : car.price}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-ink-muted">
            建議售價不含保險、領牌規費與另選配件；實際成交條件依車色、年式與付款方式確認。
          </p>
        </ArticleSection>

        <ArticleSection title="比價與減稅，搭配這三篇一起看">
          <ul className="space-y-3 text-brand">
            <li>
              <Link href="/guides/car-tax-subsidy" className="font-bold underline underline-offset-4 hover:text-brand-hover">
                2026 買新車貨物稅減徵最高 10 萬（新購 5 萬＋汰舊換新 5 萬）條件與試算 →
              </Link>
            </li>
            <li>
              <Link href="/guides/first-car#contract" className="font-bold underline underline-offset-4 hover:text-brand-hover">
                拿到購車菜單怎麼比？報價單逐項核對清單 →
              </Link>
            </li>
            <li>
              <Link href="/tools/car-loan-calculator" className="font-bold underline underline-offset-4 hover:text-brand-hover">
                用汽車貸款計算機試算各方案月付與總支出 →
              </Link>
            </li>
          </ul>
        </ArticleSection>
      </div>
    </ContentShell>
  );
}
