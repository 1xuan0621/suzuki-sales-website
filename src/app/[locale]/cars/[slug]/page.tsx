import Image from "next/image";
import { translator } from "@/data/translations";
import { requireForeignLocale } from "@/lib/site-locale";
import Link from "next/link";
import { notFound } from "next/navigation";
import ContactLinks from "@/components/ContactLinks";
import LocalizedShell from "@/components/LocalizedShell";
import ReferenceDetails from "@/components/ReferenceDetails";
import { ArticleSection } from "@/components/ContentShell";
import { carPages, carVersions } from "@/data/content";
import { englishCars, englishCarDetails } from "@/data/english";
import { getCarSpecificationMessages } from "@/data/specifications";
import { carCatalogNavigation, localizedRoutes } from "@/data/locales";
import { cars, eVitaraPriceSource, getCar } from "@/data/site";
import { carSchema, pageMetadata, serializeJsonLd } from "@/data/seo";
import CarCompareButton from "@/components/CarCompareButton";
import Car3DViewer from "@/components/jimny3d/JimnyViewer";
import { getShowroomLabels } from "@/data/showroom-labels";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() { return cars.map((car) => ({ slug: car.id })); }

export async function generateMetadata({ params }: Props) {
  const { locale: requestedLocale, slug } = await params;
  const locale = requireForeignLocale(requestedLocale);
  const t = translator(locale);
  const car = getCar(slug);
  if (!car) notFound();
  const path = `/${locale}/cars/${car.id}`;
  return pageMetadata(path, localizedRoutes.find((route) => route.path === path)!.title, t(englishCars[car.id].description), `/images/${car.id}.jpg`);
}

export default async function LocalizedCarPage({ params }: Props) {
  const { locale: requestedLocale, slug } = await params;
  const locale = requireForeignLocale(requestedLocale);
  const t = translator(locale);
  const car = getCar(slug);
  if (!car) notFound();
  const content = englishCars[car.id];
  const detail = englishCarDetails[car.id];
  const sourceContent = carPages[car.id];
  const versions = carVersions(car.id);
  const images = car.detail.images || [car.id];

  return <LocalizedShell locale={locale} label={`SUZUKI ${car.name}`} carId={car.id}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(carSchema(car, locale)) }} />
    <div data-car-id={car.id} data-entry="car-page" className="grid items-start gap-x-8 gap-y-6 lg:grid-cols-2">
      <div className="min-w-0">
        <p className="mb-2 text-xs font-bold tracking-wide text-brand">{t("{type} · Taiwan model", { type: t(content.subtitle) })}</p>
        <h1 className="text-4xl font-black leading-tight tracking-tight text-ink sm:text-5xl">
          {t("SUZUKI")} {car.name}
        </h1>
        <p className="mt-5 text-[15px] leading-8 text-ink-body">{t(detail.introduction)}</p>
        <div id="pricing" className="mb-5 mt-6 scroll-mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <div>
            <p className="text-sm leading-7 text-ink-muted">{t("Recommended starting price")}<strong className="block text-3xl font-black text-brand">{t("NT$")}{" "}{versions[0].priceTwd.toLocaleString("en-US")}</strong></p>
            {versions.length > 1 && <p className="mt-1 text-xs leading-5 text-ink-muted">
              {versions.map((version) => `${version.name} ${t("NT$")} ${version.priceTwd.toLocaleString("en-US")}`).join(" · ")}
            </p>}
          </div>
          <div className="w-fit max-w-full"><CarCompareButton car={car} locale={locale} /></div>
        </div>
        <ContactLinks carId={car.id} entry="car-page" locale={locale} />
        <Link data-entry="car-page" data-car-id={car.id} href={`/${locale}?car=${car.id}#contact`} className="mt-4 inline-block text-sm font-bold text-brand underline underline-offset-4 hover:text-brand-hover">{t("Send a {model} enquiry →", { model: car.name })}</Link>
      </div>
      <div className="grid grid-cols-2 gap-3" aria-label={t("{model} photos", { model: car.name })}>
        {images.slice(0, 3).map((name, index) => <div key={name} className={`relative overflow-hidden rounded-card border border-stroke bg-surface shadow-card ${index === 0 ? "col-span-2 aspect-[4/3]" : "aspect-[4/3]"}`}>
          <Image src={`/images/${name}.jpg`} alt={t(index === 2 ? "SUZUKI {model} interior" : index === 1 ? "SUZUKI {model} exterior detail" : "SUZUKI {model} exterior", { model: car.name })} fill sizes={index === 0 ? "(min-width: 1024px) 500px, 90vw" : "(min-width: 1024px) 250px, 43vw"} loading={index === 0 ? "eager" : undefined} fetchPriority={index === 0 ? "high" : undefined} className="object-contain" />
        </div>)}
      </div>
    </div>

    {!!car.detail.colors?.length && <Car3DViewer key={`${locale}/${car.id}`} carId={car.id}
      carName={car.name} colors={car.detail.colors} sourceUrl={car.detail.sourceUrl}
      labels={getShowroomLabels(locale, car.id)} />}

    <ArticleSection id="specifications" title={t("Key specifications")}>
      <ul className="list-disc space-y-2 pl-5">{getCarSpecificationMessages(car.id).map(({ template, values }) => <li key={template}>{t(template, values)}</li>)}</ul>
    </ArticleSection>

    <ArticleSection title={t("Does it fit your everyday needs?")}>
      <ul className="list-disc space-y-3 pl-5">{content.considerations.map((item) => <li key={item}>{t(item)}</li>)}</ul>
    </ArticleSection>

    <ArticleSection id="test-drive" title={t("Plan a test drive in Beitou, Taipei")}>
      <ul className="list-disc space-y-3 pl-5">{detail.testDrive.map((item) => <li key={item}>{t(item)}</li>)}</ul>
      <Link href={`/${locale}/visit/beitou`} className="inline-block font-bold text-brand underline underline-offset-4 hover:text-brand-hover">{t("Showroom address, parking and booking →")}</Link>
    </ArticleSection>

    <ReferenceDetails label={t("Reference materials")} className="mt-6">
      <ul className="space-y-2 text-brand">
        <li><a href={car.detail.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-brand-hover">{t("Official model information (Chinese)")}</a></li>
        <li><a href={car.detail.specUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-brand-hover">{t("Official specification PDF (Chinese)")}</a></li>
        {car.id === "e-vitara" && <li><a href={eVitaraPriceSource} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-brand-hover">{t("Official eVitara launch prices (Chinese)")}</a></li>}
      </ul>
    </ReferenceDetails>

    <ArticleSection title={t("Continue exploring")}>
      <ul className="space-y-3 text-brand">
        {sourceContent.relatedCars.map((id) => <li key={id}><Link href={`/${locale}/cars/${id}`} className="underline underline-offset-4 hover:text-brand-hover">{t("Explore SUZUKI {model} →", { model: getCar(id)!.name })}</Link></li>)}
        <li><Link href={`/${locale}/faq`} className="underline underline-offset-4 hover:text-brand-hover">{t("Buying, quotations and delivery: common questions →")}</Link></li>
      </ul>
    </ArticleSection>
    <nav aria-label={carCatalogNavigation[locale].label} className="mt-8 border-t border-stroke pt-5">
      <Link href={`/${locale}/cars#${car.id}`} className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-brand underline underline-offset-4 hover:text-brand-hover"><span aria-hidden="true">←</span>{carCatalogNavigation[locale].backLabel}</Link>
    </nav>
  </LocalizedShell>;
}
