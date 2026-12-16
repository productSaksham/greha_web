"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { CheckIcon, CloseIcon } from "./Icons";
import { E_BHK, E_FLOOR, E_STEPS, E_TYPES, enquiryBody, enquiryFor, stepErrors, type EnquiryForm } from "@/lib/enquiry";
import { postLead } from "@/lib/loans";
import type { Property } from "@/lib/properties";
import { priceText } from "@/lib/format";
import { titleOf } from "@/lib/properties";

type Ctx = { openEnquiry: () => void };
const EnquiryCtx = createContext<Ctx>({ openEnquiry: () => {} });
export const useEnquiry = () => useContext(EnquiryCtx);

export function EnquiryProvider({ property, localities, children }: { property: Property; localities: string[]; children: React.ReactNode }) {
  const [n, setN] = useState(0);
  const [open, setOpen] = useState(false);
  const openEnquiry = useCallback(() => { setN((x) => x + 1); setOpen(true); }, []);
  return (
    <EnquiryCtx.Provider value={{ openEnquiry }}>
      {children}
      {open && <EnquiryWindow key={n} property={property} localities={localities} onClose={() => setOpen(false)} />}
    </EnquiryCtx.Provider>
  );
}

export function EnquireButton({ className, children }: { className?: string; children: React.ReactNode }) {
  const { openEnquiry } = useEnquiry();
  return <button type="button" className={className} onClick={openEnquiry}>{children}</button>;
}

const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" className={`pill${on ? " on" : ""}`} onClick={onClick} aria-pressed={on}>{children}</button>;
}
function OCard({ on, onClick, title, text }: { on: boolean; onClick: () => void; title: string; text: string }) {
  return (
    <button type="button" className={`ocard${on ? " on" : ""}`} onClick={onClick} aria-pressed={on}>
      <b>{title}</b><span>{text}</span>
    </button>
  );
}

