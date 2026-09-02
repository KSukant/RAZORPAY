/**
 * Purchase Intent Intelligence test suite (Step 18).
 *
 * SCOPE NOTE: unlike a pure unit test, this drives the engine through the
 * live HTTP endpoints (/api/ai/eros and /api/intent/signal), because:
 *   (a) the project has no ts-node/tsx runtime to import the TS engine
 *       directly with its @/ path aliases, and
 *   (b) this matches the existing test scripts' own convention
 *       (testStep17.mjs, testErosConversation.mjs both hit the live server).
 *
 * Two of the original 13 spec test cases are NOT verifiable this way and are
 * explicitly called out rather than faked:
 *   - Decay (61min / 15min old signals): depends on real wall-clock time.
 *     A live test would need to sleep 60+ minutes. Instead, this script
 *     prints a FORMULA TRACE computed independently against the documented
 *     decay formula, for manual cross-check against purchaseIntentEngine.ts.
 *   - Guest vs. logged-in-customer storage tiering: this project has no
 *     customer auth system (confirmed by inspecting AuthContext — it's
 *     admin-only), so storage was intentionally unified to the same
 *     DEV_CART_ID pattern cart/orders already use. There is no "tier 2"
 *     to separately test against a real customerId.
 *
 * USAGE:
 *   1. npm run dev   (separate terminal)
 *   2. node src/scripts/testPurchaseIntent.mjs
 */

const EROS_URL = process.env.EROS_TEST_URL || "http://localhost:3000/api/ai/eros";
const SIGNAL_URL = process.env.SIGNAL_TEST_URL || "http://localhost:3000/api/intent/signal";

let passed = 0;
let failed = 0;

async function chat(message, history = [], lastReferencedProductId = null) {
  const res = await fetch(EROS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, history, lastReferencedProductId }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for "${message}"`);
  return res.json();
}

/**
 * Threads history + lastReferencedProductId across turns, exactly like a
 * real browser session (and like testErosConversation.mjs already does).
 * Calling chat() independently per turn — as an earlier draft of this file
 * did — silently drops conversation memory and breaks pronoun-based
 * follow-ups ("what are its features?"), the same bug class already fixed
 * in erosService.ts itself.
 */
async function runConversation(messages) {
  let history = [];
  let lastReferencedProductId = null;
  let last;
  for (const msg of messages) {
    last = await chat(msg, history, lastReferencedProductId);
    history.push({ role: "user", content: msg });
    history.push({ role: "assistant", content: last.reply });
    if (last.activeProduct) lastReferencedProductId = last.activeProduct.id;
  }
  return last;
}

async function externalSignal(type, productId = null) {
  const res = await fetch(SIGNAL_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type, productId }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for signal "${type}"`);
  return res.json();
}

async function reset() {
  await externalSignal("__RESET_FOR_TESTING__");
}

function check(label, condition, detail) {
  const pass = !!condition;
  console.log(`${pass ? "✅" : "❌"} ${label}${detail ? " — " + detail : ""}`);
  pass ? passed++ : failed++;
  return pass;
}

function approx(actual, expected, tolerance = 1.5) {
  return Math.abs(actual - expected) <= tolerance;
}

