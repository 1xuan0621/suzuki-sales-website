import assert from "node:assert/strict";
import test from "node:test";
import { isPromotionActive, decemberCampaign } from "../src/data/promotions.ts";

test("campaign boundaries follow Taiwan time, with an exclusive end", () => {
  const cases = [
    ["2026-11-30T15:59:59.999Z", false],
    ["2026-11-30T16:00:00.000Z", true],
    ["2026-12-31T15:59:59.999Z", true],
    ["2026-12-31T16:00:00.000Z", false],
  ];
  for (const [instant, active] of cases) {
    assert.equal(isPromotionActive(decemberCampaign, Date.parse(instant)), active, `${decemberCampaign.sourceUrl}: ${instant}`);
  }
});
