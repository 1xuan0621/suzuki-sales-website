"use client";

import { useEffect, useState } from "react";
import { isPromotionActive, type Promotion } from "@/data/promotions";

export default function PromotionNotice({ promotion }: { promotion?: Promotion }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const refresh = () => {
      clearTimeout(timer);
      const current = Date.now();
      setNow(current);
      if (!promotion) return;
      const nextBoundary = [promotion.startsAt, promotion.endsAt]
        .map(Date.parse)
        .find((boundary) => boundary > current);
      if (nextBoundary !== undefined) {
        timer = setTimeout(refresh, Math.min(nextBoundary - current, 2_147_483_647));
      }
    };
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [promotion]);

  // Do not prerender a time-sensitive offer into a potentially stale static page.
  if (now === null) return null;

  if (!promotion || !isPromotionActive(promotion, now)) {
    return <p className="mb-5 text-sm text-ink-muted">最新購車方案與試乘安排，歡迎透過 LINE 洽詢。</p>;
  }

  return (
    <div className="mb-4 rounded-control border border-brand-stroke bg-brand-soft p-4 text-sm leading-relaxed">
      <p className="font-extrabold text-brand">{promotion.title}</p>
      <p className="mt-1 text-xs text-ink-muted">{promotion.periodLabel}</p>
      <p className="mt-2 font-bold text-ink">{promotion.summary}</p>
      <details className="mt-1 text-xs text-ink-muted">
        <summary className="cursor-pointer py-2">優惠條件</summary>
        <p>{promotion.terms}</p>
        <a className="mt-2 inline-block text-brand underline underline-offset-4 hover:text-brand-hover" href={promotion.sourceUrl} target="_blank" rel="noopener noreferrer">
          官方活動辦法
        </a>
      </details>
    </div>
  );
}
