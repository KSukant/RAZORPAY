import { NextRequest, NextResponse } from "next/server";
import { getErosResponse, ChatTurn, ErosResponse } from "@/services/ai/erosService";
import { deriveSignalFromResponse } from "@/services/intent/intentSignals";
import { appendSignal, computeIntent } from "@/services/intent/purchaseIntentEngine";
import { getSignalHistory, saveSignalHistory } from "@/services/intent/intentSessionStore";
import type { IntentBreakdown } from "@/types/intent";

const MAX_MESSAGE_LENGTH = 1000;
const MAX_HISTORY_TURNS = 20;

function safeFallbackResponse(reply: string): ErosResponse {
  return {
    success: true,
    reply,
    intent: "GENERAL_CONVERSATION",
    products: [],
    activeProduct: null,
    comparison: null,
    offer: null,
    metadata: { source: "fallback", grounded: true },
  };
}

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      safeFallbackResponse("I couldn't read that message — could you try again?"),
      { status: 200 }
    );
  }

  const { message, history, lastReferencedProductId } = (body ?? {}) as {
    message?: unknown;
    history?: unknown;
    lastReferencedProductId?: unknown;
  };

  if (typeof message !== "string" || message.trim().length === 0) {
    return NextResponse.json(
      safeFallbackResponse("Could you type a message so I can help?"),
      { status: 200 }
    );
  }

  const trimmedMessage = message.trim().slice(0, MAX_MESSAGE_LENGTH);

  let safeHistory: ChatTurn[] = [];
  if (Array.isArray(history)) {
    safeHistory = history
      .filter(
        (turn): turn is ChatTurn =>
          typeof turn === "object" &&
          turn !== null &&
          (turn as ChatTurn).role !== undefined &&
          typeof (turn as ChatTurn).content === "string" &&
          ((turn as ChatTurn).role === "user" || (turn as ChatTurn).role === "assistant")
      )
      .slice(-MAX_HISTORY_TURNS);
  }

  const safeLastReferencedProductId =
    typeof lastReferencedProductId === "string" ? lastReferencedProductId : null;

  try {
    console.log("[E.R.O.S.] request started");
    const result = await getErosResponse(trimmedMessage, safeHistory, safeLastReferencedProductId);
    console.log(`[E.R.O.S.] response returned (source: ${result.metadata.source})`);

    // PURCHASE INTENT INTEGRATION POINT (Step 18).
    // This is a silent observer bolted onto the side of the conversation —
    // it must NEVER change `result` above, and a failure here must NEVER
    // prevent the conversational reply from reaching the customer.
    let intentBreakdown: IntentBreakdown | null = null;
    try {
      const derived = deriveSignalFromResponse(result, trimmedMessage);
      const priorHistory = await getSignalHistory();
      const updatedHistory = derived
        ? appendSignal(priorHistory, derived)
        : priorHistory;

      intentBreakdown = computeIntent(updatedHistory);

      await saveSignalHistory(updatedHistory);
    } catch (intentErr) {
      console.error("[PurchaseIntent] Scoring failed, continuing without it:", intentErr);
      intentBreakdown = null;
    }

    return NextResponse.json({ ...result, intentBreakdown }, { status: 200 });
  } catch (err) {
    console.error("[E.R.O.S.] Unexpected error in route handler:", err);
    return NextResponse.json(
      safeFallbackResponse("I'm having trouble responding right now. Please try again."),
      { status: 200 }
    );
  }
}
