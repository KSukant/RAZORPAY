# Purchase Intent Agent — Architecture & Reference

## 1. Purpose
Answers "how likely is this customer to buy, right now" — a silent behavioral
observer bolted onto E.R.O.S. and the cart/checkout flow. It never talks to
the customer directly and never decides which product is relevant (that's
`productResolver.ts`'s job).

## 2. Architecture
```
Chat turn (erosService) ──┐
Cart add/remove ──────────┼──> intentSignals.ts (derive signal)
Checkout start/fail ──────┤         │
Order completed ──────────┘         v
                          purchaseIntentEngine.ts (pure scoring)
                                     │
                          intentSessionStore.ts (Firestore, keyed DEV_CART_ID)
                                     │
                          intentBreakdown attached to API responses
```

## 3. Event types (SignalId)
`PRODUCT_VIEWED, FEATURE_ASKED, PRICE_ASKED, PRODUCT_COMPARED,
AVAILABILITY_ASKED, PRICE_OBJECTION_RAISED, OFFER_INTEREST_SHOWN,
ADDED_TO_CART, CHECKOUT_STARTED, PURCHASED, REMOVED_FROM_CART,
PAYMENT_FAILED, HESITATION_EXPRESSED`

## 4. Weights (base points, before decay/diminishing)
See `intentSignals.ts` `SIGNAL_BASE_POINTS`. Positive: 5–25. Negative:
REMOVED_FROM_CART -15, PAYMENT_FAILED -10, HESITATION_EXPRESSED -8.

## 5. Recency / decay
`decayFactor = max(0, 1 - minutesSince / 60)`, applied fresh on every read
(not baked into stored points). A signal is ~0 influence after 60 minutes.

## 6. Deduplication (diminishing returns)
Repeatable signals (view/feature/price/compare/availability/offer) use
`effectivePoints = basePoints * 0.6^repeatIndex` per (signal, product) pair.
One-shot signals (cart add, checkout start) are never diminished.

## 7. Negative signals
`REMOVED_FROM_CART`, `PAYMENT_FAILED`, `HESITATION_EXPRESSED` subtract from
the total. Score is clamped to `[0, 100]` — never negative.

## 8. Objection vs. hesitation
Both currently classify as the single `OBJECTION` intent in `erosService.ts`.
`intentSignals.ts` distinguishes them by re-checking the raw message against
`HESITATION_PATTERNS` ("not interested", "maybe later", etc.) — genuine price
objections stay neutral-pending (0 points, retroactively resolved to +15 if
the customer keeps engaging); hesitation is scored as a real negative signal.

## 9. Product-specific intent
`IntentBreakdown.productIntents: ProductIntentScore[]` — per-product decayed
score + level, sorted descending. `topProduct` is the single highest.

## 10. Gemini's role
Gemini (via erosService) only classifies conversational intent and resolves
which product is being discussed. It never computes or sees the numeric
score — `purchaseIntentEngine.ts` is the sole scoring authority, entirely
deterministic and server-side.

## 11. Security
The client can only POST an event type + productId to `/api/intent/signal`
or chat to `/api/ai/eros` — it can never send a score directly; the server
always (re)computes it from stored signal history. Purchase completion
(`PURCHASED`) should ultimately be gated by verified Razorpay payment
confirmation, not a bare client POST — **this endpoint currently accepts an
unauthenticated PURCHASED event, which is a real gap for production** (see
Known Gaps below).

## 12. Firestore schema
Single doc per session at `purchaseIntent/{sessionId}` (sessionId = the same
`DEV_CART_ID` cart/orders already use — see Known Gaps re: no per-customer
auth in this project): `{ id, signals: RecordedSignal[], updatedAt }`.

## 13. Admin analytics
**Not built this pass.** `intentBreakdown` (including `productIntents`) is
computed and available on every `/api/ai/eros` response and every
`/api/intent/signal` response — an admin dashboard can read the same
Firestore doc(s) and aggregate across sessions once multi-session/customer
identity exists (currently there's only one shared session).

## 14. Test scenarios
- `testPurchaseIntent.mjs` — diminishing returns, decay formula trace, full
  funnel, objection retroactive resolution, purchase freeze.
- `testPurchaseIntentBehavioral.mjs` — negative signals, hesitation vs.
  objection distinction, per-product breakdown, forced PURCHASED=100.

## Known gaps / explicitly deferred this pass
1. **No admin dashboard UI** (Part 17/18 of the spec) — data is available,
   UI is not built.
2. **`PURCHASED` is not gated by verified Razorpay payment server-side** —
   currently any POST to `/api/intent/signal` with `type: "PURCHASED"` is
   accepted. Before relying on this for real business decisions, gate it
   behind the actual payment-verification route
   (`/api/razorpay/verify-payment`) instead of trusting the checkout page's
   client-side call.
2. **Checkout abandonment** is not detected — would need a `beforeunload`/
   inactivity-timeout heuristic, deliberately not implemented as an unreliable
   guess.
3. **E.R.O.S. sales-strategy adaptation by intent level** (spec Part 19) is
   not wired — would require computing intent *before* generating the reply
   (current order: reply first, then score), a real ordering change deferred
   to a future pass rather than hacked in unreliably.
4. Single shared session identity (`DEV_CART_ID`) throughout, since this
   project has no customer auth system — see `intentSessionStore.ts` comment.
