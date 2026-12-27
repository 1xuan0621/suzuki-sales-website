"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type { FaqItem } from "@/data/faq";
import SourceLinks from "./SourceLinks";
import ReferenceDetails from "./ReferenceDetails";

export default function FaqList({ items, defaultOpenId }: { items: FaqItem[]; defaultOpenId?: string }) {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // A link from a guide or another car should reveal its answer, including on
    // initial load after a legacy URL redirect. Keep the native details controls.
    const revealAnswer = (hash: string) => {
      const target = document.getElementById(hash.slice(1));
      if (target instanceof HTMLDetailsElement && container.current?.contains(target)) {
        target.open = true;
        target.scrollIntoView({ block: "start" });
      }
    };
    const onHashChange = () => revealAnswer(window.location.hash);
    // Next Link uses pushState, and repeated links to the same hash do not emit
    // hashchange. Reveal this list's answer before either kind of navigation.
    const onAnchorClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(anchor instanceof HTMLAnchorElement) || (anchor.target && anchor.target !== "_self") || anchor.hasAttribute("download")) return;
      const destination = new URL(anchor.href);
      if (destination.origin === window.location.origin && destination.pathname === window.location.pathname && destination.search === window.location.search) {
        revealAnswer(destination.hash);
      }
    };
    onHashChange();
    window.addEventListener("hashchange", onHashChange);
    document.addEventListener("click", onAnchorClick, true);
    return () => {
      window.removeEventListener("hashchange", onHashChange);
      document.removeEventListener("click", onAnchorClick, true);
    };
  }, [items]);

  return <div ref={container} className="space-y-3">
    {items.map((item) => <details key={item.id} id={item.id} open={item.id === defaultOpenId || undefined} className="group scroll-mt-6 overflow-hidden rounded-card border border-stroke bg-surface shadow-card open:border-stroke-strong">
      <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-5 px-5 py-5 text-lg font-bold leading-8 text-ink -outline-offset-4 transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-brand sm:px-6 sm:text-xl [&::-webkit-details-marker]:hidden">
        <span>{item.question}</span>
        <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center text-2xl font-normal text-ink-muted group-open:rotate-45">+</span>
      </summary>
      <div className="space-y-4 border-t border-stroke bg-page px-5 py-5 text-[15px] leading-8 text-ink-body sm:px-6">
        <p>{item.answer}</p>
        {item.table && <div className="overflow-hidden rounded-control border border-stroke bg-surface">
          <table className="w-full text-left text-sm leading-6 max-sm:block sm:leading-7">
            <caption className="border-b border-stroke bg-page px-3 py-3 text-left font-medium text-ink-body max-sm:block sm:px-4">{item.table.caption}</caption>
            <thead className="bg-surface-muted max-sm:sr-only">
              <tr>{item.table.columns.map(column => <th key={column} scope="col" className="p-4 align-top text-ink">{column}</th>)}</tr>
            </thead>
            <tbody className="max-sm:block">
              {item.table.rows.map(([label, ...values]) => <tr key={label} className="border-t border-stroke max-sm:block">
                <th scope="row" className="px-3 py-2 align-top font-bold text-ink max-sm:block max-sm:bg-surface-muted sm:p-4">{label}</th>
                {values.map((value, i) => <td key={i} className="px-3 py-2 align-top max-sm:grid max-sm:grid-cols-[minmax(0,36%)_1fr] max-sm:gap-2 max-sm:break-words sm:p-4">
                  <span aria-hidden="true" className="text-xs font-bold leading-6 text-ink-muted sm:hidden">{item.table!.columns[i + 1]}</span>
                  <span>{value}</span>
                </td>)}
              </tr>)}
            </tbody>
          </table>
        </div>}
        {item.points && <ul className="list-disc space-y-2 pl-5">{item.points.map((point) => <li key={point}>{point}</li>)}</ul>}
        {item.links && <div className="flex flex-wrap gap-x-5 gap-y-2">{item.links.map((link) => <Link key={link.href} href={link.href} className="text-sm font-medium text-ink-body underline underline-offset-4 hover:text-brand">{link.label} <span aria-hidden="true">→</span></Link>)}</div>}
        {item.sourceIds.length > 0 && <ReferenceDetails><SourceLinks ids={item.sourceIds} /></ReferenceDetails>}
      </div>
    </details>)}
  </div>;
}
