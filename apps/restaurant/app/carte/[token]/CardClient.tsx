"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import { motion } from "framer-motion";
import { BadgeCheck } from "lucide-react";
import { useTranslation } from "@/lib/i18n/useTranslation";
import type { LoyaltyCard as LoyaltyCardData } from "@/lib/loyalty";
import { LoyaltyCard } from "../components/LoyaltyCard";
import { A2HSPrompt } from "../components/A2HSPrompt";
import { CardSkeleton, InvalidState, NetworkState, RetrieveForm } from "../components/CardStates";

type Status = "loading" | "ready" | "invalid" | "network" | "retrieve";
type Mood = "welcome" | "reward" | "redeemed" | "progress";

function moodOf(card: LoyaltyCardData): Mood {
  const isEmpty = card.visit_count === 0 && card.total_spend === 0;
  if (isEmpty) return "welcome";
  if (card.rewards.some((r) => r.claimable && !r.redeemed)) return "reward";
  if (card.rewards.some((r) => r.redeemed)) return "redeemed";
  return "progress";
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="dark">
      <main className="min-h-svh bg-background text-foreground">
        <header className="flex items-center justify-center border-b border-border py-4">
          <Image src="/logos/Logo-full-no-bg.png" alt="Epictete" width={132} height={34} className="h-7 w-auto opacity-90" priority />
        </header>
        <div className="mx-auto w-full max-w-md px-4 pb-12 pt-5">{children}</div>
      </main>
    </div>
  );
}

export function CardClient({ token }: { token: string }) {
  const { t } = useTranslation();
  const c = t.loyalty.card;
  const search = useSearchParams();
  const isRetrieveEntry = token === "retrieve";
  const [status, setStatus] = useState<Status>(isRetrieveEntry ? "retrieve" : "loading");
  const [card, setCard] = useState<LoyaltyCardData | null>(null);
  const [showExisting] = useState(search.get("existing") === "1");
  const [cardUrl] = useState(() => (typeof window !== "undefined" ? window.location.href.split("?")[0] : ""));

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/loyalty/card?token=${encodeURIComponent(token)}`, { cache: "no-store" });
      if (res.ok) {
        setCard((await res.json()) as LoyaltyCardData);
        setStatus("ready");
        return;
      }
      if (res.status === 404) {
        setStatus("invalid");
        return;
      }
      setStatus((prev) => (prev === "ready" ? "ready" : "network"));
    } catch {
      setStatus((prev) => (prev === "ready" ? "ready" : "network"));
    }
  }, [token]);

  useEffect(() => {
    if (isRetrieveEntry) return;
    // Legitimate external-system sync; load() only setStates after the await.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load, isRetrieveEntry]);

  // Refetch when the tab/app becomes visible again (card flips live after the
  // till accrues or redeems). Keeps the current card, no skeleton flash.
  useEffect(() => {
    if (isRetrieveEntry) return;
    const onVis = () => {
      if (document.visibilityState === "visible") load();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [load, isRetrieveEntry]);

  if (status === "loading") return <Shell><CardSkeleton /></Shell>;
  if (status === "network") return <Shell><NetworkState onRetry={() => { setStatus("loading"); load(); }} /></Shell>;
  if (status === "invalid") return <Shell><InvalidState onRetrieve={() => setStatus("retrieve")} /></Shell>;
  if (status === "retrieve") return <Shell><RetrieveForm /></Shell>;
  if (!card) return <Shell><CardSkeleton /></Shell>;

  const mood = moodOf(card);
  const header =
    mood === "welcome"
      ? { eyebrow: c.welcomeEyebrow, title: c.welcomeTitle, sub: c.welcomeSub, accent: false }
      : mood === "reward"
        ? { eyebrow: c.momentEyebrow, title: c.moment, sub: "", accent: true }
        : { eyebrow: c.title, title: "", sub: "", accent: false };
  const foot =
    mood === "welcome" ? c.footEmpty : mood === "reward" ? c.footReward : mood === "redeemed" ? c.footRedeemed : c.footProgress;

  return (
    <Shell>
      {showExisting && (
        <p className="mb-3 flex items-center gap-2 rounded-md border border-accent/40 bg-accent/10 px-3 py-2 text-sm text-accent" role="status">
          <BadgeCheck size={16} className="flex-none" />
          {c.alreadyMember}
        </p>
      )}
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent">{header.eyebrow}</p>
      {header.title ? (
        <h1 className={`mt-2 font-heading text-2xl ${header.accent ? "text-accent" : "text-foreground"}`}>{header.title}</h1>
      ) : null}
      {header.sub ? <p className="mt-1 text-sm text-muted-foreground">{header.sub}</p> : null}

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
        className="mt-4"
      >
        <LoyaltyCard card={card} cardUrl={cardUrl} rewardMood={mood === "reward"} isEmpty={mood === "welcome"} />
      </motion.div>

      <A2HSPrompt />
      <p className="mt-6 text-center text-xs text-muted-foreground">{foot}</p>
    </Shell>
  );
}
