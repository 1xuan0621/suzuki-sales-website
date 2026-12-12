"use client";

import { useState } from "react";
import Link from "next/link";
import { parkingPresets } from "@/data/tools";

export interface CarDimensionRow {
  id: string;
  name: string;
  subtitle: string;
  lengthMm: number;
  widthMm: number;
  heightMm: number;
}

function formatCm(mm: number) {
  return (mm / 10).toFixed(1).replace(/\.0$/, "");
}

export default function ParkingCheckTool({ cars }: { cars: CarDimensionRow[] }) {
  const [lengthCm, setLengthCm] = useState<string>("500");
  const [widthCm, setWidthCm] = useState<string>("190");
  const [heightCm, setHeightCm] = useState<string>("155");
  const [activePreset, setActivePreset] = useState<string>("mech-155");

  const limitL = Number(lengthCm) || 0;
  const limitW = Number(widthCm) || 0;
  const limitH = Number(heightCm) || 0;

  function applyPreset(preset: (typeof parkingPresets)[number]) {
    setActivePreset(preset.id);
    setLengthCm(String(preset.lengthCm));
    setWidthCm(String(preset.widthCm));
    setHeightCm(String(preset.heightCm));
  }

  return (
    <div className="mt-6 space-y-6">
      <div>
        <p className="mb-2 text-xs font-bold text-ink-muted">常見車位規格預設（可直接修改下方數字）：</p>
        <div className="flex flex-wrap gap-2">
          {parkingPresets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              aria-pressed={activePreset === preset.id}
              onClick={() => applyPreset(preset)}
              className={`min-h-10 cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                activePreset === preset.id
                  ? "border-brand bg-brand text-white"
                  : "border-stroke bg-surface text-ink-body hover:border-brand hover:text-brand"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 rounded-card border border-stroke bg-surface p-5 shadow-card sm:grid-cols-3 sm:p-6">
        <label className="block">
          <span className="mb-1.5 block text-sm font-extrabold text-ink">車位限長（cm）</span>
          <input
            type="number"
            min={200}
            max={800}
            value={lengthCm}
            onChange={(e) => {
              setActivePreset("");
              setLengthCm(e.target.value);
            }}
            className="h-11 w-full rounded-control border border-stroke-strong bg-surface px-3 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-extrabold text-ink">車位限寬（cm）</span>
          <input
            type="number"
            min={140}
            max={400}
            value={widthCm}
            onChange={(e) => {
              setActivePreset("");
              setWidthCm(e.target.value);
            }}
            className="h-11 w-full rounded-control border border-stroke-strong bg-surface px-3 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-extrabold text-ink">車位限高（cm）</span>
          <input
            type="number"
            min={120}
            max={350}
            value={heightCm}
            onChange={(e) => {
              setActivePreset("");
              setHeightCm(e.target.value);
            }}
            className="h-11 w-full rounded-control border border-stroke-strong bg-surface px-3 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
          />
        </label>
      </div>

      <div aria-live="polite" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cars.map((car) => {
          const dL = Math.round((limitL - car.lengthMm / 10) * 10) / 10;
          const dW = Math.round((limitW - car.widthMm / 10) * 10) / 10;
          const dH = Math.round((limitH - car.heightMm / 10) * 10) / 10;
          const exceeds = dL < 0 || dW < 0 || dH < 0;
          const tight = !exceeds && (dH < 8 || dW < 15 || dL < 30);

          const statusLabel = exceeds ? "超出限制" : tight ? "尺寸偏緊，建議實測" : "尺寸符合";
          const statusClass = exceeds
            ? "bg-brand-soft text-brand border-brand-stroke"
            : tight
              ? "bg-[#fff7e6] text-[#8a5300] border-[#f0d29c]"
              : "bg-[#edf6f0] text-[#1f5c37] border-[#bddbc7]";

          return (
            <article key={car.id} className="flex flex-col rounded-card border border-stroke bg-surface p-5 shadow-card">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-lg font-extrabold text-ink">SUZUKI {car.name}</h2>
                  <p className="text-xs text-ink-muted">{car.subtitle}</p>
                </div>
                <span className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-bold ${statusClass}`}>
                  {statusLabel}
                </span>
              </div>

              <dl className="mt-4 space-y-2 border-t border-stroke pt-3 text-sm">
                {[
                  { label: "車長", value: `${formatCm(car.lengthMm)} cm`, diff: dL },
                  { label: "車寬", value: `${formatCm(car.widthMm)} cm`, diff: dW },
                  { label: "車高", value: `${formatCm(car.heightMm)} cm`, diff: dH },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between gap-2">
                    <dt className="text-ink-muted">
                      {row.label} {row.value}
                    </dt>
                    <dd className={`font-bold tabular-nums ${row.diff < 0 ? "text-brand" : "text-ink"}`}>
                      {row.diff < 0 ? `超出 ${Math.abs(row.diff)} cm` : `餘 ${row.diff} cm`}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-4 pt-3 border-t border-stroke">
                <Link href={`/cars/${car.id}`} className="text-xs font-bold text-brand underline underline-offset-4 hover:text-brand-hover">
                  查看 {car.name} 完整規格與 3D 外觀 →
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
