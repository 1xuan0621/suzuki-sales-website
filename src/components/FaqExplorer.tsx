"use client";

import { useRef, useState } from "react";
import { carFaqs, featuredCarFaqs, generalFaqGroups } from "@/data/faq";
import FaqList from "./FaqList";

const groups = [
  ...generalFaqGroups,
  ...(["swift", "jimny"] as const).map((carId) => ({
    id: carId,
    title: carId === "swift" ? "Swift 重點問答" : "Jimny 重點問答",
    items: featuredCarFaqs.filter((entry) => entry.carId === carId).map((entry) => ({
      ...carFaqs[carId].find((item) => item.id === entry.faqId)!,
      links: [{ href: `/cars/${carId}#${entry.faqId}`, label: `前往 ${carId === "swift" ? "Swift" : "Jimny"} 車型頁看完整問答` }],
    })),
  })),
];

export default function FaqExplorer() {
  const filterRow = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const terms = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const filtered = groups.filter((group) => category === "all" || category === group.id).map((group) => ({
    ...group,
    items: group.items.filter((item) => {
      const text = [group.title, item.question, item.answer, ...(item.points || []), ...(item.table?.rows.flat() || [])].join(" ").toLocaleLowerCase();
      return terms.every((term) => text.includes(term));
    }),
  })).filter((group) => group.items.length > 0);
  const count = filtered.reduce((sum, group) => sum + group.items.length, 0);

  function reset() {
    setQuery("");
    setCategory("all");
    filterRow.current?.scrollTo({ left: 0 });
  }

  return <section aria-label="查找常見問題" className="mt-7">
    <div className="border-b border-stroke pb-4">
      <label htmlFor="faq-search" className="sr-only">想先了解什麼？</label>
      <div className="relative">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-ink-muted"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4 4" /></svg>
        <input id="faq-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜尋訂金、貸款、Swift、出險…" className="h-11 w-full rounded-control border border-stroke-strong bg-surface py-2 pl-10 pr-3 text-base text-ink placeholder:text-ink-muted outline-offset-2 focus:border-brand focus:outline-2 focus:outline-brand" />
      </div>
      <div ref={filterRow} role="group" aria-label="問題分類" className="mt-3 flex gap-1 overflow-x-auto pb-1 [scrollbar-width:thin] sm:flex-wrap sm:overflow-visible">
        {[{ id: "all", title: "全部問題" }, ...groups].map((group) => <button key={group.id} type="button" aria-pressed={category === group.id} onClick={() => setCategory(group.id)} className={`min-h-11 shrink-0 whitespace-nowrap rounded-control border px-3 py-2 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${category === group.id ? "border-ink bg-ink text-white" : "border-transparent bg-transparent text-ink-body hover:border-brand hover:text-brand"}`}>{group.title}</button>)}
      </div>
      <div className="mt-2 flex min-h-7 items-center justify-between gap-3 text-xs leading-6 text-ink-muted">
        <p role="status" aria-live="polite">{query.trim() ? `符合搜尋的問題：${count} 題` : `共 ${count} 題，點選問題展開答案`}</p>
        {(query || category !== "all") && <button type="button" onClick={reset} className="shrink-0 px-2 py-1 font-medium text-brand underline underline-offset-4 hover:text-brand-hover">清除篩選</button>}
      </div>
    </div>
    <div className="mt-8 space-y-8">
      {filtered.map((group) => <section key={group.id} aria-labelledby={`category-${group.id}`} className="min-w-0">
        <h2 id={`category-${group.id}`} className="mb-3 text-sm font-medium text-ink-muted">{group.title}</h2>
        <FaqList items={group.items} />
      </section>)}
      {count === 0 && <div className="rounded-card border border-dashed border-stroke-strong p-8 text-center"><h2 className="text-lg font-bold text-ink">暫時沒有符合的問題</h2><p className="mt-3 text-sm leading-7 text-ink-muted">試試「貸款」「交車」等較短的關鍵字，或清除分類後再找。其他車型問題可從下方車型入口查看。</p><button type="button" onClick={reset} className="mt-5 min-h-11 rounded-full bg-ink px-6 py-2 text-sm font-bold text-white">查看全部問題</button></div>}
    </div>
  </section>;
}
