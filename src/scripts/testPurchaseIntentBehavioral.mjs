/**
 * Purchase Intent Agent — behavioral intelligence upgrade test suite.
 * Covers what's NEW this pass: negative signals, hesitation vs. price
 * objection distinction, per-product breakdown, forced PURCHASED=100.
 * (Diminishing returns, decay, retroactive objection resolution, and the
 * original funnel test are already covered in testPurchaseIntent.mjs.)
 */
const EROS_URL = process.env.EROS_TEST_URL || "http://localhost:3000/api/ai/eros";
const SIGNAL_URL = process.env.SIGNAL_TEST_URL || "http://localhost:3000/api/intent/signal";
let passed = 0, failed = 0;

async function chat(message, history = [], lastReferencedProductId = null) {
  const res = await fetch(EROS_URL, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, history, lastReferencedProductId }),
  });
  return res.json();
}
async function signal(type, productId = null) {
  const res = await fetch(SIGNAL_URL, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type, productId }),
  });
  return res.json();
}
async function reset() { await signal("__RESET_FOR_TESTING__"); }
function check(label, cond, detail) {
  console.log(`${cond ? "✅" : "❌"} ${label}${detail ? " — " + detail : ""}`);
  cond ? passed++ : failed++;
}

async function main() {
  console.log("PURCHASE INTENT — BEHAVIORAL UPGRADE TEST SUITE\n");

  // A: genuine price objection stays neutral-pending (unchanged from before)
  await reset();
  let r = await chat("why is the watch expensive?");
  check("A: price objection -> score 0 (pending, not negative)", r.intentBreakdown?.totalScore === 0, `score=${r.intentBreakdown?.totalScore}`);

  // B: hesitation phrase -> genuinely NEGATIVE, distinct from price objection
  await reset();
  await signal("ADDED_TO_CART", "prod-2"); // +25 baseline
  r = await chat("I'll think about it, not interested right now");
  check(
    "B: hesitation phrase reduces score below the cart-add baseline",
    r.intentBreakdown?.totalScore < 25,
    `score=${r.intentBreakdown?.totalScore} (was 25 before hesitation)`
  );

  // C: score never goes negative even with repeated negative signals
  await reset();
  await signal("REMOVED_FROM_CART", "prod-1");
  await signal("PAYMENT_FAILED", "prod-1");
  r = await signal("REMOVED_FROM_CART", "prod-1");
  check("C: score floors at 0, never negative", r.intentBreakdown?.totalScore >= 0, `score=${r.intentBreakdown?.totalScore}`);

  // D: PURCHASED forces exactly 100 + level PURCHASED, regardless of prior score
  await reset();
  await chat("show me the watch"); // small score, +5
  r = await signal("PURCHASED", "prod-2");
  check(
    "D: PURCHASED forces score=100, level=PURCHASED (not just VERY_HIGH)",
    r.intentBreakdown?.totalScore === 100 && r.intentBreakdown?.level === "PURCHASED",
    `score=${r.intentBreakdown?.totalScore} level=${r.intentBreakdown?.level}`
  );

  // E: per-product breakdown exists and reflects different products separately
  await reset();
  await chat("show me the watch");
  r = await chat("how much are the earbuds?");
  const hasBoth = r.intentBreakdown?.productIntents?.length >= 2;
  check(
    "E: productIntents breakdown includes both discussed products",
    hasBoth,
    JSON.stringify(r.intentBreakdown?.productIntents)
  );

  console.log(`\nRESULTS: ${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });
