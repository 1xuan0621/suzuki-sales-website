import type { ReactNode } from "react";
import type { SiteLocale } from "@/data/locales";

// Header-agnostic frame so client pages can receive a server-rendered header.
export default function SiteFrameShell({ children, header, locale = "zh-TW" }: { children: ReactNode; header: ReactNode; locale?: SiteLocale }) {
  return <div lang={locale} className="min-h-screen bg-canvas py-7 text-ink antialiased max-sm:py-0" style={{ wordBreak: locale === "ko" ? "keep-all" : undefined, overflowWrap: "anywhere" }}>
    <div className="mx-auto max-w-[1180px] overflow-clip rounded-frame bg-page shadow-modal max-sm:rounded-none max-sm:shadow-none">
      {header}
      {children}
    </div>
  </div>;
}
