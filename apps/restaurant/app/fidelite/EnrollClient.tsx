"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "@/lib/i18n/useTranslation";
import { isValidMoroccanPhone } from "@/lib/loyalty-phone";
import { TierSeal } from "../carte/components/TierSeal";
import { ConsentNotice } from "./ConsentNotice";
import styles from "../carte/loyalty.module.css";

export function EnrollClient() {
  const { t } = useTranslation();
  const l = t.loyalty.landing;
  const f = t.loyalty.form;
  const cs = t.loyalty.consent;
  const router = useRouter();

  const [prenom, setPrenom] = useState("");
  const [tel, setTel] = useState("");
  const [consentCard, setConsentCard] = useState(false);
  const [consentMarketing, setConsentMarketing] = useState(false);
  const [prenomErr, setPrenomErr] = useState(false);
  const [telErr, setTelErr] = useState(false);
  const [serverErr, setServerErr] = useState(false);
  const [busy, setBusy] = useState(false);

  const telValid = isValidMoroccanPhone(tel);
  const canSubmit = prenom.trim().length > 0 && telValid && consentCard && !busy;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setServerErr(false);
    const pErr = prenom.trim().length === 0;
    const tErr = !telValid;
    setPrenomErr(pErr);
    setTelErr(tErr);
    if (pErr || tErr || !consentCard || busy) return;

    setBusy(true);
    try {
      const res = await fetch("/api/loyalty/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName: prenom.trim(), phone: tel, consentCard, consentMarketing }),
      });
      const data = (await res.json()) as { token?: string; existing?: boolean; error?: string };
      if ((res.status === 200 || res.status === 409) && data.token) {
        const q = data.existing ? "?existing=1" : "";
        router.push(`/carte/${encodeURIComponent(data.token)}${q}`);
        return;
      }
      if (res.status === 400 && data.error === "invalid_phone") {
        setTelErr(true);
      } else if (res.status === 400 && data.error === "name_required") {
        setPrenomErr(true);
      } else {
        setServerErr(true);
      }
    } catch {
      setServerErr(true);
    } finally {
      setBusy(false);
    }
  }

  const tiers = [
    { key: "bronze" as const, name: l.bronzeName, desc: l.bronzeDesc, cls: "" },
    { key: "argent" as const, name: l.argentName, desc: l.argentDesc, cls: styles.tArgent },
    { key: "or" as const, name: l.orName, desc: l.orDesc, cls: styles.tOr },
  ];

  const scrollToForm = () => document.getElementById("adhesion")?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <main className={styles.view}>
      <header className={styles.masthead}>
        <span className={styles.wordmark}>{t.loyalty.common.brand}</span>
        <span className={styles.site}>{t.loyalty.common.site}</span>
      </header>
      <div className={styles.rule} />

      {/* hero */}
      <section className={styles.hero}>
        <p className={styles.eyebrow}>{l.eyebrow}</p>
        <h1>{l.title}</h1>
        <p className={styles.lede}>{l.lede}</p>
      </section>

      <div className={styles.spacer} />

      {/* ascending arcade of tiers */}
      <p className={styles.eyebrow}>{l.paliers}</p>
      <div className={styles.ladder}>
        {tiers.map((tier) => (
          <div key={tier.key} className={`${styles.tier} ${tier.cls}`}>
            <TierSeal tier={tier.key} />
            <div>
              <p className={styles.name}>{tier.name}</p>
              <p className={styles.desc}>{tier.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <p className={styles.philosophy}>{l.philosophy}</p>

      <button type="button" className={`${styles.btn} ${styles.btnGold}`} onClick={scrollToForm}>
        {l.cta}
      </button>
      <p className={`${styles.majeurs} ${styles.center}`}>{l.majeurs}</p>

      {/* form */}
      <div id="adhesion" className={styles.spacerL} />
      <div className={`${styles.rule} ${styles.full}`} />
      <section className={styles.formIntro}>
        <p className={styles.eyebrow} style={{ marginTop: 22 }}>{f.eyebrow}</p>
        <h1>{f.title}</h1>
        <p className={styles.muted} style={{ fontSize: "var(--t-sm)", margin: "0 0 22px" }}>{f.subtitle}</p>
      </section>

      <form onSubmit={submit} noValidate>
        <div className={`${styles.field} ${prenomErr ? styles.err : ""}`}>
          <label htmlFor="prenom">{f.labelPrenom}</label>
          <input
            id="prenom"
            type="text"
            autoComplete="given-name"
            placeholder={f.placeholderPrenom}
            value={prenom}
            onChange={(e) => {
              setPrenom(e.target.value);
              if (prenomErr) setPrenomErr(false);
            }}
          />
          <span className={styles.msg}>{f.errPrenom}</span>
        </div>

        <div className={`${styles.field} ${telErr ? styles.err : ""}`}>
          <label htmlFor="tel">{f.labelTel}</label>
          <input
            id="tel"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            placeholder={f.placeholderTel}
            value={tel}
            onChange={(e) => {
              setTel(e.target.value);
              if (telErr) setTelErr(false);
            }}
            onBlur={() => setTelErr(tel.length > 0 && !telValid)}
          />
          <span className={styles.msg}>{f.errTel}</span>
        </div>

        <ConsentNotice />

        <div className={styles.consentBox}>
          <div className={styles.consent}>
            <input id="c1" type="checkbox" checked={consentCard} onChange={(e) => setConsentCard(e.target.checked)} aria-describedby="c1l" />
            <label id="c1l" htmlFor="c1">
              {cs.case1} <span className={styles.req}>{cs.case1Req}</span>
            </label>
          </div>
          <div className={styles.consent}>
            <input id="c2" type="checkbox" checked={consentMarketing} onChange={(e) => setConsentMarketing(e.target.checked)} aria-describedby="c2l" />
            <label id="c2l" htmlFor="c2">
              {cs.case2} <span className={styles.opt}>{cs.case2Opt}</span>
            </label>
          </div>
        </div>

        <p className={styles.majeurs}>{cs.majeurs}</p>

        <button type="submit" className={`${styles.btn} ${styles.btnGold}`} style={{ marginTop: 14 }} disabled={!canSubmit}>
          {busy ? <span className={styles.spin} /> : null}
          {busy ? f.submitting : f.submit}
        </button>
        <p className={`${styles.foot} ${styles.center}`}>
          {serverErr ? f.serverError : canSubmit ? f.hintReady : f.hintDisabled}
        </p>
      </form>

      <div className={`${styles.rule} ${styles.full}`} style={{ marginTop: 20 }} />
      <p className={`${styles.foot} ${styles.center}`}>
        {f.dejaCarte}{" "}
        <button type="button" className={styles.linkGold} onClick={() => router.push("/carte/retrieve")}>
          {f.dejaCarteLink}
        </button>
      </p>
    </main>
  );
}
