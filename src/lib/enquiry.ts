import { cleanMobile, mobileOk } from "./loans";
import type { Property } from "./properties";

/** What the enquiry form asks, in the same six steps as the dashboard's "New lead" form. */
export const E_TYPES: Record<"Residential" | "Commercial", [string, string][]> = {
  Residential: [["Flat", "Flat / Apartment"], ["Builder floor", "Builder floor"], ["House", "Independent house"]],
  Commercial: [["Shop", "Shop"]],
};
export const E_BHK: [string, string][] = [["1", "1 BHK"], ["2", "2 BHK"], ["3", "3 BHK"], ["4", "4+ BHK"]];
export const E_FLOOR: [string, string][] = [["Any", "Any"], ["Ground", "Ground"], ["1-3", "1st to 3rd"], ["4+", "4th and above"]];
export const E_STEPS: [string, string, string][] = [
  ["Category", "What are you looking for?", "Start with the type of property."],
  ["Looking to", "What do you want to do?", ""],
  ["Your details", "How can we reach you?", "We will call you to talk about this property."],
  ["Requirement", "What do you need?", "We filled this in from the property. Change anything that is not right."],
  ["Budget", "What is your budget?", "We filled this in from the property price. Change it if you like."],
  ["Preferences", "Any preferences?", "Pick the areas and details that matter to you."],
];

export type Category = "Residential" | "Commercial";
export type Intent = "Buy" | "Rent in";

export type EnquiryForm = {
  cat: Category;
  intent: Intent;
  bhks: string[];
  types: string[];
  area: string;
  unit: "sqft" | "sqyd";
  bMin: string;
  bMax: string;
  locs: string[];
  floor: string;
  parking: "yes" | "no";
  name: string;
  phone: string;
  ok: boolean;
};

/** Fill the form from the property the visitor is looking at (they can change anything). */
export function enquiryFor(p: Property, localities: string[]): EnquiryForm {
  const rent = p.listing === "rent";
  const cat: Category = p.category === "commercial" ? "Commercial" : "Residential";
  const known = E_TYPES[cat].map(([v]) => v);
  const sqft = /sq\s*ft/i.test(p.areaUnit);
  return {
    cat,
    intent: rent ? "Rent in" : "Buy",
    bhks: cat === "Residential" && p.bhk ? [String(Math.min(Math.max(p.bhk, 1), 4))] : [],
    types: known.includes(p.type) ? [p.type] : [],
    area: p.area ? String(Math.max(10, Math.round((p.area * 0.9) / 10) * 10)) : "",
    unit: sqft ? "sqft" : "sqyd",
    bMin: rent ? String(Math.round((p.price * 0.8) / 500) * 500) : String(Math.round((p.price * 0.8) / 1e5)),
    bMax: rent ? String(Math.round(p.price)) : String(Math.round(p.price / 1e5)),
    locs: p.locality && localities.includes(p.locality) ? [p.locality] : [],
    floor: "Any",
    parking: p.parking && p.parking > 0 ? "yes" : "no",
    name: "",
    phone: "",
    ok: false,
  };
}

/** Errors for one step (1 to 6). Same rules as the dashboard's form. */
export function stepErrors(f: EnquiryForm, step: number): Record<string, string> {
  const e: Record<string, string> = {};
  const res = f.cat === "Residential";
  if (step === 3) {
    if (!f.name.trim()) e.name = "Enter your name.";
    if (!mobileOk(f.phone)) e.phone = "Enter a 10-digit mobile number.";
  }
  if (step === 4) {
    if (res && !f.bhks.length) e.bhks = "Pick at least one BHK.";
    if (!f.types.length) e.types = "Pick at least one type.";
    if (!(Number(f.area) > 0)) e.area = "Enter the minimum area.";
  }
  if (step === 5) {
    if (f.bMin === "" || !(Number(f.bMin) >= 0)) e.bMin = "Enter the lowest budget.";
    if (!(Number(f.bMax) > 0)) e.bMax = "Enter the highest budget.";
    else if (f.bMin !== "" && Number(f.bMin) > Number(f.bMax)) e.bMax = "This must be more than the lowest budget.";
  }
  if (step === 6) {
    if (!f.locs.length) e.locs = "Pick at least one locality.";
    if (f.locs.length > 12) e.locs = "Pick at most 12 localities.";
    if (!f.ok) e.ok = "Please tick this to continue.";
  }
  return e;
}

