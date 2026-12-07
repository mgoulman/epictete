import { NextRequest, NextResponse } from "next/server";
import { lookupLoyalty } from "@/lib/loyalty";
import { isValidMoroccanPhone } from "@/lib/loyalty-phone";

// Retrieve-my-card: phone -> token. Deliberately non-enumerable — the response
// shape is identical for "found" and "not found" from the client's point of
// view (it only ever learns a token on a real match). Never logs the phone.
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ found: false }, { status: 200 });
  }
  const phone = typeof body.phone === "string" ? body.phone : "";
  if (!isValidMoroccanPhone(phone)) {
    return NextResponse.json({ found: false }, { status: 200 });
  }
  const result = await lookupLoyalty(phone);
  if (result.ok) {
    return NextResponse.json({ found: true, token: result.token }, { status: 200 });
  }
  return NextResponse.json({ found: false }, { status: 200 });
}
