import type { CarId } from "@/data/site";
import { ownershipCarPresets, taiwanTaxBrackets, type TaxBracket } from "@/data/tools";

// Shared assumptions for the vehicle page example and the editable calculator.
export const DEFAULT_OWNERSHIP = {
  annualKm: 12000,
  fuelPrice: 30,
  electricPrice: 4.5,
  annualInsurance: 25000,
  annualMaintenance: 12000,
  monthlyParking: 3000,
  monthlyLoan: 0,
};

export function calculateOwnershipCost(bracket: TaxBracket, efficiency: number, costs: typeof DEFAULT_OWNERSHIP) {
  const { annualKm, fuelPrice, electricPrice, annualInsurance, annualMaintenance, monthlyParking, monthlyLoan } = costs;
  const unitPrice = bracket.energy === "ev" ? electricPrice : fuelPrice;
  const annualEnergy = Math.round((annualKm / efficiency) * unitPrice);
  const annualTax = bracket.licenseTax + bracket.fuelFee;
  const insurance = Math.round(annualInsurance);
  const maintenance = Math.round(annualMaintenance);
  const parking = Math.round(monthlyParking * 12);
  const loan = Math.round(monthlyLoan * 12);
  const annualTotal = annualTax + annualEnergy + insurance + maintenance + parking + loan;
  const monthlyAverage = Math.round(annualTotal / 12);
  const costPerKm = annualKm > 0 ? Math.round((annualTotal / annualKm) * 10) / 10 : 0;
  return { annualTotal, monthlyAverage, costPerKm, annualTax, annualEnergy, insurance, maintenance, parking, loan };
}

export function estimateOwnershipCost(carId: CarId) {
  const preset = ownershipCarPresets.find((item) => item.carId === carId);
  const bracket = taiwanTaxBrackets.find((item) => item.id === preset?.bracketId);
  if (!preset || !bracket) throw new Error(`Missing ownership data for ${carId}`);
  return calculateOwnershipCost(bracket, preset.efficiency, DEFAULT_OWNERSHIP);
}
