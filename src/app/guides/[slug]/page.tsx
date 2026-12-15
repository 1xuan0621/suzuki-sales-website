import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ContentShell from "@/components/ContentShell";
import ContactLinks from "@/components/ContactLinks";
import SourceLinks from "@/components/SourceLinks";
import ReferenceDetails from "@/components/ReferenceDetails";
import GuideFlow from "@/components/GuideFlow";
import GuidePlateDeadline from "@/components/GuidePlateDeadline";
import { GuideChecklist, GuideComparison, GuideOptions, GuideWorkedExample } from "@/components/GuideContent";
import { contentSources } from "@/data/content-sources";
import { getGuide, guides, guideTitle } from "@/data/guides";
import { getCar } from "@/data/site";
import { guideSchema, pageMetadata, serializeJsonLd } from "@/data/seo";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return guides.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: Props) {
  const guide = getGuide((await params).slug);
  if (!guide) notFound();
  return pageMetadata(`/guides/${guide.slug}`, guideTitle(guide), guide.description, guide.image ?? "/og-image.png", true);
}

export default async function GuidePage({ params }: Props) {
  const guide = getGuide((await params).slug);
  if (!guide) notFound();
  const relatedGuides = guide.relatedSlugs.map(getGuide).filter((item) => item !== undefined);
  const relatedCars = guide.relatedCars?.map(getCar).filter((car) => car !== undefined) || [];
  const isPlateGuide = guide.slug === "license-plate";
  return <ContentShell label={guide.audience} parentCrumb={{ href: "/guides", label: "購車指南" }}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(guideSchema(guide)) }} />
    <article data-entry="guide" className="mx-auto max-w-5xl">
      <header className="mx-auto max-w-3xl">
        <p className="mb-2 text-xs font-bold tracking-wide text-ink-muted">{guide.audience}</p>
        <h1 className="text-balance text-3xl font-black leading-snug text-ink sm:text-4xl">{guide.title}</h1>
        {isPlateGuide && <nav aria-label="領牌選號快捷入口" className="mt-5 grid grid-cols-2 gap-2 text-sm font-bold sm:flex sm:gap-3">
          <a href={contentSources.platePortal.url} target="_blank" rel="noopener noreferrer"
            className="col-span-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-control bg-brand px-3 py-2 text-white no-underline hover:bg-brand-hover sm:px-5">
            監理服務網查可選車牌<span aria-hidden="true">↗</span><span className="sr-only">（另開分頁）</span>
          </a>
          <a href={contentSources.plateBids.url} target="_blank" rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center gap-1 rounded-control border border-stroke-strong bg-surface px-2 py-2 text-ink no-underline hover:bg-surface-muted sm:px-4">
            號牌標售公告<span aria-hidden="true">↗</span><span className="sr-only">（另開分頁）</span>
          </a>
          <a href="#timing" className="inline-flex min-h-11 items-center justify-center gap-1 rounded-control border border-brand-stroke bg-brand-soft px-2 py-2 text-brand no-underline hover:text-brand-hover sm:px-4">
            試算領牌期限<span aria-hidden="true">↓</span>
          </a>
        </nav>}
        {guide.emergency ? <section id="accident-summary" tabIndex={-1} aria-labelledby="accident-summary-heading" className="mt-6 scroll-mt-6 rounded-card border border-brand-stroke bg-brand-soft p-4 shadow-card sm:p-6">
          <h2 id="accident-summary-heading" className="text-xl font-bold text-brand-hover">現場速查｜人身安全優先</h2>
          <p className="mt-2 text-sm leading-7 text-ink-body">{guide.introduction}</p>
          <div aria-label="緊急救援電話" className="mt-4 grid max-w-sm grid-cols-2 gap-3">
            <a href="tel:119" className="inline-flex min-h-12 items-center justify-center rounded-control bg-brand px-3 py-3 text-base font-bold text-white no-underline transition-colors hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink">119 救護</a>
            <a href="tel:110" className="inline-flex min-h-12 items-center justify-center rounded-control border border-brand bg-surface px-3 py-3 text-base font-bold text-brand no-underline transition-colors hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink">110 報警</a>
          </div>
          <a href="#guide-contact" className="mt-2 inline-flex min-h-11 items-center py-2 text-sm font-bold text-brand underline underline-offset-4 hover:text-brand-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink">不知道怎麼辦？聯絡鈺漣 ↓</a>
          <ol className="mt-5 grid gap-4 sm:grid-cols-2 sm:gap-5">
            {guide.emergency.steps.map((point, index) => <li key={point.label} className="flex items-start gap-3">
              <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-full bg-brand text-xs font-bold tabular-nums text-white">{index + 1}</span>
              <div><h3 className="text-base font-bold leading-6 text-ink">{point.label}</h3><p className="mt-1 text-sm leading-6 text-ink-body">{point.text}</p></div>
            </li>)}
          </ol>
          <p className="mt-4 border-t border-brand-stroke pt-3 text-sm leading-6 text-ink-muted">{guide.emergency.notice}</p>
        </section> : <div className="mt-6 border-l-4 border-brand pl-4">
          <p className="text-xs font-bold text-brand">先看重點</p>
          <p className="mt-2 text-base font-medium leading-8 text-ink">{guide.introduction}</p>
        </div>}
        <div id="guide-contact" tabIndex={-1} className={guide.emergency ? "mt-5 scroll-mt-6 rounded-card border border-stroke bg-surface p-4 shadow-card sm:p-6" : "mt-5 scroll-mt-6"}>
          {guide.emergency && <h2 className="mb-4 text-lg font-bold text-ink">出險與回廠協助</h2>}
          <ContactLinks entry="guide" />
        </div>
      </header>
      <section aria-labelledby="article-flow-heading" className="mx-auto mt-8 rounded-card border border-stroke bg-surface-muted p-4 sm:p-6">
        <h2 id="article-flow-heading" className="text-lg font-bold text-ink">本文目錄</h2>
        <GuideFlow sections={guide.sections} label={guide.emergency ? "用車狀況與處理重點" : guide.category === "insurance" ? "投保需求與保障差異" : guide.category === "process" ? "購車流程" : "指南閱讀重點"} />
      </section>
      <div className="mx-auto mt-3 max-w-3xl divide-y divide-stroke">
        {guide.sections.map((section, index) => <section id={section.id} key={section.id} className="scroll-mt-6 py-9 sm:py-11">
          <h2 className="flex items-start gap-3 text-xl font-bold leading-8 text-ink sm:text-2xl"><span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-sm tabular-nums text-white">{index + 1}</span>{section.title}</h2>
          {section.paragraphs.length > 0 && <div className="mt-4 space-y-3 text-base leading-8 text-ink-body">
            {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>}
          {isPlateGuide && section.id === "find-number" && <ol aria-label="監理服務網選號步驟" className="mt-5 grid gap-5 sm:grid-cols-3">
            {[
              ["選領牌地點", "在「選號及轉帳」選擇管轄監理單位和領牌地點。"],
              ["填車輛資料", "依序選車種別、能源別與車牌別，再查詢可選號碼。"],
              ["確認後付款", "確認領牌時間再選號轉帳。保留繳費證明，按期限領牌。"],
            ].map(([title, detail], step) => <li key={title} className="relative rounded-control border border-stroke bg-surface p-4">
              {step > 0 && <span aria-hidden="true" className="absolute right-1/2 bottom-full grid h-5 w-5 translate-x-1/2 rotate-90 place-items-center text-ink-muted sm:right-full sm:bottom-1/2 sm:translate-x-0 sm:translate-y-1/2 sm:rotate-0">→</span>}
              <h3 className="text-sm font-bold text-brand">{title}</h3>
              <p className="mt-1 text-sm leading-6 text-ink-body">{detail}</p>
            </li>)}
          </ol>}
          {isPlateGuide && section.id === "timing" && <>
            <GuidePlateDeadline />
            <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs leading-6 text-ink-muted">
              <span>核對日期 <time dateTime={guide.reviewedAt}>{guide.reviewedAt}</time></span>
              <a href={contentSources.plateRules.url} className="underline underline-offset-4 hover:text-brand">選號及招標規定第七點（PDF）</a>
              <a href={contentSources.platePeriod.url} className="underline underline-offset-4 hover:text-brand">期間算法</a>
              <a href={contentSources.plateCalendar.url} className="underline underline-offset-4 hover:text-brand">政府辦公日曆</a>
            </p>
          </>}
          {section.figure && <figure className="mt-5 overflow-hidden rounded-card border border-stroke bg-surface">
            <Image
              src={section.figure.src}
              overrideSrc={section.figure.src}
              alt={section.figure.alt}
              width={section.figure.width}
              height={section.figure.height}
              sizes="(min-width: 856px) 768px, (min-width: 640px) calc(100vw - 88px), calc(100vw - 48px)"
              className="h-auto w-full"
            />
            <figcaption className="flex flex-wrap items-center justify-between gap-x-4 border-t border-stroke px-4 py-2 text-sm leading-6 text-ink-muted">
              <span>{section.figure.caption}</span>
              <a href={section.figure.src} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-medium text-brand underline underline-offset-4 hover:text-brand-hover">
                查看大圖<span className="sr-only">（另開分頁）</span>
              </a>
            </figcaption>
          </figure>}
          {section.comparison && <div className="mt-5"><GuideComparison comparison={section.comparison} /></div>}
          {section.options && <div className="mt-5"><GuideOptions options={section.options} /></div>}
          {section.points && <div className="mt-5"><GuideChecklist points={section.points} /></div>}
          {section.calculation && <div className="mt-6"><GuideWorkedExample example={section.calculation} /></div>}
          {section.note && <p className="mt-5 border-l-2 border-stroke-strong pl-4 text-sm leading-7 text-ink-muted">{section.note}</p>}
          {section.details && <details className="mt-5 rounded-card border border-stroke bg-surface px-4 shadow-card sm:px-5">
            <summary className="cursor-pointer py-4 text-sm font-bold leading-7 text-ink">{section.details.title}</summary>
            <div className="space-y-3 border-t border-stroke py-4 text-[15px] leading-7 text-ink-body">
              {section.details.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              {section.details.points && <GuideChecklist points={section.details.points} />}
            </div>
          </details>}
          {section.link && <Link href={section.link.href} className="mt-5 inline-block text-sm font-medium text-brand underline underline-offset-4 hover:text-brand-hover">{section.link.label} →</Link>}
        </section>)}
      </div>
      <footer className="mx-auto max-w-3xl border-t border-stroke pt-6">
        {relatedCars.length > 0 && <section aria-labelledby="related-cars-heading" className="mb-6">
          <h2 id="related-cars-heading" className="text-base font-bold text-ink">延伸了解文中車款</h2>
          <ul className="mt-3 space-y-3 text-sm font-bold text-brand">
            {relatedCars.map((car) => <li key={car.id}><Link href={`/cars/${car.id}`} className="underline underline-offset-4 hover:text-brand-hover">SUZUKI {car.name}：價格、規格與試乘重點 →</Link></li>)}
          </ul>
        </section>}
        <div className="flex flex-wrap gap-x-7 gap-y-4 text-sm font-bold text-ink-body">
          <Link href="/faq" className="underline underline-offset-4 hover:text-brand">還有疑問？查看常見 QA →</Link>
          {relatedGuides.map((related) => <Link key={related.slug} href={`/guides/${related.slug}`} className="underline underline-offset-4 hover:text-brand">{related.audience} →</Link>)}
        </div>
        <ReferenceDetails className="mt-7"><SourceLinks ids={guide.sourceIds} /></ReferenceDetails>
      </footer>
    </article>
  </ContentShell>;
}
