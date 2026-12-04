import Image from "next/image";
import Link from "next/link";
import { homeCars } from "@/data/site";
import { carVersions } from "@/data/content";
import { showroomLinks } from "@/data/car-catalog";
import { englishCars } from "@/data/english";
import type { SiteLocale } from "@/data/locales";
import { translator } from "@/data/translations";
import { getCarPreviewSpecifications } from "@/data/specifications";
import CarCompareButton from "./CarCompareButton";
import CarPreview from "./CarPreview";
import { carPosters } from "./car3d/posters";
import styles from "./CarCards.module.css";
import "./car-shapes.css";

export default function CarCards({ compact = false, locale = "zh-TW" }: { compact?: boolean; locale?: SiteLocale }) {
  const chinese = locale === "zh-TW";
  if (compact && chinese) {
    return <div className="grid gap-2.5 min-[360px]:grid-cols-2 sm:gap-4 lg:grid-cols-3">
      {homeCars.map((car) => <CarPreview key={car.id} car={car} specifications={getCarPreviewSpecifications(car.id)} className="group grid min-w-0 cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-x-1.5 rounded-[18px] border border-[#e7e7e7] bg-white px-2.5 pt-1.5 pb-3.5 text-center shadow-[0_12px_30px_rgba(20,20,20,0.08)] transition-shadow hover:shadow-[0_18px_36px_rgba(20,20,20,0.12)] min-[360px]:flex min-[360px]:flex-col sm:px-4 sm:pt-2 sm:pb-4">
        <div aria-hidden="true" className="flex h-24 w-full items-center justify-center sm:h-32">
          <div className="flex h-32 w-56 shrink-0 scale-[0.58] items-center justify-center sm:scale-100">
            <div className={`car-shape ${car.id} shrink-0`} />
          </div>
        </div>
        <div className="min-w-0 min-[360px]:mt-2">
          <div className="flex items-baseline justify-center gap-1 whitespace-nowrap min-[420px]:gap-2 sm:gap-3">
            <h3 className="text-sm font-bold leading-6 text-[#202020] min-[384px]:text-base min-[420px]:text-lg sm:text-[26px] sm:leading-8">{car.cardName}</h3>
            <p className="text-xs font-extrabold text-[#b9000e] min-[384px]:text-[13px] min-[420px]:text-sm sm:text-lg">{car.price}</p>
          </div>
          <p className="mt-0.5 text-xs font-bold leading-5 text-[#666] sm:text-[13px]">{car.subtitle}</p>
          <p className="mt-0.5 text-balance text-xs leading-5 text-[#555] sm:text-sm sm:leading-6">{car.description}</p>
        </div>
      </CarPreview>)}
    </div>;
  }
  const prefix = chinese ? "" : `/${locale}`;
  const t = translator(locale);
  if (compact) {
    return <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
      {homeCars.map(car => <article key={car.id} data-car-id={car.id} className="flex min-w-0 flex-col rounded-2xl border border-[#ddd] bg-white">
        <Link href={`${prefix}/cars/${car.id}`} aria-label={t("Explore {model}", { model: car.cardName })} className="group flex flex-1 flex-col overflow-hidden rounded-2xl text-left text-[#252525] no-underline hover:bg-[#fff8f6]">
          <Image src={`/images/${car.id}.jpg`} alt={`SUZUKI ${car.cardName}`} width={800} height={450} sizes="(min-width: 1180px) 348px, (min-width: 1024px) 30vw, 48vw" className="aspect-[16/10] w-full object-cover" />
          <div className="flex min-w-0 flex-1 flex-col p-3 sm:p-4">
            <h3 className="text-lg font-bold leading-6 sm:text-2xl sm:leading-8">{car.cardName}</h3>
            <p className="mt-1 text-[13px] leading-6 text-[#555]">{t(englishCars[car.id].subtitle)}</p>
            <div className="mt-auto flex items-end justify-between gap-2 pt-3 text-[#a9000d]">
              <p><strong className="text-base font-extrabold sm:text-lg">NT$ {Math.min(...carVersions(car.id).map(v => v.priceTwd)).toLocaleString("en-US")}</strong>
                <span className="block text-xs leading-5 text-[#555]">{t("Suggested price from")}</span></p>
              <span aria-hidden="true" className="text-xl">→</span>
            </div>
          </div>
        </Link>
      </article>)}
    </div>;
  }

  return <div className={styles.catalog}>
    {homeCars.map((car, index) => <article key={car.id} id={car.id} data-car-id={car.id} className={styles.card}>
      <Image src={carPosters[car.id]} alt={`SUZUKI ${car.cardName}`} width={960} height={540}
        loading={index === 0 ? "eager" : "lazy"}
        sizes="(min-width: 1180px) 354px, (min-width: 1024px) 31vw, (min-width: 360px) 46vw, 90vw" className={styles.photo} />
      <div className={styles.footer}>
        <div>
          <h2 className={styles.name}><Link href={`${prefix}/cars/${car.id}`} aria-label={chinese ? `查看 ${car.cardName} 完整介紹` : t("Explore {model}", { model: car.cardName })}>{car.cardName}</Link></h2>
          <p className={styles.price}><span className="sr-only">{chinese ? "建議售價 " : t("Suggested price from") + " "}</span>
            {chinese ? car.price : `NT$ ${Math.min(...carVersions(car.id).map(v => v.priceTwd)).toLocaleString("en-US")}`}
          </p>
        </div>
        <div className={styles.actions}>
          <Link className={styles.showroom} href={`${prefix}/cars/${car.id}#${car.id}-3d`} prefetch={false}
            aria-label={showroomLinks[locale].model(car.cardName)}>{showroomLinks[locale].short}</Link>
          <CarCompareButton car={car} labelName={car.cardName} locale={locale} compact />
        </div>
      </div>
    </article>)}
  </div>;
}
