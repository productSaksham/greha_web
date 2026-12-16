import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { leadError } from "@/lib/loans";
import { cleanEnquiry } from "@/lib/enquiry";

const fail = (message: string, status = 400) => NextResponse.json({ ok: false, message }, { status });

export async function POST(req: Request) {
  // Refuse very large bodies before reading them
  const len = Number(req.headers.get("content-length") ?? 0);
  if (len > 20_000) return fail("Please check the details and try again.", 413);
  let b: Record<string, unknown>;
  try {
    const raw = await req.json();
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return fail("Please check the details and try again.");
    b = raw as Record<string, unknown>;
  } catch {
    return fail("Please check the details and try again.");
  }
  const c = cleanEnquiry(b);
  if ("error" in c) return fail(c.error);

  const { error } = await supabase().rpc("create_property_lead", c.args);
  if (error) {
    console.error("create_property_lead failed, code:", error.code ?? "none"); // never log the person's details
    return fail(leadError(error), error.code === "P0001" ? 400 : 500);
  }
  return NextResponse.json({ ok: true });
}
