"use client";

import { useEffect, useState } from "react";
import type { CarId, ColorOption } from "@/data/site";
import { car3DConfigs } from "@/components/car3d/configurations";

export const SELECT_CAR_COLOR_EVENT = "suzuki:select-car-color";
export const CAR_COLOR_CHANGED_EVENT = "suzuki:car-color-changed";

export interface CarColorEventDetail {
  carId: CarId;
  colorName: string;
}

export default function CarColorReference({ carId, colors }: { carId: CarId; colors: ColorOption[] }) {
  const defaultName = car3DConfigs[carId]?.defaultColorName ?? colors[0]?.name ?? "";
  const [activeColor, setActiveColor] = useState(defaultName);

  useEffect(() => {
    const onChanged = (event: Event) => {
      const detail = (event as CustomEvent<CarColorEventDetail>).detail;
      if (detail?.carId === carId) setActiveColor(detail.colorName);
    };
    window.addEventListener(CAR_COLOR_CHANGED_EVENT, onChanged);
    return () => window.removeEventListener(CAR_COLOR_CHANGED_EVENT, onChanged);
  }, [carId]);

  function handleSelect(colorName: string) {
    setActiveColor(colorName);
    window.dispatchEvent(
      new CustomEvent<CarColorEventDetail>(SELECT_CAR_COLOR_EVENT, {
        detail: { carId, colorName },
      }),
    );
    document.getElementById(`${carId}-3d`)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  return (
    <section aria-label="車色參考" className="flex items-center rounded-2xl border border-[#e5e1dd] bg-white px-4 py-3.5">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[13px] leading-6 text-[#555]">
        <strong className="mr-1 text-[#333]">車色參考</strong>
        {colors.map((color) => {
          const active = activeColor === color.name;
          return (
            <button
              key={color.name}
              type="button"
              aria-pressed={active}
              onClick={() => handleSelect(color.name)}
              className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${
                active
                  ? "border-[#b9000e]/40 bg-[#fff4f4] font-semibold text-[#9b000b]"
                  : "border-transparent bg-transparent text-[#555] hover:border-[#ddd] hover:bg-[#faf8f6] hover:text-[#222]"
              }`}
            >
              <span>{color.name}</span>
              <span
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 rounded-[3px] border border-black/20"
                style={{
                  background: color.secondaryHex
                    ? `linear-gradient(135deg, ${color.hex} 50%, ${color.secondaryHex} 50%)`
                    : color.hex,
                }}
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}
