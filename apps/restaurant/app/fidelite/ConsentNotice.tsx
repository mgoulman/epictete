"use client";

import { ShieldCheck } from "lucide-react";
import { useTranslation } from "@/lib/i18n/useTranslation";
import { boldify } from "../carte/components/richText";

// Verbatim Art.5 information notice (loyalty-privacy-legal). Rendered open by
// default so the text is visible before submit. Placeholders [RAISON SOCIALE] /
// [CONTACT DROITS] / [N RECEPISSE] stay literal until the CNDP filing.
export function ConsentNotice() {
  const { t } = useTranslation();
  const n = t.loyalty.consent;
  const paras = [n.resp, n.finalites, n.donnees, n.destinataires, n.duree, n.droits, n.declare];
  return (
    <details open className="rounded-lg border border-border bg-card/60 p-4">
      <summary className="flex cursor-pointer list-none items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-accent">
        <ShieldCheck size={15} className="flex-none" />
        {n.summary}
      </summary>
      <div className="mt-3 space-y-2.5 border-t border-border pt-3">
        {paras.map((para, i) => (
          <p key={i} className="text-xs leading-relaxed text-muted-foreground [&_strong]:font-semibold [&_strong]:text-foreground">
            {boldify(para)}
          </p>
        ))}
      </div>
    </details>
  );
}
