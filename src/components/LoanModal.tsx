"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { CheckIcon, CloseIcon } from "./Icons";
import { EMPLOYMENT, LOAN_TYPES, amountOk, mobileOk, pincodeOk, postLead } from "@/lib/loans";

type OpenOpts = { type?: string; amount?: number };
type Ctx = { openLoan: (o?: OpenOpts) => void; chosenType: string; calcAmount: number; setCalcAmount: (n: number) => void };
const LoanCtx = createContext<Ctx>({ openLoan: () => {}, chosenType: "", calcAmount: 50, setCalcAmount: () => {} });
export const useLoan = () => useContext(LoanCtx);

export function LoanProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState<{ type: string; amount: number; n: number } | null>(null);
  const [chosenType, setChosenType] = useState("");
  const [calcAmount, setCalcAmount] = useState(50);
  const counter = useRef(0);

  const openLoan = useCallback(
    (o: OpenOpts = {}) => {
      const type = o.type || chosenType || "Home loan";
      setChosenType(type);
      setOpen({ type, amount: o.amount ?? calcAmount, n: ++counter.current });
    },
    [chosenType, calcAmount],
  );

  return (
    <LoanCtx.Provider value={{ openLoan, chosenType, calcAmount, setCalcAmount }}>
      {children}
      {open && <LoanForm key={open.n} initialType={open.type} initialAmount={open.amount} onType={setChosenType} onClose={() => setOpen(null)} />}
    </LoanCtx.Provider>
  );
}

