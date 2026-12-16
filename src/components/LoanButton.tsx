"use client";

import { useLoan } from "./LoanModal";

export default function LoanButton({ type, amount, className, children }: { type?: string; amount?: number; className?: string; children: React.ReactNode }) {
  const { openLoan } = useLoan();
  return (
    <button type="button" className={className} onClick={() => openLoan({ type, amount })}>
      {children}
    </button>
  );
}
