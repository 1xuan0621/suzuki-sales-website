"use client";

import { useContext, useRef, useState } from "react";
import { PaymentContext } from "./SiteProviders";
import { useRouter, useSearchParams } from "next/navigation";
import { carVersions, homeCars } from "@/data/site";
import { DEFAULT_LOAN, LOAN_TERMS } from "@/data/constants";
import { calculateLoan, priceFromBudget, type LoanTerms } from "@/lib/loan";

const options = homeCars.flatMap((car) =>
  carVersions(car.id).map(({ name, priceTwd }) => ({
    car: car.id,
    version: car.id === "e-vitara" ? name : "",
    label: car.id === "e-vitara" ? `${car.name} ${name}` : car.name,
    value: String(priceTwd),
  })),
);

const control = "h-11 w-full min-w-0 rounded-control border border-stroke-strong bg-surface px-3 text-base font-medium text-ink tabular-nums focus:border-brand";
const label = "block min-w-0 text-sm font-bold text-ink-body";
const money = (value: number) => Math.round(value).toLocaleString("zh-TW");
const amount = (value: number) => `${money(value)} 元`;
const validAmount = (n: number) => Number.isSafeInteger(n) && n >= 0;

function AmountField({ id, title, value, setValue, placeholder = "0" }: {
  id: string;
  title: string;
  value: string;
  setValue: (value: string) => void;
  placeholder?: string;
}) {
  return <label htmlFor={id} className={label}>
    {title}
    <span className="group/amount relative mt-1.5 block">
      <input
        id={id} type="number" min={0} step={1} inputMode="numeric" value={value}
        className={control} placeholder={placeholder}
        onChange={(event) => setValue(event.target.valueAsNumber < 0 ? "0" : event.target.value)}
      />
      {value && validAmount(Number(value)) && <span aria-hidden="true"
        className="pointer-events-none absolute inset-y-px right-3 left-3 flex items-center overflow-hidden bg-surface text-base font-medium tabular-nums group-focus-within/amount:hidden">
        {money(Number(value))}
      </span>}
    </span>
  </label>;
}

// Only prices from the catalogue are carried in the URL. The rest of the
// calculator inputs stay in the current browser tab.
export function CatalogLoanCalculator() {
  const value = useSearchParams().get("price");
  const initial = options.find((option) => option.value === value)?.value;
  return <LoanCalculator key={initial} standalone initialPrice={initial} />;
}

