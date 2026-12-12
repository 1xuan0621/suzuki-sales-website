import Link from "next/link";
import ContentShell, { ArticleSection } from "@/components/ContentShell";
import ParkingCheckTool, { type CarDimensionRow } from "@/components/tools/ParkingCheckTool";
import { homeCars } from "@/data/site";
import { getCarSpecificationFacts } from "@/data/specifications";
import { toolPages } from "@/data/tools";
import { pageMetadata, serializeJsonLd, toolSchema } from "@/data/seo";

const meta = toolPages.parking;
export const metadata = pageMetadata(meta.path, meta.title, meta.description, meta.image);

export default function ParkingCheckPage() {
  const schema = toolSchema(meta.path, meta.shortTitle, meta.description, { path: "/tools", name: "購車工具" });
  const dimensionRows: CarDimensionRow[] = homeCars.map((car) => {
    const dims = getCarSpecificationFacts(car.id).dimensionsMm as readonly [number, number, number];
    return {
      id: car.id,
      name: car.name,
      subtitle: car.subtitle,
      lengthMm: dims[0],
      widthMm: dims[1],
      heightMm: dims[2],
    };
  });

  return (
    <ContentShell label={meta.shortTitle} parentCrumb={{ href: "/tools", label: "購車工具" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }} />
      <div className="mx-auto max-w-5xl">
        <header>
          <p className="mb-2 text-xs font-bold tracking-wide text-brand">空間檢測 · 台灣機械車位與平面車位適用</p>
          <h1 className="text-3xl font-black leading-snug text-ink sm:text-4xl">機械車位停得下嗎？車身尺寸與限高檢測工具</h1>
          <p className="mt-3 max-w-3xl text-base leading-8 text-ink-body">
            輸入自家車位的限長、限寬與限高，立即對照 SUZUKI 全車系台灣官方車身尺寸，看出每個方向還剩幾公分。
          </p>
        </header>

        <ParkingCheckTool cars={dimensionRows} />

        <ArticleSection title="SUZUKI 全車系官方車身尺寸一覽表">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[460px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-y border-stroke bg-surface-muted">
                  <th scope="col" className="px-3 py-3 font-bold text-ink">車款</th>
                  <th scope="col" className="px-3 py-3 text-right font-bold text-ink">車長（mm）</th>
                  <th scope="col" className="px-3 py-3 text-right font-bold text-ink">車寬（mm）</th>
                  <th scope="col" className="px-3 py-3 text-right font-bold text-ink">車高（mm）</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stroke">
                {dimensionRows.map((car) => (
                  <tr key={car.id}>
                    <th scope="row" className="px-3 py-3 font-bold text-ink">
                      <Link href={`/cars/${car.id}`} className="text-brand underline underline-offset-4 hover:text-brand-hover">
                        SUZUKI {car.name}
                      </Link>
                    </th>
                    <td className="px-3 py-3 text-right tabular-nums">{car.lengthMm.toLocaleString()}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{car.widthMm.toLocaleString()}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{car.heightMm.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs leading-6 text-ink-muted">
            提醒：車身尺寸依台灣 Suzuki 現行規配表核對，不含後視鏡展開寬度與另行加裝之車頂架高度；機械車位另須核對設備載重上限、輪槽內寬、入口斜坡與開門／尾門開啟空間，實際可停放與否以現場設備標示與實測為準。
          </p>
        </ArticleSection>
      </div>
    </ContentShell>
  );
}
