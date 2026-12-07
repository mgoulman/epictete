import styles from "../loyalty.module.css";

// Arch-seal insignia. The three tiers differ in FORM (not colour only) so they
// read for colour-blind users: Bronze = single arch, Argent = nested double
// arch, Or = radiating sunburst in an arch. Colour comes from the CSS module.

type Tier = "bronze" | "argent" | "or";

function normalizeTier(tier: string): Tier {
  const t = (tier || "").toLowerCase();
  if (t.startsWith("arg") || t === "silver") return "argent";
  if (t === "or" || t === "gold") return "or";
  return "bronze";
}

export function TierSeal({ tier }: { tier: string }) {
  const kind = normalizeTier(tier);
  return (
    <span className={`${styles.seal} ${styles[kind]}`} aria-hidden="true">
      {kind === "bronze" && (
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.3">
          <circle cx="24" cy="24" r="21" />
          <path d="M15 34 V24 A9 9 0 0 1 33 24 V34" strokeWidth="1.5" />
          <circle cx="24" cy="16" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      )}
      {kind === "argent" && (
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.3">
          <circle cx="24" cy="24" r="21" />
          <path d="M12.5 35 V23.5 A11.5 11.5 0 0 1 35.5 23.5 V35" strokeWidth="1.5" />
          <path d="M18 35 V26 A6 6 0 0 1 30 26 V35" strokeWidth="1.3" />
          <circle cx="24" cy="13" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      )}
      {kind === "or" && (
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.3">
          <circle cx="24" cy="24" r="21" />
          <path d="M12.5 35 V23.5 A11.5 11.5 0 0 1 35.5 23.5 V35" strokeWidth="1.5" />
          <g strokeWidth="1.15">
            <line x1="24" y1="28" x2="24" y2="14" />
            <line x1="24" y1="28" x2="18" y2="16" />
            <line x1="24" y1="28" x2="30" y2="16" />
            <line x1="24" y1="28" x2="14.5" y2="20.5" />
            <line x1="24" y1="28" x2="33.5" y2="20.5" />
          </g>
          <circle cx="24" cy="28" r="1.6" fill="currentColor" stroke="none" />
        </svg>
      )}
    </span>
  );
}

export { normalizeTier };
export type { Tier };