export default function LoanCalculator({ standalone = false, initialPrice }: {
  standalone?: boolean;
  initialPrice?: string;
}) {
  const router = useRouter();
  const { setPayment } = useContext(PaymentContext);
  const priceMode = useRef<HTMLButtonElement>(null);
  const [reverse, setReverse] = useState(false);
  const [priceInput, setPrice] = useState(initialPrice ?? "800000");
  const [selected, setSelected] = useState(initialPrice ?? "");
  const [budget, setBudget] = useState("12000");
  const [ratio, setRatio] = useState(DEFAULT_LOAN.ratio);
  const [months, setMonths] = useState(DEFAULT_LOAN.months);
  const [rate, setRate] = useState(String(DEFAULT_LOAN.annualRate));
  const [fee, setFee] = useState("");
  const [balloon, setBalloon] = useState("");

  function applyExample(price: number) {
    setReverse(false);
    setSelected("");
    setPrice(String(price));
    setRatio(DEFAULT_LOAN.ratio);
    setMonths(DEFAULT_LOAN.months);
    setRate(String(DEFAULT_LOAN.annualRate));
    setFee(String(DEFAULT_LOAN.fee));
    setBalloon(String(DEFAULT_LOAN.balloon));
    priceMode.current?.focus({ preventScroll: true });
    priceMode.current?.scrollIntoView({ block: "start" });
  }

  const terms = { months, annualRate: Number(rate), fee: Number(fee), balloon: Number(balloon) };
  const base = Number(reverse ? budget : priceInput);
  function quoteFor(term: number) {
    const settings = { ...terms, months: term };
    const price = reverse ? priceFromBudget(base, ratio, settings) : base;
    const principal = Math.round(price * ratio / 100);
    return calculateLoan({ ...settings, price, downPayment: price - principal });
  }
  const quote = quoteFor(months);
  function validationMessage() {
    if (!validAmount(base) || !base) return reverse ? "每月預算請填正整數元。" : "車價請填正整數元。";
    if (!validAmount(terms.fee) || !validAmount(terms.balloon)) return "手續費和尾款請填整數元。";
    if (!rate || !Number.isFinite(terms.annualRate) || terms.annualRate < 0) return "請輸入年利率，零利率請填 0。";
    if (!quote.price || quote.principal < terms.balloon) {
      return reverse ? "月付預算不足，請降低尾款或提高預算。" : "尾款不可超過貸款本金。";
    }
    if (!validAmount(Math.ceil(quote.total))) return "金額過大，請確認輸入數字。";
    return "";
  }
  const error = validationMessage();
  const vehicle = !reverse && options.find(option => option.value === selected);

  return (
    <section aria-label="車貸試算" className={standalone ? "mt-6" : "mx-auto mt-6 w-[calc(100%-28px)] border-t border-stroke pt-7 sm:w-[calc(100%-88px)]"}>
      {!standalone && <h2 className="mb-4 text-2xl font-bold text-ink">車貸試算與方案比較</h2>}
      <div className="grid overflow-hidden rounded-card border border-stroke bg-surface shadow-card lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <div className="grid min-w-0 content-center gap-4 p-4 sm:gap-5 sm:p-6">
          <div role="group" aria-label="試算方式" className="grid grid-cols-2 gap-1 rounded-xl bg-surface-muted p-1">
            {["車價算月付", "月付反推車價"].map((mode, index) => (
              <button type="button" key={mode} ref={index === 0 ? priceMode : undefined} aria-pressed={reverse === Boolean(index)}
                className="min-h-11 scroll-mt-6 cursor-pointer rounded-lg px-1 text-sm font-bold text-ink-muted hover:text-brand aria-pressed:bg-white aria-pressed:text-brand aria-pressed:shadow-sm"
                onClick={() => setReverse(Boolean(index))}>{mode}</button>
            ))}
          </div>

          <a href="#loan-result" className="flex min-h-11 items-center justify-between gap-2 rounded-control bg-brand-soft px-3 py-2 text-sm font-bold text-brand lg:hidden">
            <span>{error || `${reverse ? "車價上限" : "月付約"} ${amount(reverse ? quote.price : quote.monthly)}`}</span>
            <span className="shrink-0 text-xs">看明細 ↓</span>
          </a>

          {reverse ? <AmountField id="loan-budget" title="每月預算（元）" value={budget} setValue={setBudget} /> :
            <div className="grid min-w-0 gap-3 sm:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
              <label htmlFor="loan-car" className={label}>選擇車款
                <select id="loan-car" className={`${control} mt-1.5`} value={selected} onChange={(event) => {
                  setSelected(event.target.value);
                  if (event.target.value) setPrice(event.target.value);
                }}>
                  <option value="">手動輸入車價</option>
                  {options.map((item) => <option key={item.label} value={item.value}>{item.label} · {Number(item.value) / 10000} 萬</option>)}
                </select>
              </label>
              <AmountField id="loan-price" title="車價（元）" value={priceInput} setValue={(value) => {
                setPrice(value);
                setSelected("");
              }} />
            </div>
          }

          <div className="grid min-w-0 gap-3 sm:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
            <div>
              <div className="flex justify-between text-sm font-bold">
                <label htmlFor="loan-ratio" className="text-ink-body">貸款成數</label>
                <span className="text-brand">{ratio}%<span className="ml-2 text-xs font-medium text-ink-muted">頭期 {100 - ratio}%</span></span>
              </div>
              <input id="loan-ratio" type="range" min={50} max={90} step={5} value={ratio}
                aria-valuetext={`貸款 ${ratio}%`} onChange={(event) => setRatio(event.target.valueAsNumber)}
                className="mt-1.5 block h-11 w-full cursor-pointer accent-brand" />
            </div>
            <div>
              <label htmlFor="loan-rate" className={label}>年利率（%）</label>
              <div className="mt-1.5 flex gap-2">
                <input id="loan-rate" aria-label="年利率（百分比）" type="number" min={0} step="any"
                  inputMode="decimal" value={rate} className={control} onChange={(event) => setRate(event.target.value)} />
                <button type="button" onClick={() => setRate("0")}
                  className="shrink-0 cursor-pointer rounded-control border border-brand-stroke bg-brand-soft px-3 text-sm font-bold text-brand hover:border-brand">零利率</button>
              </div>
            </div>
          </div>

          <fieldset className="min-w-0">
            <legend className="mb-1.5 text-sm font-bold text-ink-body">貸款期數</legend>
            <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-7">
              {LOAN_TERMS.map((term) => <button type="button" key={term} aria-pressed={months === term}
                className="min-h-11 cursor-pointer rounded-control border border-stroke-strong text-sm font-bold text-ink-body hover:border-brand aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white"
                onClick={() => setMonths(term)}>{term} 期</button>)}
            </div>
          </fieldset>

          <div className="grid grid-cols-2 gap-3">
            <AmountField id="loan-fee" title="手續費（元）" value={fee} setValue={setFee} />
            <AmountField id="loan-balloon" title="期末尾款（元）" value={balloon} setValue={setBalloon} />
          </div>
          <p className="text-xs leading-5 text-ink-muted">手續費於交車時一次付清。尾款在最後一期另付，期間仍計息。兩欄留空視為 0。</p>
        </div>

        <div id="loan-result" className="flex min-w-0 scroll-mt-3 flex-col justify-center gap-5 bg-[#302e2c] p-5 text-white tabular-nums sm:p-7" aria-live="polite">
          <div>
            <p className="flex items-center justify-between text-sm font-bold">
              {reverse ? "可負擔車價上限" : "每月應付金額"}
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs">{months} 期</span>
            </p>
            <p className="mt-2 flex flex-wrap items-baseline gap-2">
              <strong className="text-[clamp(2rem,4vw,2.75rem)] leading-tight tracking-tight">
                {error ? "—" : money(reverse ? quote.price : quote.monthly)}
              </strong>
              <span className="text-sm text-stone-300">元{!reverse && " / 月"}</span>
            </p>
          </div>

          {error ? <div>
            <p role="alert" className="text-sm font-medium text-red-200">{error}</p>
            {base === 0 && !reverse && <dl className="mt-4 space-y-2 text-sm"><Line name="頭期款" value="0 元" /><Line name="貸款本金" value="0 元" /></dl>}
          </div> : <>
            <dl className="space-y-2.5 border-y border-white/20 py-4 text-sm">
              <Line name={reverse ? "每月應付" : "車價"} value={amount(reverse ? quote.monthly : quote.price)} />
              <Line name="頭期款" value={amount(quote.downPayment)} />
              <Line name="貸款本金" value={amount(quote.principal)} />
              <Line name="總利息" value={amount(quote.interest)} />
              <Line name="手續費" value={amount(terms.fee)} />
              <Line name="期末尾款" value={amount(terms.balloon)} />
            </dl>
            <dl className="space-y-1.5 text-sm [&>div:first-child]:mb-3 [&>div:first-child]:text-base">
              <Line name="購車總支出" value={amount(quote.total)} />
              <Line name="交車先付" value={amount(quote.downPayment + terms.fee)} />
              {terms.balloon > 0 && <Line name="最後一期含尾款" value={amount(quote.monthly + terms.balloon)} />}
            </dl>
            <p className="text-xs leading-5 text-stone-300">{reverse && "預算只含每月本息，另備頭期款、手續費與尾款。"}總支出含頭期款、全部月付、手續費與尾款，未含保險與領牌費。</p>
            {vehicle && <button type="button" className="min-h-11 cursor-pointer rounded-control bg-surface px-2 py-2 text-sm font-bold text-ink hover:bg-surface-muted"
              onClick={() => {
                const { car, version } = vehicle;
                setPayment({ car, version, amount: Math.round(quote.monthly) });
                router.push(`/tools/car-ownership-cost?car=${car}${version ? `&version=${version}` : ""}`);
              }}>
              帶入月付，算 {vehicle.label} 每月總花費 →
            </button>}
          </>}
        </div>
      </div>

      <div className="mt-4 space-y-4">
        {!error && <section className="rounded-card border border-stroke bg-surface p-4 shadow-card sm:p-6">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-1">
            <h3 className="text-lg font-bold text-ink">各期數一次比較</h3>
            <p className="text-xs text-ink-muted">年利率 {terms.annualRate}% · 貸款 {ratio}% · 單位為元</p>
          </div>
          <table aria-label="貸款期數比較" className="w-full text-right text-xs tabular-nums sm:text-sm">
            <thead className="bg-surface-muted text-ink-muted">
              <tr><th scope="col" className="py-2 pl-1 text-left">期數</th><th scope="col">{reverse ? "車價上限" : "月付金"}</th><th scope="col">{reverse ? "頭期款" : "總利息"}</th><th scope="col" className="pr-1">總支出</th></tr>
            </thead>
            <tbody className="divide-y divide-stroke">
              {LOAN_TERMS.map((n) => {
                const item = quoteFor(n);
                if (!item.price || item.principal < terms.balloon || !validAmount(Math.ceil(item.total))) return null;
                return <tr key={n} className={n === months ? "bg-brand-soft font-bold text-brand" : "text-ink-body"}>
                  <th scope="row" className="py-3 pl-1 text-left">{n} 期</th>
                  <td>{money(reverse ? item.price : item.monthly)}<span className="sr-only"> 元</span></td>
                  <td>{money(reverse ? item.downPayment : item.interest)}</td>
                  <td className="pr-1">{money(item.total)}</td>
                </tr>;
              })}
            </tbody>
          </table>
          <p className="mt-3 text-xs leading-5 text-ink-muted">{reverse && "各期數依同一月付預算分別回推車價。"}採固定利率、本息平均攤還，依未取整數字計算總額，再四捨五入至元。實際條件以銀行核貸為準。</p>
        </section>}
        <OfferComparison price={error ? 0 : quote.price} ratio={ratio} terms={terms} standalone={standalone} />
        {standalone && <LoanExamples onApply={applyExample} />}
      </div>
    </section>
  );
}

