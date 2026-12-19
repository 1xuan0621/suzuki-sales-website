import { calculateLoan } from "@/lib/loan";
import { DEFAULT_LOAN } from "./constants";
import { cars, carVersions, eVitaraPriceSource } from "./site";
import { getCarSpecificationFacts } from "./specifications";
import { ownershipCarPresets, taiwanTaxBrackets } from "./tools";

export const catalogPricesReviewedAt = "2026-12-15";

export const catalogPriceSources = [
  ["台灣 Suzuki 車價", "https://www.taiwansuzuki.com.tw/"],
  ["eVitara 版本售價", eVitaraPriceSource],
  ["使用牌照稅額", "https://www.citax.gov.tw/VehicleLicenseTax/StaticPage/AboutLicenseTax"],
  ["公路養管費額", "https://www.thb.gov.tw/cp.aspx?Create=1&n=224"],
  ["臺北市電動車牌照稅", "https://www.etax.nat.gov.tw/etwmain/announcement/news/j6G3VQQ"],
  ["電動車養管費免徵規定", "https://law.moj.gov.tw/LawClass/LawAll.aspx?PCODE=K0040007"],
  ...cars.map(car => [`${car.name} 規格表`, car.detail.specUrl]),
];

export const catalogPrices = cars.flatMap(car => {
  const facts = getCarSpecificationFacts(car.id);
  const preset = ownershipCarPresets.find(item => item.carId === car.id);
  const tax = taiwanTaxBrackets.find(item => item.id === preset?.bracketId);
  if (!tax) throw new Error(`Missing tax bracket for ${car.id}`);

  return carVersions(car.id).map(({ name, priceTwd }) => {
    const electric = car.id === "e-vitara";
    const efficiency = name === facts.frontDrive ? facts.frontKmPerKwh
      : name === facts.allWheelDrive ? facts.allWheelKmPerKwh : facts.fuelEconomyKml;
    if (typeof efficiency !== "number") throw new Error(`Missing energy efficiency for ${name}`);
    const { monthly, downPayment } = calculateLoan({
      ...DEFAULT_LOAN,
      price: priceTwd,
      downPayment: priceTwd - Math.round(priceTwd * DEFAULT_LOAN.ratio / 100),
    });
    return {
      id: car.id,
      name: car.name,
      version: electric ? name : "",
      priceTwd,
      downPayment,
      monthly: Math.round(monthly),
      efficiency: `${efficiency} ${electric ? "km/kWh" : "km/L"}`,
      annualTax: tax.licenseTax + tax.fuelFee,
    };
  });
}).sort((a, b) => a.priceTwd - b.priceTwd);
