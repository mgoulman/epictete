"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useTranslation } from "@/lib/i18n/useTranslation";
import { isValidMoroccanPhone } from "@/lib/loyalty-phone";
import styles from "../loyalty.module.css";

// Loading: ivory-card-shaped shimmer skeleton (not a spinner).
export function CardSkeleton() {
  const { t } = useTranslation();
  const s = t.loyalty.states;
  const bar = (w: string, h: number, extra?: React.CSSProperties) => (
    <div className={styles.sk} style={{ width: w, height: h, ...extra }} />
  );
  return (
    <div aria-busy="true" aria-label={s.loadingEyebrow}>
      <p className={styles.eyebrow} style={{ marginTop: 20 }}>{s.loadingEyebrow}</p>
      <div className={styles.cardStage}>
        <article className={styles.card} aria-hidden="true">
          <div className={styles.frame} />
          <div className={styles.cardInner}>
            <div className={styles.cardHead}>
              <div style={{ flex: 1 }}>
                {bar("42%", 16, { marginBottom: 9 })}
                {bar("52%", 10, { marginBottom: 16 })}
                {bar("46%", 20, { marginBottom: 7 })}
                {bar("38%", 12)}
              </div>
              <div style={{ textAlign: "center" }}>
                {bar("48px", 48, { borderRadius: "50%", margin: "0 auto 6px" })}
                {bar("46px", 10)}
              </div>
            </div>
            <div className={styles.frieze} aria-hidden="true">
              {Array.from({ length: 7 }).map((_, i) => <i key={i} />)}
            </div>
            {bar("88%", 22, { margin: "16px 0" })}
            {bar("30%", 11, { marginBottom: 9 })}
            {bar("62%", 27, { marginBottom: 18, borderRadius: 3 })}
            {bar("30%", 11, { marginBottom: 9 })}
            {bar("100%", 26, { marginBottom: 18, borderRadius: 3 })}
            {bar("100%", 96, { marginTop: 20, borderRadius: 7 })}
            <div className={styles.qrBlock}>
              {bar("178px", 178, { margin: "0 auto", borderRadius: "14px 14px 4px 4px" })}
              {bar("48%", 16, { margin: "14px auto 0" })}
            </div>
          </div>
        </article>
      </div>
      <p className={`${styles.foot} ${styles.center}`}>{s.loadingFoot}</p>
    </div>
  );
}

export function InvalidState({ onRetrieve }: { onRetrieve: () => void }) {
  const { t } = useTranslation();
  const s = t.loyalty.states;
  return (
    <section className={styles.state}>
      <div className={styles.emblem} aria-hidden="true">
        <svg viewBox="0 0 72 72" fill="none" stroke="currentColor" strokeWidth="1.4">
          <circle cx="36" cy="36" r="30" />
          <path d="M24 50 V34 A12 12 0 0 1 48 34 V50" opacity="0.5" />
          <line x1="26" y1="26" x2="46" y2="46" strokeWidth="1.6" />
        </svg>
      </div>
      <h2>{s.invalidTitle}</h2>
      <p>{s.invalidBody}</p>
      <button type="button" className={`${styles.btn} ${styles.btnGold}`} onClick={onRetrieve}>
        {s.invalidCta}
      </button>
      <div className={styles.spacerS} />
      <Link href="/fidelite" className={`${styles.btn} ${styles.btnGhost}`}>
        {s.discoverCta}
      </Link>
    </section>
  );
}

export function NetworkState({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation();
  const s = t.loyalty.states;
  return (
    <section className={styles.state}>
      <div className={styles.emblem} aria-hidden="true">
        <svg viewBox="0 0 72 72" fill="none" stroke="currentColor" strokeWidth="1.6">
          <circle cx="36" cy="36" r="30" opacity="0.4" />
          <path d="M50 30 A18 18 0 1 0 53 42" />
          <path d="M50 22 V30 H42" />
        </svg>
      </div>
      <h2>{s.networkTitle}</h2>
      <p>{s.networkBody}</p>
      <button type="button" className={`${styles.btn} ${styles.btnGold}`} onClick={onRetry}>
        {s.retryCta}
      </button>
    </section>
  );
}

export function RetrieveForm() {
  const { t } = useTranslation();
  const s = t.loyalty.states;
  const f = t.loyalty.form;
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [neutral, setNeutral] = useState(false);
  const valid = isValidMoroccanPhone(phone);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || busy) return;
    setBusy(true);
    setNeutral(false);
    try {
      const res = await fetch("/api/loyalty/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const data = (await res.json()) as { found?: boolean; token?: string };
      if (data.found && data.token) {
        router.push(`/carte/${encodeURIComponent(data.token)}`);
        return;
      }
      setNeutral(true);
    } catch {
      setNeutral(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <p className={styles.eyebrow} style={{ marginTop: 28 }}>{s.retrieveEyebrow}</p>
      <h1 style={{ color: "var(--cream)", fontSize: "var(--t-xl)", margin: "8px 0 6px" }}>{s.retrieveTitle}</h1>
      <p className={styles.muted} style={{ fontSize: "var(--t-sm)", margin: "0 0 22px" }}>{s.retrieveSub}</p>
      <form onSubmit={submit}>
        <div className={styles.field}>
          <label htmlFor="rtel">{f.labelTel}</label>
          <input
            id="rtel"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            placeholder={f.placeholderTel}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>
        <button type="submit" className={`${styles.btn} ${styles.btnGold}`} disabled={!valid || busy}>
          {busy ? <span className={styles.spin} /> : null}
          {busy ? f.submitting : s.retrieveCta}
        </button>
      </form>
      {neutral && (
        <p className={`${styles.foot} ${styles.center}`} role="status">{s.retrieveNeutral}</p>
      )}
      <p className={`${styles.foot} ${styles.center}`}>{s.retrieveFoot}</p>
      <div className={`${styles.rule} ${styles.full}`} style={{ marginTop: 20 }} />
      <p className={`${styles.foot} ${styles.center}`}>
        {s.retrieveFooterQ} <Link className={styles.linkGold} href="/fidelite">{s.retrieveFooterLink}</Link>
      </p>
    </section>
  );
}
