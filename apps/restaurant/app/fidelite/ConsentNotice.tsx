"use client";

import { useTranslation } from "@/lib/i18n/useTranslation";
import { boldify } from "../carte/components/richText";
import styles from "../carte/loyalty.module.css";

// Verbatim Art.5 information notice (loyalty-privacy-legal). Rendered open by
// default so the text is visible before submit. Placeholders [RAISON SOCIALE] /
// [CONTACT DROITS] / [N RECEPISSE] stay literal until the CNDP filing.
export function ConsentNotice() {
  const { t } = useTranslation();
  const n = t.loyalty.consent;
  const paras = [n.resp, n.finalites, n.donnees, n.destinataires, n.duree, n.droits, n.declare];
  return (
    <details className={styles.notice} open>
      <summary>{n.summary}</summary>
      {paras.map((para, i) => (
        <p key={i}>{boldify(para)}</p>
      ))}
    </details>
  );
}
