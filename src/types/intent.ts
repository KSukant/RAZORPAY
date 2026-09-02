import type { ErosIntent } from "@/services/ai/erosService";

export type IntentLevel = "LOW" | "MODERATE" | "HIGH" | "VERY_HIGH" | "PURCHASED";

export type SignalId =
  | "PRODUCT_VIEWED"
  | "FEATURE_ASKED"
  | "PRICE_ASKED"
  | "PRODUCT_COMPARED"
  | "AVAILABILITY_ASKED"
  | "PRICE_OBJECTION_RAISED"
  | "OFFER_INTEREST_SHOWN"
  | "ADDED_TO_CART"
  | "CHECKOUT_STARTED"
  | "PURCHASED"
  // --- Added in the behavioral-intelligence upgrade ---
  | "REMOVED_FROM_CART"
  | "PAYMENT_FAILED"
  | "HESITATION_EXPRESSED";

/**
 * A single recorded behavioral event. `at` is a unix ms timestamp used for
 * time-decay; `repeatIndex` is how many times this exact (signalId, productId)
 * pair has already fired before this one, used for diminishing returns.
 */
export interface RecordedSignal {
  id: SignalId;
  productId: string | null;
  points: number; // the EFFECTIVE points already computed (post diminishing-returns), not the base
  at: number;
  sourceIntent?: ErosIntent; // for traceability/debugging only
}

export interface ProductIntentScore {
  productId: string;
  score: number;
  level: IntentLevel;
}

export interface IntentBreakdown {
  totalScore: number; // 0-100
  level: IntentLevel;
  topProduct: string | null;
  productIntents: ProductIntentScore[]; // per-product breakdown, most relevant first
  signals: RecordedSignal[];
  lastUpdated: number;
  converted: boolean; // true once ORDER_COMPLETED has been recorded for this session
}
