import Link from "next/link";
import { translator } from "@/data/translations";
import { requireForeignLocale } from "@/lib/site-locale";
import ContactLinks from "@/components/ContactLinks";
import LocalizedShell from "@/components/LocalizedShell";
import { englishBuyingSteps, englishFaqs } from "@/data/english";
import { localizedRoutes } from "@/data/locales";
import { cars } from "@/data/site";
import { breadcrumbSchema, pageMetadata, serializeJsonLd } from "@/data/seo";

type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props) {
  const locale = requireForeignLocale((await params).locale);
  const t = translator(locale);
  const path = `/${locale}/faq`;
  return pageMetadata(path, localizedRoutes.find((route) => route.path === path)!.title, t("Answers to common questions about SUZUKI prices in Taiwan, test-drive bookings in Taipei, financing enquiries, purchase documents and delivery arrangements."));
}

export default async function LocalizedPage({ params }: Props) {
  const locale = requireForeignLocale((await params).locale);
  const t = translator(locale);
  return <LocalizedShell locale={locale} label={t("Buying FAQ")}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd({ "@context": "https://schema.org", ...breadcrumbSchema(`/${locale}/faq`, t("Buying FAQ")) }) }} />
    <div className="mx-auto max-w-3xl">
      <header>
        <p className="mb-2 text-xs font-bold tracking-wide text-brand">{t("From first enquiry to delivery")}</p>
        <h1 className="text-3xl font-black leading-snug text-ink sm:text-4xl">{t("Your buying questions, answered")}</h1>
        <div className="mt-5"><ContactLinks entry="content" locale={locale} /></div>
      </header>
      <section aria-labelledby="buying-checklist" className="mt-8 rounded-card border border-brand-stroke bg-brand-soft p-5 shadow-card sm:p-7">
        <p className="text-xs font-bold text-brand">{t("Buying checklist")}</p>
        <h2 id="buying-checklist" className="mt-2 text-xl font-bold text-ink sm:text-2xl">{t("Plan the purchase in three steps")}</h2>
        <ol className="mt-5 space-y-5">
          {englishBuyingSteps.map((step, index) => <li key={step.title} className="flex items-start gap-3">
            <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">{index + 1}</span>
            <div><h3 className="font-bold leading-7 text-ink">{t(step.title)}</h3><p className="mt-1 text-sm leading-7 text-ink-body">{t(step.description)}</p></div>
          </li>)}
        </ol>
      </section>
      <section aria-labelledby="buying-questions" className="mt-8">
        <h2 id="buying-questions" className="mb-4 text-xl font-bold text-ink">{t("Common buying questions")}</h2>
        <div className="space-y-3">
          {englishFaqs.map((item) => <details key={item.id} id={item.id} className="group scroll-mt-6 rounded-card border border-stroke bg-surface px-5 py-1 shadow-card">
            <summary className="cursor-pointer py-4 text-base font-bold leading-7 text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand">{t(item.question)}</summary>
            <p className="border-t border-stroke py-4 text-[15px] leading-8 text-ink-body">{t(item.answer)}</p>
          </details>)}
        </div>
      </section>
      <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm font-bold text-brand"><Link href={`/${locale}/visit/beitou`} className="underline underline-offset-4 hover:text-brand-hover">{t("Plan a showroom visit →")}</Link><Link href={`/${locale}#contact`} className="underline underline-offset-4 hover:text-brand-hover">{t("Send your question →")}</Link></div>
      <section className="mt-10 border-t border-stroke pt-7">
        <h2 className="text-lg font-bold text-ink">{t("Explore each model")}</h2>
        <div className="mt-4 grid grid-cols-2 gap-x-6 sm:grid-cols-3">{cars.map((car) => <Link key={car.id} href={`/${locale}/cars/${car.id}`} className="flex items-center justify-between gap-2 border-b border-stroke py-4 text-sm font-medium text-ink no-underline transition-colors hover:text-brand">{car.name}<span aria-hidden="true">→</span></Link>)}</div>
        <Link href="/guides" hrefLang="zh-Hant" className="mt-7 inline-block text-sm font-medium text-ink underline underline-offset-4 hover:text-brand">{t("Read the full buying guides (Chinese) →")}</Link>
      </section>
    </div>
  </LocalizedShell>;
}
