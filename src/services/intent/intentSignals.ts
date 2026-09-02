import type { ErosIntent, ErosResponse } from "@/services/ai/erosService";
import type { SignalId } from "@/types/intent";

/** Base point value before diminishing returns / decay are applied. */
export const SIGNAL_BASE_POINTS: Record<SignalId, number> = {
  PRODUCT_VIEWED: 5,
  FEATURE_ASKED: 10,
  PRICE_ASKED: 15,
  PRODUCT_COMPARED: 15,
  AVAILABILITY_ASKED: 8,
  PRICE_OBJECTION_RAISED: 5,
  OFFER_INTEREST_SHOWN: 8,
  ADDED_TO_CART: 25,
  CHECKOUT_STARTED: 20,
  PURCHASED: 0, // handled specially — marks conversion, doesn't add to score
  // --- Negative/hesitation signals — reduce score, never push it below 0 ---
  REMOVED_FROM_CART: -15,
  PAYMENT_FAILED: -10,
  HESITATION_EXPRESSED: -8,
};

/** Maps an ErosIntent to the signal it represents, or null if it's not scored at all. */
const INTENT_TO_SIGNAL: Partial<Record<ErosIntent, SignalId>> = {
  PRODUCT_SEARCH: "PRODUCT_VIEWED",
  PRODUCT_RECOMMENDATION: "PRODUCT_VIEWED",
  PRODUCT_FEATURE_QUERY: "FEATURE_ASKED",
  PRODUCT_PRICE_QUERY: "PRICE_ASKED",
  PRODUCT_COMPARISON: "PRODUCT_COMPARED",
  PRODUCT_AVAILABILITY: "AVAILABILITY_ASKED",
  OBJECTION: "PRICE_OBJECTION_RAISED",
  OFFER_QUERY: "OFFER_INTEREST_SHOWN",
  // GREETING, GENERAL_HELP, GOODBYE, CLARIFICATION, GENERAL_CONVERSATION,
  // CART_HELP, ORDER_HELP are intentionally absent — never scored from chat text.
  // CART_HELP's actual cart mutation is scored via the external ADDED_TO_CART
  // signal fired from CartContext, not from the chat intent itself, since the
  // chat intent alone doesn't confirm the item was actually added.
};

const HESITATION_PATTERNS = /(not interested|maybe later|i'?ll think about it|don'?t need|not suitable|doesn'?t support|don'?t want this)/i;

/**
 * Derives a scorable signal from a completed ErosResponse, or null if this
 * turn shouldn't be scored (greetings, goodbyes, clarifications, etc).
 * Pure function — no side effects, no I/O. Base points only; the engine
 * (purchaseIntentEngine.ts) applies diminishing returns and decay using
 * the full signal history, which this function doesn't have access to.
 *
 * `rawMessage` is used ONLY to distinguish a genuine price objection
 * ("why is this so expensive") from a hesitation/disinterest signal
 * ("maybe later", "not interested") — both currently classify as the same
 * OBJECTION intent in erosService, but they should score oppositely
 * (objections are neutral-pending; hesitation is a real negative signal).
 */
export function deriveSignalFromResponse(
  response: Pick<ErosResponse, "intent" | "activeProduct" | "comparison" | "products">,
  rawMessage: string = ""
): { id: SignalId; productId: string | null; basePoints: number; sourceIntent: ErosIntent } | null {
  const productId =
    response.activeProduct?.id ??
    (response.comparison ? response.comparison.productA.id : null) ??
    response.products?.[0]?.id ??
    null;

  if (response.intent === "OBJECTION" && HESITATION_PATTERNS.test(rawMessage)) {
    return {
      id: "HESITATION_EXPRESSED",
      productId,
      basePoints: SIGNAL_BASE_POINTS.HESITATION_EXPRESSED,
      sourceIntent: response.intent,
    };
  }

  const signalId = INTENT_TO_SIGNAL[response.intent];
  if (!signalId) return null;

  return {
    id: signalId,
    productId,
    basePoints: SIGNAL_BASE_POINTS[signalId],
    sourceIntent: response.intent,
  };
}

/** External, non-chat signals: cart add/remove, checkout start, payment failure, order completion. */
export function deriveExternalSignal(
  type: "ADDED_TO_CART" | "CHECKOUT_STARTED" | "PURCHASED" | "REMOVED_FROM_CART" | "PAYMENT_FAILED",
  productId: string | null
): { id: SignalId; productId: string | null; basePoints: number } {
  return {
    id: type,
    productId,
    basePoints: SIGNAL_BASE_POINTS[type],
  };
}
