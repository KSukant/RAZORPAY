import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { DEV_CART_ID } from "@/services/carts/cartService";
import type { RecordedSignal } from "@/types/intent";

/**
 * NOTE ON IDENTITY: the original Step 18 spec assumed a per-customer
 * `customerId` from AuthContext. This project's AuthContext is admin-only —
 * there is no customer login system anywhere, and cart/orders already use a
 * single shared `DEV_CART_ID` ("guest_cart_dev") for all customer state. To
 * stay consistent with that existing (if simplified) identity model, signal
 * history is persisted the same way: one Firestore doc keyed by the same ID
 * cart/orders already use. When/if real customer accounts are added later,
 * swapping the default id here is the only change needed — every call site
 * already accepts an explicit id override.
 */
const INTENT_COLLECTION = "purchaseIntent";

interface StoredSignalDoc {
  id: string;
  signals: RecordedSignal[];
  updatedAt?: unknown;
}

const inMemoryStore = new Map<string, RecordedSignal[]>();

export async function getSignalHistory(sessionId: string = DEV_CART_ID): Promise<RecordedSignal[]> {
  if (inMemoryStore.has(sessionId)) {
    return inMemoryStore.get(sessionId)!;
  }
  try {
    const ref = doc(db, INTENT_COLLECTION, sessionId);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data() as StoredSignalDoc;
      const signals = Array.isArray(data.signals) ? data.signals : [];
      inMemoryStore.set(sessionId, signals);
      return signals;
    }
    inMemoryStore.set(sessionId, []);
    return [];
  } catch (error) {
    console.error("[PurchaseIntent] Error reading signal history:", error);
    return inMemoryStore.get(sessionId) ?? [];
  }
}

export async function saveSignalHistory(
  signals: RecordedSignal[],
  sessionId: string = DEV_CART_ID
): Promise<void> {
  inMemoryStore.set(sessionId, signals);
  try {
    const ref = doc(db, INTENT_COLLECTION, sessionId);
    await setDoc(
      ref,
      { id: sessionId, signals, updatedAt: serverTimestamp() },
      { merge: true }
    );
  } catch (error) {
    console.error("[PurchaseIntent] Error saving signal history:", error);
    // Deliberately swallowed — a storage failure here must never break the
    // conversation or the cart. The caller treats this as "not persisted
    // this turn" and moves on; the in-memory computation still succeeds.
  }
}
