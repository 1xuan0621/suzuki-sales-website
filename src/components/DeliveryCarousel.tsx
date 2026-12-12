"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";

/**
 * 交車照片輪播 — 從 API 取得圖片列表；桌面每頁顯示 3 張，手機改為橫向滑動
 */
export default function DeliveryCarousel({ initialImages }: { initialImages?: string[] }) {
  const [images, setImages] = useState<string[]>(initialImages ?? []);
  const [idx, setIdx] = useState(0);
  const [mobileIdx, setMobileIdx] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const PER_PAGE = 3;

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/delivery", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Unable to load delivery photos");
        return response.json();
      })
      .then((data) => {
        if (controller.signal.aborted) return;
        const next = Array.isArray(data?.images)
          ? data.images.filter((id: unknown): id is string => typeof id === "string" && /^\d+$/.test(id))
          : [];
        if (next.length > 0) setImages(next);
      })
      .catch(() => {
        if (!controller.signal.aborted && !initialImages?.length) setImages([]);
      });
    return () => controller.abort();
  }, [initialImages]);

  if (images.length === 0) return null;

  const max = Math.max(0, Math.ceil(images.length / PER_PAGE) - 1);
  const page = images.slice(idx * PER_PAGE, idx * PER_PAGE + PER_PAGE);

  const handleMobileScroll = () => {
    const el = trackRef.current;
    if (!el || images.length <= 1) return;
    const first = el.firstElementChild as HTMLElement | null;
    const step = (first?.offsetWidth ?? el.clientWidth * 0.84) + 12;
    const next = Math.max(0, Math.min(images.length - 1, Math.round(el.scrollLeft / step)));
    setMobileIdx(next);
  };

  const renderCard = (n: string, sizes: string, eager: boolean, cardClass: string) => (
    <div
      key={n}
      className={`relative aspect-[4/3] overflow-hidden rounded-card bg-surface-muted shadow-card ${cardClass}`}
    >
      <Image
        src={`/images/delivery-${n}.jpg`}
        alt={`SUZUKI 台北北投實車交車紀念照（編號 ${n}）｜汽車顧問張鈺漣`}
        fill
        sizes={sizes}
        loading={eager ? "eager" : "lazy"}
        className="h-full w-full object-cover"
        style={{ objectPosition: n === "15" ? "center 70%" : "center bottom" }}
        onError={(e) => {
          const t = e.currentTarget;
          t.style.display = "none";
          const p = t.parentElement!;
          p.classList.add("flex", "items-center", "justify-center", "text-ink-muted", "font-bold");
          p.textContent = `交車照 ${n}`;
        }}
      />
    </div>
  );

  return (
    <div className="relative">
      {/* 手機版：橫向滑動 */}
      <div className="sm:hidden">
        <div
          ref={trackRef}
          onScroll={handleMobileScroll}
          aria-label="交車照片列表，可左右滑動"
          className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {images.map((n, index) =>
            renderCard(n, "84vw", index < 2, "w-[84%] shrink-0 snap-start"),
          )}
        </div>
        <div className="mt-2 flex items-center justify-between text-xs font-bold text-ink-muted">
          <span className="tabular-nums">{mobileIdx + 1} / {images.length}</span>
          <span>左右滑動看更多 →</span>
        </div>
      </div>

      {/* 桌面版：3 欄分頁 */}
      <div className="hidden sm:block">
        <div className="grid grid-cols-3 gap-4">
          {page.map((n, index) =>
            renderCard(n, "(max-width: 1180px) calc((100vw - 120px) / 3), 354px", idx === 0 && index < 3, ""),
          )}
        </div>

        <div className="mt-5 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => setIdx((p) => Math.max(0, p - 1))}
            disabled={idx === 0}
            className={`grid h-11 w-11 place-items-center rounded-full border border-stroke bg-surface text-lg text-ink shadow-card transition-colors hover:bg-surface-muted ${idx === 0 ? "pointer-events-none opacity-30" : "cursor-pointer"}`}
            aria-label="上一頁"
          >
            ‹
          </button>
          <span className="text-sm font-bold tabular-nums text-ink-muted">
            {idx + 1} / {max + 1}
          </span>
          <button
            type="button"
            onClick={() => setIdx((p) => Math.min(max, p + 1))}
            disabled={idx >= max}
            className={`grid h-11 w-11 place-items-center rounded-full border border-stroke bg-surface text-lg text-ink shadow-card transition-colors hover:bg-surface-muted ${idx >= max ? "pointer-events-none opacity-30" : "cursor-pointer"}`}
            aria-label="下一頁"
          >
            ›
          </button>
        </div>
      </div>
    </div>
  );
}
