import type { IntentBreakdown, IntentLevel, ProductIntentScore, RecordedSignal, SignalId } from "@/types/intent";

const LEVEL_THRESHOLDS: { min: number; level: IntentLevel }[] = [
  { min: 75, level: "VERY_HIGH" },
  { min: 50, level: "HIGH" },
  { min: 25, level: "MODERATE" },
  { min: 0, level: "LOW" },
];

const DIMINISHING_FACTOR = 0.6;
const DECAY_WINDOW_MINUTES = 60; // signals older than this contribute ~0
const MAX_SCORE = 100;

/** Signals that repeat productively but with diminishing returns per repeat. */
const DIMINISHING_SIGNALS: Set<SignalId> = new Set([
  "PRODUCT_VIEWED",
  "FEATURE_ASKED",
  "PRICE_ASKED",
  "PRODUCT_COMPARED",
  "AVAILABILITY_ASKED",
  "OFFER_INTEREST_SHOWN",
]);

/** Rare, high-value, one-shot-per-occurrence signals — never diminished. */
const ONE_SHOT_SIGNALS: Set<SignalId> = new Set(["ADDED_TO_CART", "CHECKOUT_STARTED"]);

/** Signals that REDUCE intent (hesitation/abandonment). Always negative base points. */
const NEGATIVE_SIGNALS: Set<SignalId> = new Set(["REMOVED_FROM_CART", "PAYMENT_FAILED", "HESITATION_EXPRESSED"]);

const RETROACTIVE_WINDOW = 2; // how many subsequent signals can still resolve a pending objection
const OBJECTION_RESOLVED_BONUS = 10;
const OBJECTION_BASE_ON_RESOLVE = 5;

function levelForScore(score: number, converted: boolean): IntentLevel {
  if (converted) return "PURCHASED";
  return LEVEL_THRESHOLDS.find((t) => score >= t.min)!.level;
}

/**
 * Appends one new signal to history, computing its EFFECTIVE points at
 * append-time (diminishing returns for repeats), and retroactively resolving
 * any pending price objection on the same product if this new signal is a
 * feature/price question following it within the resolution window.
 *
 * Objections are recorded at 0 points initially ("pending") — they're only
 * awarded points if the customer keeps engaging with the same product
 * afterward. If nothing resolves them, they simply stay at 0: not penalized,
 * not rewarded, exactly per spec.
 */
export function appendSignal(
  history: RecordedSignal[],
  input: { id: SignalId; productId: string | null; basePoints: number; sourceIntent?: string },
  at: number = Date.now()
): RecordedSignal[] {
  let points: number;

  if (input.id === "PRICE_OBJECTION_RAISED") {
    points = 0; // pending — see retroactive resolution below
  } else if (ONE_SHOT_SIGNALS.has(input.id) || !DIMINISHING_SIGNALS.has(input.id)) {
    points = input.basePoints;
  } else {
    const repeatIndex = history.filter(
      (s) => s.id === input.id && s.productId === input.productId
    ).length;
    points = input.basePoints * Math.pow(DIMINISHING_FACTOR, repeatIndex);
  }

  const newSignal: RecordedSignal = {
    id: input.id,
    productId: input.productId,
    points,
    at,
    sourceIntent: input.sourceIntent as RecordedSignal["sourceIntent"],
  };

  const updated = [...history, newSignal];

  // Retroactive objection resolution: does this new signal resolve a recent
  // pending objection on the SAME product?
  const isResolvingSignal = input.id === "FEATURE_ASKED" || input.id === "PRICE_ASKED";
  if (isResolvingSignal && input.productId) {
    const recentSlice = updated.slice(0, -1).slice(-RETROACTIVE_WINDOW - 1);
    for (let i = recentSlice.length - 1; i >= 0; i--) {
      const candidate = recentSlice[i];
      if (
        candidate.id === "PRICE_OBJECTION_RAISED" &&
        candidate.productId === input.productId &&
        candidate.points === 0
      ) {
        candidate.points = OBJECTION_BASE_ON_RESOLVE + OBJECTION_RESOLVED_BONUS;
        break; // resolve only the most recent matching pending objection
      }
    }
  }

  return updated;
}

/**
 * Pure aggregation: given a full signal history, compute the current score.
 * Applies time decay fresh on every call (decay is relative to "now", not
 * baked into stored points) and hard-caps the total at 100.
 */
export function computeIntent(history: RecordedSignal[], now: number = Date.now()): IntentBreakdown {
  const purchaseSignal = history.find((s) => s.id === "PURCHASED");
  const converted = !!purchaseSignal;

  // Once converted, freeze scoring at the moment of purchase — later signals
  // (if any leaked through) don't count toward "how close to buying" anymore.
  const effectiveHistory = converted
    ? history.filter((s) => s.at <= purchaseSignal!.at)
    : history;

  let totalScore = 0;
  const perProduct = new Map<string, number>();

  for (const signal of effectiveHistory) {
    const minutesSince = (now - signal.at) / 60000;
    const decayFactor = Math.max(0, 1 - minutesSince / DECAY_WINDOW_MINUTES);
    const decayedPoints = signal.points * decayFactor;

    totalScore += decayedPoints;

    if (signal.productId) {
      perProduct.set(signal.productId, (perProduct.get(signal.productId) ?? 0) + decayedPoints);
    }
  }

  totalScore = Math.min(MAX_SCORE, Math.max(0, totalScore));
  let roundedScore = Math.round(totalScore * 100) / 100;

  let topProduct: string | null = null;
  let topScore = -Infinity;
  for (const [productId, score] of perProduct.entries()) {
    if (score > topScore) {
      topScore = score;
      topProduct = productId;
    }
  }

  // Spec requirement: a completed purchase must ALWAYS read as 100/PURCHASED,
  // never decayed back down to LOW just because time has passed since the
  // purchase event. The underlying signal breakdown is still preserved above
  // for explanation purposes — only the headline score/level are forced.
  if (converted) {
    roundedScore = MAX_SCORE;
  }

  const productIntents: ProductIntentScore[] = Array.from(perProduct.entries())
    .map(([productId, score]) => {
      const clamped = Math.min(MAX_SCORE, Math.max(0, Math.round(score * 100) / 100));
      return { productId, score: clamped, level: levelForScore(clamped, false) };
    })
    .sort((a, b) => b.score - a.score);

  return {
    totalScore: roundedScore,
    level: levelForScore(roundedScore, converted),
    topProduct,
    productIntents,
    signals: effectiveHistory,
    lastUpdated: now,
    converted,
  };
}
