export type Verdict = "safe" | "suspicious" | "high_risk";

export type Reason = {
  /** stable id, useful for tests and for grouping in the UI */
  code: string;
  /** short human label */
  label: string;
  /** one sentence explaining what it means for the user */
  detail: string;
  /** how much this signal contributed to the score */
  weight: number;
};

export type DetectionResult = {
  score: number;
  verdict: Verdict;
  reasons: Reason[];
  signals: Record<string, string | number | boolean>;
  /** which implementation produced the result, shown in the UI */
  model: string;
  /** signals serious enough to set the verdict on their own */
  decisive?: string[];
  /** true when a decisive signal raised the score to the high band */
  floorApplied?: boolean;
  /** external services that were consulted, if any */
  intelligence?: { service: string; status: "checked" | "skipped" | "error"; detail: string }[];
};

/**
 * One scale for every detector, so a number always means the same thing:
 *   0-39 safe, 40-69 suspicious, 70-100 high risk.
 *
 * The score is the sum of the signal weights, capped at 100, and the verdict is
 * read off the band alone. Decisive signals (a look-alike brand, a one-time-code
 * request) carry DECISIVE_WEIGHT: one of them alone scores 75, high risk, because
 * no legitimate caller or page ever needs it. With any second signal behind it the
 * score goes to 90, so the number keeps moving without leaving the band logic.
 */
export const SCORE_BANDS = { suspiciousFrom: 40, highFrom: 70 } as const;

/** What one decisive signal scores on its own: high risk, by itself. */
export const DECISIVE_WEIGHT = 75;

/** A decisive signal with any second signal behind it. */
export const CORROBORATED_SCORE = 90;

export function verdictFor(score: number): Verdict {
  if (score >= SCORE_BANDS.highFrom) return "high_risk";
  if (score >= SCORE_BANDS.suspiciousFrom) return "suspicious";
  return "safe";
}

export function clampScore(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

/**
 * Sum the signals, then apply the corroboration floor, then clamp.
 * A decisive signal on its own is suspicious; a decisive signal plus any other
 * signal is high risk, even when the other signal is small.
 */
export function finalScore(raw: number, decisiveCount: number, corroboratingCount: number) {
  const corroborated = decisiveCount > 0 && corroboratingCount > 0;
  const floor = corroborated ? CORROBORATED_SCORE : decisiveCount > 0 ? DECISIVE_WEIGHT : 0;
  const score = clampScore(Math.max(raw, floor));
  return { score, floorApplied: floor > 0 && raw < floor };
}
