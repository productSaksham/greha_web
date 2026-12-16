"use client";

import { useState } from "react";
import { inr } from "@/lib/format";
import { useLoan } from "./LoanModal";

const amtText = (a: number) => (a >= 100 ? "₹" + (a / 100).toFixed(2).replace(/\.?0+$/, "") + " Cr" : "₹" + a + " L");

export default function EmiCalculator() {
  const { openLoan, calcAmount, setCalcAmount } = useLoan();
  const [rate, setRate] = useState(8.5);
  const [yrs, setYrs] = useState(20);
  const amt = calcAmount;

  const P = amt * 1e5;
  const r = rate / 12 / 100;
  const n = yrs * 12;
  const emi = r ? (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : P / n;
  const total = emi * n;

  return (
    <div className="calc">
      <h3>Estimate your EMI</h3>
      <div className="crow">
        <div className="ct"><span>Loan amount</span><b>{amtText(amt)}</b></div>
        <input type="range" min={5} max={500} step={5} value={amt} onChange={(e) => setCalcAmount(Number(e.target.value))} aria-label="Loan amount in lakh" />
      </div>
      <div className="crow">
        <div className="ct"><span>Interest rate (a year)</span><b>{rate.toFixed(1)}%</b></div>
        <input type="range" min={6.5} max={14} step={0.1} value={rate} onChange={(e) => setRate(Number(e.target.value))} aria-label="Interest rate" />
      </div>
      <div className="crow">
        <div className="ct"><span>Tenure</span><b>{yrs} {yrs === 1 ? "year" : "years"}</b></div>
        <input type="range" min={1} max={30} step={1} value={yrs} onChange={(e) => setYrs(Number(e.target.value))} aria-label="Tenure in years" />
      </div>
      <div className="cres">
        <div>
          <span style={{ fontSize: 13, color: "var(--mut)" }}>Monthly EMI</span>
          <div className="big">{inr(emi)}</div>
        </div>
        <div>
          <div className="sm">{inr(total - P)}</div>
          <small>Total interest</small>
          <div className="sm" style={{ marginTop: 8 }}>{inr(total)}</div>
          <small>Total payable</small>
        </div>
      </div>
      <p className="cnote">For illustration only. Your rate, EMI and approval depend on the lender.</p>
      <button className="btn pri lg block" style={{ marginTop: 18 }} onClick={() => openLoan({ amount: amt })}>Get a call back</button>
    </div>
  );
}