function Field({ id, label, error, children }: { id?: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className={`f${error ? " bad" : ""}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      <div className="fe" role={error ? "alert" : undefined}>{error}</div>
    </div>
  );
}

function LoanForm({ initialType, initialAmount, onType, onClose }: { initialType: string; initialAmount: number; onType: (t: string) => void; onClose: () => void }) {
  const [v, setV] = useState({ type: initialType, amount: String(initialAmount), income: "", emp: "", name: "", mobile: "", pin: "", loc: "", ok: false });
  const [err, setErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [done, setDone] = useState<{ first: string; mobile: string } | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const set = (k: keyof typeof v, val: string | boolean) => setV((o) => ({ ...o, [k]: val }));

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    const t = setTimeout(() => nameRef.current?.focus({ preventScroll: true }), 60);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", key);
      clearTimeout(t);
    };
  }, [onClose]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    const x: Record<string, string> = {};
    if (!v.type) x.type = "Choose a loan type.";
    if (!amountOk(Number(v.amount))) x.amount = "Enter an amount above 0 and up to 10000 lakh.";
    if (!(Number(v.income) > 0)) x.income = "Enter your monthly income.";
    if (!v.emp) x.emp = "Choose salaried or self-employed.";
    if (!v.name.trim()) x.name = "Enter your name.";
    if (!mobileOk(v.mobile)) x.mobile = "Enter a 10-digit mobile number.";
    if (!pincodeOk(v.pin)) x.pin = "Enter a 6-digit pincode.";
    if (!v.loc.trim()) x.loc = "Enter your location.";
    if (!v.ok) x.ok = "Please tick this to continue.";
    setErr(x);
    setProblem("");
    if (Object.keys(x).length) return;
    setBusy(true);
    const r = await postLead("/api/leads/loan", {
      name: v.name.trim(), phone: v.mobile.trim(), loanType: v.type, amountLakh: Number(v.amount),
      employment: v.emp, income: Number(v.income), pincode: v.pin.trim(), location: v.loc.trim(),
    });
    setBusy(false);
    if (r.ok) setDone({ first: v.name.trim().split(/\s+/)[0], mobile: v.mobile.trim() });
    else setProblem(r.message); // keep everything typed
  }

  return (
    <div className="lmask" role="dialog" aria-modal="true" aria-label={done ? "Request received" : "Get a call back"}>
      <div className="lmbox">
        {done ? (
          <>
            <div className="lmhd" style={{ justifyContent: "flex-end" }}>
              <button className="lmx" onClick={onClose} aria-label="Close"><CloseIcon /></button>
            </div>
            <div className="thanks">
              <div className="ok"><CheckIcon /></div>
              <h2>Thank you, {done.first}</h2>
              <p>We will call you within one working day on {done.mobile}.</p>
            </div>
            <button className="btn dark lg block" onClick={onClose}>Done</button>
          </>
        ) : (
          <>
            <div className="lmhd">
              <h2>Get a call back</h2>
              <button className="lmx" onClick={onClose} aria-label="Close"><CloseIcon /></button>
            </div>
            <p className="sub">Tell us a little about the loan. We call you within one working day.</p>
            <form onSubmit={submit} noValidate>
              <div className={`f${err.type ? " bad" : ""}`}>
                <span className="lab">Loan type</span>
                <div className="pills">
                  {LOAN_TYPES.map((t) => (
                    <button key={t.id} type="button" className={`pill${v.type === t.title ? " on" : ""}`} onClick={() => { set("type", t.title); onType(t.title); }}>
                      {t.title}
                    </button>
                  ))}
                </div>
                <div className="fe">{err.type}</div>
              </div>
              <div className="row2">
                <Field id="lm-amount" label="Loan amount (₹ lakh)" error={err.amount}>
                  <input id="lm-amount" className="in" type="number" min="1" inputMode="decimal" value={v.amount} onChange={(e) => set("amount", e.target.value)} placeholder="For example, 45" />
                </Field>
                <Field id="lm-income" label="Monthly income (₹)" error={err.income}>
                  <input id="lm-income" className="in" type="number" min="1" inputMode="numeric" value={v.income} onChange={(e) => set("income", e.target.value)} placeholder="For example, 85000" />
                </Field>
              </div>
              <div className={`f${err.emp ? " bad" : ""}`}>
                <span className="lab">Employment type</span>
                <div className="pills">
                  {EMPLOYMENT.map((x) => (
                    <button key={x} type="button" className={`pill${v.emp === x ? " on" : ""}`} onClick={() => set("emp", x)}>{x}</button>
                  ))}
                </div>
                <div className="fe">{err.emp}</div>
              </div>
              <div className="row2">
                <Field id="lm-name" label="Your name" error={err.name}>
                  <input id="lm-name" ref={nameRef} className="in" autoComplete="name" value={v.name} onChange={(e) => set("name", e.target.value)} />
                </Field>
                <Field id="lm-mobile" label="Mobile number" error={err.mobile}>
                  <input id="lm-mobile" className="in" inputMode="numeric" autoComplete="tel" placeholder="10-digit number" value={v.mobile} onChange={(e) => set("mobile", e.target.value)} />
                </Field>
              </div>
              <div className="row2">
                <Field id="lm-pin" label="Pincode" error={err.pin}>
                  <input id="lm-pin" className="in" inputMode="numeric" maxLength={6} placeholder="6 digits" value={v.pin} onChange={(e) => set("pin", e.target.value)} />
                </Field>
                <Field id="lm-loc" label="Location" error={err.loc}>
                  <input id="lm-loc" className="in" placeholder="For example, Kanhaiya Nagar" value={v.loc} onChange={(e) => set("loc", e.target.value)} />
                </Field>
              </div>
              <div className={`f${err.ok ? " bad" : ""}`}>
                <label className="chk">
                  <input type="checkbox" checked={v.ok} onChange={(e) => set("ok", e.target.checked)} />
                  <span>I agree to be contacted by Greha about this loan enquiry.</span>
                </label>
                <div className="fe">{err.ok}</div>
              </div>
              {problem && <div className="formerr" role="alert">{problem}</div>}
              <button className="btn pri lg block" type="submit" disabled={busy}>{busy ? "Sending…" : "Get a call back"}</button>
              <p className="cnote" style={{ textAlign: "center" }}>Greha helps you choose and apply. Approval, rate and terms are decided by the lender.</p>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
