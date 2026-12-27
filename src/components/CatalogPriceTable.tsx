"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { DEFAULT_LOAN } from "@/data/constants";
import type { catalogPrices } from "@/data/catalog-prices";

const amount = new Intl.NumberFormat("zh-TW");
const cell = "px-1.5 py-2 first:pl-3 last:pr-3 sm:px-3 sm:first:pl-5 sm:last:pr-5";
const secondary = "mt-0.5 block text-xs font-normal text-ink-muted min-[320px]:whitespace-nowrap md:hidden";

export default function CatalogPriceTable({ rows, children }: { rows: typeof catalogPrices; children: ReactNode }) {
  const [budget, setBudget] = useState(0);
  const visible = rows.filter(row => !budget || row.priceTwd <= budget * 10000);
  const { ratio, months, annualRate, fee, balloon } = DEFAULT_LOAN;
  return (
    <section id="prices" aria-labelledby="price-title" className="mt-6 scroll-mt-3 rounded-card border border-stroke bg-surface shadow-card">
      <div className="px-3 pt-3 pb-2 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <h2 id="price-title" className="text-base font-extrabold sm:text-xl">鈴木汽車價格表</h2>
          <label className="flex items-center gap-2 text-sm font-bold">
            <span className="sr-only sm:not-sr-only">車價預算</span>
            <select className="min-h-10 cursor-pointer rounded-control border border-stroke-strong bg-surface px-2 text-base"
              value={budget} onChange={event => setBudget(Number(event.target.value))}>
              <option value="0">不限預算</option>
              {[60, 80, 90, 100, 110, 120].map(limit =>
                <option key={limit} value={limit}>{limit} 萬內</option>)}
            </select>
          </label>
        </div>
        <p className="mt-1 text-xs leading-5 text-ink-muted sm:text-sm">
          <span role="status" className="font-bold text-ink-body">{visible.length} 個版本</span>
          <span aria-hidden="true"> · </span>
          頭期 {100 - ratio}%、{months} 期、年利率 {annualRate}%。
          <span className="inline-block">手續費 {fee} 元、尾款 {balloon} 元。</span>
        </p>
      </div>
      <table aria-labelledby="price-title" className="w-full text-right text-sm tabular-nums">
        <thead className="border-y border-stroke bg-surface-muted text-xs text-ink-body sm:text-sm">
          <tr>
            <th scope="col" className={`${cell} text-left`}>車款／版本</th>
            <th scope="col" className={cell}>建議售價</th>
            <th scope="col" className={`${cell} hidden md:table-cell`}>油耗／電耗</th>
            <th scope="col" className={`${cell} hidden md:table-cell`}>每年稅費</th>
            <th scope="col" className={cell}>預估月付</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stroke">
          {visible.map(row => {
            const tax = `${amount.format(row.annualTax)} 元`;
            return (
              <tr key={`${row.id}-${row.version}`} className="hover:bg-brand-soft">
                <th scope="row" className={`${cell} text-left`}>
                  <Link prefetch={false} href={`/cars/${row.id}`} className="inline-block py-0.5 font-extrabold underline decoration-stroke-strong underline-offset-4 hover:text-brand sm:text-base">
                    {row.name}{row.version && <span className="inline-block pl-1 text-xs font-bold">{row.version}</span>}
                  </Link>
                  <span className={secondary}>{row.efficiency}</span>
                </th>
                <td className={`${cell} font-extrabold text-brand sm:text-base`}>
                  {row.priceTwd / 10000} 萬
                  <span className={secondary}>年稅費 {tax}</span>
                </td>
                <td className={`${cell} hidden text-ink-body md:table-cell`}>{row.efficiency}</td>
                <td className={`${cell} hidden text-ink-body md:table-cell`}>{tax}</td>
                <td className={`${cell} min-[320px]:whitespace-nowrap`}>
                  <Link href={`/tools/car-loan-calculator?price=${row.priceTwd}`} prefetch={false}
                    className="inline-block font-bold hover:text-brand md:py-1">
                    <span className="sr-only">{row.name} {row.version} 預估月付</span>{amount.format(row.monthly)} 元
                    <span className="mt-0.5 block text-xs font-bold text-brand md:ml-3 md:inline">試算 →</span>
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {children}
    </section>
  );
}
