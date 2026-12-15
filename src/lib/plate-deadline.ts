export type PlateMethod = "selection" | "auction";

// 公路局選號及招標作業規定第七點自 2026-06-04 生效。
// 人事行政總處 115、116 年辦公日曆（https://data.gov.tw/dataset/14718）
// 僅列平日放假日，這兩年沒有週末補班。擴充年份須一併查核補班與補假。
export const plateRulesFrom = "2026-06-04";
export const plateCalendarThrough = "2027-12-31";
const holidays = new Set([
  "2026-06-19", "2026-09-25", "2026-09-28", "2026-10-09", "2026-10-26", "2026-12-25",
  "2027-01-01", "2027-02-04", "2027-02-05", "2027-02-08", "2027-02-09", "2027-02-10",
  "2027-03-01", "2027-04-05", "2027-04-06", "2027-04-30", "2027-06-09", "2027-09-15",
  "2027-09-28", "2027-10-11", "2027-10-25", "2027-12-24", "2027-12-31",
]);

// Treat the input as a Taiwan calendar date. UTC arithmetic avoids client time zone offsets.
const day = 86_400_000;
const calendarEnd = Date.parse(plateCalendarThrough);
const isoDate = (ms: number) => new Date(ms).toISOString().slice(0, 10);

function isWorkday(ms: number) {
  const weekday = new Date(ms).getUTCDay();
  return weekday !== 0 && weekday !== 6 && !holidays.has(isoDate(ms));
}

export function plateDeadline(method: PlateMethod, input: string) {
  const event = Date.parse(input);
  if (!Number.isFinite(event) || input !== isoDate(event) || input < plateRulesFrom || event > calendarEnd) return null;

  if (method === "selection") {
    let firstWorkday: number | undefined;
    for (let date = event + day; date <= calendarEnd; date += day) {
      if (!isWorkday(date)) continue;
      if (firstWorkday !== undefined) return { method, date, firstWorkday };
      firstWorkday = date;
    }
    return null;
  }

  // 決標次日起算三個月。對應日的前一天為末日，無對應日則取該月月底。
  const start = new Date(event + day);
  const year = start.getUTCFullYear();
  const month = start.getUTCMonth() + 3;
  const date = Math.min(Date.UTC(year, month, start.getUTCDate() - 1), Date.UTC(year, month + 1, 0));
  if (date > calendarEnd) return null;

  // A specific auction may have its own deadline. Never promise an extension.
  let suggested = date;
  while (!isWorkday(suggested)) suggested -= day;
  return { method, date, suggested };
}
