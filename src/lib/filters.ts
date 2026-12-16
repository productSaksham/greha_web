import type { Property } from "./properties";

export type Listing = "sale" | "rent";
export type Filters = { cat: "residential" | "commercial"; bhk: string; loc: string; bud: string };

export const BUDGETS: Record<Listing, { value: string; label: string }[]> = {
  sale: [
    { value: "0-5000000", label: "Under ₹50 L" },
    { value: "5000000-10000000", label: "₹50 L to ₹1 Cr" },
    { value: "10000000-20000000", label: "₹1 Cr to ₹2 Cr" },
    { value: "20000000-999999999", label: "Above ₹2 Cr" },
  ],
  rent: [
    { value: "0-15000", label: "Under ₹15,000" },
    { value: "15000-30000", label: "₹15,000 to ₹30,000" },
    { value: "30000-60000", label: "₹30,000 to ₹60,000" },
    { value: "60000-9999999", label: "Above ₹60,000" },
  ],
};
export const BHK_OPTIONS = [
  { value: "1", label: "1 BHK" },
  { value: "2", label: "2 BHK" },
  { value: "3", label: "3 BHK" },
  { value: "4", label: "4+ BHK" },
];

type SearchParams = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/** Read ?cat=&bhk=&loc=&bud= from the web address. Anything unknown is ignored. */
export function parseFilters(sp: SearchParams, listing: Listing): Filters {
  const cat = one(sp.cat).toLowerCase() === "commercial" ? "commercial" : "residential";
  const bhk = ["1", "2", "3", "4"].includes(one(sp.bhk)) && cat === "residential" ? one(sp.bhk) : "";
  const bud = BUDGETS[listing].some((b) => b.value === one(sp.bud)) ? one(sp.bud) : "";
  return { cat, bhk, loc: one(sp.loc).slice(0, 80), bud };
}

export function applyFilters(list: Property[], f: Filters): Property[] {
  return list.filter((p) => {
    if (p.category !== f.cat) return false;
    if (f.loc && p.locality !== f.loc) return false;
    if (f.bhk) {
      const n = Number(f.bhk);
      if (n === 4 ? (p.bhk ?? 0) < 4 : p.bhk !== n) return false;
    }
    if (f.bud) {
      const [a, b] = f.bud.split("-").map(Number);
      if (p.price < a || p.price > b) return false;
    }
    return true;
  });
}
