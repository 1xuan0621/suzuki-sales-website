import { Suspense } from "react";
import ContentShell, { ArticleSection } from "@/components/ContentShell";
import ParkingCheckTool, { ParkingCheckFromCar, type CarDimensionRow } from "@/components/tools/ParkingCheckTool";
import { homeCars } from "@/data/site";
import { getCarSpecificationFacts } from "@/data/specifications";
import { toolPages } from "@/data/tools";
import { pageMetadata, serializeJsonLd, toolSchema } from "@/data/seo";

const meta = toolPages.parking;
export const metadata = pageMetadata(meta.path, meta.title, meta.description, meta.image);

export default function ParkingCheckPage() {
  const schema = toolSchema(meta.path, meta.shortTitle, meta.description, { path: "/tools", name: "購車工具" });
  const dimensionRows: CarDimensionRow[] = homeCars.map((car) => {
    const { dimensionsMm, curbWeightKg } = getCarSpecificationFacts(car.id);
    return {
      id: car.id,
      name: car.name,
      dimensions: dimensionsMm as readonly [number, number, number],
      weight: Array.isArray(curbWeightKg) ? curbWeightKg.join(" / ") : String(curbWeightKg),
      source: car.detail.specUrl,
    };
  });

  return (
    <ContentShell label={meta.shortTitle} parentCrumb={{ href: "/tools", label: "購車工具" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }} />
      <div className="mx-auto max-w-5xl max-sm:-mx-2">
        <header>
          <h1 className="text-2xl font-black leading-snug text-ink sm:text-4xl">機械車位停得下嗎？</h1>
          <p className="mt-2 text-sm leading-6 text-ink-body sm:text-base">
            依車位標示輸入長、寬、高，對照六款 Suzuki 的車身尺寸，看看哪個方向最接近限制。
          </p>
        </header>

        <Suspense fallback={<ParkingCheckTool cars={dimensionRows} />}>
          <ParkingCheckFromCar cars={dimensionRows} />
        </Suspense>

        <ArticleSection title="原廠尺寸與空車重">
          <p className="text-sm leading-6">機械車位另有限重。請按實際載物與加裝配件核對重量，也要確認輪槽、入口斜坡和開門空間。實際能否停放以設備標示和現場實測為準。</p>
          <div className="max-sm:-mx-3"><table className="w-full border-collapse text-right text-xs tabular-nums sm:text-sm">
            <thead>
              <tr className="border-y border-stroke bg-surface-muted">
                <th scope="col" className="py-3 text-left">車款</th>
                <th scope="col">長 × 寬 × 高<br />（mm）</th>
                <th scope="col">空車重<br />（kg）</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stroke">
              {dimensionRows.map(car => (
                <tr key={car.id}>
                  <th scope="row" className="text-left">
                    <a href={car.source} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-brand underline underline-offset-4">
                      {car.name}<span className="sr-only">官方規配表 PDF</span> ↗
                    </a>
                  </th>
                  <td className="whitespace-nowrap">{car.dimensions.join("×")}</td>
                  <td className="pl-1">{car.weight}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
          <p className="text-xs leading-5 text-ink-muted">
            eVitara 空車重依序為 2WD、ALLGRIP-e。點車名可開啟台灣 Suzuki 官方規配表，2026-12-28 核對。
          </p>
        </ArticleSection>
      </div>
    </ContentShell>
  );
}