/** The body the form sends to /api/leads/enquiry. */
export function enquiryBody(f: EnquiryForm, slug: string) {
  return {
    name: f.name.trim(), phone: f.phone.trim(), slug, category: f.cat, intent: f.intent,
    bhks: f.cat === "Residential" ? f.bhks : [], types: f.types, minArea: Number(f.area), areaUnit: f.unit,
    budgetMin: Number(f.bMin), budgetMax: Number(f.bMax), localities: f.locs, floorPref: f.floor, parking: f.parking,
  };
}

const isStrArr = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string");

/**
 * Check what arrived at our route (anyone can call it, not only our form).
 * Returns a plain message for the first problem, or the clean values for the database function.
 * The database checks everything again, this only saves a trip and keeps junk away.
 */
export function cleanEnquiry(b: Record<string, unknown>): { error: string } | { args: Record<string, unknown> } {
  const name = String(b.name ?? "").trim();
  const slug = String(b.slug ?? "").trim().toLowerCase();
  if (!name || name.length > 100) return { error: "Please enter your name." };
  if (!mobileOk(String(b.phone ?? ""))) return { error: "Please enter a valid 10-digit mobile number." };
  if (!/^[a-z0-9-]{3,60}$/.test(slug)) return { error: "We could not find this property. Please reload the page." };
  const category = b.category;
  if (category !== "Residential" && category !== "Commercial") return { error: "Please choose Residential or Commercial." };
  if (b.intent !== "Buy" && b.intent !== "Rent in") return { error: "Please choose Buy or Rent in." };
  const bhks = b.bhks ?? [];
  const types = b.types ?? [];
  const locs = b.localities ?? [];
  if (!isStrArr(bhks) || !isStrArr(types) || !isStrArr(locs)) return { error: "Please check the details and try again." };
  if (bhks.length > 4 || types.length > 4 || locs.length > 12) return { error: "Please check the details and try again." };
  if (category === "Residential" && !bhks.length) return { error: "Please pick at least one BHK." };
  if (category === "Commercial" && bhks.length) return { error: "BHK is only for residential properties." };
  if (!types.length) return { error: "Please pick at least one property type." };
  if (!locs.length) return { error: "Please pick at least one locality." };
  const area = Number(b.minArea);
  if (!Number.isFinite(area) || area <= 0 || area > 1_000_000) return { error: "Minimum area must be more than 0." };
  if (b.areaUnit !== "sqft" && b.areaUnit !== "sqyd") return { error: "Please choose Sq ft or Sq yd." };
  const bMin = Number(b.budgetMin);
  const bMax = Number(b.budgetMax);
  if (!Number.isFinite(bMin) || bMin < 0) return { error: "Please enter the lowest budget." };
  if (!Number.isFinite(bMax) || bMax <= 0 || bMax > 1_000_000_000) return { error: "Please enter the highest budget." };
  if (bMin > bMax) return { error: "The lowest budget cannot be more than the highest." };
  if (!E_FLOOR.some(([v]) => v === b.floorPref)) return { error: "Please choose a floor preference." };
  if (b.parking !== "yes" && b.parking !== "no") return { error: "Please choose whether parking is needed." };
  return {
    args: {
      p_name: name, p_phone: cleanMobile(String(b.phone)), p_slug: slug, p_category: category, p_intent: b.intent,
      p_bhks: bhks, p_types: types, p_min_area: area, p_area_unit: b.areaUnit, p_budget_min: bMin, p_budget_max: bMax,
      p_localities: locs, p_floor_pref: b.floorPref, p_parking: b.parking,
    },
  };
}
