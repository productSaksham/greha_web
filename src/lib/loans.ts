export const LOAN_TYPES = [
  { id: "home-loan", title: "Home loan", short: "To buy or build your home", desc: "For a flat, builder floor or house you want to buy or build." },
  { id: "balance-transfer", title: "Balance transfer", short: "Move your loan to a better rate", desc: "Shift your existing home loan to another lender and lower your EMI." },
  { id: "loan-against-property", title: "Loan against property", short: "Raise money against your property", desc: "Use your own property to fund business, education or a wedding." },
] as const;

/** The loan amount is in lakh: more than 0 and at most 10000. */
export const AMOUNT_MAX = 10000;
export const amountOk = (n: number) => Number.isFinite(n) && n > 0 && n <= AMOUNT_MAX;

export const EMPLOYMENT = ["Salaried", "Self-employed"] as const;

/** Keep only the 10 digits (drops spaces, dashes, +91 or 0 in front). */
export function cleanMobile(v: string): string {
  let d = v.replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return d;
}
export const mobileOk = (v: string) => /^[6-9]\d{9}$/.test(cleanMobile(v));
export const pincodeOk = (v: string) => /^\d{6}$/.test(v.trim());

/** Send a lead to our own route. Returns a plain message when something goes wrong. */
export async function postLead(url: string, body: Record<string, unknown>): Promise<{ ok: boolean; message: string }> {
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string };
    if (res.ok && data.ok) return { ok: true, message: "" };
    return { ok: false, message: data.message || "Sorry, we could not send this just now. Please try again." };
  } catch {
    return { ok: false, message: "Sorry, we could not reach the server. Please check your connection and try again." };
  }
}

/**
 * The database checks every lead and says what is wrong in plain words ("Enter a valid 10-digit mobile number.").
 * Show that to the visitor. Any other kind of error gets a general message. Never log what the person typed.
 */
export function leadError(error: { code?: string; message?: string }): string {
  const generic = "Sorry, we could not send your request just now. Please try again, or call us.";
  const m = (error.message ?? "").trim();
  return error.code === "P0001" && m && m.length <= 200 ? m : generic;
}
