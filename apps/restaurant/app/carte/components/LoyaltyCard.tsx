"use client";

import { useTranslation } from "@/lib/i18n/useTranslation";
import type { LoyaltyCard as LoyaltyCardData, LoyaltyReward } from "@/lib/loyalty";
import { TierSeal } from "./TierSeal";
import { QrImage } from "./QrImage";
import styles from "../loyalty.module.css";

const nf = new Intl.NumberFormat("fr-FR");
const fmt = (n: number) => nf.format(Math.max(0, Math.round(n)));

function isWelcome(r: LoyaltyReward): boolean {
  // Documented heuristic for the pilot's two known rewards (welcome cafe +
  // dessert) until the engine adds an explicit reward.kind discriminator.
  if (r.kind) return r.kind === "welcome";
  return /bienvenue|caf/i.test(r.label);
}

export function LoyaltyCard({
  card,
  cardUrl,
  reveal,
  rewardMood,
  isEmpty,
}: {
  card: LoyaltyCardData;
  cardUrl: string;
  reveal: boolean;
  rewardMood: boolean;
  isEmpty: boolean;
}) {
  const { t } = useTranslation();
  const c = t.loyalty.card;
  const rw = t.loyalty.reward;
  const p = card.progress;

  const tierArticle = (next: string | null) => {
    const n = (next || "").toLowerCase();
    if (n.startsWith("arg") || n === "silver") return c.tierArgentArticle;
    if (n === "or" || n === "gold") return c.tierOrArticle;
    return next || "";
  };

  // nearer path (contract: pct is the nearer of the two; recompute per path to
  // know which meter to highlight gold).
  const vFrac = p.visits.target > 0 ? p.visits.current / p.visits.target : 1;
  const sFrac = p.spend.target > 0 ? p.spend.current / p.spend.target : 1;
  const visitsNearer = vFrac >= sFrac;
  const remV = Math.max(0, p.visits.target - p.visits.current);
  const remS = Math.max(0, p.spend.target - p.spend.current);
  const visiteWord = remV > 1 ? c.visiteMany : c.visiteOne;

  const hasRedeemed = card.rewards.some((r) => r.redeemed);
  const qrValue = card.qr_payload || cardUrl;

  function RewardPanel({ reward }: { reward: LoyaltyReward }) {
    const welcome = isWelcome(reward);
    const state = reward.redeemed ? "redeemed" : reward.claimable ? "available" : "locked";
    const cls = `${styles.reward} ${state === "available" ? styles.available : ""} ${state === "redeemed" ? styles.redeemed : ""}`;

    let eyebrow = rw.genericEyebrow;
    if (state === "available") eyebrow = welcome ? rw.welcomeEyebrow : rw.genericEyebrow;
    else if (state === "locked") eyebrow = hasRedeemed ? rw.nextEyebrow : isEmpty ? rw.objectiveEyebrow : rw.recompenseEyebrow;

    const remaining = Math.max(0, reward.required_points - card.points);
    const unit = remaining > 1 ? rw.pointMany : rw.pointOne;
    const lockedBody = rw.lockedBody
      .replace("{label}", reward.label.charAt(0).toLowerCase() + reward.label.slice(1))
      .replace("{points}", fmt(remaining))
      .replace("{unit}", unit);
    const lockedPct = reward.required_points > 0 ? Math.min(100, (card.points / reward.required_points) * 100) : 0;

    return (
      <div className={cls.trim()}>
        {state === "redeemed" && (
          <span className={styles.stamp} aria-hidden="true">
            {rw.stamp}
          </span>
        )}
        <p className={styles.eyebrow}>{eyebrow}</p>
        {state === "available" && (
          <>
            <h3>{welcome ? rw.welcomeTitle : rw.availableTitle}</h3>
            <p>{welcome ? rw.welcomeBody : rw.availableBody}</p>
          </>
        )}
        {state === "locked" && (
          <>
            <h3>{reward.label}</h3>
            <p>{lockedBody}</p>
            <div className={styles.prog}>
              {card.points > 0 && (
                <div className={styles.meterTop}>
                  <span className={styles.meterK}>{c.pointsLabel}</span>
                  <span className={`${styles.meterV} ${styles.num}`}>
                    {fmt(card.points)} / {fmt(reward.required_points)}
                  </span>
                </div>
              )}
              <div className={styles.flutes}>
                <div className={styles.fill} style={{ width: `${lockedPct}%` }} />
              </div>
            </div>
          </>
        )}
        {state === "redeemed" && <h3>{welcome ? rw.redeemedWelcome : rw.redeemedDessert}</h3>}
      </div>
    );
  }

  return (
    <div className={styles.cardStage}>
      <article className={`${styles.card} ${reveal ? styles.reveal : ""}`} aria-label="Carte de fidelite Epictete">
        <div className={styles.frame} />
        <span className={`${styles.corner} ${styles.tl}`} />
        <span className={`${styles.corner} ${styles.tr}`} />
        <span className={`${styles.corner} ${styles.bl}`} />
        <span className={`${styles.corner} ${styles.br}`} />
        <div className={styles.cardInner}>
          <div className={styles.cardHead}>
            <div>
              <div className={styles.cardBrand}>{t.loyalty.common.brand}</div>
              <div className={styles.cardSub}>{c.sub}</div>
              <div className={styles.cardHello}>{c.hello.replace("{name}", card.partner.first_name)}</div>
              <div className={`${styles.cardPhone} ${styles.num}`}>{card.partner.phone_masked}</div>
            </div>
            <div className={styles.tierMark}>
              <TierSeal tier={card.tier} />
              <div className={styles.tierLabel}>{card.tier_label}</div>
            </div>
          </div>

          <div className={styles.frieze} aria-hidden="true">
            {Array.from({ length: 7 }).map((_, i) => (
              <i key={i} />
            ))}
          </div>

          {p.next_tier === null ? (
            <p className={styles.palierMax}>
              {c.palierMaxOr.split("{tier}").map((seg, i) =>
                i === 0 ? seg : <span key={i}><span className={styles.gold}>{card.tier_label}</span>{seg}</span>,
              )}
            </p>
          ) : (
            <>
              <p className={styles.meterSentence}>
                {c.meterPrefix} <span className={styles.gold}>{fmt(remV)} {visiteWord}</span> {c.meterOu}{" "}
                <span className={styles.gold}>{fmt(remS)} {c.dh}</span> {c.meterPour} {tierArticle(p.next_tier)}.
              </p>

              <div className={`${styles.meter} ${visitsNearer ? styles.near : styles.far}`}>
                <div className={styles.meterTop}>
                  <span className={styles.meterK}>
                    {c.visitsLabel}
                    {visitsNearer && <span className={styles.tagNear}>{c.nearTag}</span>}
                  </span>
                  <span className={`${styles.meterV} ${styles.num}`}>
                    {p.visits.current} / {p.visits.target}
                  </span>
                </div>
                <div className={styles.arcade}>
                  {Array.from({ length: Math.max(p.visits.target, 1) }).map((_, i) => (
                    <span key={i} className={`${styles.arch} ${i < p.visits.current ? styles.lit : ""}`} />
                  ))}
                </div>
              </div>

              <div className={`${styles.meter} ${!visitsNearer ? styles.near : styles.far}`}>
                <div className={styles.meterTop}>
                  <span className={styles.meterK}>
                    {c.montantLabel}
                    {!visitsNearer && <span className={styles.tagNear}>{c.nearTag}</span>}
                  </span>
                  <span className={`${styles.meterV} ${styles.num}`}>
                    {fmt(p.spend.current)} / {fmt(p.spend.target)} {c.dh}
                  </span>
                </div>
                <div className={styles.flutes}>
                  <div
                    className={styles.fill}
                    style={{ width: `${p.spend.target > 0 ? Math.min(100, (p.spend.current / p.spend.target) * 100) : 0}%` }}
                  />
                </div>
              </div>
            </>
          )}

          {card.rewards.map((reward, i) => (
            <RewardPanel key={reward.id ?? i} reward={reward} />
          ))}

          <div className={styles.qrBlock}>
            <div className={styles.qrFrame}>
              <QrImage value={qrValue} label="QR code de votre carte" />
            </div>
            {card.code ? <div className={`${styles.qrCode} ${styles.num}`}>{card.code}</div> : null}
            <p className={styles.qrHint}>{rewardMood ? c.qrHintReward : c.qrHint}</p>
          </div>
        </div>
      </article>
    </div>
  );
}
