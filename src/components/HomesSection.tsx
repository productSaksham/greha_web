"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowIcon } from "./Icons";
import PropertyCard from "./PropertyCard";
import type { Property } from "@/lib/properties";

export default function HomesSection({
  sale,
  rent,
  localities,
}: {
  sale: Property[];
  rent: Property[];
  localities: string[];
}) {
  const [tab, setTab] = useState<"sale" | "rent">("sale");
  const list = tab === "sale" ? sale : rent;

  return (
    <section className="sec" id="homes">
      <div className="wrap">
        <div className="sh">
          <h2>Find your next home</h2>
          <div className="sh-right">
            <div className="tabs" role="tablist">
              <button role="tab" aria-selected={tab === "sale"} className={tab === "sale" ? "on" : ""} onClick={() => setTab("sale")}>
                For sale
              </button>
              <button role="tab" aria-selected={tab === "rent"} className={tab === "rent" ? "on" : ""} onClick={() => setTab("rent")}>
                For rent
              </button>
            </div>
            <Link className="link" href={tab === "sale" ? "/buy" : "/rent"}>
              See all <ArrowIcon />
            </Link>
          </div>
        </div>

        {list.length ? (
          <div className="grid">
            {list.slice(0, 3).map((p) => (
              <PropertyCard key={p.slug} p={p} />
            ))}
          </div>
        ) : (
          <p className="none">No {tab === "sale" ? "homes for sale" : "homes for rent"} to show right now. Please check back soon.</p>
        )}

        {localities.length > 0 && (
          <div className="locs">
            {localities.slice(0, 5).map((l) => (
              <Link key={l} href={`/${tab === "sale" ? "buy" : "rent"}?cat=residential&loc=${encodeURIComponent(l)}`}>
                {l}
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
