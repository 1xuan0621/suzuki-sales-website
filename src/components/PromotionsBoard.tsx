"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { homeCars } from "@/data/site";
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
  if (now === null) {
    return (
      <div className="mt-6 rounded-card border border-stroke bg-surface-muted p-6 text-sm text-ink-muted">
        正在核對台灣時間當期官方購車方案…
      </div>
    );
  }

  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-2">
      {homeCars.map((car) => {
        const promo = car.detail.promotion;
        const active = promo ? isPromotionActive(promo, now) : false;

        return (
          <article key={car.id} className="flex flex-col rounded-card border border-stroke bg-surface p-5 shadow-card">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-xl font-extrabold text-ink">SUZUKI {car.name}</h2>
              <span className="text-base font-black text-brand">{car.price}</span>
            </div>
            <p className="mt-1 text-xs text-ink-muted">{car.subtitle} · {car.description}</p>

            {active && promo ? (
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
                目前無另行刊登當期專屬專案，最新購車方案與交期請參考{" "}
                <a
                  href="https://www.taiwansuzuki.com.tw/news"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-brand underline underline-offset-4 hover:text-brand-hover"
                >
                  Taiwan Suzuki 官方最新消息 ↗
                </a>
                或透過 LINE 確認。
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-stroke pt-3 text-xs font-bold text-brand">
              <Link href={`/cars/${car.id}`} className="underline underline-offset-4 hover:text-brand-hover">
                查看 {car.name} 規格與試乘 →
              </Link>
              <Link href={`/tools/3d-showroom?car=${car.id}`} className="underline underline-offset-4 hover:text-brand-hover">
                3D 線上選色 →
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
