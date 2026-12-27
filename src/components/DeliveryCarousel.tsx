"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { dealer } from "@/data/site";

/**
 * 交車照片輪播，桌面每頁顯示 3 張，手機改為橫向滑動。
 */
export default function DeliveryCarousel({ initialImages }: { initialImages?: string[] }) {
  const carousel = useRef<HTMLDivElement>(null);
  const [nearby, setNearby] = useState(false);
  const [images, setImages] = useState<string[]>(initialImages ?? []);
  const [idx, setIdx] = useState(0);
  const [mobileIdx, setMobileIdx] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const PER_PAGE = 3;

  // Reserve the card layout, but wait until the visitor approaches the carousel
  // before loading either set of images, including those in the hidden layout.
  useEffect(() => {
    const element = carousel.current;
    if (!element || !("IntersectionObserver" in window)) {
      setNearby(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setNearby(true);
    }, { rootMargin: "480px 0px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!nearby || initialImages?.length) return;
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
  }, [initialImages, nearby]);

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

  const renderCard = (n: string, sizes: string, cardClass: string) => (
    <div
      key={n}
      className={`relative aspect-[4/3] overflow-hidden rounded-card bg-surface-muted shadow-card ${cardClass}`}
    >
      {nearby && <Image
        src={`/images/delivery-${n}.jpg`}
        alt={`SUZUKI 台北北投實車交車紀念照（編號 ${n}）｜汽車顧問${dealer.fullName}`}
        fill
        sizes={sizes}
        loading="lazy"
        className="h-full w-full object-cover"
        style={{ objectPosition: n === "15" ? "center 70%" : "center bottom" }}
        onError={(e) => {
          const t = e.currentTarget;
          t.style.display = "none";
          const p = t.parentElement!;
          p.classList.add("flex", "items-center", "justify-center", "text-ink-muted", "font-bold");
          p.textContent = `交車照 ${n}`;
        }}
      />}
    </div>
  );

  return (
    <div ref={carousel} className="relative">
      {/* 手機版：橫向滑動 */}
      <div className="sm:hidden">
        <div
          ref={trackRef}
          onScroll={handleMobileScroll}
          role="region"
          tabIndex={0}
          aria-label="交車照片列表，可左右滑動"
          className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {images.map((n) =>
            renderCard(n, "84vw", "w-[84%] shrink-0 snap-start"),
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
          {page.map((n) =>
            renderCard(n, "(max-width: 1180px) calc((100vw - 120px) / 3), 354px", ""),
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
