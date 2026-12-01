import Link from "next/link";
import type { Guide } from "@/data/guides";

export default function GuideFlow({ sections, label = "購車流程" }: {
  sections: Guide["sections"];
  label?: string;
}) {
  return <nav aria-label={label} className="mt-5">
    <ol className={`grid gap-5 lg:gap-7 ${sections.length === 6 ? "lg:grid-cols-6" : "lg:grid-cols-5"}`}>
      {sections.map((section, index) => <li key={section.id} className="relative min-w-0">
        {index < sections.length - 1 && <span aria-hidden="true" className="pointer-events-none absolute left-3 top-full grid h-5 w-6 place-items-center text-xs leading-none text-[#927c70] lg:left-full lg:top-0 lg:h-full lg:w-7">
          <span className="lg:hidden">↓</span><span className="hidden lg:inline">→</span>
        </span>}
        <Link href={`#${section.id}`} className="flex h-full items-center gap-3 rounded-xl border border-[#ded6d0] bg-white p-3 no-underline transition-colors hover:border-[#b9000e] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b9000e] lg:block lg:p-4">
          <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-full bg-[#b9000e] text-xs font-bold tabular-nums text-white">{index + 1}</span>
          <span className="min-w-0 lg:mt-3 lg:block">
            <span className="block text-sm font-bold leading-6 text-[#252525]">{section.step}</span>
            <span className="block text-xs leading-5 text-[#665c56] lg:mt-1">{section.action}</span>
          </span>
        </Link>
      </li>)}
    </ol>
  </nav>;
}
