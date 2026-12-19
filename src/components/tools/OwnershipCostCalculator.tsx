"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { ownershipCarPresets, taiwanTaxBrackets } from "@/data/tools";
import { calculateOwnershipCost, DEFAULT_OWNERSHIP } from "@/lib/ownership-cost";

type CarPreset = (typeof ownershipCarPresets)[number];
const defaultPreset = ownershipCarPresets.find((item) => item.carId === "swift")!;

export function CatalogOwnershipCostCalculator() {
  const car = useSearchParams().get("car");
  const initial = ownershipCarPresets.find((item) => item.carId === car) ?? defaultPreset;
  return <OwnershipCostCalculator key={initial.carId} initial={initial} />;
}

function parseNonNegative(value: string, fallback = 0): number {
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 ? num : fallback;
}

export default function OwnershipCostCalculator({ initial = defaultPreset }: { initial?: CarPreset }) {
  const [selectedPreset, setSelectedPreset] = useState<CarPreset | null>(initial);
  const [bracketId, setBracketId] = useState(initial.bracketId);
  const [efficiency, setEfficiency] = useState(String(initial.efficiency));
  const [annualKm, setAnnualKm] = useState(String(DEFAULT_OWNERSHIP.annualKm));
  const [fuelPrice, setFuelPrice] = useState(String(DEFAULT_OWNERSHIP.fuelPrice));
  const [electricPrice, setElectricPrice] = useState(String(DEFAULT_OWNERSHIP.electricPrice));
  const [annualInsurance, setAnnualInsurance] = useState(String(DEFAULT_OWNERSHIP.annualInsurance));
  const [annualMaintenance, setAnnualMaintenance] = useState(String(DEFAULT_OWNERSHIP.annualMaintenance));
  const [monthlyParking, setMonthlyParking] = useState(String(DEFAULT_OWNERSHIP.monthlyParking));
  const [monthlyLoan, setMonthlyLoan] = useState(String(DEFAULT_OWNERSHIP.monthlyLoan));

  const bracket = taiwanTaxBrackets.find((item) => item.id === bracketId) ?? taiwanTaxBrackets[0];
  const isEv = bracket.energy === "ev";

  function applyPreset(preset: CarPreset) {
    setSelectedPreset(preset);
    setBracketId(preset.bracketId);
    setEfficiency(String(preset.efficiency));
  }

  const result = calculateOwnershipCost(bracket, Math.max(0.1, parseNonNegative(efficiency, 1)), {
    annualKm: parseNonNegative(annualKm),
    fuelPrice: parseNonNegative(fuelPrice),
    electricPrice: parseNonNegative(electricPrice),
    annualInsurance: parseNonNegative(annualInsurance),
    annualMaintenance: parseNonNegative(annualMaintenance),
    monthlyParking: parseNonNegative(monthlyParking),
    monthlyLoan: parseNonNegative(monthlyLoan),
  });
  const breakdown = [
    { label: "牌照稅＋公路養管費", amount: result.annualTax, color: "bg-brand" },
    { label: isEv ? "充電電費" : "汽油費", amount: result.annualEnergy, color: "bg-[#263e2f]" },
    { label: "車險保費", amount: result.insurance, color: "bg-[#3d6b52]" },
    { label: "保養與耗材", amount: result.maintenance, color: "bg-[#758a7c]" },
    { label: "停車費", amount: result.parking, color: "bg-[#a38452]" },
    ...(result.loan > 0 ? [{ label: "車貸支出", amount: result.loan, color: "bg-[#555555]" }] : []),
  ];

  return (
    <div className="mt-6 space-y-6">
      <div>
        <p className="mb-2 text-sm font-bold text-ink-body">選擇 SUZUKI 車款，帶入稅費級距與油耗或電耗</p>
        <div className="flex flex-wrap gap-2">
          {ownershipCarPresets.map((preset) => (
            <button
              key={preset.carId}
              type="button"
              aria-pressed={selectedPreset?.carId === preset.carId}
              onClick={() => applyPreset(preset)}
              className={`min-h-10 cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                selectedPreset?.carId === preset.carId
                  ? "border-brand bg-brand text-white"
                  : "border-stroke bg-surface text-ink-body hover:border-brand hover:text-brand"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
        {selectedPreset?.carId === "e-vitara" && (
          <p className="mt-2 text-sm text-ink-body">eVitara 以每度電行駛 {selectedPreset.efficiency} 公里為試算假設，可依實際用車情況調整。</p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-5 rounded-card border border-stroke bg-surface p-5 shadow-card sm:p-6">
          <div>
            <label htmlFor="tax-bracket" className="mb-1.5 block text-sm font-extrabold text-ink">
              排氣量／車種級距（台灣現行稅費）
            </label>
            <select
              id="tax-bracket"
              value={bracketId}
              onChange={(e) => {
                setSelectedPreset(null);
                setBracketId(e.target.value);
              }}
              className="h-11 w-full rounded-control border border-stroke-strong bg-surface px-3 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
            >
              {taiwanTaxBrackets.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}（年繳 {(item.licenseTax + item.fuelFee).toLocaleString()} 元）
                </option>
              ))}
            </select>
            {bracket.note && <p className="mt-2 text-xs leading-6 text-ink-muted">{bracket.note}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block">
              <span className="mb-1.5 block text-sm font-extrabold text-ink">年行駛里程（km）</span>
              <input
                type="number"
                min={0}
                step={500}
                value={annualKm}
                onChange={(e) => setAnnualKm(e.target.value)}
                className="h-11 w-full rounded-control border border-stroke-strong bg-surface px-3 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-extrabold text-ink">
                {isEv ? "平均電耗（km/kWh）" : "平均油耗（km/L）"}
              </span>
              <input
                type="number"
                min={1}
                step={0.1}
                value={efficiency}
                onChange={(e) => {
                  setSelectedPreset(null);
                  setEfficiency(e.target.value);
                }}
                className="h-11 w-full rounded-control border border-stroke-strong bg-surface px-3 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-extrabold text-ink">
                {isEv ? "平均電價（元／度）" : "油價（元／公升）"}
              </span>
              <input
                type="number"
                min={0}
                step={0.5}
                value={isEv ? electricPrice : fuelPrice}
                onChange={(e) => (isEv ? setElectricPrice(e.target.value) : setFuelPrice(e.target.value))}
                className="h-11 w-full rounded-control border border-stroke-strong bg-surface px-3 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-extrabold text-ink">每年車險保費（元）</span>
              <input
                type="number"
                min={0}
                step={1000}
                value={annualInsurance}
                onChange={(e) => setAnnualInsurance(e.target.value)}
                className="h-11 w-full rounded-control border border-stroke-strong bg-surface px-3 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-extrabold text-ink">每年保養與耗材預留（元）</span>
              <input
                type="number"
                min={0}
                step={1000}
                value={annualMaintenance}
                onChange={(e) => setAnnualMaintenance(e.target.value)}
                className="h-11 w-full rounded-control border border-stroke-strong bg-surface px-3 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-extrabold text-ink">每月停車費（元）</span>
              <input
                type="number"
                min={0}
                step={500}
                value={monthlyParking}
                onChange={(e) => setMonthlyParking(e.target.value)}
                className="h-11 w-full rounded-control border border-stroke-strong bg-surface px-3 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-extrabold text-ink">每月車貸月付（選填，元）</span>
              <input
                type="number"
                min={0}
                step={1000}
                value={monthlyLoan}
                onChange={(e) => setMonthlyLoan(e.target.value)}
                className="h-11 w-full rounded-control border border-stroke-strong bg-surface px-3 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
              />
            </label>
          </div>
        </div>

        <aside aria-live="polite" className="flex flex-col justify-between rounded-card border border-stroke bg-surface p-6 shadow-card">
          <div className="text-center">
            <p className="text-sm font-extrabold text-ink-body">{selectedPreset && `${selectedPreset.label} · `}平均每月養車花費</p>
            <p className="mt-2 text-[40px] font-black leading-none tabular-nums text-brand">
              {result.monthlyAverage.toLocaleString()}
            </p>
            <p className="mt-1 text-sm text-ink-muted">元 ／ 月</p>
          </div>

          <div className="mt-5 space-y-2 border-t border-stroke pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-ink-muted">每年總支出</span>
              <span className="font-extrabold tabular-nums text-ink">{result.annualTotal.toLocaleString()} 元</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">年度固定稅費</span>
              <span className="font-extrabold tabular-nums text-ink">{result.annualTax.toLocaleString()} 元</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">{isEv ? "年度預估電費" : "年度預估油費"}</span>
              <span className="font-extrabold tabular-nums text-ink">{result.annualEnergy.toLocaleString()} 元</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">平均每公里成本</span>
              <span className="font-extrabold tabular-nums text-ink">{result.costPerKm} 元／km</span>
            </div>
          </div>

          <div className="mt-5 border-t border-stroke pt-4">
            <p className="mb-2 text-xs font-bold text-ink-muted">年度支出占比</p>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-surface-muted">
              {breakdown.map((item) => {
                const pct = result.annualTotal > 0 ? (item.amount / result.annualTotal) * 100 : 0;
                if (pct <= 0) return null;
                return (
                  <div
                    key={item.label}
                    className={item.color}
                    style={{ width: `${pct}%` }}
                    title={`${item.label}：${item.amount.toLocaleString()} 元`}
                  />
                );
              })}
            </div>
            <ul className="mt-3 space-y-1.5 text-xs text-ink-body">
              {breakdown.map((item) => (
                <li key={item.label} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2">
                    <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-full ${item.color}`} />
                    {item.label}
                  </span>
                  <span className="font-bold tabular-nums">{item.amount.toLocaleString()} 元</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-4 text-xs leading-5 text-ink-muted">
            本工具依自填條件試算，實際油電費受路況與冷氣影響，保費與保養費依個人條件與服務廠報價為準。
          </p>
        </aside>
      </div>
    </div>
  );
}
