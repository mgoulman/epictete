"use client";

import { useState } from "react";
import { Smartphone, Share, Plus, MoreVertical, Check, ChevronRight } from "lucide-react";
import { useTranslation } from "@/lib/i18n/useTranslation";

// "Ajouter a l'ecran d'accueil". The card URL carries the token in the PATH, so
// the installed icon reopens the same card. Expands an inline, platform-aware
// step sheet (no route change, so the token context is preserved). Site theme.
export function A2HSPrompt() {
  const { t } = useTranslation();
  const a = t.loyalty.a2hs;
  const [open, setOpen] = useState(false);
  const [platform, setPlatform] = useState<"ios" | "android">("ios");

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={false}
        className="mt-5 flex w-full items-center gap-3 rounded-lg border border-border bg-card px-4 py-3.5 text-left transition-colors hover:border-accent"
      >
        <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-accent/15 text-accent">
          <Smartphone size={18} />
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-medium text-foreground">{a.title}</span>
          <span className="block text-xs text-muted-foreground">{a.sub}</span>
        </span>
        <ChevronRight size={18} className="ml-auto flex-none text-muted-foreground" />
      </button>
    );
  }

  const steps =
    platform === "ios"
      ? [
          { icon: Share, title: a.iosStep1Title, body: a.iosStep1 },
          { icon: Plus, title: a.iosStep2Title, body: a.iosStep2 },
          { icon: Check, title: a.iosStep3Title, body: a.iosStep3 },
          { icon: Smartphone, title: "", body: a.done },
        ]
      : [
          { icon: MoreVertical, title: a.androidStep1Title, body: a.androidStep1 },
          { icon: Plus, title: a.androidStep2Title, body: a.androidStep2 },
          { icon: Check, title: a.androidStep3Title, body: a.androidStep3 },
          { icon: Smartphone, title: "", body: a.done },
        ];

  const tab = (p: "ios" | "android", label: string) => (
    <button
      type="button"
      onClick={() => setPlatform(p)}
      className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
        platform === p ? "bg-accent text-accent-foreground" : "border border-border text-muted-foreground hover:text-foreground"
      }`}
    >
      {label}
    </button>
  );

  return (
    <section className="mt-5 rounded-lg border border-border bg-card p-4" aria-label={a.title}>
      <p className="mb-3 text-xs font-medium uppercase tracking-[0.18em] text-accent">{a.title}</p>
      <div className="mb-4 flex gap-2">
        {tab("ios", a.iosTab)}
        {tab("android", a.androidTab)}
      </div>
      <ol className="space-y-3">
        {steps.map(({ icon: Icon, title, body }, i) => (
          <li key={i} className="flex gap-3">
            <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full border border-border text-accent">
              <Icon size={15} />
            </span>
            <div className="pt-0.5">
              {title ? <p className="text-sm font-medium text-foreground">{title}</p> : null}
              <p className="text-sm text-muted-foreground">{body}</p>
            </div>
          </li>
        ))}
      </ol>
      <button
        type="button"
        onClick={() => setOpen(false)}
        className="mt-4 w-full rounded-md border border-border py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
      >
        {a.close}
      </button>
    </section>
  );
}
