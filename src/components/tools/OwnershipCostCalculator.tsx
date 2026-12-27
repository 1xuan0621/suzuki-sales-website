"use client";

import { useContext, useEffect, useState } from "react";
import { PaymentContext } from "../SiteProviders";
import { getCar } from "@/data/site";
import { useSearchParams } from "next/navigation";
import { ownershipCarPresets, taiwanTaxBrackets } from "@/data/tools";
import { calculateOwnershipCost, DEFAULT_OWNERSHIP } from "@/lib/ownership-cost";

type CarPreset = (typeof ownershipCarPresets)[number];
const defaultPreset = ownershipCarPresets.find((item) => item.carId === "swift")!;

export function CatalogOwnershipCostCalculator() {
  const params = useSearchParams();
  const car = params.get("car");
  const version = params.get("version");
  const initial = ownershipCarPresets.find(item => item.carId === car && item.version === version)
    ?? ownershipCarPresets.find(item => item.carId === car) ?? defaultPreset;
  const { payment, setPayment } = useContext(PaymentContext);
  const monthly = payment?.car === initial.carId && payment.version === initial.version ? payment.amount : 0;
  useEffect(() => {
    if (payment) setPayment(null);
  }, [payment, setPayment]);
  return <OwnershipCostCalculator key={initial.label} initial={initial} initialLoan={monthly} />;
}