function LoanExamples({ onApply }: { onApply: (price: number) => void }) {
  const { ratio, months, annualRate, fee, balloon } = DEFAULT_LOAN;
  return <section id="loan-examples" className="scroll-mt-3 rounded-card border border-stroke bg-surface px-2 py-4 shadow-card min-[360px]:px-4 sm:p-6">
    <h2 className="text-balance text-lg font-bold text-ink">車貸 50 萬、60 萬、80 萬，每月繳多少？</h2>
    <p className="my-3 text-sm leading-6 text-ink-body">
      假設頭期款 {100 - ratio}%、固定年利率 {annualRate}%、分 {months} 期本息平均攤還，手續費 {amount(fee)}、尾款 {amount(balloon)}。
      套用範例後，可調整利率和期數重算。
    </p>
    <table aria-label="車貸本金與月付範例" className="w-full text-right text-xs tabular-nums sm:text-sm">
      <thead className="bg-surface-muted text-ink-muted">
        <tr>
          <th scope="col" className="py-2 pl-1 text-left">貸款本金</th>
          <th scope="col">月付金</th>
          <th scope="col">總利息</th>
          <th scope="col" className="w-12 min-[360px]:w-14"><span className="sr-only">帶入試算</span></th>
        </tr>
      </thead>
      <tbody className="divide-y divide-stroke">
        {[500000, 600000, 800000].map((principal) => {
          const price = Math.round(principal * 100 / ratio);
          const example = calculateLoan({ ...DEFAULT_LOAN, price, downPayment: price - principal });
          return <tr key={principal} className="text-ink-body">
            <th scope="row" className="py-2 pl-1 text-left">
              {principal / 10000} 萬
              <span className="block text-xs font-normal text-ink-muted">車價 {price / 10000} 萬</span>
            </th>
            <td className="font-bold whitespace-nowrap text-ink">{amount(example.monthly)}</td>
            <td className="whitespace-nowrap">{amount(example.interest)}</td>
            <td>
              <button type="button" onClick={() => onApply(price)} aria-label={`套用車貸 ${principal / 10000} 萬範例`}
                className="min-h-11 min-w-11 cursor-pointer rounded-control border border-brand-stroke bg-brand-soft font-bold text-brand hover:border-brand">
                套用
              </button>
            </td>
          </tr>;
        })}
      </tbody>
    </table>
    <p className="mt-3 text-xs leading-5 text-ink-muted">月付金和總利息分別四捨五入至元。範例僅供試算，實際條件以銀行核貸為準。</p>
  </section>;
}

