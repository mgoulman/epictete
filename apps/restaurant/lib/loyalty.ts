// Server-side client for the Odoo loyalty engine (epictete_loyalty_tiers addon).
// Mirrors lib/odoo-cash.ts: same Odoo host, a dedicated loyalty secret that NEVER
// reaches the browser. The web card only ever carries the opaque per-card token.
//
// Contract (verified LIVE on TEST, brief section C):
//   GET  {ODOO}/loyalty/card/<token>  -> LoyaltyCard | {error}
//        token in the path IS the credential (no secret on read).
//   POST {ODOO}/loyalty/enroll        -> {token, cardUrl, tier, existing}
//        header X-Epictete-Loyalty-Secret required.

import { normalizeMoroccanPhone, isValidMoroccanPhone } from "./loyalty-phone";

export { normalizeMoroccanPhone, isValidMoroccanPhone };

const ODOO_URL = process.env.ODOO_WEBSITE_URL;
const ODOO_LOYALTY_SECRET = process.env.ODOO_LOYALTY_SECRET;

function base(): string {
  if (!ODOO_URL) throw new Error("Loyalty engine not configured (ODOO_WEBSITE_URL)");
  return ODOO_URL.replace(/\/$/, "");
}

// ── Types (brief section C) ──────────────────────────────────────────────────
export type LoyaltyTierKey = "bronze" | "argent" | "or";

export interface LoyaltyProgress {
  next_tier: string | null;
  logic: string; // "or"
  visits: { current: number; target: number };
  spend: { current: number; target: number };
  pct: number;
}

export interface LoyaltyReward {
  id: number;
  label: string;
  type: string; // product | percent | fixed
  required_points: number;
  claimable: boolean;
  // Optional discriminators — used if the engine provides them, else degraded.
  kind?: string; // "welcome" | "standard"
  redeemed?: boolean;
}

export interface LoyaltyCard {
  tier: string;
  tier_label: string;
  points: number;
  lifetime_points: number;
  visit_count: number;
  total_spend: number;
  currency: string;
  progress: LoyaltyProgress;
  rewards: LoyaltyReward[];
  partner: { first_name: string; phone_masked: string };
  expiration: string | null;
  // Optional brand/fallback fields (not in the verified contract yet — see report).
  qr_payload?: string;
  code?: string;
}

export type LoyaltyErrorCode = "invalid" | "rate_limited" | "server_error" | "unreachable";

export type CardFetchResult =
  | { ok: true; card: LoyaltyCard }
  | { ok: false; status: number; error: LoyaltyErrorCode };

export interface EnrollBody {
  firstName: string;
  phone: string;
  consentCard: boolean;
  consentMarketing: boolean;
}

export type EnrollResult =
  | { ok: true; status: number; data: { token: string; cardUrl?: string; tier?: string; existing?: boolean } }
  | { ok: false; status: number; error: string };

// ── Reads (no secret) ────────────────────────────────────────────────────────
export async function fetchLoyaltyCard(token: string): Promise<CardFetchResult> {
  let res: Response;
  try {
    res = await fetch(`${base()}/loyalty/card/${encodeURIComponent(token)}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
  } catch {
    return { ok: false, status: 503, error: "unreachable" };
  }
  if (res.ok) {
    try {
      const card = (await res.json()) as LoyaltyCard;
      return { ok: true, card };
    } catch {
      return { ok: false, status: 502, error: "server_error" };
    }
  }
  if (res.status === 404) return { ok: false, status: 404, error: "invalid" };
  if (res.status === 429) return { ok: false, status: 429, error: "rate_limited" };
  return { ok: false, status: res.status >= 500 ? res.status : 502, error: "server_error" };
}

// ── Enroll (secret, server-only) ─────────────────────────────────────────────
export async function enrollLoyalty(body: EnrollBody): Promise<EnrollResult> {
  if (!ODOO_LOYALTY_SECRET) {
    return { ok: false, status: 500, error: "not_configured" };
  }
  const payload = {
    firstName: body.firstName,
    lastName: null,
    phone: normalizeMoroccanPhone(body.phone),
    consentCard: !!body.consentCard,
    consentMarketing: !!body.consentMarketing,
    consentTimestamp: new Date().toISOString(),
  };
  let res: Response;
  try {
    res = await fetch(`${base()}/loyalty/enroll`, {
      method: "POST",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-Epictete-Loyalty-Secret": ODOO_LOYALTY_SECRET,
      },
      body: JSON.stringify(payload),
    });
  } catch {
    return { ok: false, status: 503, error: "unreachable" };
  }
  let data: Record<string, unknown> = {};
  try {
    data = (await res.json()) as Record<string, unknown>;
  } catch {
    /* non-JSON error body */
  }
  if (res.status === 200 || res.status === 409) {
    const token = typeof data.token === "string" ? data.token : "";
    if (!token) return { ok: false, status: 502, error: "server_error" };
    return {
      ok: true,
      status: res.status,
      data: {
        token,
        cardUrl: typeof data.cardUrl === "string" ? data.cardUrl : undefined,
        tier: typeof data.tier === "string" ? data.tier : undefined,
        existing: res.status === 409 || data.existing === true,
      },
    };
  }
  const error = typeof data.error === "string" ? data.error : "server_error";
  return { ok: false, status: res.status, error };
}

// ── Retrieve-my-card lookup (phone -> token) ─────────────────────────────────
// Non-enumerable by design: the caller always shows a single neutral message,
// never a found/not-found oracle. Rate-limiting is enforced engine-side.
export async function lookupLoyalty(phone: string): Promise<{ ok: true; token: string } | { ok: false }> {
  if (!ODOO_LOYALTY_SECRET) return { ok: false };
  let res: Response;
  try {
    res = await fetch(`${base()}/loyalty/lookup`, {
      method: "POST",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-Epictete-Loyalty-Secret": ODOO_LOYALTY_SECRET,
      },
      body: JSON.stringify({ phone: normalizeMoroccanPhone(phone) }),
    });
  } catch {
    return { ok: false };
  }
  if (!res.ok) return { ok: false };
  try {
    const data = (await res.json()) as Record<string, unknown>;
    if (typeof data.token === "string" && data.token) return { ok: true, token: data.token };
  } catch {
    /* ignore */
  }
  return { ok: false };
}
