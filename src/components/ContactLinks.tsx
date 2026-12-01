import { dealer } from "@/data/site";
import type { SiteLocale } from "@/data/locales";
import { translator } from "@/data/translations";

export function ContactIcon({ type }: { type: "line" | "phone" }) {
  return <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {type === "line" ? <><path d="M21 11c0 4.4-4 8-9 8h-1l-4 3v-4C4.1 16.7 3 14 3 11c0-4.4 4-8 9-8s9 3.6 9 8Z" /><path d="M8 10h8M8 13h5" /></> : <path d="m7 3 3 5-2 2c1.3 2.6 3.4 4.7 6 6l2-2 5 3-1 4C10.6 21 3 13.4 3 4l4-1Z" />}
  </svg>;
}

export default function ContactLinks({ carId, entry = "content", locale = "zh-TW", compact = false }: { carId?: string; entry?: string; locale?: SiteLocale; compact?: boolean }) {
  const foreign = locale !== "zh-TW";
  const t = translator(locale);
  const button = compact
    ? "inline-flex min-h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-bold no-underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#252525]"
    : "inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-3 text-sm font-bold no-underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#252525] sm:px-5 sm:text-base";
  const container = compact
    ? "grid grid-cols-2 gap-2.5"
    : "grid max-w-sm grid-cols-2 gap-3 sm:flex sm:max-w-none";
  return <div aria-label={foreign ? t("Contact the advisor") : "聯絡顧問"} data-contact-actions data-car-id={carId} data-entry={entry} className={container}>
    <a href={`https://line.me/R/ti/p/~${dealer.line}`} target="_blank" rel="noopener noreferrer" className={`${button} bg-[#087b3a] text-white hover:bg-[#066531]`}><ContactIcon type="line" />{foreign ? t("Chat on LINE") : "LINE 諮詢"}</a>
    <a href={`tel:${dealer.phone.replace(/\D/g, "")}`} className={`${button} border border-[#bbb] bg-white text-[#333] hover:bg-[#eee]`}><ContactIcon type="phone" />{foreign ? t("Call") : "電話諮詢"}</a>
  </div>;
}
