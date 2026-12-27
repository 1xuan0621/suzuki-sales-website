import { Suspense } from "react";
import ShowroomLoading from "@/components/car3d/ShowroomLoading";
import ContentShell from "@/components/ContentShell";
import Showroom3DToolClient from "@/components/tools/Showroom3DToolClient";
import { toolPages } from "@/data/tools";
import { pageMetadata, serializeJsonLd, toolSchema } from "@/data/seo";

const meta = toolPages.showroom3d;
export const metadata = pageMetadata(meta.path, meta.title, meta.description, meta.image);

export default function Showroom3DToolPage() {
  const schema = toolSchema(meta.path, meta.shortTitle, meta.description, { path: "/tools", name: "購車工具" });

  return (
    <ContentShell label={meta.shortTitle} parentCrumb={{ href: "/tools", label: "購車工具" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }} />
      <div className="mx-auto max-w-5xl max-sm:-mx-2">
        <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h1 className="text-[clamp(1.25rem,4vw,2rem)] font-black leading-snug text-ink">SUZUKI 全車系 3D 賞車</h1>
          <a href="#vehicle-view" className="hidden min-h-11 items-center text-sm font-bold text-brand underline underline-offset-4 [@media(max-height:500px)]:inline-flex">跳到模型 ↓</a>
          <p className="text-sm leading-6 text-ink-body [@media(max-height:500px)]:hidden">切換車款、車色和配件，拖曳車身就能旋轉。</p>
        </header>

        <Suspense fallback={<ShowroomLoading />}>
          <Showroom3DToolClient />
        </Suspense>
      </div>
    </ContentShell>
  );
}
