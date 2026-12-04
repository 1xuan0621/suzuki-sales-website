import { dealer } from "@/data/site";
import type { SiteLocale } from "@/data/locales";
import { translator } from "@/data/translations";
import ContactIcon from "./ContactIcon";

export default function ContactLinks({ carId, entry = "content", locale = "zh-TW", compact = false }: { carId?: string; entry?: string; locale?: SiteLocale; compact?: boolean }) {
  const foreign = locale !== "zh-TW";
  const t = translator(locale);
  const button = compact
    ? "inline-flex min-h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-control px-3.5 py-2.5 text-sm font-bold no-underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
    : "inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap rounded-control px-4 py-3 text-sm font-bold no-underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink sm:px-5 sm:text-base";
  const container = compact
    ? "grid grid-cols-2 gap-2.5"
    : "grid max-w-sm grid-cols-2 gap-3 sm:flex sm:max-w-none";
  return <div aria-label={foreign ? t("Contact the advisor") : "聯絡顧問"} data-contact-actions data-car-id={carId} data-entry={entry} className={container}>
    <a href={`https://line.me/R/ti/p/~${dealer.line}`} target="_blank" rel="noopener noreferrer" className={`${button} bg-line text-white hover:bg-line-hover`}><ContactIcon type="line" />{foreign ? t("Chat on LINE") : "LINE 諮詢"}</a>
    <a href={`tel:${dealer.phone.replace(/\D/g, "")}`} className={`${button} border border-stroke-strong bg-surface text-ink hover:bg-surface-muted`}><ContactIcon type="phone" />{foreign ? t("Call") : "電話諮詢"}</a>
  </div>;
}
