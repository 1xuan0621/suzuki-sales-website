import Link from "next/link";

export default function ShowroomLoading({ jimny = false }: { jimny?: boolean }) {
  return (
    <div id="vehicle-view" className="mt-3 min-h-[660px] rounded-card border border-stroke bg-surface-muted px-4 pt-24 text-center">
      <p role="status" className="font-bold text-ink">正在準備 3D 賞車…</p>
      <noscript>互動賞車需要啟用 JavaScript。</noscript>
      <Link prefetch={false} href={jimny ? "/cars/jimny" : "/cars"}
        className="mt-2 inline-flex min-h-11 items-center text-sm font-bold text-brand underline underline-offset-4">
        {jimny ? "先看 Jimny 照片與規格" : "先看全車系照片與價格"} →
      </Link>
    </div>
  );
}
