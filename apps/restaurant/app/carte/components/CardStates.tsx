"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Link2Off, WifiOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n/useTranslation";
import { isValidMoroccanPhone } from "@/lib/loyalty-phone";

function Blk({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-secondary ${className}`} />;
}

// Loading: site-card-shaped shimmer skeleton (not a spinner).
export function CardSkeleton() {
  const { t } = useTranslation();
  const s = t.loyalty.states;
  return (
    <div aria-busy="true" aria-label={s.loadingEyebrow} className="mt-6">
      <article className="overflow-hidden rounded-lg border border-border bg-card shadow-soft">
        <div className="px-5 pt-5 pb-5" style={{ backgroundImage: "var(--gradient-hero)" }}>
          <div className="flex items-start justify-between">
            <div className="w-full">
              <Blk className="h-4 w-1/3 bg-white/20" />
              <Blk className="mt-3 h-6 w-2/5 bg-white/20" />
              <Blk className="mt-2 h-3 w-1/3 bg-white/15" />
            </div>
            <Blk className="h-11 w-11 flex-none rounded-full bg-white/20" />
          </div>
        </div>
        <div className="space-y-4 px-5 py-5">
          <Blk className="h-5 w-11/12" />
          <Blk className="h-2 w-full rounded-full" />
          <Blk className="h-2 w-full rounded-full" />
          <Blk className="h-24 w-full" />
        </div>
        <div className="border-t border-border px-5 py-5 text-center">
          <Blk className="mx-auto h-[150px] w-[150px]" />
          <Blk className="mx-auto mt-3 h-4 w-1/2" />
        </div>
      </article>
      <p className="mt-6 text-center text-xs text-muted-foreground">{s.loadingFoot}</p>
    </div>
  );
}

export function InvalidState({ onRetrieve }: { onRetrieve: () => void }) {
  const { t } = useTranslation();
  const s = t.loyalty.states;
  return (
    <section className="pt-16 text-center">
      <span className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-border bg-card text-accent">
        <Link2Off size={26} />
      </span>
      <h2 className="font-heading text-2xl text-foreground">{s.invalidTitle}</h2>
      <p className="mx-auto mt-3 max-w-[32ch] text-sm text-muted-foreground">{s.invalidBody}</p>
      <div className="mx-auto mt-7 flex max-w-xs flex-col gap-3">
        <Button variant="primary" size="lg" onClick={onRetrieve} className="bg-accent text-accent-foreground hover:bg-accent-hover">{s.invalidCta}</Button>
        <Button variant="outline" size="lg" asChild className="border border-border text-foreground hover:bg-secondary">
          <Link href="/fidelite">{s.discoverCta}</Link>
        </Button>
      </div>
    </section>
  );
}

export function NetworkState({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation();
  const s = t.loyalty.states;
  return (
    <section className="pt-16 text-center">
      <span className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-border bg-card text-accent">
        <WifiOff size={26} />
      </span>
      <h2 className="font-heading text-2xl text-foreground">{s.networkTitle}</h2>
      <p className="mx-auto mt-3 max-w-[32ch] text-sm text-muted-foreground">{s.networkBody}</p>
      <div className="mx-auto mt-7 max-w-xs">
        <Button variant="primary" size="lg" onClick={onRetry} className="w-full bg-accent text-accent-foreground hover:bg-accent-hover">{s.retryCta}</Button>
      </div>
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
    <section className="pt-10">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent">{s.retrieveEyebrow}</p>
      <h1 className="mt-2 font-heading text-2xl text-foreground">{s.retrieveTitle}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{s.retrieveSub}</p>
      <form onSubmit={submit} className="mt-6">
        <label htmlFor="rtel" className="mb-1.5 block text-sm text-foreground">{f.labelTel}</label>
        <input
          id="rtel"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          placeholder={f.placeholderTel}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="w-full rounded-md border border-border bg-card px-4 py-3 text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent"
        />
        <Button type="submit" variant="primary" size="lg" disabled={!valid || busy} className="mt-4 w-full bg-accent text-accent-foreground hover:bg-accent-hover">
          {busy ? <Loader2 size={18} className="animate-spin" /> : null}
          {busy ? f.submitting : s.retrieveCta}
        </Button>
      </form>
      {neutral && <p className="mt-3 text-center text-sm text-muted-foreground" role="status">{s.retrieveNeutral}</p>}
      <p className="mt-3 text-center text-xs text-muted-foreground">{s.retrieveFoot}</p>
      <div className="mt-6 border-t border-border pt-4 text-center text-xs text-muted-foreground">
        {s.retrieveFooterQ}{" "}
        <Link href="/fidelite" className="text-accent underline-offset-2 hover:underline">{s.retrieveFooterLink}</Link>
      </div>
    </section>
  );
}
