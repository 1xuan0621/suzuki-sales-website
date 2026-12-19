"use client";

import { useState } from "react";
import { plateCalendarThrough, plateDeadline, plateRulesFrom, type PlateMethod } from "@/lib/plate-deadline";

const formatDay = new Intl.DateTimeFormat("zh-TW", {
  timeZone: "UTC", year: "numeric", month: "numeric", day: "numeric", weekday: "short",
}).format;

function DeadlineResult({ method, date }: { method: PlateMethod; date: string }) {
  if (!date) return method === "selection"
    ? <p>遇到連假怎麼算？以 2026/12/24 轉帳成功為例，跳過 12/25 至 12/27 連假，12/28 是第一個工作日，最晚要在 12/29 收件截止前領牌。</p>
    : <p>選擇決標日後，這裡會顯示預估領牌期限。</p>;
  const result = plateDeadline(method, date);
  if (!result) return <p>日期或推算結果超出已核對範圍，請向領牌所站確認期限。</p>;

  const holiday = result.method === "auction" && result.suggested !== result.date;
  return <>
    <p className="text-sm font-bold text-brand">
      {result.method === "selection" ? "預估最晚領牌日" : "三個月期滿日估算"}
    </p>
    <p className="my-1 text-xl font-black text-ink sm:text-2xl">{formatDay(result.date)}</p>
    {result.method === "selection"
      ? <p>第一個工作日是 {formatDay(result.firstWorkday)}。請在第二個工作日收件截止前辦妥領牌。</p>
      : holiday
        ? <p>期滿日逢休假，建議在 <strong>{formatDay(result.suggested)}</strong> 或更早辦妥。請向招標所站確認能否順延。</p>
        : <p>請依當次標售公告確認實際受理時間，預留送件時間。</p>}
  </>;
}

export default function GuidePlateDeadline() {
  const [method, setMethod] = useState<PlateMethod>("selection");
  const [date, setDate] = useState("");
  const selection = method === "selection";

  return <div className="mt-5 rounded-card border border-stroke bg-surface p-4 text-ink-body shadow-card sm:p-6">
    <div className="grid gap-4 sm:grid-cols-2">
      <fieldset className="min-w-0">
        <legend className="mb-2 text-sm font-bold text-ink">辦理方式</legend>
        <div className="grid grid-cols-2 gap-1 rounded-control bg-surface-muted p-1">
          {(["selection", "auction"] as const).map((value) => <label key={value} className="cursor-pointer">
            <input type="radio" name="plate-method" value={value} checked={method === value}
              onChange={() => { setMethod(value); setDate(""); }} className="peer sr-only" />
            <span className="flex min-h-11 items-center justify-center rounded-lg text-sm font-bold peer-checked:bg-surface peer-checked:text-brand peer-checked:shadow-card peer-focus-visible:outline-2 peer-focus-visible:outline-brand">
              {value === "selection" ? "網路選號" : "網路競標"}
            </span>
          </label>)}
        </div>
      </fieldset>
      <div className="min-w-0">
        <label htmlFor="plate-date" className="mb-2 block text-sm font-bold text-ink">{selection ? "轉帳成功日" : "決標日"}（台灣時間）</label>
        <div className="flex gap-2">
          <input id="plate-date" type="date" value={date} min={plateRulesFrom} max={plateCalendarThrough}
            onChange={(event) => setDate(event.target.value)} aria-describedby="plate-rule plate-range"
            className="h-[52px] min-w-0 flex-1 rounded-control border border-stroke-strong bg-surface px-2 text-base text-ink sm:px-3" />
          <button type="button" className="cursor-pointer rounded-control border border-stroke-strong px-3 text-sm font-bold text-brand hover:bg-brand-soft"
            onClick={() => setDate(new Date(Date.now() + 8 * 3_600_000).toISOString().slice(0, 10))}>今天</button>
        </div>
      </div>
    </div>
    <p id="plate-rule" className="mt-3 text-sm leading-6">
      {selection
        ? "轉帳成功日不計，從隔天起算兩個工作日，跳過週末、國定假日及補假。"
        : "得標者通常須在決標後 24 小時內繳款，依當次公告為準。領牌期限從決標次日起算三個月，連假也計入。"}
    </p>
    <div role="status" aria-atomic="true" className="mt-4 rounded-control bg-brand-soft p-4 text-sm leading-6">
      <DeadlineResult method={method} date={date} />
    </div>
    <p id="plate-range" className="mt-3 text-xs leading-5 text-ink-muted">
      依 {plateRulesFrom} 生效的規定與政府辦公日曆試算至 {plateCalendarThrough}。臨時停班、個別所站收件時間及公告異動請另行確認。
    </p>
  </div>;
}
