import { calculateOwnershipCost, DEFAULT_OWNERSHIP } from "@/lib/ownership-cost";
import { calculateLoan } from "@/lib/loan";
import { DEFAULT_LOAN } from "./constants";
import { cars, carVersions, eVitaraPriceSource } from "./site";
import { ownershipCarPresets, taiwanTaxBrackets } from "./tools";

export const catalogPricesReviewedAt = "2026-12-28";

export const catalogPriceSources = [
  ["台灣 Suzuki 車價", "https://www.taiwansuzuki.com.tw/"],
  ["eVitara 版本售價", eVitaraPriceSource],
  ["使用牌照稅額", "https://tytax.tycg.gov.tw/cp.aspx?n=4452"],
  ["公路養管費額", "https://www.thb.gov.tw/cp.aspx?Create=1&n=224"],
  ["臺北市電動車牌照稅", "https://www.etax.nat.gov.tw/etwmain/announcement/news/j6G3VQQ"],
  ["電動車養管費免徵規定", "https://law.moj.gov.tw/LawClass/LawAll.aspx?PCODE=K0040007"],
  ...cars.map(car => [`${car.name} 規格表`, car.detail.specUrl]),
];

export const catalogPrices = cars.flatMap(car => {
  return carVersions(car.id).map(({ name, priceTwd }) => {
    const electric = car.id === "e-vitara";
    const version = electric ? name : "";
    const preset = ownershipCarPresets.find(item => item.carId === car.id && item.version === version);
    const tax = taiwanTaxBrackets.find(item => item.id === preset?.bracketId);
    if (!preset || !tax) throw new Error(`Missing ownership data for ${name}`);
    const { annualTotal, annualTax, annualEnergy } = calculateOwnershipCost(tax, preset.efficiency, DEFAULT_OWNERSHIP);
    const { monthly, downPayment } = calculateLoan({
      ...DEFAULT_LOAN,
      price: priceTwd,
      downPayment: priceTwd - Math.round(priceTwd * DEFAULT_LOAN.ratio / 100),
    });
    return {
      id: car.id,
      name: car.name,
      version,
      priceTwd,
      downPayment,
      monthly: Math.round(monthly),
      efficiency: `${preset.efficiency} ${electric ? "km/kWh" : "km/L"}`,
      annualTax,
      annualTotal,
      annualEnergy,
    };
  });
}).sort((a, b) => a.priceTwd - b.priceTwd);
