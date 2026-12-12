import Link from "next/link";
import ContentShell from "@/components/ContentShell";
import { toolPageList, toolsHubMeta } from "@/data/tools";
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
      <div className="mx-auto max-w-5xl">
        <header>
          <p className="mb-2 text-xs font-bold tracking-wide text-brand">免費線上工具 · 台灣買車必備</p>
          <h1 className="text-3xl font-black leading-snug text-ink sm:text-4xl">買車試算與 3D 賞車工具</h1>
          <p className="mt-4 max-w-2xl text-base leading-8 text-ink-body">
            買車前先試配 3D 車色與改裝配件，再把每期車貸、每年牌照稅與養車費、以及家中機械車位尺寸一次算清楚。
          </p>
        </header>

        <section aria-label="工具列表" className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {toolPageList.map((tool) => (
            <Link
              key={tool.path}
              href={tool.path}
              className="group flex min-w-0 flex-col rounded-card border border-stroke bg-surface p-6 no-underline shadow-card transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-brand-stroke hover:shadow-card-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
            >
              <span className="inline-flex w-fit rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-bold text-brand">
                {tool.badge}
              </span>
              <h2 className="mt-3 text-xl font-bold leading-7 text-ink">{tool.shortTitle}</h2>
              <p className="mt-3 flex-1 text-sm leading-7 text-ink-body">{tool.summary}</p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-brand">
                立即使用 <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">→</span>
              </span>
            </Link>
          ))}
        </section>

        <section aria-labelledby="more-resources-heading" className="mt-10 rounded-card border border-stroke bg-surface-muted p-6">
          <h2 id="more-resources-heading" className="text-lg font-bold text-ink">延伸閱讀與站內專區</h2>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3 text-sm font-bold text-brand">
            <Link href="/promotions" className="underline underline-offset-4 hover:text-brand-hover">SUZUKI 當月購車優惠總整理 →</Link>
            <Link href="/deliveries" className="underline underline-offset-4 hover:text-brand-hover">台北北投交車實拍紀錄牆 →</Link>
            <Link href="/cars" className="underline underline-offset-4 hover:text-brand-hover">SUZUKI 全車系規格與比較 →</Link>
            <Link href="/guides" className="underline underline-offset-4 hover:text-brand-hover">購車、貨物稅與車險指南 →</Link>
          </div>
        </section>
      </div>
    </ContentShell>
  );
}
