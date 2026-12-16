import { unstable_cache } from "next/cache";
import { supabase } from "./supabase";
import { spotLabel } from "./format";

export type Photo = { spot: string; label: string; url: string };

export type Property = {
  slug: string;
  listing: "sale" | "rent";
  category: string; // "residential" | "commercial" (lower case)
  type: string;
  bhk: number | null;
  bathrooms: number | null;
  locality: string;
  society: string | null;
  landmark: string | null;
  area: number | null;
  areaUnit: string;
  floor: number | null;
  totalFloors: number | null;
  furnishing: string | null;
  parking: number | null;
  facing: string | null;
  age: string | null;
  price: number;
  negotiable: boolean;
  deposit: number | null;
  availability: string | null;
  availableFrom: string | null;
  amenities: string[];
  about: string | null;
  photos: Photo[]; // cover first
};

const COLUMNS =
  "public_slug,listing,category,type,bhk,bathrooms,locality,society,landmark,area,area_unit,floor,total_floors,furnishing,parking,facing,age,price,negotiable,deposit,availability,available_from,amenities,about,photos";

const num = (v: unknown): number | null => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};
const str = (v: unknown): string | null => {
  const s = typeof v === "string" ? v.trim() : "";
  return s ? s : null;
};

function toListing(v: unknown): "sale" | "rent" | null {
  const s = String(v ?? "").toLowerCase();
  if (s.startsWith("rent")) return "rent";
  if (/^(sale|sell|buy)/.test(s)) return "sale";
  return null;
}

function toAmenities(v: unknown): string[] {
  if (Array.isArray(v)) {
    return v
      .map((x) => (typeof x === "string" ? x : x && typeof x === "object" ? String((x as Record<string, unknown>).name ?? (x as Record<string, unknown>).label ?? "") : ""))
      .map((x) => x.trim())
      .filter(Boolean);
  }
  if (v && typeof v === "object") return Object.entries(v as Record<string, unknown>).filter(([, on]) => on === true).map(([k]) => k);
  return [];
}

/** Photos arrive as {spot, url}, already ordered. We keep that order and make sure the cover is first. */
function toPhotos(v: unknown): Photo[] {
  if (!Array.isArray(v)) return [];
  const items = v
    .map((p, i) => {
      if (typeof p === "string") return { spot: "", url: p, cover: false, order: i };
      const o = (p ?? {}) as Record<string, unknown>;
      return {
        spot: String(o.spot ?? o.label ?? ""),
        url: String(o.url ?? ""),
        cover: o.is_cover === true || o.cover === true,
        order: num(o.position ?? o.sort_order ?? o.order ?? o.sort) ?? i,
      };
    })
    .filter((p) => p.url);
  items.sort((a, b) => a.order - b.order);
  const cover = items.findIndex((p) => p.cover);
  if (cover > 0) items.unshift(...items.splice(cover, 1));
  return items.map((p) => ({ spot: p.spot, label: spotLabel(p.spot), url: p.url }));
}

/** Turn one database row into a Property. Returns null if it can't be shown (no slug, price or listing). */
export function toProperty(r: Record<string, unknown>): Property | null {
  const slug = str(r.public_slug);
  const listing = toListing(r.listing);
  const price = num(r.price);
  if (!slug || !listing || price === null) return null;
  // The dashboard stores a sale price in lakh (65 means ₹65 L). A price already in rupees is left alone.
  const rupees = listing === "sale" && price < 100000 ? price * 100000 : price;
  // "sqft", "Sq. ft" and "sq ft" all read as "sq ft".
  const unit = (str(r.area_unit) ?? "sq ft").replace(/^sq\.?\s*ft\.?$/i, "sq ft");
  return {
    slug,
    listing,
    category: String(r.category ?? "residential").toLowerCase(),
    type: str(r.type) ?? "Property",
    bhk: num(r.bhk),
    bathrooms: num(r.bathrooms),
    locality: str(r.locality) ?? "",
    society: str(r.society),
    landmark: str(r.landmark),
    area: num(r.area),
    areaUnit: unit,
    floor: num(r.floor),
    totalFloors: num(r.total_floors),
    furnishing: str(r.furnishing),
    parking: num(r.parking),
    facing: str(r.facing),
    age: str(r.age),
    price: rupees,
    negotiable: r.negotiable === true,
    deposit: num(r.deposit),
    availability: str(r.availability),
    availableFrom: str(r.available_from),
    amenities: toAmenities(r.amenities),
    about: str(r.about),
    photos: toPhotos(r.photos),
  };
}

async function fetchAll(): Promise<Property[]> {
  const { data, error } = await supabase().from("public_properties").select(COLUMNS);
  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => toProperty(r as Record<string, unknown>)).filter((p): p is Property => p !== null);
}

// Read from the database at most once every 60 seconds.
const cachedAll = unstable_cache(fetchAll, ["public_properties"], { revalidate: 60 });

/** All published properties. Read from the view `public_properties` only. */
export async function getProperties(): Promise<Property[]> {
  try {
    return await cachedAll();
  } catch (e) {
    console.error("Could not read public_properties:", e instanceof Error ? e.message : "unknown error");
    return [];
  }
}

export async function getProperty(slug: string): Promise<Property | null> {
  return (await getProperties()).find((p) => p.slug === slug) ?? null;
}

export const titleOf = (p: Property) => (p.bhk && p.bhk > 0 ? `${p.bhk} BHK ${p.type}` : p.type);

/** Distinct localities, most common first. */
export function localitiesOf(list: Property[]): string[] {
  const count = new Map<string, number>();
  for (const p of list) if (p.locality) count.set(p.locality, (count.get(p.locality) ?? 0) + 1);
  return [...count.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([l]) => l);
}
