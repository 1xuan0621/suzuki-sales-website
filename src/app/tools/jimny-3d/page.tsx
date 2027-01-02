import { Suspense } from "react";
import ShowroomLoading from "@/components/car3d/ShowroomLoading";
import Link from "next/link";
import ContentShell, { ArticleSection } from "@/components/ContentShell";
import Jimny3DToolClient from "@/components/tools/Jimny3DToolClient";
import { getCar } from "@/data/site";
import { toolPages } from "@/data/tools";
import { pageMetadata, serializeJsonLd, toolSchema } from "@/data/seo";

const meta = toolPages.jimny3d;
export const metadata = pageMetadata(meta.path, meta.title, meta.description, meta.image);

export default function Jimny3DToolPage() {
  const jimny = getCar("jimny")!;
  const schema = toolSchema(meta.path, meta.shortTitle, meta.description, { path: "/tools", name: "購車工具" });

  return (
    <ContentShell label={meta.shortTitle} parentCrumb={{ href: "/tools", label: "購車工具" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }} />
      <div className="mx-auto max-w-5xl max-sm:-mx-2">
        <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h1 className="text-[clamp(1.25rem,4vw,2rem)] font-black leading-snug text-ink">Jimny 3D 改裝模擬器</h1>
          <a href="#vehicle-view" className="hidden min-h-11 items-center text-sm font-bold text-brand underline underline-offset-4 [@media(max-height:500px)]:inline-flex">跳到模型 ↓</a>
          <p className="text-sm leading-6 text-ink-body [@media(max-height:500px)]:hidden">從範本開始，或自行搭配車色、車頂架和輪框。</p>
        </header>

        <Suspense fallback={<ShowroomLoading jimny />}>
          <Jimny3DToolClient colors={jimny.detail.colors!} sourceUrl={jimny.detail.sourceUrl} />
        </Suspense>

        <ArticleSection title="改裝前與買車前，先看這些重點">
          <ul className="space-y-3 text-brand">
            <li>
              <Link href="/guides/jimny-modifications" className="font-bold underline underline-offset-4 hover:text-brand-hover">
                Jimny 改裝指南：AT 胎、避震升高、車頂架與驗車重點 →
              </Link>
            </li>
            <li>
              <Link href="/guides/jimny-history#three-vs-five-door" className="font-bold underline underline-offset-4 hover:text-brand-hover">
                Jimny 三門（JB74）與五門（Nomade）車長與行李空間對照 →
              </Link>
            </li>
            <li>
              <Link href="/cars/jimny#pricing" className="font-bold underline underline-offset-4 hover:text-brand-hover">
                看 Jimny 售價與月付，詢問車色和交期 →
              </Link>
            </li>
            <li>
              <Link href="/cars/jimny#test-drive" className="font-bold underline underline-offset-4 hover:text-brand-hover">
                看 Jimny 試乘重點與北投預約方式 →
              </Link>
            </li>
            <li>
              <Link href="/tools/3d-showroom" className="font-bold underline underline-offset-4 hover:text-brand-hover">
                切換看 SUZUKI 其他 5 款車的 3D 外觀 →
              </Link>
            </li>
          </ul>
        </ArticleSection>
      </div>
    </ContentShell>
  );
}
