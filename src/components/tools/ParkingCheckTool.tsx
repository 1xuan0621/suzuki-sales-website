"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { parkingPresets } from "@/data/tools";

export interface CarDimensionRow {
  id: string;
  name: string;
  dimensions: readonly [number, number, number];
  weight: string;
  source: string;
}

const axes = [
  { key: "length", label: "長", min: 200, max: 800, margin: 30 },
  { key: "width", label: "寬", min: 140, max: 400, margin: 15 },
  { key: "height", label: "高", min: 120, max: 350, margin: 8 },
] as const;

function valuesOf(preset: (typeof parkingPresets)[number]) {
  return axes.map(axis => String(preset[axis.key]));
}

export function ParkingCheckFromCar({ cars }: { cars: CarDimensionRow[] }) {
  const selected = useSearchParams().get("car");
  return <ParkingCheckTool cars={cars} selected={selected} />;
}

export default function ParkingCheckTool({ cars, selected }: { cars: CarDimensionRow[]; selected?: string | null }) {
  const [limits, setLimits] = useState(() => valuesOf(parkingPresets[0]));
  const invalid = axes.map(({ min, max }, i) => {
    const value = Number(limits[i]);
    return value < min || value > max || !Number.isInteger(value * 10);
  });
  const error = axes.find((_, i) => invalid[i]);
  const rows = cars.map(car => {
    const diff = car.dimensions.map((mm, i) => (Math.round(Number(limits[i]) * 10) - mm) / 10);
    const exceeds = diff.some(value => value < 0);
    const tight = diff.some((value, i) => value < axes[i].margin);
    return { ...car, diff, exceeds, tight };
  }).sort((a, b) => Number(b.id === selected) - Number(a.id === selected) || Number(a.exceeds) - Number(b.exceeds));
  const within = rows.filter(row => !row.exceeds).length;
  const first = rows[0];

  return (
    <div className="mt-4">
      <fieldset>
        <legend className="mb-2 text-sm font-bold text-ink">選用範例或直接輸入車位限制（公分）</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {parkingPresets.map(preset => (
            <button key={preset.label} type="button"
              aria-pressed={axes.every(({ key }, i) => preset[key] === Number(limits[i]))}
              onClick={() => setLimits(valuesOf(preset))}
              className="min-h-12 cursor-pointer rounded-control border border-stroke-strong bg-surface py-1.5 text-sm font-bold text-ink-body hover:border-brand aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white">
              {preset.label}
              <span className="block text-xs font-medium tabular-nums">{valuesOf(preset).join(" × ")}</span>
            </button>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-4">
          {axes.map(({ key, label, min, max }, i) => (
            <label key={key} className="min-w-0 text-sm font-bold text-ink-body">
              限{label}（cm）
              <input type="number" min={min} max={max} step="0.1" inputMode="decimal" value={limits[i]}
                aria-invalid={invalid[i]} aria-describedby={invalid[i] ? "parking-feedback" : undefined}
                onChange={event => setLimits(limits.map((v, index) => i === index ? event.target.value : v))}
                className="mt-1 h-11 w-full rounded-control border border-stroke-strong bg-surface px-2 text-base tabular-nums focus:border-brand aria-invalid:border-brand sm:px-3" />
            </label>
          ))}
        </div>
      </fieldset>
      <p id="parking-feedback" role="status" className={`mt-4 text-sm font-bold leading-6 ${error ? "text-brand" : "text-ink"}`}>
        {error ? `限${error.label}請填 ${error.min}–${error.max} 公分，最多一位小數。`
          : <>{first.id === selected && `${first.name} ${first.exceeds ? "超出限制" : first.tight ? "尺寸偏緊" : "尺寸內"}。 `}
            {within} 款未超出尺寸限制，仍須核對載重與現場空間。</>}
      </p>
      {!error && <div className="mt-2 overflow-hidden rounded-card border border-stroke bg-surface shadow-card">
        <table className="w-full table-fixed text-right text-sm tabular-nums sm:text-base">
          <caption className="sr-only">車位各方向總餘裕，單位公分，負數表示超出限制</caption>
          <thead className="bg-surface-muted text-xs text-ink-body sm:text-sm">
            <tr>
              <th scope="col" className="w-[32%] py-3 pl-2 text-left sm:pl-5">車款</th>
              {axes.map(axis => <th key={axis.key} scope="col" className="pr-2 sm:pr-5">{axis.label} (cm)</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-stroke">
            {rows.map(row => (
              <tr key={row.id} className={row.id === selected ? "bg-brand-soft" : undefined}>
                <th scope="row" className="pl-2 text-left sm:pl-5">
                  <Link href={`/cars/${row.id}`} prefetch={false} className="flex min-h-12 flex-col items-start justify-center py-1.5 hover:text-brand sm:flex-row sm:items-center sm:justify-start sm:gap-3">
                    <span className="underline decoration-stroke-strong underline-offset-4">{row.name}</span>
                    <span className={`mt-1 text-xs sm:mt-0 ${row.exceeds ? "text-brand" : row.tight ? "text-[#825000]" : "text-[#216032]"}`}>
                      {row.exceeds ? "超出限制" : row.tight ? "尺寸偏緊" : "未超限"}
                    </span>
                  </Link>
                </th>
                {row.diff.map((value, i) => <td key={axes[i].key} className={`pr-2 font-bold sm:pr-5 ${value < 0 ? "text-brand" : "text-ink"}`}>
                  {value > 0 ? "+" : ""}{value}
                </td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>}
      <p className="mt-2 text-xs leading-5 text-ink-body">
        ＋ 是剩餘公分，負數表示超出。寬度是兩側合計，未含展開的後視鏡，車高未含加裝的車頂架。
        長度剩不到 30、寬度不到 15 或高度不到 8 公分時標為偏緊，僅供初步篩選。
      </p>
    </div>
  );
}
