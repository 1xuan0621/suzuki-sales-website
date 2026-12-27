"use client";

import { createContext, useState, type ReactNode } from "react";
import CompareProvider from "./CarCompareProvider";
import ConsultationProvider from "./ConsultationProvider";

// Pass a requested monthly payment between calculators in memory only.
// Never put a visitor's financing assumptions in URLs or browser storage.
type Payment = { car: string; version: string; amount: number };
export const PaymentContext = createContext<{
  payment: Payment | null;
  setPayment: (value: Payment | null) => void;
}>({ payment: null, setPayment: () => {} });

export default function SiteProviders({ children }: { children: ReactNode }) {
  const [payment, setPayment] = useState<Payment | null>(null);
  return <PaymentContext.Provider value={{ payment, setPayment }}>
    <CompareProvider><ConsultationProvider>{children}</ConsultationProvider></CompareProvider>
  </PaymentContext.Provider>;
}
