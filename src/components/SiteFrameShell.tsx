import type { ReactNode } from "react";
import type { SiteLocale } from "@/data/locales";

// Header-agnostic frame so client pages can receive a server-rendered header.
export default function SiteFrameShell({ children, header, locale = "zh-TW" }: { children: ReactNode; header: ReactNode; locale?: SiteLocale }) {
  return <div lang={locale} className="min-h-screen bg-[#2f2f2f] py-7 text-[#252525] antialiased max-sm:py-0" style={{ wordBreak: locale === "ko" ? "keep-all" : undefined, overflowWrap: "anywhere" }}>
    <div className="mx-auto max-w-[1180px] overflow-hidden rounded-[20px] bg-[#f5f5f5] shadow-[0_26px_80px_rgba(0,0,0,0.28)] max-sm:rounded-none max-sm:shadow-none">
      {header}
      {children}
    </div>
  </div>;
}
