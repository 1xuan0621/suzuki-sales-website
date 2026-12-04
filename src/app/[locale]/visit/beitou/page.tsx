import Image from "next/image";
import { translator } from "@/data/translations";
import { requireForeignLocale } from "@/lib/site-locale";
import Link from "next/link";
import ContactLinks from "@/components/ContactLinks";
import LocalizedShell from "@/components/LocalizedShell";
import ReferenceDetails from "@/components/ReferenceDetails";
import { ArticleSection } from "@/components/ContentShell";
import { showroom } from "@/data/content";
import { englishShowroomTransit } from "@/data/english";
import { localizedRoutes } from "@/data/locales";
import { cars, dealer } from "@/data/site";
import { breadcrumbSchema, pageMetadata, serializeJsonLd } from "@/data/seo";
import styles from "@/app/visit/beitou/VisitInfo.module.css";

type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props) {
  const locale = requireForeignLocale((await params).locale);
  const t = translator(locale);
  const path = `/${locale}/visit/beitou`;
  return pageMetadata(path, localizedRoutes.find((route) => route.path === path)!.title, t("Plan a SUZUKI showroom visit or test drive in Beitou, Taipei. Find the address, opening hours, parking information and how to confirm your appointment."));
}

export default async function LocalizedPage({ params }: Props) {
  const locale = requireForeignLocale((await params).locale);
  const t = translator(locale);
  return <LocalizedShell locale={locale} label={t("Visit Beitou")}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd({ "@context": "https://schema.org", ...breadcrumbSchema(`/${locale}/visit/beitou`, t("Visit Beitou")) }) }} />
    <p className="mb-2 text-xs font-bold tracking-wide text-brand">{t("Visit Beitou, Taipei")}</p>
    <h1 className="max-w-4xl text-4xl font-black leading-tight text-ink sm:text-5xl">{t("See your next SUZUKI in Beitou")}</h1>
    <p className="mt-5 max-w-3xl text-[15px] leading-8 text-ink-body">{t("Meet the advisor at the Beitou showroom for car viewing and test drives. You can also discuss your purchase by LINE from anywhere in Taiwan.")}</p>
    <div className="mt-6"><ContactLinks entry="visit" locale={locale} /></div>
    <div className={styles.cards}>
      <section>
        <div className={styles.heading}>
          <h2>{t("SUZUKI Beitou showroom")}</h2>
          <a data-entry="visit" href={showroom.mapsUrl} target="_blank" rel="noopener noreferrer" className={styles.directions}>{t("Open directions")}</a>
        </div>
        <div className={styles.details}>
          <div className={styles.rows}>
            <p lang="zh-Hant" className="font-bold text-ink">{showroom.name}</p>
            <address className="not-italic">{t("No. 337, Section 6, Chengde Road, Beitou District, Taipei City, Taiwan")}<span lang="zh-Hant" className="block text-sm">{showroom.address}</span></address>
            <p><strong>{t("Showroom phone:")}</strong> <a data-entry="visit" href={showroom.phoneHref} className="underline underline-offset-4">{showroom.phone}</a></p>
          </div>
          <div><p className="font-bold text-ink">{t("Opening hours (Taiwan time)")}</p><p>{t("Monday–Friday: 08:30–21:00")}</p><p>{t("Saturday–Sunday: 09:00–21:00")}</p></div>
        </div>
      </section>
      <section>
        <div className={styles.heading}><h2>{t("Contact your sales advisor")}</h2></div>
        <div className={styles.rows}>
          <p><strong>{t("Advisor:")}</strong> <span lang="zh-Hant">{dealer.fullName}</span></p>
          <p><strong>{t("Mobile:")}</strong> <a data-entry="visit" href={`tel:${dealer.phone.replace(/\D/g, "")}`} className="underline underline-offset-4">{dealer.phone}</a></p>
          <p><strong>{t("LINE ID:")}</strong> <a data-entry="visit" href={`https://line.me/R/ti/p/~${dealer.line}`} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{dealer.line}</a></p>
          <Link href={`/${locale}#contact`} className="font-bold text-brand underline underline-offset-4 hover:text-brand-hover">{t("Send a visit enquiry →")}</Link>
        </div>
      </section>
    </div>
    <ArticleSection title={t("Getting here and parking")}>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <figure className="overflow-hidden rounded-control border border-stroke bg-surface-muted">
          <Image src="/images/beitou-exterior-entrance.jpg" alt={t("Front entrance of the SUZUKI Beitou showroom, with the street number 337 beside the entrance")} width={1200} height={675} sizes="(min-width: 1180px) 500px, (min-width: 1024px) 45vw, 90vw" className="h-auto w-full" />
        </figure>
        <div className="space-y-4">
          <p>{t("Open directions for a route from your location by car, public transport or on foot.")}</p>
          <p>{t("Parking is free. Ask staff for a space on arrival, and mention any mobility assistance needs when booking.")}</p>
        </div>
      </div>
    </ArticleSection>
    <ArticleSection title={t("Bus and MRT connections")}>
      <p>{t(englishShowroomTransit.bus)}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {englishShowroomTransit.connections.map((connection, index) => <div key={connection.title} className="rounded-control border border-stroke bg-page p-5">
          <h3 className="mb-2 font-bold text-ink">{t(connection.title)}</h3>
          <p>{t(connection.description)}</p>
          <a href={showroom.transit.connections[index].href} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-brand underline underline-offset-4 hover:text-brand-hover">{t(connection.linkLabel)} ↗</a>
        </div>)}
      </div>
      <a data-entry="visit" href={showroom.transit.walkingUrl} target="_blank" rel="noopener noreferrer" className="inline-block rounded-control bg-brand px-5 py-2.5 font-bold text-white no-underline transition-colors hover:bg-brand-hover">{t("Walking directions from your bus stop")}</a>
    </ArticleSection>
    <ArticleSection title={t("How to arrange your visit")}>
      <ol className="list-decimal space-y-3 pl-5">
        <li>{t("Send your preferred model, date and number of visitors.")}</li>
        <li>{t("Agree the available vehicle, time and documents to bring with the advisor before travelling.")}</li>
        <li>{t("Try the seats and luggage space, take the arranged test drive, then discuss your preferred version and quotation.")}</li>
      </ol>
    </ArticleSection>
    <ArticleSection title={t("Explore the models before visiting")}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{cars.map((car) => <Link key={car.id} href={`/${locale}/cars/${car.id}`} className="rounded-control border border-stroke px-4 py-3 font-bold text-brand no-underline transition-colors hover:border-brand-stroke hover:bg-brand-soft">{t("SUZUKI")}{" "}{car.name} →</Link>)}</div>
      <Link href={`/${locale}/faq`} className="inline-block text-brand underline underline-offset-4 hover:text-brand-hover">{t("Questions about purchasing and delivery →")}</Link>
    </ArticleSection>
    <ReferenceDetails label={t("Reference materials")} className="mt-6">
      <a href={showroom.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{t("Official Taiwan Suzuki showroom information (Chinese)")}</a>
    </ReferenceDetails>
  </LocalizedShell>;
}
