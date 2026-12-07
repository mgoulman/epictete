"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslation } from "@/lib/i18n/useTranslation";
import type { LoyaltyCard as LoyaltyCardData } from "@/lib/loyalty";
import { LoyaltyCard } from "../components/LoyaltyCard";
import { A2HSPrompt } from "../components/A2HSPrompt";
import { CardSkeleton, InvalidState, NetworkState, RetrieveForm } from "../components/CardStates";
import styles from "../loyalty.module.css";

type Status = "loading" | "ready" | "invalid" | "network" | "retrieve";

type Mood = "welcome" | "reward" | "redeemed" | "progress";

function moodOf(card: LoyaltyCardData): Mood {
  const isEmpty = card.visit_count === 0 && card.total_spend === 0;
  if (isEmpty) return "welcome";
  if (card.rewards.some((r) => r.claimable && !r.redeemed)) return "reward";
  if (card.rewards.some((r) => r.redeemed)) return "redeemed";
  return "progress";
}

// Module-level so its identity is stable across renders (an inline component
// would remount its children every render, replaying animations / losing state).
function Shell({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation();
  return (
    <main className={styles.view}>
      <header className={styles.masthead}>
        <span className={styles.wordmark}>{t.loyalty.common.brand}</span>
        <span className={styles.site}>{t.loyalty.common.circle}</span>
      </header>
      <div className={styles.rule} />
      {children}
    </main>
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

  // Never setState synchronously — only after the await — so it is safe to call
  // from an effect. Callers that want the skeleton set status="loading" first.
  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/loyalty/card?token=${encodeURIComponent(token)}`, { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as LoyaltyCardData;
        setCard(data);
        setStatus("ready");
        return;
      }
      if (res.status === 404) {
        setStatus("invalid");
        return;
      }
      // 429 / 5xx / 503 -> retryable network state (unless we already show a card)
      setStatus((prev) => (prev === "ready" ? "ready" : "network"));
    } catch {
      setStatus((prev) => (prev === "ready" ? "ready" : "network"));
    }
  }, [token]);

  useEffect(() => {
    if (isRetrieveEntry) return;
    // Legitimate external-system sync (fetch the card on mount). load() only
    // setStates after the await, so there is no synchronous cascading render;
    // the initial status is already "loading" (skeleton shows meanwhile).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load, isRetrieveEntry]);

  // Refetch when the tab/app becomes visible again, so the card flips live after
  // the till accrues or redeems. Silent: keeps the current card, no skeleton.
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
      ? { eyebrow: c.welcomeEyebrow, title: c.welcomeTitle, sub: c.welcomeSub, gold: false }
      : mood === "reward"
        ? { eyebrow: c.momentEyebrow, title: c.moment, sub: "", gold: true }
        : { eyebrow: c.title, title: "", sub: "", gold: false };

  const foot =
    mood === "welcome" ? c.footEmpty : mood === "reward" ? c.footReward : mood === "redeemed" ? c.footRedeemed : c.footProgress;

  return (
    <Shell>
      {showExisting && (
        <p className={styles.eyebrow} style={{ marginTop: 18, color: "var(--gold)" }} role="status">
          {c.alreadyMember}
        </p>
      )}
      <p className={styles.eyebrow} style={{ marginTop: 20 }}>{header.eyebrow}</p>
      {header.title ? (
        <h1 style={{ color: header.gold ? "var(--gold)" : "var(--cream)", fontSize: "var(--t-xl)", margin: "8px 0 4px" }}>
          {header.title}
        </h1>
      ) : null}
      {header.sub ? (
        <p className={styles.muted} style={{ fontSize: "var(--t-sm)", margin: "0 0 6px" }}>{header.sub}</p>
      ) : null}

      {/* reveal plays once on mount; the card stays mounted across silent
          refetches, so the animation does not replay on live updates. */}
      <LoyaltyCard card={card} cardUrl={cardUrl} reveal rewardMood={mood === "reward"} isEmpty={mood === "welcome"} />

      <A2HSPrompt />
      <p className={`${styles.foot} ${styles.center}`}>{foot}</p>
    </Shell>
  );
}