function EnquiryWindow({ property: p, localities, onClose }: { property: Property; localities: string[]; onClose: () => void }) {
  const [f, setF] = useState<EnquiryForm>(() => enquiryFor(p, localities));
  const [step, setStep] = useState(1);
  const [err, setErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [done, setDone] = useState<{ first: string; phone: string } | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const set = <K extends keyof EnquiryForm>(k: K, v: EnquiryForm[K]) => { setF((o) => ({ ...o, [k]: v })); setErr((o) => (k in o ? { ...o, [k]: "" } : o)); };

  const title = titleOf(p);
  const rent = f.intent === "Rent in";
  const res = f.cat === "Residential";
  const sub = `${p.locality} · ${priceText(p.price, p.listing)}`;

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", key); };
  }, [onClose]);

  // Each step starts at the top, and the name box gets the cursor on step 3
  useEffect(() => {
    boxRef.current?.scrollTo?.({ top: 0 });
    if (step === 3) { const t = setTimeout(() => document.getElementById("en-name")?.focus({ preventScroll: true }), 50); return () => clearTimeout(t); }
  }, [step]);

  const pickCat = (c: "Residential" | "Commercial") => {
    if (c === f.cat) return;
    // The property type choices differ, so start from the sensible ones for this category
    const first = E_TYPES[c][0][0];
    setF((o) => ({ ...o, cat: c, types: c === "Commercial" ? ["Shop"] : [E_TYPES.Residential.some(([v]) => v === p.type) ? p.type : first], bhks: c === "Commercial" ? [] : [String(Math.min(p.bhk && p.bhk > 0 ? p.bhk : 2, 4))] }));
  };
  const pickIntent = (i: "Buy" | "Rent in") => {
    if (i !== f.intent) setF((o) => ({ ...o, intent: i, bMin: "", bMax: "" })); // lakh and rupees per month are different numbers
  };

  async function next(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    const x = stepErrors(f, step);
    setErr(x); setProblem("");
    if (Object.keys(x).length) return;
    if (step < 6) { setStep(step + 1); setErr({}); return; }
    for (let n = 1; n <= 6; n++) {
      const y = stepErrors(f, n);
      if (Object.keys(y).length) { setStep(n); setErr(y); return; }
    }
    setBusy(true);
    const r = await postLead("/api/leads/enquiry", enquiryBody(f, p.slug));
    setBusy(false);
    if (r.ok) setDone({ first: f.name.trim().split(/\s+/)[0], phone: f.phone.trim() });
    else setProblem(r.message); // keep everything typed
  }

  if (done) {
    return (
      <div className="lmask" role="dialog" aria-modal="true" aria-label="Enquiry sent">
        <div className="lmbox">
          <div className="lmhd" style={{ justifyContent: "flex-end" }}>
            <button className="lmx" onClick={onClose} aria-label="Close"><CloseIcon /></button>
          </div>
          <div className="thanks">
            <div className="ok"><CheckIcon /></div>
            <h2>Thank you, {done.first}</h2>
            <p>We have noted your interest in the {title} in {p.locality}. We will call you within one working day on {done.phone}.</p>
          </div>
          <button className="btn dark lg block" onClick={onClose}>Done</button>
        </div>
      </div>
    );
  }

  const st = E_STEPS[step - 1];
  const bad = (k: string) => (err[k] ? " bad" : "");
  return (
    <div className="lmask" role="dialog" aria-modal="true" aria-label="Enquire about this property">
      <div className="lmbox emw" ref={boxRef}>
        <button className="lmx emx" onClick={onClose} aria-label="Close"><CloseIcon /></button>
        <aside className="emside">
          <div className="emlab">Enquiry</div>
          <div className="eprop2"><b>{title}</b><span>{sub}</span></div>
          <ol className="emsteps">
            {E_STEPS.map((s, i) => (
              <li key={s[0]}>
                <button type="button" className={i + 1 === step ? "cur" : i + 1 < step ? "past" : ""} onClick={() => { setStep(i + 1); setErr({}); }}>
                  <i>{i + 1 < step ? <CheckIcon /> : i + 1}</i>{s[0]}
                </button>
              </li>
            ))}
          </ol>
        </aside>
        <form className="emmain" onSubmit={next} noValidate>
          <div className="emmob">
            <span>Step {step} of 6 · {st[0]}</span>
            <div className="emprog"><div style={{ width: `${Math.round((step / 6) * 100)}%` }} /></div>
            <div className="eprop2" style={{ marginTop: 12 }}><b>{title}</b><span>{sub}</span></div>
          </div>
          <h2>{st[1]}</h2>
          <p className="sub">{st[2]}</p>
          <div className="embody">
            {step === 1 && (
              <div className="ocards">
                <OCard on={res} onClick={() => pickCat("Residential")} title="Residential" text="Flats, builder floors, independent houses" />
                <OCard on={!res} onClick={() => pickCat("Commercial")} title="Commercial" text="Shops" />
              </div>
            )}
            {step === 2 && (
              <div className="ocards">
                <OCard on={!rent} onClick={() => pickIntent("Buy")} title="Buy" text="Looking to buy a property" />
                <OCard on={rent} onClick={() => pickIntent("Rent in")} title="Take on rent" text="Looking for a place to rent" />
              </div>
            )}
            {step === 3 && (
              <div className="row2">
                <div className={`f${bad("name")}`}>
                  <label htmlFor="en-name">Your name</label>
                  <input id="en-name" className="in" autoComplete="name" maxLength={100} value={f.name} onChange={(e) => set("name", e.target.value)} />
                  <div className="fe" role={err.name ? "alert" : undefined}>{err.name}</div>
                </div>
                <div className={`f${bad("phone")}`}>
                  <label htmlFor="en-phone">Mobile number</label>
                  <input id="en-phone" className="in" inputMode="numeric" autoComplete="tel" placeholder="10-digit number" value={f.phone} onChange={(e) => set("phone", e.target.value)} />
                  <div className="fe" role={err.phone ? "alert" : undefined}>{err.phone}</div>
                </div>
              </div>
            )}
            {step === 4 && (
              <>
                {res && (
                  <div className={`f${bad("bhks")}`}>
                    <span className="lab">BHK <span className="opt">pick one or more</span></span>
                    <div className="pills">{E_BHK.map(([v, l]) => <Pill key={v} on={f.bhks.includes(v)} onClick={() => set("bhks", toggle(f.bhks, v))}>{l}</Pill>)}</div>
                    <div className="fe">{err.bhks}</div>
                  </div>
                )}
                <div className={`f${bad("types")}`}>
                  <span className="lab">Type <span className="opt">pick one or more</span></span>
                  <div className="pills">{E_TYPES[f.cat].map(([v, l]) => <Pill key={v} on={f.types.includes(v)} onClick={() => set("types", toggle(f.types, v))}>{l}</Pill>)}</div>
                  <div className="fe">{err.types}</div>
                </div>
                <div className="row2">
                  <div className={`f${bad("area")}`}>
                    <label htmlFor="en-area">Minimum area</label>
                    <input id="en-area" className="in" type="number" min="1" inputMode="numeric" value={f.area} onChange={(e) => set("area", e.target.value)} />
                    <div className="fe">{err.area}</div>
                  </div>
                  <div className="f">
                    <span className="lab">Area unit</span>
                    <div className="pills" style={{ paddingTop: 2 }}>
                      <Pill on={f.unit === "sqft"} onClick={() => set("unit", "sqft")}>Sq ft</Pill>
                      <Pill on={f.unit === "sqyd"} onClick={() => set("unit", "sqyd")}>Sq yd</Pill>
                    </div>
                  </div>
                </div>
              </>
            )}
            {step === 5 && (
              <div className="row2">
                <div className={`f${bad("bMin")}`}>
                  <label htmlFor="en-bmin">{rent ? "From (₹ per month)" : "From (₹ lakh)"}</label>
                  <input id="en-bmin" className="in" type="number" min="0" inputMode="numeric" value={f.bMin} onChange={(e) => set("bMin", e.target.value)} />
                  <div className="fe">{err.bMin}</div>
                </div>
                <div className={`f${bad("bMax")}`}>
                  <label htmlFor="en-bmax">{rent ? "Up to (₹ per month)" : "Up to (₹ lakh)"}</label>
                  <input id="en-bmax" className="in" type="number" min="0" inputMode="numeric" value={f.bMax} onChange={(e) => set("bMax", e.target.value)} />
                  <div className="fe">{err.bMax}</div>
                </div>
              </div>
            )}
            {step === 6 && (
              <>
                <div className={`f${bad("locs")}`}>
                  <span className="lab">Localities <span className="opt">pick one or more</span></span>
                  <div className="pills">{localities.map((l) => <Pill key={l} on={f.locs.includes(l)} onClick={() => set("locs", toggle(f.locs, l))}>{l}</Pill>)}</div>
                  <div className="fe">{err.locs}</div>
                </div>
                <div className="f">
                  <span className="lab">Floor</span>
                  <div className="pills">{E_FLOOR.map(([v, l]) => <Pill key={v} on={f.floor === v} onClick={() => set("floor", v)}>{l}</Pill>)}</div>
                </div>
                <div className="f">
                  <span className="lab">Parking</span>
                  <div className="pills">
                    <Pill on={f.parking === "no"} onClick={() => set("parking", "no")}>Not needed</Pill>
                    <Pill on={f.parking === "yes"} onClick={() => set("parking", "yes")}>Needed</Pill>
                  </div>
                </div>
                <div className={`f${bad("ok")}`} style={{ marginTop: 8 }}>
                  <label className="chk">
                    <input type="checkbox" checked={f.ok} onChange={(e) => set("ok", e.target.checked)} />
                    <span>I agree to be contacted by Greha about this property.</span>
                  </label>
                  <div className="fe">{err.ok}</div>
                </div>
              </>
            )}
            {problem && <div className="formerr" role="alert">{problem}</div>}
          </div>
          <div className="emfoot">
            <button type="button" className="btn txt" onClick={() => (step === 1 ? onClose() : (setStep(step - 1), setErr({}), setProblem("")))}>{step === 1 ? "Cancel" : "Back"}</button>
            <button className="btn pri" type="submit" disabled={busy}>{step === 6 ? (busy ? "Sending…" : "Send enquiry") : "Next"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
