import { NextRequest, NextResponse } from "next/server";
import { enrollLoyalty, isValidMoroccanPhone } from "@/lib/loyalty";

// Enroll proxy. Adds the global loyalty secret server-side (never exposed to the
// browser) and forwards to the Odoo engine. Validates the minimized fields here
// too (prenom + Moroccan phone + loyalty consent) so we fail fast and never log
// the phone number.
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  const firstName = typeof body.firstName === "string" ? body.firstName.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone : "";
  const consentCard = body.consentCard === true;
  const consentMarketing = body.consentMarketing === true;

  if (!firstName) {
    return NextResponse.json({ error: "name_required" }, { status: 400 });
  }
  if (!isValidMoroccanPhone(phone)) {
    return NextResponse.json({ error: "invalid_phone" }, { status: 400 });
  }
  if (!consentCard) {
    return NextResponse.json({ error: "consent_required" }, { status: 400 });
  }

  const result = await enrollLoyalty({ firstName, phone, consentCard, consentMarketing });

  if (result.ok) {
    // 200 new / 409 existing -> same token either way; client routes to the card.
    return NextResponse.json(
      { token: result.data.token, tier: result.data.tier ?? null, existing: !!result.data.existing },
      { status: result.status },
    );
  }
  if (result.error === "unreachable" || result.error === "not_configured") {
    return NextResponse.json({ error: "server_error" }, { status: 503 });
  }
  return NextResponse.json({ error: result.error }, { status: result.status });
}
