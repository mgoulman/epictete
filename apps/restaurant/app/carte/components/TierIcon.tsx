import { Award, Medal, Crown } from "lucide-react";

// Tier insignia using the site's lucide icon set. The icon SHAPE differs per
// tier (Award / Medal / Crown) so it reads without relying on colour, and it is
// always paired with the text label by the caller.
export type TierKey = "bronze" | "argent" | "or";

export function normalizeTier(tier: string): TierKey {
  const t = (tier || "").toLowerCase();
  if (t.startsWith("arg") || t === "silver") return "argent";
  if (t === "or" || t === "gold") return "or";
  return "bronze";
}

const ICONS = { bronze: Award, argent: Medal, or: Crown } as const;

export function TierIcon({ tier, size = 20, className = "" }: { tier: string; size?: number; className?: string }) {
  const Icon = ICONS[normalizeTier(tier)];
  return <Icon size={size} className={className} aria-hidden="true" />;
}
