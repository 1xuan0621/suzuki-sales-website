import { Suspense } from "react";
import { translator } from "@/data/translations";
import { requireForeignLocale } from "@/lib/site-locale";
import Image from "next/image";
import Link from "next/link";
import LocalizedShell from "@/components/LocalizedShell";
import CarCards from "@/components/CarCards";
import { carCatalogContent } from "@/data/car-catalog";
import LocalizedConsultation from "@/components/LocalizedConsultation";
import ConsultationPrefill from "@/components/ConsultationPrefill";
import ContactIcon from "@/components/ContactIcon";
import { homeCars, dealer } from "@/data/site";
import { englishFaqs } from "@/data/english";
import { pageMetadata, serializeJsonLd } from "@/data/seo";
import { siteUrl } from "@/data/content";
import { localizedRoutes } from "@/data/locales";

type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props) {
  const locale = requireForeignLocale((await params).locale);
  const t = translator(locale);
  const path = `/${locale}`;
  return pageMetadata(path, localizedRoutes.find((route) => route.path === path)!.title, t("Explore Suzuki models and Taiwan prices. Contact advisor {advisor} for buying advice, quotes and a confirmed showroom or test-drive appointment in Beitou, Taipei.", { advisor: dealer.fullName }));
}

export default async function LocalizedPage({ params }: Props) {
  const locale = requireForeignLocale((await params).locale);
  const t = translator(locale);
  const contactCard = "flex min-w-0 items-center gap-3 rounded-card border border-stroke border-l-5 bg-surface p-4 shadow-card";
  const contactAction = "mt-2 inline-flex min-h-10 items-center justify-center whitespace-nowrap rounded-control border px-3 py-2 text-sm font-bold no-underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-4";
  return <LocalizedShell locale={locale} hero={
    <section data-entry="hero" className="relative overflow-hidden px-11 pb-[50px] pt-[34px] text-white lg:py-8 max-sm:px-[22px] max-sm:pb-6 max-sm:pt-5" style={{ background: "var(--hero-gradient)" }}>
      <div aria-hidden="true" className="pointer-events-none absolute bottom-12 -left-[120px] h-[110px] w-[420px] skew-x-[-24deg] bg-white/[0.05] max-sm:hidden" />
      <div aria-hidden="true" className="pointer-events-none absolute top-[88px] -right-[100px] h-[160px] w-[360px] skew-x-[-24deg] bg-white/[0.05] max-sm:hidden" />
      <div className="relative z-10 flex items-center gap-10 lg:gap-7 xl:gap-9 max-md:flex-col max-md:gap-6 max-md:text-center max-sm:grid max-sm:grid-cols-[84px_minmax(0,1fr)] max-sm:gap-x-4 max-sm:gap-y-4 max-sm:text-left">
        <Image src="/images/avatar.jpg" alt={dealer.fullName} width={180} height={180} priority className="h-[140px] w-[140px] shrink-0 rounded-full border-4 border-white/70 object-cover object-top shadow-[0_8px_24px_rgba(0,0,0,0.18)] lg:h-[132px] lg:w-[132px] max-sm:h-[84px] max-sm:w-[84px]" />
        <div className="min-w-0 flex-1 max-sm:contents lg:grid lg:grid-cols-[auto_minmax(0,1fr)] lg:grid-rows-[auto_1fr_auto] lg:gap-x-7 xl:gap-x-8 lg:gap-y-2">
          <div className="lg:col-start-1 lg:row-start-1 lg:row-span-2 lg:self-start">
            <p className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.15em] text-white lg:h-9 max-md:justify-center max-sm:h-auto max-sm:justify-start">
              <img src="/suzuki-logo.svg" alt="" aria-hidden="true" width={496} height={332} className="h-[28px] w-auto shrink-0 brightness-0 invert max-sm:h-[22px]" />
              <span>{t("SUZUKI · TAIPEI, TAIWAN")}</span>
            </p>
            <h1 className="mt-3 whitespace-nowrap text-[clamp(22px,3.8vw,44px)] font-black leading-tight tracking-tight lg:mt-2 lg:text-[30px] xl:text-[36px] max-sm:mt-1.5 max-sm:whitespace-normal">{t("Your Suzuki in Taiwan.")}</h1>
            <p className="mt-[16px] inline-block border-b-2 border-white/80 pb-2.5 text-base font-bold sm:text-lg lg:mt-2 lg:border-b-0 lg:pb-0 lg:text-[16px] max-sm:hidden">{t("Your car advisor,")}{" "}<span lang="zh-TW">{dealer.fullName}</span></p>
          </div>
          <div className="max-sm:contents lg:col-start-2 lg:row-start-2 lg:row-span-2 lg:self-end lg:border-l lg:border-white/30 lg:pl-7 xl:pl-8">
            <p className="mt-3 max-w-[650px] text-[15px] font-medium leading-7 text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.14)] lg:mt-0 lg:max-w-none lg:text-pretty lg:leading-[1.7] max-md:mx-auto max-sm:col-span-2 max-sm:mt-0">{t("I'm")}{" "}<span lang="zh-TW">{dealer.name}</span>{t(", a car sales advisor since 2018. I worked at Mazda before joining Suzuki in 2025.")}</p>
            <p className="mt-2 max-w-[650px] text-[15px] font-medium leading-7 text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.14)] lg:mt-1.5 lg:max-w-none lg:text-pretty lg:text-[14.5px] lg:leading-[1.7] max-md:mx-auto max-sm:hidden">{t("Based in Taipei, serving buyers across Taiwan. Visits and test drives in Beitou are by appointment; delivery is arranged individually.")}</p>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 lg:contents max-md:justify-center max-sm:col-span-2 max-sm:mt-0 max-sm:justify-between">
            <a href="#cars" className="inline-flex min-h-11 items-center gap-2 rounded-control bg-surface px-5 py-2.5 text-sm font-bold text-brand no-underline shadow-card transition-colors hover:bg-brand-soft lg:col-start-1 lg:row-start-3 lg:mt-2 lg:self-end lg:justify-self-start">{t("Explore the models ↓")}</a>
            <div className="flex items-center gap-2 lg:col-start-2 lg:row-start-1 lg:self-start lg:justify-self-end">
              <a
                href="https://www.facebook.com/profile.php?id=100092443294776&locale=zh_TW"
                target="_blank"
                rel="noopener noreferrer"
                className="grid h-11 w-11 place-items-center rounded-full bg-[#145DBF] text-[17px] font-bold text-white no-underline transition-colors hover:bg-[#0F4C9B] lg:h-9 lg:w-9 lg:text-[15px]"
                aria-label="Facebook"
              >
                f
              </a>
              <a
                href="https://www.threads.net/@lian____06"
                target="_blank"
                rel="noopener noreferrer"
                className="grid h-11 w-11 place-items-center rounded-full bg-[#000] text-[17px] font-bold text-white no-underline transition-colors hover:bg-[#222] lg:h-9 lg:w-9 lg:text-[15px]"
                aria-label="Threads"
              >
                @
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  }>
    <Suspense fallback={null}><ConsultationPrefill /></Suspense>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd({ "@context": "https://schema.org", "@type": "ItemList", name: t("Suzuki models in Taiwan"), itemListElement: homeCars.map((car, index) => ({ "@type": "ListItem", position: index + 1, name: `SUZUKI ${car.name}`, url: `${siteUrl}/${locale}/cars/${car.id}` })) }) }} />
    <section data-entry="hero" aria-label={t("Contact and appointments")} className="grid grid-cols-1 gap-[14px] sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
      <article className={`${contactCard} border-l-brand`}>
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand text-white"><ContactIcon type="phone" /></div>
        <div className="min-w-0 flex-1">
          <h2 className="my-1 whitespace-nowrap text-[22px] font-semibold leading-7 text-brand">{dealer.phone}</h2>
          <a href={`tel:${dealer.phone.replace(/\D/g, "")}`} className={`${contactAction} border-brand text-brand hover:bg-brand hover:text-white`}>{t("Call now")}</a>
        </div>
      </article>
      <article className={`${contactCard} border-l-line-badge`}>
        <div aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-line-badge text-[11px] font-extrabold text-white">{t("LINE")}</div>
        <div className="min-w-0 flex-1">
          <h2 className="my-1 whitespace-nowrap text-[22px] font-semibold leading-7 text-line">{dealer.line}</h2>
          <a href={`https://line.me/R/ti/p/~${dealer.line}`} target="_blank" rel="noopener noreferrer" className={`${contactAction} border-line text-line hover:bg-line hover:text-white`}>{t("Add on LINE")}</a>
        </div>
      </article>
      <article className={`${contactCard} border-l-brand sm:col-span-2 lg:col-span-1`}>
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand text-white"><ContactIcon type="location" /></div>
        <div className="min-w-0 flex-1">
          <h2 className="my-1 text-lg font-semibold leading-7 text-brand">{t("Beitou showroom")}</h2>
          <div className="flex flex-wrap items-center gap-x-3">
            <Link href={`/${locale}/visit/beitou`} className={`${contactAction} border-brand text-brand hover:bg-brand hover:text-white`}>{t("Plan a visit")}</Link>
            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(dealer.location.replace(/｜.*/, ""))}`} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-10 items-center text-sm font-bold text-brand underline underline-offset-4 hover:text-brand-hover">{t("Map ↗")}</a>
          </div>
        </div>
      </article>
    </section>
    <section id="cars" className="mt-5 scroll-mt-6 border-t border-stroke pt-[34px] sm:mt-[34px]" aria-labelledby="models-heading">
      <p className="text-xs font-bold uppercase tracking-widest text-brand">{t("THE TAIWAN LINEUP")}</p>
      <h2 id="models-heading" className="mt-2 text-[23px] font-bold leading-tight text-ink sm:text-[28px]">{t("Find your Suzuki")}</h2>
      <Link href={`/${locale}/cars`} className="mb-4 mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-brand underline underline-offset-4 hover:text-brand-hover">{carCatalogContent[locale].browse} <span aria-hidden="true">→</span></Link>
      <CarCards compact locale={locale} />
    </section>
    <section className="mt-10 rounded-card border border-brand-stroke bg-brand-soft p-6 shadow-card sm:p-8" aria-labelledby="visit-heading">
      <p className="text-xs font-bold uppercase tracking-widest text-brand">{t("FROM SHORTLIST TO SHOWROOM")}</p>
      <h2 id="visit-heading" className="mt-2 text-2xl font-bold text-ink">{t("Plan your visit to Beitou")}</h2>
      <ol className="mt-5 grid list-inside list-decimal gap-5 text-sm leading-7 text-ink-body sm:grid-cols-3">
        <li><strong className="text-ink">{t("Share your plans.")}</strong><p>{t("Tell me the models you are considering, your preferred date and who will come with you.")}</p></li>
        <li><strong className="text-ink">{t("Wait for confirmation.")}</strong><p>{t("We’ll confirm the available car, appointment time and any test-drive requirements.")}</p></li>
        <li><strong className="text-ink">{t("Try what matters.")}</strong><p>{t("Check seating, luggage space and everyday use, then discuss a detailed quote.")}</p></li>
      </ol>
      <Link href={`/${locale}/visit/beitou`} className="mt-5 inline-block py-2 text-sm font-bold text-brand underline underline-offset-4 hover:text-brand-hover">{t("Address, hours & visit information →")}</Link>
    </section>
    <LocalizedConsultation />
    <section id="faq" aria-labelledby="questions-heading" className="mt-10 scroll-mt-6">
      <h2 id="questions-heading" className="text-2xl font-bold text-ink">{t("Before you get in touch")}</h2>
      <div className="mt-5 space-y-3">{englishFaqs.slice(0, 3).map((faq) => <details key={faq.id} className="rounded-card border border-stroke bg-surface p-5 shadow-card"><summary className="cursor-pointer font-bold leading-7 text-ink">{t(faq.question)}</summary><p className="mt-3 text-sm leading-7 text-ink-body">{t(faq.answer)}</p></details>)}</div>
      <Link href={`/${locale}/faq`} className="mt-5 inline-block py-2 text-sm font-bold text-brand underline underline-offset-4 hover:text-brand-hover">{t("More buying & booking questions →")}</Link>
    </section>
  </LocalizedShell>;
}
