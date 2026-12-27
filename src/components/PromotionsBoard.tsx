"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { dealer, homeCars } from "@/data/site";
import { isPromotionActive } from "@/data/promotions";

export default function PromotionsBoard() {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const refresh = () => {
      clearTimeout(timer);
      const current = Date.now();
      setNow(current);
      const boundaries = homeCars
        .flatMap((car) => (car.detail.promotion ? [car.detail.promotion.startsAt, car.detail.promotion.endsAt] : []))
        .map(Date.parse)
        .filter((ts) => ts > current)
        .sort((a, b) => a - b);
      if (boundaries.length > 0) {
        timer = setTimeout(refresh, Math.min(boundaries[0] - current, 2_147_483_647));
      }
    };
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  // Do not prerender time-sensitive offers into a potentially stale static page.
  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-2">
      {homeCars.map((car) => {
        const promo = car.detail.promotion;
        const active = promo && now !== null && isPromotionActive(promo, now);

        return (
          <article key={car.id} data-car-id={car.id} className="flex flex-col rounded-card border border-stroke bg-surface p-5 shadow-card">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-xl font-extrabold text-ink">SUZUKI {car.name}</h2>
              <span className="text-base font-black text-brand">{car.price}</span>
            </div>
            <p className="mt-1 text-xs text-ink-muted">{car.subtitle} · {car.description}</p>

            {promo && now === null ? (
              <div className="mt-4 min-h-40 flex-1 rounded-control bg-surface-muted p-4 text-sm text-ink-muted">正在確認當期優惠…</div>
            ) : active && promo ? (
              <div className="mt-4 flex-1 rounded-control border border-brand-stroke bg-brand-soft p-4 text-sm leading-relaxed">
                <p className="font-extrabold text-brand">{promo.title}</p>
                <p className="mt-1 text-xs text-ink-muted">{promo.periodLabel}</p>
                <p className="mt-2 font-bold text-ink">{promo.summary}</p>
                <details className="mt-2 text-xs text-ink-muted">
                  <summary className="cursor-pointer py-1 font-bold text-ink-body">查看優惠條件與官方來源</summary>
                  <p className="mt-1 leading-6">{promo.terms}</p>
                  <a
                    href={promo.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-block font-bold text-brand underline underline-offset-4 hover:text-brand-hover"
                  >
                    官方活動辦法 ↗
                  </a>
                </details>
              </div>
            ) : (
              <div className="mt-4 flex-1 rounded-control border border-stroke bg-surface-muted p-4 text-sm leading-7 text-ink-muted">
                本頁目前沒有刊登此車款的當期優惠。可查看{" "}
                <a
                  href="https://www.taiwansuzuki.com.tw/news-list?cate=2"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-brand underline underline-offset-4 hover:text-brand-hover"
                >
                  台灣 Suzuki 官方購車優惠 ↗
                </a>
                ，或<a href={`https://line.me/R/ti/p/~${dealer.line}`} target="_blank" rel="noopener noreferrer"
                  className="font-bold text-brand underline underline-offset-4">用 LINE 詢問最新方案與交期</a>。
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 border-t border-stroke pt-2 text-sm font-bold text-brand">
              <Link prefetch={false} href={`/cars/${car.id}`} className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-brand-hover">
                查看 {car.name} 規格與試乘 →
              </Link>
              <Link prefetch={false} href={`/tools/3d-showroom?car=${car.id}`} className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-brand-hover">
                3D 線上選色 →
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
