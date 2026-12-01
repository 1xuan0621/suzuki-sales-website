import assert from "node:assert/strict";
import test from "node:test";
import { cars } from "../src/data/site";
import { carVersions } from "../src/data/content";
import { carSchema } from "../src/data/seo";

test("advertised starting prices and search offers match the car versions", () => {
  for (const car of cars) {
    assert.equal(Math.min(...carVersions(car.id).map((version) => version.priceTwd)), Number(car.price.replace(/[^0-9.]/g, "")) * 10000);
    for (const locale of ["zh-TW", "en"] as const) {
      const schema = carSchema(car, locale)["@graph"][0];
      assert.ok("offers" in schema);
      assert.deepEqual(schema.offers.map((offer) => offer.price), carVersions(car.id).map((version) => version.priceTwd));
    }
  }
});
