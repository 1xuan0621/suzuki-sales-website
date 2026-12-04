import type { ReactNode } from "react";
import LocalizedShell, { type BreadcrumbLink } from "./LocalizedShell";

export default function ContentShell(props: { children: ReactNode; label: string; carId?: string; parentCrumb?: BreadcrumbLink }) {
  return <LocalizedShell locale="zh-TW" {...props} />;
}

export function ArticleSection({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return <section id={id} className="mt-8 scroll-mt-6 rounded-card border border-stroke bg-surface p-6 shadow-card sm:p-8"><h2 className="mb-4 text-xl font-bold text-ink sm:text-2xl">{title}</h2><div className="space-y-4 text-[15px] leading-8 text-ink-body">{children}</div></section>;
}
