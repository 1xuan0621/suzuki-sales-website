"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { carCatalogNavigation, type SiteLocale } from "@/data/locales";
import { translator } from "@/data/translations";
import styles from "./SiteNavLinks.module.css";

export default function SiteNavLinks({ carId, locale = "zh-TW" }: { carId?: string; locale?: SiteLocale }) {
  const foreign = locale !== "zh-TW";
  const t = translator(locale);
  const prefix = foreign ? `/${locale}` : "";
  const home = prefix || "/";
  const menuLabel = { "zh-TW": "導覽選單", en: "Navigation menu", ja: "ナビゲーションメニュー", ko: "탐색 메뉴" }[locale];
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function closeOutside(event: PointerEvent) {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  const carsHref = `${prefix}/cars`;
  const visitHref = `${prefix}/visit/beitou`;
  const guidesHref = "/guides";
  const faqHref = `${prefix}/faq`;
  const contactHref = carId ? `${home}?car=${carId}#contact` : `${home}#contact`;

  const linkClass = "inline-flex min-h-11 items-center py-1 transition-colors hover:text-[#b9000e]";

  return (
    <div ref={container} className="relative shrink-0" onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }} onKeyDown={(event) => {
      if (open && event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    }}>
      <button ref={trigger} type="button" aria-label={menuLabel} aria-controls={menuId} aria-expanded={open} onClick={() => setOpen(!open)}
        className="grid size-11 place-items-center rounded-full border border-[#ddd] text-[#444] hover:border-[#b9000e] hover:text-[#b9000e] md:hidden">
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d={open ? "m6 6 12 12M18 6 6 18" : "M3 6h18M3 12h18M3 18h18"} />
        </svg>
      </button>
      <div id={menuId} className={`${styles.links} text-sm font-medium text-[#444]`} onClick={(event) => {
        if ((event.target as Element).closest("a")) setOpen(false);
      }}>
        <Link href={carsHref} className={linkClass}>
          {carCatalogNavigation[locale].label}
        </Link>
        <Link
          href={visitHref}
          aria-label={foreign ? t("Visit & test drive") : "台北到店試乘"}
          className={linkClass}
        >
          {foreign ? t("Visit & test drive") : <><span className="hidden sm:inline">台北</span>到店試乘</>}
        </Link>
        {!foreign && (
          <Link href={guidesHref} className={linkClass}>
            購車指南
          </Link>
        )}
        <Link href={faqHref} className={linkClass}>
          {foreign ? t("FAQs") : "常見 QA"}
        </Link>
        <Link data-entry="content" data-car-id={carId} href={contactHref} className={linkClass}>
          {foreign ? t("Contact") : "購車諮詢"}
        </Link>
      </div>
    </div>
  );
}
