"use client";

import Image from "next/image";
import { Gift, Coffee, Check, QrCode } from "lucide-react";
import { useTranslation } from "@/lib/i18n/useTranslation";
import type { LoyaltyCard as LoyaltyCardData, LoyaltyReward } from "@/lib/loyalty";
import { TierIcon } from "./TierIcon";
import { QrImage } from "./QrImage";

const nf = new Intl.NumberFormat("fr-FR");
const fmt = (n: number) => nf.format(Math.max(0, Math.round(n)));

function isWelcome(r: LoyaltyReward): boolean {
  // Documented heuristic for the pilot's two known rewards (welcome cafe +
  // dessert) until the engine adds an explicit reward.kind discriminator.
  if (r.kind) return r.kind === "welcome";
  return /bienvenue|caf/i.test(r.label);
}

function Bar({ pct, near }: { pct: number; near: boolean }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-secondary">
      <div
        className={`h-full rounded-full transition-[width] duration-700 ease-smooth ${near ? "bg-accent" : "bg-muted-foreground/50"}`}
        style={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
      />
    </div>
  );
}

export function LoyaltyCard({
  card,
  cardUrl,
  rewardMood,
  isEmpty,
}: {
  card: LoyaltyCardData;
  cardUrl: string;
  rewardMood: boolean;
  isEmpty: boolean;
}) {
  const { t } = useTranslation();
  const c = t.loyalty.card;
  const rw = t.loyalty.reward;
  const p = card.progress;

  const tierArticle = (next: string | null) => {
    const n = (next || "").toLowerCase();
    if (n.startsWith("arg") || n === "silver") return c.tierArgentArticle;
    if (n === "or" || n === "gold") return c.tierOrArticle;
    return next || "";
  };

  const vFrac = p.visits.target > 0 ? p.visits.current / p.visits.target : 1;
  const sFrac = p.spend.target > 0 ? p.spend.current / p.spend.target : 1;
  const visitsNearer = vFrac >= sFrac;
  const remV = Math.max(0, p.visits.target - p.visits.current);
  const remS = Math.max(0, p.spend.target - p.spend.current);
  const visiteWord = remV > 1 ? c.visiteMany : c.visiteOne;
  const hasRedeemed = card.rewards.some((r) => r.redeemed);
  const qrValue = card.qr_payload || cardUrl;

  function RewardPanel({ reward }: { reward: LoyaltyReward }) {
    const welcome = isWelcome(reward);
    const state = reward.redeemed ? "redeemed" : reward.claimable ? "available" : "locked";
    const Icon = welcome ? Coffee : Gift;

    let eyebrow = rw.genericEyebrow;
    if (state === "available") eyebrow = welcome ? rw.welcomeEyebrow : rw.genericEyebrow;
    else if (state === "locked") eyebrow = hasRedeemed ? rw.nextEyebrow : isEmpty ? rw.objectiveEyebrow : rw.recompenseEyebrow;

    const remaining = Math.max(0, reward.required_points - card.points);
    const unit = remaining > 1 ? rw.pointMany : rw.pointOne;
    const lockedBody = rw.lockedBody
      .replace("{label}", reward.label.charAt(0).toLowerCase() + reward.label.slice(1))
      .replace("{points}", fmt(remaining))
      .replace("{unit}", unit);
    const lockedPct = reward.required_points > 0 ? (card.points / reward.required_points) * 100 : 0;

    const base = "rounded-lg border p-4";
    const tone =
      state === "available"
        ? "border-accent/60 bg-accent/10"
        : state === "redeemed"
          ? "border-border bg-secondary/40 opacity-70"
          : "border-border bg-secondary/30";

    return (
      <div className={`${base} ${tone}`}>
        <div className="flex items-start gap-3">
          <span
            className={`flex h-9 w-9 flex-none items-center justify-center rounded-full ${
              state === "available" ? "bg-accent text-accent-foreground" : "bg-accent/15 text-accent"
            }`}
          >
            {state === "redeemed" ? <Check size={17} /> : <Icon size={17} />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">{eyebrow}</p>
            {state === "available" && (
              <>
                <h3 className={`mt-1 font-heading text-base ${welcome ? "text-foreground" : "text-accent"}`}>
                  {welcome ? rw.welcomeTitle : rw.availableTitle}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">{welcome ? rw.welcomeBody : rw.availableBody}</p>
              </>
            )}
            {state === "locked" && (
              <>
                <h3 className="mt-1 font-heading text-base text-foreground">{reward.label}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{lockedBody}</p>
                <div className="mt-3">
                  {card.points > 0 && (
                    <div className="mb-1.5 flex items-baseline justify-between text-xs text-muted-foreground">
                      <span className="uppercase tracking-[0.14em]">{c.pointsLabel}</span>
                      <span className="tabular-nums text-foreground">
                        {fmt(card.points)} / {fmt(reward.required_points)}
                      </span>
                    </div>
                  )}
                  <Bar pct={lockedPct} near />
                </div>
              </>
            )}
            {state === "redeemed" && (
              <div className="mt-1 flex items-center gap-2">
                <h3 className="font-heading text-base text-muted-foreground">
                  {welcome ? rw.redeemedWelcome : rw.redeemedDessert}
                </h3>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <article className="overflow-hidden rounded-lg border border-border bg-card shadow-soft">
      {/* header band — olive gradient, cream text */}
      <div className="relative px-5 pt-5 pb-5" style={{ backgroundImage: "var(--gradient-hero)" }}>
        <div className="pointer-events-none absolute inset-0" style={{ backgroundImage: "var(--gradient-hero-sheen)" }} />
        <div className="relative flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Image src="/logos/logo-icon.png" alt="Epictete" width={28} height={28} className="h-7 w-7 rounded-full" />
              <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-white/60">{c.sub}</span>
            </div>
            <p className="mt-3 font-heading text-xl text-white">{c.hello.replace("{name}", card.partner.first_name)}</p>
            <p className="mt-0.5 text-xs tracking-wide text-white/55 tabular-nums">{card.partner.phone_masked}</p>
          </div>
          <div className="flex flex-none flex-col items-center gap-1.5">
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white">
              <TierIcon tier={card.tier} size={22} />
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white">{card.tier_label}</span>
          </div>
        </div>
      </div>

      {/* body */}
      <div className="space-y-5 px-5 py-5">
        {p.next_tier === null ? (
          <p className="font-heading text-lg leading-snug text-foreground">
            {c.palierMaxOr.split("{tier}").map((seg, i) =>
              i === 0 ? (
                seg
              ) : (
                <span key={i}>
                  <span className="text-accent">{card.tier_label}</span>
                  {seg}
                </span>
              ),
            )}
          </p>
        ) : (
          <>
            <p className="font-heading text-lg leading-snug text-foreground">
              {c.meterPrefix} <span className="text-accent">{fmt(remV)} {visiteWord}</span> {c.meterOu}{" "}
              <span className="text-accent">{fmt(remS)} {c.dh}</span> {c.meterPour} {tierArticle(p.next_tier)}.
            </p>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 uppercase tracking-[0.14em] text-muted-foreground">
                  {c.visitsLabel}
                  {visitsNearer && (
                    <span className="rounded-full border border-accent/50 px-2 py-0.5 text-[9px] tracking-[0.1em] text-accent">
                      {c.nearTag}
                    </span>
                  )}
                </span>
                <span className="tabular-nums text-foreground">
                  {p.visits.current} / {p.visits.target}
                </span>
              </div>
              <Bar pct={p.visits.target > 0 ? (p.visits.current / p.visits.target) * 100 : 0} near={visitsNearer} />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 uppercase tracking-[0.14em] text-muted-foreground">
                  {c.montantLabel}
                  {!visitsNearer && (
                    <span className="rounded-full border border-accent/50 px-2 py-0.5 text-[9px] tracking-[0.1em] text-accent">
                      {c.nearTag}
                    </span>
                  )}
                </span>
                <span className="tabular-nums text-foreground">
                  {fmt(p.spend.current)} / {fmt(p.spend.target)} {c.dh}
                </span>
              </div>
              <Bar pct={p.spend.target > 0 ? (p.spend.current / p.spend.target) * 100 : 0} near={!visitsNearer} />
            </div>
          </>
        )}

        {card.rewards.map((reward, i) => (
          <RewardPanel key={reward.id ?? i} reward={reward} />
        ))}
      </div>

      {/* QR footer */}
      <div className="border-t border-border px-5 py-5 text-center">
        <div className="inline-flex items-center justify-center rounded-lg bg-white p-3 shadow-sm">
          <QrImage value={qrValue} label="QR code de votre carte" />
        </div>
        {card.code ? (
          <div className="mt-3 font-heading text-base tracking-[0.24em] text-foreground tabular-nums">{card.code}</div>
        ) : null}
        <p className="mx-auto mt-2 flex max-w-[32ch] items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <QrCode size={13} className="flex-none text-accent" />
          {rewardMood ? c.qrHintReward : c.qrHint}
        </p>
      </div>
    </article>
  );
}
