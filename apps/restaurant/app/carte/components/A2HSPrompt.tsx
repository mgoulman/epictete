"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { useTranslation } from "@/lib/i18n/useTranslation";
import styles from "../loyalty.module.css";

// "Ajouter a l'ecran d'accueil". The card URL carries the token in the PATH, so
// the installed icon reopens the same card. Button expands an inline, platform
// -aware step sheet (no route change, so the token context is preserved).
export function A2HSPrompt() {
  const { t } = useTranslation();
  const a = t.loyalty.a2hs;
  const [open, setOpen] = useState(false);
  const [platform, setPlatform] = useState<"ios" | "android">("ios");

  if (!open) {
    return (
      <button type="button" className={styles.a2hs} onClick={() => setOpen(true)} aria-expanded={false}>
        <span className={styles.ico} aria-hidden="true">
          <Plus size={18} strokeWidth={2} />
        </span>
        <span>
          <b>{a.title}</b>
          <br />
          <span className={styles.muted}>{a.sub}</span>
        </span>
      </button>
    );
  }

  const steps =
    platform === "ios"
      ? [
          [a.iosStep1Title, a.iosStep1],
          [a.iosStep2Title, a.iosStep2],
          [a.iosStep3Title, a.iosStep3],
          ["", a.done],
        ]
      : [
          [a.androidStep1Title, a.androidStep1],
          [a.androidStep2Title, a.androidStep2],
          [a.androidStep3Title, a.androidStep3],
          ["", a.done],
        ];

  return (
    <section style={{ marginTop: 20 }} aria-label={a.title}>
      <p className={styles.eyebrow}>{a.title}</p>
      <div className={styles.seg} style={{ marginTop: 14 }}>
        <button type="button" className={platform === "ios" ? styles.on : undefined} onClick={() => setPlatform("ios")}>
          {a.iosTab}
        </button>
        <button type="button" className={platform === "android" ? styles.on : undefined} onClick={() => setPlatform("android")}>
          {a.androidTab}
        </button>
      </div>
      <ol className={styles.steps}>
        {steps.map(([title, body], i) => (
          <li key={i}>
            {title ? <h3>{title}</h3> : null}
            <p>{body}</p>
          </li>
        ))}
      </ol>
      <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => setOpen(false)}>
        {a.close}
      </button>
    </section>
  );
}