function Line({ name, value }: { name: string; value: string }) {
  return <div className="flex items-baseline justify-between gap-2">
    <dt className="text-stone-300">{name}</dt><dd className="text-right font-bold">{value}</dd>
  </div>;
}

function OfferComparison({ price, ratio, terms, standalone }: {
  price: number;
  ratio: number;
  terms: LoanTerms;
  standalone: boolean;
}) {
  const [discount, setDiscount] = useState("");
  const [finance, setFinance] = useState(false);
  const [zeroFee, setZeroFee] = useState("");

  // Keep the comparison fields when the price or rate is temporarily empty.
  if (!price) return null;

  const discountedPrice = price - Number(discount);
  const offerFee = zeroFee === "" ? terms.fee : Number(zeroFee);
  const zero = calculateLoan({
    ...terms, annualRate: 0, fee: offerFee, price, downPayment: price - Math.round(price * ratio / 100),
  });
  const other = calculateLoan({
    ...terms, price: discountedPrice,
    downPayment: finance ? discountedPrice - Math.round(discountedPrice * ratio / 100) : discountedPrice,
    fee: finance ? terms.fee : 0,
    balloon: finance ? terms.balloon : 0,
  });
  const invalid = !validAmount(Number(discount)) || discountedPrice <= 0
    ? "折扣請填整數元，且須低於原車價。"
    : !validAmount(offerFee) || !validAmount(Math.ceil(zero.total))
      ? "請確認零利率方案手續費金額。"
      : finance && other.principal < terms.balloon ? "折扣後的貸款本金低於尾款，請調整尾款或折扣。" : "";
  const difference = Math.round(zero.total) - Math.round(other.total);
  const otherName = finance ? "折扣後貸款" : "現金付清";
  const rows = [
    ["成交價", zero.price, other.price],
    ["手續費", offerFee, finance ? terms.fee : 0],
    ["交車先付", zero.downPayment + offerFee, other.downPayment + (finance ? terms.fee : 0)],
    ["月付金", zero.monthly, other.monthly],
    ["期末尾款", terms.balloon, finance ? terms.balloon : 0],
    ["總利息", 0, other.interest],
    ["總支出", zero.total, other.total],
  ] as const;

  return <details id="loan-offers" open={standalone} className="group scroll-mt-3 rounded-card border border-stroke bg-surface shadow-card">
    <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-card p-4 font-bold text-ink sm:p-6 sm:text-lg [&::-webkit-details-marker]:hidden">
      零利率與現金折扣比較
      <span aria-hidden="true" className="text-xl leading-none text-brand group-open:hidden">＋</span>
      <span aria-hidden="true" className="hidden text-xl leading-none text-brand group-open:inline">－</span>
    </summary>
    <div className="grid gap-5 px-4 pb-5 sm:px-6 sm:pb-6 lg:grid-cols-[2fr_3fr] lg:gap-8">
      <div className="grid content-start gap-4">
        <p className="text-sm leading-6 text-ink-body">以原車價 {amount(price)} 試算。零利率方案沿用上方成數、期數和尾款，可另填手續費。</p>
        <AmountField id="loan-zero-fee" title="零利率手續費（元）" value={zeroFee} setValue={setZeroFee} placeholder={`同上方手續費 ${money(terms.fee)}`} />
        <AmountField id="loan-discount" title="現金折扣（元）" value={discount} setValue={setDiscount} placeholder="輸入報價單上的折扣" />
        <label htmlFor="loan-discount-method" className={label}>折扣後付款方式
          <select id="loan-discount-method" className={`${control} mt-1.5`}
            value={finance ? "loan" : "cash"} onChange={(event) => setFinance(event.target.value === "loan")}>
            <option value="cash">一次付清</option>
            <option value="loan">折扣後貸款（年利率 {terms.annualRate}%）</option>
          </select>
        </label>
        <p className="text-xs leading-5 text-ink-muted">{finance ? "折扣後依上方貸款條件重算本金與月付，請先確認可同時享有折扣與貸款。" : "現金付清以折扣後車價一次支付，免計貸款手續費和尾款。"}</p>
      </div>
      <div className="min-w-0" aria-live="polite">
        {invalid ? <p role="alert" className="text-sm text-brand">{invalid}</p> : <>
          <table aria-label="零利率與折扣方案比較" className="w-full text-right text-xs tabular-nums sm:text-sm">
            <thead className="bg-surface-muted text-ink-muted">
              <tr><th className="py-2 pl-1 text-left" scope="col">單位為元</th><th scope="col">零利率</th><th className="pr-1" scope="col">{otherName}</th></tr>
            </thead>
            <tbody className="divide-y divide-stroke">
              {rows.map(([item, a, b]) => <tr key={item} className="text-ink-body last:bg-brand-soft last:font-bold last:text-brand">
                <th className="py-2.5 pl-1 text-left font-medium" scope="row">{item}</th>
                <td>{money(a)}</td><td className="pr-1">{money(b)}</td>
              </tr>)}
            </tbody>
          </table>
          <p className="mt-3 text-sm font-bold leading-6 text-ink">
            {discount === "" ? "填入折扣金額，即可比較總支出。" :
              difference === 0 ? "兩個方案總支出相同。" : `${difference > 0 ? otherName : "零利率"}方案的總支出少 ${amount(Math.abs(difference))}。`}
          </p>
          <p className="mt-1 text-xs leading-5 text-ink-muted">交車先付金額已含手續費。僅比較付款總額，未計資金時間價值。</p>
        </>}
      </div>
    </div>
  </details>;
}
