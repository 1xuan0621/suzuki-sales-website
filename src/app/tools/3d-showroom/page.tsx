import { Suspense } from "react";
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
      <div className="mx-auto max-w-5xl">
        <header>
          <p className="mb-2 text-xs font-bold tracking-wide text-brand">全車系 360 度 3D 賞車</p>
          <h1 className="text-3xl font-black leading-snug text-ink sm:text-4xl">SUZUKI 全車系 3D 線上賞車與選色模擬</h1>
          <p className="mt-3 max-w-3xl text-base leading-8 text-ink-body">
            一次切換 Jimny、Swift、Carry、eVitara、Vitara、S-Cross 六款台灣現行車型，自由切換官方車色、街景／棚拍與配件示意，並可複製配置連結或下載圖卡。
          </p>
        </header>

        <Suspense fallback={<div className="mt-6 h-[500px] rounded-card border border-stroke bg-surface-muted" />}>
          <Showroom3DToolClient />
        </Suspense>
      </div>
    </ContentShell>
  );
}
