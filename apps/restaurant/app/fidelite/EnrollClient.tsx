"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion } from "framer-motion";
import { UserPlus, Store, Gift, Award, Medal, Crown, Smartphone, ArrowRight, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n/useTranslation";
import { isValidMoroccanPhone } from "@/lib/loyalty-phone";
import { QrImage } from "../carte/components/QrImage";
import { ConsentNotice } from "./ConsentNotice";

const EASE = [0.4, 0, 0.2, 1] as const;
const fade = (d = 0) => ({
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.6, delay: d, ease: EASE },
});

export function EnrollClient() {
  const { t } = useTranslation();
  const l = t.loyalty.landing;
  const d = t.loyalty.driver;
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
  const [pageUrl] = useState(() => (typeof window !== "undefined" ? window.location.href.split("?")[0] : ""));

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
        router.push(`/carte/${encodeURIComponent(data.token)}${data.existing ? "?existing=1" : ""}`);
        return;
      }
      if (res.status === 400 && data.error === "invalid_phone") setTelErr(true);
      else if (res.status === 400 && data.error === "name_required") setPrenomErr(true);
      else setServerErr(true);
    } catch {
      setServerErr(true);
    } finally {
      setBusy(false);
    }
  }

  const steps = [
    { icon: UserPlus, title: d.step1Title, body: d.step1 },
    { icon: Store, title: d.step2Title, body: d.step2 },
    { icon: Gift, title: d.step3Title, body: d.step3 },
  ];
  const tiers = [
    { icon: Award, name: l.bronzeName, desc: l.bronzeDesc },
    { icon: Medal, name: l.argentName, desc: l.argentDesc },
    { icon: Crown, name: l.orName, desc: l.orDesc },
  ];
  const scrollToForm = () => document.getElementById("adhesion")?.scrollIntoView({ behavior: "smooth", block: "start" });
  const input = "w-full rounded-md border bg-card px-4 py-3 text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent";
  const primaryBtn = "bg-accent text-accent-foreground hover:bg-accent-hover";

  return (
    <div className="dark">
      <main className="min-h-svh bg-background text-foreground">
        {/* top bar */}
        <header className="flex items-center justify-center border-b border-border/60 py-4">
          <Image src="/logos/Logo-full-no-bg.png" alt="Epictete" width={140} height={36} className="h-7 w-auto opacity-90" priority />
        </header>

        {/* hero */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0">
            <Image src="/images/restaurant/dining-arches.png" alt="" fill priority sizes="100vw" className="object-cover object-center" />
            <div className="absolute inset-0 bg-background/82" />
            <div className="absolute inset-0 bg-linear-to-t from-background via-background/70 to-background/40" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,rgba(96,99,56,0.22)_0%,transparent_62%)]" />
          </div>
          <div className="relative mx-auto max-w-md px-5 pt-14 pb-16 text-center">
            <motion.p {...fade(0)} className="text-xs font-medium uppercase tracking-[0.3em] text-accent">{l.eyebrow}</motion.p>
            <motion.h1 {...fade(0.08)} className="mt-4 font-heading text-4xl font-semibold leading-[1.08] text-foreground">
              {l.title}
            </motion.h1>
            <motion.p {...fade(0.16)} className="mx-auto mt-4 max-w-sm text-base italic text-muted-foreground">{l.lede}</motion.p>
            <motion.div {...fade(0.24)} className="mt-8">
              <Button variant="primary" size="lg" onClick={scrollToForm} className={`w-full ${primaryBtn}`}>
                {d.joinCta} <ArrowRight size={18} />
              </Button>
              <p className="mt-3 text-xs text-muted-foreground">{l.majeurs}</p>
            </motion.div>
          </div>
        </section>

        <div className="mx-auto max-w-md px-5 pb-16">
          {/* how it works */}
          <motion.section {...fade(0)} className="pt-12">
            <h2 className="font-heading text-2xl text-foreground">{d.howTitle}</h2>
            <div className="mt-5 space-y-3">
              {steps.map(({ icon: Icon, title, body }, i) => (
                <div key={i} className="flex gap-4 rounded-lg border border-border bg-card p-4">
                  <span className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-accent/15 text-accent">
                    <Icon size={20} />
                  </span>
                  <div>
                    <p className="font-heading text-lg text-foreground">{title}</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">{body}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.section>

          {/* tiers */}
          <motion.section {...fade(0)} className="pt-12">
            <h2 className="font-heading text-2xl text-foreground">{d.tiersTitle}</h2>
            <div className="mt-5 space-y-3">
              {tiers.map(({ icon: Icon, name, desc }, i) => (
                <div key={i} className="flex items-center gap-4 rounded-lg border border-border bg-card p-4" style={{ marginLeft: i * 10 }}>
                  <span className="flex h-12 w-12 flex-none items-center justify-center rounded-full border border-accent/40 bg-accent/10 text-accent">
                    <Icon size={22} />
                  </span>
                  <div>
                    <p className="font-heading text-lg text-foreground">{name}</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-4 border-l-2 border-accent pl-4 text-sm italic text-muted-foreground">{l.philosophy}</p>
          </motion.section>

          {/* reward highlight */}
          <motion.section {...fade(0)} className="pt-12">
            <div className="rounded-lg border border-accent/40 bg-accent/10 p-5">
              <div className="flex items-center gap-2 text-accent">
                <Sparkles size={18} />
                <h2 className="font-heading text-xl">{d.rewardTitle}</h2>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{d.rewardBody}</p>
            </div>
          </motion.section>

          {/* desktop -> phone handoff */}
          <motion.section {...fade(0)} className="hidden pt-12 lg:block">
            <div className="flex items-center gap-5 rounded-lg border border-border bg-card p-5">
              <div className="rounded-lg bg-white p-3 shadow-sm">
                <QrImage value={pageUrl} label="QR code" />
              </div>
              <div>
                <div className="flex items-center gap-2 text-accent">
                  <Smartphone size={18} />
                  <h2 className="font-heading text-xl text-foreground">{d.desktopTitle}</h2>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{d.desktopBody}</p>
              </div>
            </div>
          </motion.section>

          {/* enroll form */}
          <section id="adhesion" className="pt-12">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent">{f.eyebrow}</p>
            <h2 className="mt-2 font-heading text-2xl text-foreground">{f.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{f.subtitle}</p>

            <form onSubmit={submit} noValidate className="mt-6 space-y-4">
              <div>
                <label htmlFor="prenom" className="mb-1.5 block text-sm text-foreground">{f.labelPrenom}</label>
                <input
                  id="prenom"
                  type="text"
                  autoComplete="given-name"
                  placeholder={f.placeholderPrenom}
                  value={prenom}
                  onChange={(e) => { setPrenom(e.target.value); if (prenomErr) setPrenomErr(false); }}
                  className={`${input} ${prenomErr ? "border-danger" : "border-border"}`}
                />
                {prenomErr && <p className="mt-1.5 text-xs text-danger">{f.errPrenom}</p>}
              </div>
              <div>
                <label htmlFor="tel" className="mb-1.5 block text-sm text-foreground">{f.labelTel}</label>
                <input
                  id="tel"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  placeholder={f.placeholderTel}
                  value={tel}
                  onChange={(e) => { setTel(e.target.value); if (telErr) setTelErr(false); }}
                  onBlur={() => setTelErr(tel.length > 0 && !telValid)}
                  className={`${input} ${telErr ? "border-danger" : "border-border"}`}
                />
                {telErr && <p className="mt-1.5 text-xs text-danger">{f.errTel}</p>}
              </div>

              <ConsentNotice />

              <div className="space-y-3 rounded-lg border border-border bg-card/60 p-4">
                <label className="flex gap-3 text-sm text-foreground">
                  <input type="checkbox" checked={consentCard} onChange={(e) => setConsentCard(e.target.checked)} className="mt-0.5 h-5 w-5 flex-none accent-[var(--accent)]" />
                  <span>{cs.case1} <span className="italic text-accent">{cs.case1Req}</span></span>
                </label>
                <label className="flex gap-3 border-t border-border pt-3 text-sm text-foreground">
                  <input type="checkbox" checked={consentMarketing} onChange={(e) => setConsentMarketing(e.target.checked)} className="mt-0.5 h-5 w-5 flex-none accent-[var(--accent)]" />
                  <span>{cs.case2} <span className="italic text-muted-foreground">{cs.case2Opt}</span></span>
                </label>
              </div>

              <p className="text-xs text-muted-foreground">{cs.majeurs}</p>

              <Button type="submit" variant="primary" size="lg" disabled={!canSubmit} className={`w-full ${primaryBtn}`}>
                {busy ? <Loader2 size={18} className="animate-spin" /> : null}
                {busy ? f.submitting : f.submit}
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                {serverErr ? f.serverError : canSubmit ? f.hintReady : f.hintDisabled}
              </p>
            </form>

            <div className="mt-6 border-t border-border pt-4 text-center text-xs text-muted-foreground">
              {f.dejaCarte}{" "}
              <button type="button" onClick={() => router.push("/carte/retrieve")} className="text-accent underline-offset-2 hover:underline">
                {f.dejaCarteLink}
              </button>
            </div>
          </section>
        </div>

        <footer className="border-t border-border/60 py-6 text-center text-xs text-muted-foreground">{l.footer}</footer>
      </main>
    </div>
  );
}
