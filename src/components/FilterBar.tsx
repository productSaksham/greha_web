"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Filters } from "@/lib/filters";

type Opt = { value: string; label: string };

export default function FilterBar({
  basePath,
  filters,
  localities,
  budgets,
  bhkOptions,
}: {
  basePath: string;
  filters: Filters;
  localities: string[];
  budgets: Opt[];
  bhkOptions: Opt[];
}) {
  const router = useRouter();
  const [f, setF] = useState(filters);
  const res = f.cat === "residential";

  function go(next: Filters) {
    setF(next);
    const qs = new URLSearchParams({ cat: next.cat });
    if (next.bhk) qs.set("bhk", next.bhk);
    if (next.loc) qs.set("loc", next.loc);
    if (next.bud) qs.set("bud", next.bud);
    router.replace(`${basePath}?${qs.toString()}`, { scroll: false });
  }

  return (
    <div className="fbar">
      <div className="seg">
        {(["residential", "commercial"] as const).map((c) => (
          <button key={c} type="button" className={f.cat === c ? "on" : ""} aria-pressed={f.cat === c} onClick={() => go({ ...f, cat: c, bhk: c === "commercial" ? "" : f.bhk })}>
            {c === "residential" ? "Residential" : "Commercial"}
          </button>
        ))}
      </div>
      {res && (
        <select className="sel" aria-label="BHK" value={f.bhk} onChange={(e) => go({ ...f, bhk: e.target.value })}>
          <option value="">Any BHK</option>
          {bhkOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      )}
      <select className="sel" aria-label="Locality" value={f.loc} onChange={(e) => go({ ...f, loc: e.target.value })}>
        <option value="">Any locality</option>
        {localities.map((l) => <option key={l} value={l}>{l}</option>)}
      </select>
      <select className="sel" aria-label="Budget" value={f.bud} onChange={(e) => go({ ...f, bud: e.target.value })}>
        <option value="">Any budget</option>
        {budgets.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {(f.bhk || f.loc || f.bud) && (
        <Link className="btn" href={`${basePath}?cat=${f.cat}`} replace scroll={false}>Clear filters</Link>
      )}
    </div>
  );
}
