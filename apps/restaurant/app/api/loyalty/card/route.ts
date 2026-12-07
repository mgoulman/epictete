import { NextRequest, NextResponse } from "next/server";
import { fetchLoyaltyCard } from "@/lib/loyalty";

// Thin read proxy. The browser carries only the opaque per-card token; no secret
// is involved on reads (the token in the path IS the credential). Error shapes
// are passed through so the client can render the right state.
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");
  if (!token) {
    return NextResponse.json({ error: "invalid" }, { status: 404 });
  }

  const result = await fetchLoyaltyCard(token);
  if (result.ok) {
    return NextResponse.json(result.card, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  }
  // unreachable Odoo -> surface as a retryable network error to the client
  if (result.error === "unreachable") {
    return NextResponse.json({ error: "server_error" }, { status: 503 });
  }
  return NextResponse.json({ error: result.error }, { status: result.status });
}
