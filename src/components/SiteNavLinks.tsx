"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { carCatalogNavigation, type SiteLocale } from "@/data/locales";
import { useTranslate } from "./MessagesProvider";
import styles from "./SiteNavLinks.module.css";

export default function SiteNavLinks({ carId, locale = "zh-TW" }: { carId?: string; locale?: SiteLocale }) {
  const pathname = usePathname() || "/";
  const foreign = locale !== "zh-TW";
  const t = useTranslate();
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

  const isCarsExact = pathname === carsHref;
  const isCarsActive = isCarsExact || pathname.startsWith(`${carsHref}/`);
  const isVisitActive = pathname === visitHref;
  const isGuidesExact = pathname === guidesHref;
  const isGuidesActive = !foreign && (isGuidesExact || pathname.startsWith(`${guidesHref}/`));
  const isFaqActive = pathname === faqHref;

  const linkClass = (active: boolean) =>
    `inline-flex min-h-11 items-center py-1 transition-colors hover:text-[#b9000e] ${
      active
        ? "font-bold text-[#b9000e] underline decoration-[#b9000e] decoration-2 underline-offset-8"
        : ""
    }`;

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
        <Link href={carsHref} aria-current={isCarsExact ? "page" : isCarsActive ? "true" : undefined} className={linkClass(isCarsActive)}>
          {carCatalogNavigation[locale].label}
        </Link>
        <Link
          href={visitHref}
          aria-label={foreign ? t("Visit & test drive") : "台北到店試乘"}
          aria-current={isVisitActive ? "page" : undefined}
          className={linkClass(isVisitActive)}
        >
          {foreign ? t("Visit & test drive") : <><span className="hidden sm:inline">台北</span>到店試乘</>}
        </Link>
        {!foreign && (
          <Link href={guidesHref} aria-current={isGuidesExact ? "page" : isGuidesActive ? "true" : undefined} className={linkClass(isGuidesActive)}>
            購車指南
          </Link>
        )}
        <Link href={faqHref} aria-current={isFaqActive ? "page" : undefined} className={linkClass(isFaqActive)}>
          {foreign ? t("FAQs") : "常見 QA"}
        </Link>
        <Link data-entry="content" data-car-id={carId} href={contactHref} className={linkClass(false)}>
          {foreign ? t("Contact") : "購車諮詢"}
        </Link>
      </div>
    </div>
  );
}
