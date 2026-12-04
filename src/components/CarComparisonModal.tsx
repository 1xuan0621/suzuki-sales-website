"use client";

import { useEffect, useState } from "react";
import type { Car } from "@/data/site";
import type { SiteLocale } from "@/data/locales";
import { getCarComparisonRows, type ComparisonRow } from "@/data/car-comparison";
import { comparisonLabels } from "@/data/comparison-labels";
import { useModalDialog } from "@/lib/use-modal-dialog";

const pairHistoryKey = "suzukiCarComparisonPair";

function MobileRows({ cars, rows }: { cars: Car[]; rows: ComparisonRow[] }) {
  return <div className="divide-y divide-stroke border-b border-stroke">
    {rows.map((row) => <section key={row.id} aria-label={row.label}>
      <h3 className="bg-surface-muted px-3 py-1.5 text-[13px] font-bold leading-5 text-ink-body">{row.label}</h3>
      <dl className="grid grid-cols-2 divide-x divide-stroke">
        {cars.map((car, index) => <div key={car.id} className="min-w-0 px-3 py-2.5">
          <dt className="sr-only">{car.name}</dt>
          <dd className={`space-y-1 break-words text-sm leading-[22px] ${row.price ? "font-bold text-brand" : "text-ink-body"}`}>
            {row.values[index].map((value) => <p key={value}>{value}</p>)}
          </dd>
        </div>)}
      </dl>
    </section>)}
  </div>;
}

function DesktopTable({ cars, rows, locale }: { cars: Car[]; rows: ComparisonRow[]; locale: SiteLocale }) {
  const copy = comparisonLabels[locale];
  return <table className="w-full table-fixed border-collapse text-left">
    <caption className="sr-only">{copy.title}</caption>
    <thead><tr>
      <th scope="col" className="sticky top-0 w-[18%] border-b-2 border-brand bg-surface py-3 pr-4 text-sm font-bold text-ink-muted">{copy.item}</th>
      {cars.map((car) => <th key={car.id} scope="col" className="sticky top-0 border-b-2 border-brand bg-surface px-3 py-3 text-lg font-bold text-ink">{car.name}</th>)}
    </tr></thead>
    <tbody>{rows.map((row) => <tr key={row.id}>
      <th scope="row" className="border-b border-stroke py-3 pr-4 align-top text-sm font-bold leading-6 text-ink-body">{row.label}</th>
      {cars.map((car, index) => <td key={car.id} className={`space-y-1 border-b border-stroke px-3 py-3 align-top text-[15px] leading-6 ${row.price ? "font-bold text-brand" : "text-ink-body"}`}>
        {row.values[index].map((value) => <p key={value}>{value}</p>)}
      </td>)}
    </tr>)}</tbody>
  </table>;
}

export default function CarComparisonModal({ cars, locale, onClose }: { cars: Car[]; locale: SiteLocale; onClose: () => void }) {
  const dialog = useModalDialog();
  const copy = comparisonLabels[locale];
  const [pair, setPair] = useState<[number, number]>(() => {
    if (typeof window === "undefined") return [0, 1];
    const saved: unknown = window.history.state?.[pairHistoryKey];
    if (!Array.isArray(saved) || saved.length !== 2) return [0, 1];
    const first = cars.findIndex((car) => car.id === saved[0]);
    const second = cars.findIndex((car) => car.id === saved[1]);
    return first >= 0 && second >= 0 && first !== second ? [first, second] : [0, 1];
  });
  useEffect(() => {
    // Restore the visible pair on reload/Forward without adding another Back step.
    window.history.replaceState({ ...window.history.state, [pairHistoryKey]: pair.map((index) => cars[index].id) }, "", window.location.href);
  }, [cars, pair]);
  const mobileCars = pair.map((index) => cars[index]);
  const mobileRows = getCarComparisonRows(mobileCars, locale);
  const desktopRows = getCarComparisonRows(cars, locale);
  const missing = [...desktopRows.summary, ...desktopRows.details].some((row) => row.values.some((values) => values.includes("—")));

  return <dialog ref={dialog} aria-label={copy.title}
    className="fixed inset-0 m-0 flex h-dvh max-h-none w-full max-w-none items-center justify-center border-0 bg-black/50 p-3 text-ink backdrop:bg-transparent sm:p-4"
    onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    onCancel={(event) => { event.preventDefault(); onClose(); }}>
    <div className="flex max-h-[90dvh] w-full max-w-5xl flex-col overflow-hidden rounded-card bg-surface shadow-modal">
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-stroke px-4 py-3 sm:px-6">
        <h2 className="text-xl font-extrabold text-ink">{copy.title}</h2>
        <button data-dialog-initial-focus type="button" onClick={onClose} aria-label={copy.close} className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full bg-surface-muted text-xl text-ink-body hover:bg-stroke">✕</button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-3 sm:px-6 sm:pb-5" tabIndex={0} role="region" aria-label={copy.title}>
        <div className="md:hidden">
          <div className="sticky top-0 z-10 border-b-2 border-brand bg-surface py-2">
            {cars.length > 2 && <p className="mb-1 text-[13px] leading-5 text-ink-muted">{copy.switchHint}</p>}
            <div className="grid grid-cols-2 gap-2">
              {pair.map((carIndex, column) => cars.length > 2 ? <label key={column} className="min-w-0 text-xs leading-5 text-ink-muted">
                {column === 0 ? copy.first : copy.second}
                <select value={carIndex} onChange={(event) => setPair((previous) => column === 0 ? [Number(event.target.value), previous[1]] : [previous[0], Number(event.target.value)])}
                  className="block min-h-11 w-full rounded-control border border-stroke-strong bg-surface px-2 text-sm font-bold text-ink">
                  {cars.map((car, index) => <option key={car.id} value={index} disabled={index === pair[1 - column]}>{car.name}</option>)}
                </select>
              </label> : <p key={column} className="flex min-h-11 items-center px-3 text-base font-bold leading-6 text-ink">{cars[carIndex].name}</p>)}
            </div>
          </div>
          <MobileRows cars={mobileCars} rows={mobileRows.summary} />
          {mobileRows.details.length > 0 && <details className="mt-2">
            <summary className="min-h-11 cursor-pointer py-3 text-sm font-bold text-brand">{copy.more}</summary>
            <MobileRows cars={mobileCars} rows={mobileRows.details} />
          </details>}
        </div>
        <div className="hidden md:block">
          <DesktopTable cars={cars} rows={desktopRows.summary} locale={locale} />
          {desktopRows.details.length > 0 && <details className="mt-2">
            <summary className="min-h-11 cursor-pointer py-3 text-sm font-bold text-brand">{copy.more}</summary>
            <DesktopTable cars={cars} rows={desktopRows.details} locale={locale} />
          </details>}
        </div>
        {missing && <p className="mt-3 text-xs leading-5 text-ink-muted">{copy.missingNote}</p>}
      </div>
    </div>
  </dialog>;
}