export default function OwnershipCostCalculator({ initial = defaultPreset, initialLoan = 0 }: {
  initial?: CarPreset;
  initialLoan?: number;
}) {
  const [selectedPreset, setSelectedPreset] = useState<CarPreset | null>(initial);
  const [bracketId, setBracketId] = useState(initial.bracketId);
  const [efficiency, setEfficiency] = useState(String(initial.efficiency));
  const [annualKm, setAnnualKm] = useState(String(DEFAULT_OWNERSHIP.annualKm));
  const [fuelPrice, setFuelPrice] = useState(String(DEFAULT_OWNERSHIP.fuelPrice));
  const [electricPrice, setElectricPrice] = useState(String(DEFAULT_OWNERSHIP.electricPrice));
  const [annualInsurance, setAnnualInsurance] = useState(String(DEFAULT_OWNERSHIP.annualInsurance));
  const [annualMaintenance, setAnnualMaintenance] = useState(String(DEFAULT_OWNERSHIP.annualMaintenance));
  const [monthlyParking, setMonthlyParking] = useState(String(DEFAULT_OWNERSHIP.monthlyParking));
  // A transferred quote is specific to the original trim. Visitors may also
  // type their own payment to compare different cars at the same budget.
  const [quote] = useState(initialLoan);
  const [customLoan, setMonthlyLoan] = useState<string | null>(null);
  const monthlyLoan = customLoan ?? String(selectedPreset === initial ? quote : 0);

  const bracket = taiwanTaxBrackets.find((item) => item.id === bracketId) ?? taiwanTaxBrackets[0];
  const isEv = bracket.energy === "ev";

  function applyPreset(preset: CarPreset) {
    setSelectedPreset(preset);
    setBracketId(preset.bracketId);
    setEfficiency(String(preset.efficiency));
  }

  const inputs = [
    { label: "年行駛里程（km）", value: annualKm, set: setAnnualKm },
    { label: isEv ? "平均電耗（km/kWh）" : "平均油耗（km/L）", value: efficiency, set: setEfficiency, positive: true },
    { label: isEv ? "每度電價（元）" : "每公升油價（元）", value: isEv ? electricPrice : fuelPrice, set: isEv ? setElectricPrice : setFuelPrice },
    { label: "每年車險保費（元）", value: annualInsurance, set: setAnnualInsurance },
    { label: "每年保養耗材（元）", value: annualMaintenance, set: setAnnualMaintenance },
    { label: "每月停車費（元）", value: monthlyParking, set: setMonthlyParking },
    { label: "每月車貸（元，選填）", value: monthlyLoan, set: setMonthlyLoan, optional: true },
  ];
  const invalid = inputs.map(field => {
    if (field.optional && !field.value) return false;
    const number = Number(field.value);
    return !field.value || !Number.isFinite(number) || number < 0 || (field.positive && !number);
  });
  const badIndex = invalid.indexOf(true);
  const badField = inputs[badIndex];
  const result = calculateOwnershipCost(bracket, Number(efficiency) || 1, {
    annualKm: Number(annualKm),
    fuelPrice: Number(fuelPrice),
    electricPrice: Number(electricPrice),
    annualInsurance: Number(annualInsurance),
    annualMaintenance: Number(annualMaintenance),
    monthlyParking: Number(monthlyParking),
    monthlyLoan: Number(monthlyLoan),
  });
  const error = badField
    ? `${badField.label}請填${badField.positive ? "大於 0" : "不小於 0"} 的數字。`
    : !Number.isSafeInteger(result.annualTotal) || !Number.isFinite(result.costPerKm) ? "數值過大，請確認輸入。" : "";
  const breakdown = [
    { label: "牌照稅＋公路養管費", amount: result.annualTax, color: "bg-brand" },
    { label: isEv ? "充電電費" : "汽油費", amount: result.annualEnergy, color: "bg-[#263e2f]" },
    { label: "車險保費", amount: result.insurance, color: "bg-[#3d6b52]" },
    { label: "保養與耗材", amount: result.maintenance, color: "bg-[#758a7c]" },
    { label: "停車費", amount: result.parking, color: "bg-[#a38452]" },
    ...(result.loan > 0 ? [{ label: "車貸支出", amount: result.loan, color: "bg-[#555555]" }] : []),
  ];

  return (
    <div className="mt-4 space-y-3 sm:space-y-4">
      <div role="group" aria-label="選擇車款" className="flex flex-wrap gap-1.5">
        {ownershipCarPresets.map(preset => (
          <button key={preset.label} type="button" aria-pressed={selectedPreset === preset}
            onClick={() => applyPreset(preset)}
            className="min-h-11 grow cursor-pointer rounded-control border border-stroke-strong bg-surface px-2 text-sm font-bold text-ink-body hover:border-brand aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white sm:px-3">
            {preset.label}
          </button>
        ))}
      </div>
      {selectedPreset && <p className="text-xs leading-5 text-ink-body sm:text-sm">
        <a className="font-bold underline underline-offset-4" target="_blank" rel="noopener noreferrer" href={getCar(selectedPreset.carId)?.detail.specUrl}>
          {selectedPreset.label} 原廠規配表 ↗
        </a>
        {" "}標示 {selectedPreset.efficiency} {isEv ? "km/kWh（NEDC）" : "km/L"}，可改填實際數值。
      </p>}
      {!error && Number(monthlyLoan) > 0 && <p className="text-sm font-bold text-ink-body">
        每月車貸 {Number(monthlyLoan).toLocaleString("zh-TW")} 元，按 12 期估算，不含頭期款、手續費與尾款。
        <button type="button" className="ml-2 inline-flex min-h-10 cursor-pointer items-center text-brand underline underline-offset-4" onClick={() => setMonthlyLoan("0")}>移除車貸</button>
      </p>}
      <a href={badField ? `#ownership-field-${badIndex}` : "#ownership-result"} className="flex min-h-12 items-center justify-between gap-2 rounded-control border border-brand-stroke bg-brand-soft px-3 py-1 text-sm font-bold text-brand lg:hidden">
        <span>{error || `平均每月 ${result.monthlyAverage.toLocaleString("zh-TW")} 元`}</span>
        <span className="shrink-0 text-xs">{error ? "檢查輸入" : "看明細 ↓"}</span>
      </a>
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-4 rounded-card border border-stroke bg-surface p-3 shadow-card sm:p-6">
          <div>
            <label htmlFor="tax-bracket" className="mb-1.5 block text-sm font-extrabold text-ink">
              車種與排氣量級距
            </label>
            <select
              id="tax-bracket"
              value={bracketId}
              onChange={(e) => {
                const next = taiwanTaxBrackets.find(item => item.id === e.target.value)!;
                if (next.energy !== bracket.energy) setEfficiency("");
                setSelectedPreset(null);
                setBracketId(next.id);
              }}
              className="h-11 w-full rounded-control border border-stroke-strong bg-surface px-2 text-base text-ink focus:border-brand focus:ring-2 focus:ring-brand/15"
            >
              {taiwanTaxBrackets.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
            {bracket.note && <p className="mt-2 text-xs leading-6 text-ink-muted">{bracket.note}</p>}
          </div>

          <div className="grid gap-3 min-[360px]:grid-cols-2">
            {inputs.map(({ label, value, set }, i) => (
              <label key={label} className={`flex min-w-0 flex-col justify-end text-sm font-bold text-ink ${i === 0 ? "min-[360px]:col-span-2" : ""}`}>
                {label}
                <input id={`ownership-field-${i}`} type="number" inputMode="decimal" step="any" min={0} value={value}
                  aria-invalid={invalid[i]} aria-describedby={invalid[i] ? "ownership-error" : undefined}
                  onChange={event => set(event.target.value)}
                  className="mt-1.5 h-11 w-full rounded-control border border-stroke-strong bg-surface px-2 text-base font-medium text-ink tabular-nums focus:border-brand aria-invalid:border-brand" />
              </label>
            ))}
          </div>
        </div>

        <aside id="ownership-result" aria-live="polite" className="min-w-0 scroll-mt-3 rounded-card border border-stroke bg-surface p-4 shadow-card sm:p-6">
          {error ? <p id="ownership-error" className="text-sm font-bold text-brand">{error}</p> : <>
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
              <span className="font-extrabold tabular-nums text-ink">{Number(annualKm) > 0 ? `${result.costPerKm} 元／km` : "無行駛里程"}</span>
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
          </>}
        </aside>
      </div>
    </div>
  );
}
