"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Car3DViewer from "@/components/jimny3d/JimnyViewer";
import type { Car3DEnvironmentId } from "@/components/car3d/configurations";
import { homeCars, type CarId } from "@/data/site";

export default function Showroom3DToolClient() {
  const searchParams = useSearchParams();
  const requestedCar = searchParams.get("car");
  const initialCar = homeCars.find((c) => c.id === requestedCar)?.id ?? "jimny";
  const initialColor = searchParams.get("color") || undefined;
  const initialParts = searchParams.get("parts")
    ? searchParams.get("parts")!.split(",").map((s) => s.trim()).filter(Boolean)
    : undefined;
  const rawEnv = searchParams.get("env");
  const initialEnv: Car3DEnvironmentId | undefined = rawEnv === "urban" || rawEnv === "studio" ? rawEnv : undefined;

  const [selectedId, setSelectedId] = useState<CarId>(initialCar);
  const [hasSwitched, setHasSwitched] = useState(false);
  const selectedCar = homeCars.find((c) => c.id === selectedId) ?? homeCars[0];

  function selectCar(id: CarId) {
    if (id === selectedId) return;
    setSelectedId(id);
    setHasSwitched(true);
  }

  return (
    <div className="mt-6">
      <div role="tablist" aria-label="選擇 3D 賞車車款" className="flex flex-wrap gap-2">
        {homeCars.map((car) => {
          const active = car.id === selectedCar.id;
          return (
            <button
              key={car.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => selectCar(car.id)}
              className={`min-h-11 cursor-pointer rounded-control border px-4 py-2 text-sm font-bold transition-colors ${
                active
                  ? "border-brand bg-brand text-white"
                  : "border-stroke bg-surface text-ink-body hover:border-brand hover:text-brand"
              }`}
            >
              {car.name} <span className="ml-1 text-xs font-normal opacity-85">{car.price}</span>
            </button>
          );
        })}
      </div>

      <Car3DViewer
        key={selectedCar.id}
        carId={selectedCar.id}
        carName={selectedCar.name}
        colors={selectedCar.detail.colors!}
        sourceUrl={selectedCar.detail.sourceUrl}
        enableShare
        syncUrl
        sharePath="/tools/3d-showroom"
        initialPaintName={hasSwitched ? undefined : initialColor}
        initialParts={hasSwitched ? undefined : initialParts}
        initialEnvironment={hasSwitched ? undefined : initialEnv}
        hideTitle
      />

      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-bold text-brand">
        <Link href={`/cars/${selectedCar.id}`} className="underline underline-offset-4 hover:text-brand-hover">
          查看 SUZUKI {selectedCar.name} 完整規格與價格 →
        </Link>
        <Link href="/tools/parking-check" className="underline underline-offset-4 hover:text-brand-hover">
          檢測 {selectedCar.name} 機械車位尺寸 →
        </Link>
        <Link href="/tools/car-ownership-cost" className="underline underline-offset-4 hover:text-brand-hover">
          試算 {selectedCar.name} 每年稅費與養車費 →
        </Link>
      </div>
    </div>
  );
}
