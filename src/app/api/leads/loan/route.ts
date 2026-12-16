import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { EMPLOYMENT, LOAN_TYPES, amountOk, cleanMobile, leadError, mobileOk, pincodeOk } from "@/lib/loans";

const fail = (message: string, status = 400) => NextResponse.json({ ok: false, message }, { status });

export async function POST(req: Request) {
  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return fail("Please check the details and try again.");
  }
  const name = String(b.name ?? "").trim().slice(0, 100);
  const phoneRaw = String(b.phone ?? "");
  const loanType = String(b.loanType ?? "");
  const amount = Number(b.amountLakh);
  const employment = String(b.employment ?? "");
  const income = Number(b.income);
  const pincode = String(b.pincode ?? "").trim();
  const location = String(b.location ?? "").trim().slice(0, 120);

  if (!name) return fail("Please enter your name.");
  if (!mobileOk(phoneRaw)) return fail("Please enter a valid 10-digit mobile number.");
  if (!LOAN_TYPES.some((t) => t.title === loanType)) return fail("Please choose a loan type.");
  if (!amountOk(amount)) return fail("Please enter a loan amount of more than 0 and up to 10000 lakh.");
  if (!(EMPLOYMENT as readonly string[]).includes(employment)) return fail("Please choose salaried or self-employed.");
  if (!(income > 0) || !Number.isFinite(income)) return fail("Please enter your monthly income.");
  if (!pincodeOk(pincode)) return fail("Please enter a valid 6-digit pincode.");
  if (!location) return fail("Please enter your location.");

  const { error } = await supabase().rpc("create_loan_lead", {
    p_name: name,
    p_phone: cleanMobile(phoneRaw),
    p_loan_type: loanType,
    p_amount_lakh: amount,
    p_employment: employment,
    p_income: income,
    p_pincode: pincode,
    p_location: location,
  });
  if (error) {
    console.error("create_loan_lead failed, code:", error.code ?? "none"); // never log the person's details
    return fail(leadError(error), error.code === "P0001" ? 400 : 500);
  }
  return NextResponse.json({ ok: true });
}
