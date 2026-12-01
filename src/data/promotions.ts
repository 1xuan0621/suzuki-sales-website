export interface Promotion {
  title: string;
  summary: string;
  terms: string;
  startsAt: string;
  endsAt: string;
  periodLabel: string;
  sourceUrl: string;
}

// Explicit Taiwan offsets prevent the offer period from depending on visitor timezone.
export const decemberCampaign = {
  title: "2026 年 12 月購車禮遇",
  reviewedAt: "2026-12-01",
  startsAt: "2026-12-01T00:00:00+08:00",
  // The official campaign includes December 31; January 1 is the exclusive end.
  endsAt: "2027-01-01T00:00:00+08:00",
  periodLabel: "2026/12/01–2026/12/31",
  sourceUrl: "https://www.taiwansuzuki.com.tw/news/712",
} as const;

export function isPromotionActive(promotion: Promotion, now: number): boolean {
  return now >= Date.parse(promotion.startsAt) && now < Date.parse(promotion.endsAt);
}
