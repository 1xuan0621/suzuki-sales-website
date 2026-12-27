import Image from "next/image";
import { carPosters } from "@/components/car3d/posters";
import Link from "next/link";
import ContentShell from "@/components/ContentShell";
import { toolPageList, toolPages, toolsHubMeta } from "@/data/tools";
import { collectionSchema, pageMetadata, serializeJsonLd } from "@/data/seo";

export const metadata = pageMetadata(toolsHubMeta.path, toolsHubMeta.title, toolsHubMeta.description);

export default function ToolsPage() {
  const schema = collectionSchema(
    toolsHubMeta.path,
    "購車工具",
    toolsHubMeta.description,
    toolPageList.map((tool) => ({ name: tool.shortTitle, url: tool.path })),
  );

  return (
    <ContentShell label="購車工具">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }} />
      <div className="mx-auto max-w-5xl max-sm:-mx-2">
        <h1 className="text-2xl font-black leading-snug text-ink sm:text-4xl">買車試算與 3D 賞車工具</h1>
        <section aria-label="工具列表" className="mt-4 grid gap-3 sm:mt-6 sm:grid-cols-2 sm:gap-4">
          <Link href={toolPages.showroom3d.path} prefetch={false}
            className="group grid grid-cols-[minmax(0,1fr)_40%] overflow-hidden rounded-card border border-stroke bg-[#263e2f] text-white shadow-card hover:shadow-card-hover sm:col-span-2 sm:grid-cols-[minmax(0,1fr)_38%]">
            <div className="self-center p-3 sm:p-7">
              <h2 className="text-base font-bold leading-snug min-[390px]:text-lg sm:text-3xl">全車系 3D 賞車</h2>
              <p className="mt-1 text-sm leading-6 text-white/90 sm:mt-3 sm:text-base">旋轉看車，試配車色和配件。</p>
              <span className="mt-3 inline-block text-sm font-bold sm:mt-5">開始賞車 <span aria-hidden="true">→</span></span>
            </div>
            <div className="relative min-h-32 sm:min-h-48 lg:min-h-56">
              <Image src={carPosters.jimny} alt="" fill sizes="(min-width: 1024px) 390px, 40vw"
                className="object-cover max-[360px]:object-[41%_center] lg:object-[center_58%]" loading="eager" />
            </div>
          </Link>
          {toolPageList.filter(tool => tool !== toolPages.showroom3d).map(tool => (
            <Link key={tool.path} href={tool.path} prefetch={false}
              className="group flex items-center justify-between gap-3 rounded-card border border-stroke bg-surface p-4 shadow-card transition-colors hover:border-brand-stroke hover:shadow-card-hover sm:p-6">
              <div>
                <h2 className="text-lg font-bold leading-6 text-ink group-hover:text-brand sm:text-xl">{tool.shortTitle}</h2>
                <p className="mt-1 text-sm leading-6 text-ink-body sm:mt-2">{tool.summary}</p>
              </div>
              <span aria-hidden="true" className="shrink-0 text-xl font-bold text-brand">→</span>
            </Link>
          ))}
        </section>

        <section aria-labelledby="more-resources-heading" className="mt-6 rounded-card border border-stroke bg-surface-muted p-6">
          <h2 id="more-resources-heading" className="text-lg font-bold text-ink">延伸閱讀與站內專區</h2>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3 text-sm font-bold text-brand">
            <Link prefetch={false} href="/promotions" className="underline underline-offset-4 hover:text-brand-hover">當月購車優惠 →</Link>
            <Link prefetch={false} href="/deliveries" className="underline underline-offset-4 hover:text-brand-hover">北投交車實拍 →</Link>
            <Link prefetch={false} href="/cars" className="underline underline-offset-4 hover:text-brand-hover">全車系規格與比較 →</Link>
            <Link prefetch={false} href="/guides" className="underline underline-offset-4 hover:text-brand-hover">購車與保險指南 →</Link>
          </div>
        </section>
      </div>
    </ContentShell>
  );
}
