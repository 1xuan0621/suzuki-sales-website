"use client";

import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useCompare } from "./CarCompareProvider";
import { cars as allCars, dealer } from "@/data/site";
import type { SiteLocale } from "@/data/locales";
import { useTranslate } from "./MessagesProvider";
import ContactIcon from "./ContactIcon";
import dynamic from "next/dynamic";
import { comparisonLabels } from "@/data/comparison-labels";

const CarComparisonModal = dynamic(() => import("./CarComparisonModal"));

const historyKey = "suzukiCarComparison";
function hasComparisonEntry() {
  return window.history.state?.[historyKey] === window.location.href;
}

export default function CompareBar({ locale = "zh-TW", showContactActions = true }: { locale?: SiteLocale; showContactActions?: boolean }) {
  const { selected, toggleCar, removeCar, clearAll, ready } = useCompare();
  const [showModal, setShowModal] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const selectionId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);
  const [showContact, setShowContact] = useState(false);
  const [barHeight, setBarHeight] = useState(0);
  const bar = useRef<HTMLDivElement>(null);
  const historyClosing = useRef(false);
  const pathname = usePathname();
  const hasSelection = selected.length > 0;
  const canCompare = selected.length >= 2;
  const remainingCars = allCars.filter((car) => !selected.some((item) => item.id === car.id));
  const copy = comparisonLabels[locale];
  const t = useTranslate();
  const chinese = locale === "zh-TW";

  useEffect(() => {
    if (!ready) return;
    const syncFromHistory = () => {
      historyClosing.current = false;
      if (!canCompare && hasComparisonEntry()) {
        // An unavailable/cleared shortlist must not leave a redundant Back step.
        setShowModal(false);
        historyClosing.current = true;
        window.history.back();
        return;
      }
      setShowModal(canCompare && hasComparisonEntry());
    };
    syncFromHistory();
    window.addEventListener("popstate", syncFromHistory);
    return () => window.removeEventListener("popstate", syncFromHistory);
  }, [pathname, canCompare, ready]);

  useEffect(() => {
    if (!hasSelection || selected.length >= 3) setPickerOpen(false);
  }, [hasSelection, selected.length]);

  useEffect(() => {
    const restoreFocus = wasOpen.current && !showModal;
    wasOpen.current = showModal;
    if (!restoreFocus) return;
    const frame = requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(frame);
  }, [showModal]);

  useEffect(() => {
    const element = bar.current;
    if (!element) return;
    const updateHeight = () => setBarHeight(element.getBoundingClientRect().height);
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  function openComparison() {
    if (!canCompare || historyClosing.current) return;
    if (!hasComparisonEntry()) {
      // Keep Next.js routing state so Back closes this view and Forward reopens it.
      window.history.pushState({ ...window.history.state, [historyKey]: window.location.href }, "", window.location.href);
    }
    setShowModal(true);
  }

  function closeComparison() {
    if (historyClosing.current) return;
    if (hasComparisonEntry()) {
      historyClosing.current = true;
      window.history.back();
    } else {
      setShowModal(false);
    }
  }

  function restoreSelectionFocus(carId: string) {
    requestAnimationFrame(() => {
      const catalogPath = chinese ? "/cars" : `/${locale}/cars`;
      const target = document.querySelector<HTMLElement>(`[data-compare-car="${carId}"]`)
        ?? document.querySelector<HTMLElement>("[data-compare-car]")
        ?? document.querySelector<HTMLElement>(`a[href="${catalogPath}"]`);
      target?.focus();
    });
  }

  useEffect(() => {
    if (!showContactActions) return;
    let previous = window.scrollY;
    let travel = 0;
    const onScroll = () => {
      // Clamp Safari overscroll so bouncing at the edges does not reverse direction.
      const current = Math.max(0, Math.min(window.scrollY, document.documentElement.scrollHeight - window.innerHeight));
      const delta = current - previous;
      previous = current;
      travel = Math.sign(delta) === Math.sign(travel) ? travel + delta : delta;
      const editing = document.activeElement?.matches("input, textarea, select, [contenteditable='true']");
      if (current < 80 || editing) {
        setShowContact(false);
        travel = 0;
      } else if (Math.abs(travel) >= 12) {
        setShowContact(travel > 0);
        travel = 0;
      }
    };
    const onFocus = (event: FocusEvent) => {
      if (event.target instanceof HTMLElement && event.target.matches("input, textarea, select, [contenteditable='true']")) setShowContact(false);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("focusin", onFocus);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("focusin", onFocus);
    };
  }, [showContactActions]);

  const contactVisible = showContactActions && showContact;
  const mobilePosition = contactVisible || (!showContactActions && hasSelection)
    ? "translate-y-0"
    : hasSelection ? "translate-y-[calc(57px+env(safe-area-inset-bottom))]" : "translate-y-[calc(100%+24px)]";

  return <>
    <div
      ref={bar}
      data-entry="sticky"
      inert={!hasSelection && !contactVisible}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-stroke bg-surface shadow-[0_-4px_20px_rgba(34,32,30,0.08)] transition-transform duration-400 ease-in-out motion-reduce:transition-none md:translate-y-0 ${!hasSelection ? "md:hidden" : ""} ${mobilePosition}`}
    >
      {hasSelection && <section aria-label={chinese ? "已選車款" : t("Selected models")} className={`mx-auto max-w-[1180px] px-3 py-2.5 sm:px-6 ${!showContactActions ? "pb-[max(10px,env(safe-area-inset-bottom))]" : ""}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
            <span role="status" className="mr-1 text-xs font-bold text-ink-muted">{chinese ? "比較" : t("Selected models")} {selected.length}/3</span>
            {selected.map((car) => <span key={car.id} className="inline-flex min-h-9 items-center rounded-full border border-stroke bg-surface-muted pl-3 pr-1 text-xs font-bold text-ink sm:text-sm">
              <span>{car.name}</span>
              <button type="button" onClick={() => { removeCar(car.id); if (selected.length === 1) restoreSelectionFocus(car.id); }} className="ml-0.5 grid h-7 w-7 shrink-0 cursor-pointer place-items-center rounded-full text-xs text-ink-body hover:bg-stroke" aria-label={chinese ? `移除 ${car.name}` : t("Remove {model}", { model: car.name })}>✕</button>
            </span>)}
            {selected.length === 2 && (
              <button
                type="button"
                aria-expanded={pickerOpen}
                aria-controls={selectionId}
                onClick={() => setPickerOpen((value) => !value)}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full border border-dashed border-brand/60 bg-brand-soft px-3 text-xs font-bold text-brand hover:border-brand sm:text-sm"
              >
                ＋ {copy.addThird}
              </button>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button type="button" onClick={() => { clearAll(); restoreSelectionFocus(selected[selected.length - 1].id); }} className="min-h-9 cursor-pointer px-1.5 text-xs font-bold text-ink-muted underline underline-offset-4 hover:text-brand sm:text-sm">{chinese ? "清除" : t("Clear all")}</button>
            <button ref={trigger} type="button" onClick={openComparison} disabled={!canCompare} className="min-h-10 min-w-0 cursor-pointer rounded-control bg-brand px-3.5 py-2 text-sm font-bold leading-5 text-white hover:bg-brand-hover disabled:cursor-default disabled:bg-surface-muted disabled:text-ink-muted">{canCompare ? `${copy.compare} (${selected.length})` : copy.addOne}</button>
          </div>
        </div>
        {(pickerOpen || selected.length === 1) && selected.length < 3 && (
          <div id={selectionId} className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-stroke pt-2">
            <span className="text-xs font-semibold text-ink-muted">{copy.quickAdd}</span>
            {remainingCars.map((car) => (
              <button
                key={car.id}
                type="button"
                onClick={() => toggleCar(car)}
                className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-full border border-stroke bg-surface px-2.5 py-1 text-xs font-bold text-ink hover:border-brand hover:bg-brand-soft hover:text-brand"
              >
                <span>＋ {car.name}</span>
                <span className="font-normal text-ink-muted">{chinese ? car.price : `NT$ ${Math.round(Number(car.price.replace(/[^0-9.]/g, "")) * 10000).toLocaleString("en-US")}`}</span>
              </button>
            ))}
          </div>
        )}
      </section>}
      {showContactActions && <nav aria-label="快速聯絡" aria-hidden={!showContact} inert={!showContact} className="md:hidden border-t border-stroke px-3 pt-1.5 pb-[calc(6px+env(safe-area-inset-bottom))]">
        <div className="flex gap-2">
          <a href={`https://line.me/R/ti/p/~${dealer.line}`} target="_blank" rel="noopener noreferrer" className="flex h-11 flex-1 items-center justify-center gap-2 rounded-control bg-line text-sm font-bold text-white no-underline hover:bg-line-hover"><ContactIcon type="line" />加入 LINE</a>
          <a href={`tel:${dealer.phone.replace(/\D/g, "")}`} className="flex h-11 flex-1 items-center justify-center gap-2 rounded-control bg-brand text-sm font-bold text-white no-underline hover:bg-brand-hover"><ContactIcon type="phone" />電話諮詢</a>
        </div>
      </nav>}
    </div>
    {hasSelection ? <div aria-hidden="true" style={{ height: barHeight }} /> : showContactActions && <div aria-hidden="true" className="h-[calc(60px+env(safe-area-inset-bottom))] md:hidden" />}
    {showModal && canCompare && <CarComparisonModal cars={selected} locale={locale} onClose={closeComparison} />}
  </>;
}