async function main() {
  console.log("=".repeat(60));
  console.log("PURCHASE INTENT INTELLIGENCE TEST SUITE (Step 18)");
  console.log(`Target: ${EROS_URL}`);
  console.log("=".repeat(60) + "\n");

  // TEST 1: single feature query -> score ~10, level LOW
  await reset();
  let r = await chat("what are the features of the watch?");
  check(
    "TEST 1: single FEATURE_ASKED -> score ~10, level LOW",
    approx(r.intentBreakdown?.totalScore, 10) && r.intentBreakdown?.level === "LOW",
    `score=${r.intentBreakdown?.totalScore} level=${r.intentBreakdown?.level}`
  );

  // TEST 2: same feature question 3x on same product -> diminishing, not linear
  await reset();
  r = await runConversation([
    "what are the features of the watch?",
    "what are the features of the watch?",
    "what are the features of the watch?",
  ]);
  const expectedDiminished = 10 + 10 * 0.6 + 10 * 0.36; // 19.6
  check(
    "TEST 2: 3x same feature query -> diminishing returns (~19.6, not 30)",
    approx(r.intentBreakdown?.totalScore, expectedDiminished, 2) && r.intentBreakdown.totalScore < 25,
    `score=${r.intentBreakdown?.totalScore} (expected ~${expectedDiminished.toFixed(1)}, definitely not 30)`
  );

  // TEST 3: feature on product A, then price on product B -> both near-full weight
  await reset();
  r = await runConversation(["what are the features of the watch?", "how much are the earbuds?"]);
  check(
    "TEST 3: different products both score near-full (broadening, not repetition)",
    approx(r.intentBreakdown?.totalScore, 25, 2),
    `score=${r.intentBreakdown?.totalScore} (expected ~25 = 10 + 15)`
  );

  // TEST 4: ADDED_TO_CART alone -> score 25, level MODERATE
  await reset();
  r = await externalSignal("ADDED_TO_CART", "prod-1");
  check(
    "TEST 4: ADDED_TO_CART alone -> score=25, level=MODERATE",
    approx(r.intentBreakdown?.totalScore, 25) && r.intentBreakdown?.level === "MODERATE",
    `score=${r.intentBreakdown?.totalScore} level=${r.intentBreakdown?.level}`
  );

  // TEST 5: full funnel -> nears/exceeds 75, VERY_HIGH, capped at 100
  await reset();
  await runConversation([
    "show me the watch", // +5
    "what are its features?", // +10
    "how much is it?", // +15
    "compare watch and earbuds", // +15
  ]);
  await externalSignal("ADDED_TO_CART", "prod-2"); // +25
  r = await externalSignal("CHECKOUT_STARTED", "prod-2"); // +20 => ~90
  check(
    "TEST 5: full funnel -> VERY_HIGH, capped at 100",
    r.intentBreakdown?.level === "VERY_HIGH" && r.intentBreakdown.totalScore <= 100,
    `score=${r.intentBreakdown?.totalScore} level=${r.intentBreakdown?.level}`
  );

  // TEST 6: objection then same-product follow-up -> retroactive resolution
  await reset();
  r = await runConversation([
    "why is the watch expensive?", // objection, 0 pending
    "what are its features?", // resolves objection retroactively (needs memory -> watch)
  ]);
  check(
    "TEST 6: objection resolved retroactively (score reflects bonus, not just the follow-up alone)",
    r.intentBreakdown?.totalScore > 15, // feature alone would be ~10; resolution adds objection's 15
    `score=${r.intentBreakdown?.totalScore} (expect > 15, i.e. more than the follow-up question alone)`
  );

  // TEST 7: objection then goodbye, no further activity -> stays ~0
  await reset();
  r = await runConversation([
    "why is the watch expensive?", // objection, 0 pending
    "thanks bye", // GOODBYE isn't scored at all
  ]);
  check(
    "TEST 7: unresolved objection stays at 0 (not penalized, not rewarded)",
    approx(r.intentBreakdown?.totalScore, 0, 1),
    `score=${r.intentBreakdown?.totalScore} (expect ~0)`
  );

  // TEST 10 (spec numbering): PURCHASED freezes scoring
  await reset();
  await chat("show me the watch"); // +5
  const beforePurchase = await externalSignal("ADDED_TO_CART", "prod-2"); // +25 => ~30
  const afterPurchase = await externalSignal("PURCHASED", "prod-2");
  check(
    "TEST 10: PURCHASED marks converted=true",
    afterPurchase.intentBreakdown?.converted === true,
    `converted=${afterPurchase.intentBreakdown?.converted}`
  );
  // one more chat turn after purchase should NOT increase the score further
  const afterMore = await chat("what are the features of the watch?");
  check(
    "TEST 10b: scoring frozen after conversion (no further increase)",
    afterMore.intentBreakdown?.totalScore <= afterPurchase.intentBreakdown?.totalScore + 0.5,
    `pre-purchase-ish=${beforePurchase.intentBreakdown?.totalScore}, post-purchase=${afterPurchase.intentBreakdown?.totalScore}, after-more-activity=${afterMore.intentBreakdown?.totalScore}`
  );

  // TEST 11: intent scoring failure must never break the core E.R.O.S. reply
  // (proxy check: even a totally unscored intent like GREETING still returns
  // a valid, non-throwing response with SOME intentBreakdown shape)
  r = await chat("hi");
  check(
    "TEST 11: unscored intents (GREETING) still return a safe response, reply intact",
    typeof r.reply === "string" && r.reply.length > 0 && r.intentBreakdown !== undefined,
    `reply="${r.reply}" intentBreakdown present=${r.intentBreakdown !== undefined}`
  );

  // FORMULA TRACE (not a live test — decay needs real wall-clock time):
  console.log("\n" + "-".repeat(60));
  console.log("DECAY FORMULA TRACE (manual cross-check vs purchaseIntentEngine.ts):");
  const DECAY_WINDOW_MINUTES = 60;
  for (const minutesAgo of [0, 15, 30, 45, 60, 61, 90]) {
    const decayFactor = Math.max(0, 1 - minutesAgo / DECAY_WINDOW_MINUTES);
    console.log(`   signal from ${minutesAgo}min ago -> decay factor = ${decayFactor.toFixed(3)}`);
  }
  console.log("Cross-check: a 15-point signal at 45min old should show as ~" + (15 * Math.max(0, 1 - 45 / 60)).toFixed(2));
  console.log("-".repeat(60));

  console.log("\n" + "=".repeat(60));
  console.log(`RESULTS: ${passed} passed, ${failed} failed (${passed + failed} total)`);
  console.log("NOTE: decay (real-time) and guest/customer tiering (N/A — no");
  console.log("customer auth exists in this project) are documented above,");
  console.log("not silently skipped.");
  console.log("=".repeat(60));
  process.exit(failed > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error("Test suite crashed:", err);
  process.exit(1);
});
