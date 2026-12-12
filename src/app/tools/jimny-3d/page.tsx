import { Suspense } from "react";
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
      <div className="mx-auto max-w-5xl">
        <header>
          <p className="mb-2 text-xs font-bold tracking-wide text-brand">3D 改裝模擬 · 支援分享連結與圖卡下載</p>
          <h1 className="text-3xl font-black leading-snug text-ink sm:text-4xl">Jimny 3D 改裝模擬器與配色預覽</h1>
          <p className="mt-3 max-w-3xl text-base leading-8 text-ink-body">
            線上試配台灣現行三門 Jimny 的 8 種官方車色與特製櫻花嫩粉，自由切換舉升兩吋、車頂架、側踏板、燻黑頭燈與後尾門樓梯。配好後可直接複製專屬網址，或一鍵下載 16:9 配置圖卡分享。
          </p>
        </header>

        <Suspense fallback={<div className="mt-6 h-[460px] rounded-card border border-stroke bg-surface-muted" />}>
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
              <Link href="/cars/jimny" className="font-bold underline underline-offset-4 hover:text-brand-hover">
                SUZUKI Jimny 2026 改款 84.9 萬規格、配備與台北試乘 →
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
