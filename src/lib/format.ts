// Small helpers for showing prices, floors and photo names. No imports, so they are easy to test.

const trim = (n: number, digits: number) => n.toFixed(digits).replace(/\.?0+$/, "");

export const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

/** Sale: ₹92 L or ₹1.45 Cr. Rent: ₹25,000/mo (Indian digit grouping). */
export function priceText(price: number, listing: "sale" | "rent"): string {
  if (listing === "rent") return inr(price) + "/mo";
  if (price >= 1e7) return "₹" + trim(price / 1e7, 2) + " Cr";
  if (price >= 1e5) return "₹" + trim(price / 1e5, 2) + " L";
  return inr(price);
}

/** 0 -> Ground floor, 1 -> 1st floor, 2 -> 2nd floor ... Empty when unknown. */
export function floorText(floor: number | null): string {
  if (floor === null || floor === undefined || Number.isNaN(floor)) return "";
  if (floor === 0) return "Ground floor";
  const s = ["th", "st", "nd", "rd"];
  const v = floor % 100;
  return floor + (s[(v - 20) % 10] || s[v] || s[0]) + " floor";
}

/**
 * Photo spot keys look like "r_kitchen", "r_living", "bed1" or "r_bedroom_1".
 * Remove a one-letter prefix, turn underscores into spaces, put a space before a number,
 * and spell out short names: "Kitchen", "Living", "Bedroom 1".
 * A key that already reads like a name (has a space or a capital) is left alone.
 */
const SPOT_WORDS: Record<string, string> = { bed: "bedroom", bath: "bathroom", br: "bedroom" };

export function spotLabel(key: string): string {
  const raw = (key ?? "").trim();
  if (!raw) return "";
  if (/[\sA-Z]/.test(raw)) return raw;
  const name = raw
    .replace(/^[a-z]_/, "")
    .replace(/_+/g, " ")
    .replace(/([a-z])(\d)/g, "$1 $2")
    .trim()
    .split(" ")
    .map((w) => SPOT_WORDS[w] ?? w)
    .join(" ");
  return name.charAt(0).toUpperCase() + name.slice(1);
}
