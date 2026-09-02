/**
 * Centralized currency utility. USD is always the authoritative base price
 * — INR is a derived display value, never used for payment calculations.
 * Razorpay/checkout must keep using `product.price` (USD, unchanged) as the
 * source of truth; this utility is purely presentational.
 */

// Configurable — update as needed. In a later step this could be fetched
// from a live FX API and cached, but a stored constant is enough for now
// and (crucially) makes the price INR values in Firestore reproducible/
// explainable rather than silently drifting.
export const DEFAULT_USD_TO_INR_RATE = 87.5;

export interface PriceBreakdown {
  currency: "USD";
  amountUSD: number;
  amountINR: number;
  exchangeRate: number;
}

export function computePriceBreakdown(
  amountUSD: number,
  exchangeRate: number = DEFAULT_USD_TO_INR_RATE
): PriceBreakdown {
  return {
    currency: "USD",
    amountUSD,
    amountINR: Math.round(amountUSD * exchangeRate),
    exchangeRate,
  };
}

export function formatUSD(amount: number): string {
  return `$${amount.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

/** For customer-facing "$299 ≈ ₹25,864" style display. */
export function formatPriceWithINR(amountUSD: number, exchangeRate: number = DEFAULT_USD_TO_INR_RATE): string {
  const inr = Math.round(amountUSD * exchangeRate);
  return `${formatUSD(amountUSD)} ≈ ${formatINR(inr)}`;
}
