import { NextRequest, NextResponse } from "next/server";
import { deriveExternalSignal } from "@/services/intent/intentSignals";
import { appendSignal, computeIntent } from "@/services/intent/purchaseIntentEngine";
import { getSignalHistory, saveSignalHistory } from "@/services/intent/intentSessionStore";

const VALID_TYPES = ["ADDED_TO_CART", "CHECKOUT_STARTED", "PURCHASED", "REMOVED_FROM_CART", "PAYMENT_FAILED"] as const;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const type = body?.type;
    const productId = typeof body?.productId === "string" ? body.productId : null;

    // TEST-ONLY escape hatch: since this project has a single shared session
    // (DEV_CART_ID, no per-customer auth), automated tests need a way to
    // reset signal history for isolated test cases. Not a customer-facing
    // action — remove or auth-gate before any real multi-tenant launch.
    if (type === "__RESET_FOR_TESTING__") {
      await saveSignalHistory([]);
      return NextResponse.json({ success: true, reset: true }, { status: 200 });
    }

    if (!VALID_TYPES.includes(type)) {
      // Not a hard error for the caller (cart/checkout) — just a no-op.
      return NextResponse.json({ success: false, reason: "invalid type" }, { status: 200 });
    }

    const derived = deriveExternalSignal(type, productId);
    const priorHistory = await getSignalHistory();
    const updatedHistory = appendSignal(priorHistory, derived);
    await saveSignalHistory(updatedHistory);
    const intentBreakdown = computeIntent(updatedHistory);

    return NextResponse.json({ success: true, intentBreakdown }, { status: 200 });
  } catch (err) {
    // This endpoint is best-effort instrumentation — never let it surface
    // as an error to the cart/checkout flow calling it.
    console.error("[PurchaseIntent] /api/intent/signal failed:", err);
    return NextResponse.json({ success: false }, { status: 200 });
  }
}
