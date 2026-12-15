export interface LoanTerms {
  months: number;
  annualRate: number;
  fee: number;
  balloon: number;
}

interface LoanInput extends LoanTerms {
  price: number;
  downPayment: number;
}

// Present value of a $1 payment at the end of each month. log1p/expm1
// avoid cancellation at the small rates entered in the manual rate field.
function paymentFactor(rate: number, months: number) {
  return rate === 0 ? months : -Math.expm1(-months * Math.log1p(rate)) / rate;
}

// The fee is paid up front. The balloon stays outstanding until the last
// instalment, so it accrues interest over the full term.
export function calculateLoan({ price, downPayment, months, annualRate, fee, balloon }: LoanInput) {
  const principal = price - downPayment;
  const rate = annualRate / 1200;
  const monthly = (principal - balloon) / paymentFactor(rate, months) + balloon * rate;
  const interest = rate === 0 ? 0 : Math.max(0, monthly * months + balloon - principal);
  return { price, downPayment, principal, monthly, interest, total: price + fee + interest };
}

// Invert the same payment schedule. Round down to whole TWD so the actual
// amortised payment stays within the monthly budget after principal rounding.
export function priceFromBudget(budget: number, ratio: number, { annualRate, months, balloon }: LoanTerms) {
  const rate = annualRate / 1200;
  const available = budget - balloon * rate;
  if (available < 0) return 0;
  const principal = Math.floor(available * paymentFactor(rate, months) + balloon);
  return Math.floor(principal * 100 / ratio);
}
