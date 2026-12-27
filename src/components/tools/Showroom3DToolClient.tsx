"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Car3DViewer, { useSceneSession } from "@/components/jimny3d/JimnyViewer";
import { carVersions, homeCars, type CarId } from "@/data/site";

export default function Showroom3DToolClient() {
  const searchParams = useSearchParams();
  const session = useSceneSession();
  const [selectedId, setSelectedId] = useState<CarId>(() =>
    homeCars.find((c) => c.id === searchParams.get("car"))?.id ?? "jimny");
  const selectedCar = homeCars.find((c) => c.id === selectedId)!;
  // Remember each car's appearance while comparing, without persisting it off this page.
  const saved = useRef(new Map<CarId, URLSearchParams>());
  const [initial, setInitial] = useState(() => new URLSearchParams(searchParams));
  const env = initial.get("env");

  function selectCar(id: CarId) {
    if (id === selectedId) return;
    const current = new URLSearchParams(window.location.search);
    saved.current.set(selectedId, current);
    const next = new URLSearchParams(saved.current.get(id));
    if (current.get("env") === "studio") next.set("env", "studio");
    else next.delete("env");
    setInitial(next);
    setSelectedId(id);
  }

  return (
    <div className="mt-3">
      <div role="group" aria-label="選擇 3D 賞車車款" className="grid grid-cols-3 gap-1.5 sm:grid-cols-6 sm:gap-2">
        {homeCars.map((car) => (
          <button
            key={car.id}
            type="button"
            aria-pressed={car.id === selectedId}
            onClick={() => selectCar(car.id)}
            className="min-h-11 cursor-pointer rounded-control border border-stroke-strong bg-surface px-1 py-1 text-sm font-bold leading-tight text-ink-body transition-colors hover:border-brand aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white lg:py-2"
          >
            {car.name}<span className="block text-xs font-normal lg:ml-1.5 lg:inline">{car.price}</span>
          </button>
        ))}
      </div>

      <Car3DViewer
        session={session}
        key={selectedCar.id}
        carId={selectedCar.id}
        carName={selectedCar.name}
        colors={selectedCar.detail.colors!}
        sourceUrl={selectedCar.detail.sourceUrl}
        enableShare
        syncUrl
        sharePath="/tools/3d-showroom"
        initialPaintName={initial.get("color") ?? undefined}
        initialParts={initial.get("parts")?.split(",").map(id => id.trim())}
        initialEnvironment={env === "studio" ? env : undefined}
        hideTitle
      />

      <nav aria-label={`${selectedCar.name} 購車資訊`} className="mt-4 flex flex-wrap items-center gap-x-5 text-sm font-bold text-brand">
        {[
          [`/cars/${selectedId}`, `${selectedCar.name} 規格與價格`],
          [`/tools/parking-check?car=${selectedId}`, "車位檢測"],
          ...carVersions(selectedId).flatMap(({ name, priceTwd }) => {
            const version = selectedId === "e-vitara" ? name : "";
            return [
              [`/tools/car-loan-calculator?price=${priceTwd}`, `${version} 車貸試算`],
              [`/tools/car-ownership-cost?car=${selectedId}${version ? `&version=${version}` : ""}`, `${version} 養車費試算`],
            ];
          }),
          [`/?car=${selectedId}#contact`, `詢問 ${selectedCar.name}`],
        ].map(([href, label]) => <Link key={href} href={href} prefetch={false}
          className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-brand-hover">{label} →</Link>)}
      </nav>
    </div>
  );
}
