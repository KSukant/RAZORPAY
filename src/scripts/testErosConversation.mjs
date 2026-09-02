/**
 * E.R.O.S. conversational hardening test — runs ONE continuous conversation
 * (not independent calls), carrying history + lastReferencedProductId across
 * turns exactly like a real browser session would, matching the 20-message
 * flow from the "Step 17 foundation + production hardening" spec.
 *
 * USAGE:
 *   1. npm run dev   (separate terminal)
 *   2. node src/scripts/testErosConversation.mjs
 */

const BASE_URL = process.env.EROS_TEST_URL || "http://localhost:3000/api/ai/eros";

let history = [];
let lastReferencedProductId = null;
let passed = 0;
let failed = 0;

async function send(message) {
  const res = await fetch(BASE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, history, lastReferencedProductId }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for "${message}"`);
  const data = await res.json();

  history.push({ role: "user", content: message });
  history.push({ role: "assistant", content: data.reply });
  if (data.activeProduct) lastReferencedProductId = data.activeProduct.id;

  return data;
}

function check(label, condition, detail) {
  const pass = !!condition;
  console.log(`${pass ? "✅" : "❌"} ${label}${detail ? " — " + detail : ""}`);
  pass ? passed++ : failed++;
  return pass;
}

function productNames(result) {
  return (result.products ?? []).map((p) => p.name);
}

async function main() {
  console.log("=".repeat(60));
  console.log("E.R.O.S. CONVERSATIONAL HARDENING TEST (stateful, 20 turns)");
  console.log(`Target: ${BASE_URL}`);
  console.log("=".repeat(60) + "\n");

  let r;

  r = await send("hi");
  check("TEST 1: 'hi' -> GREETING, no products", r.intent === "GREETING" && r.products.length === 0, r.intent);

  r = await send("any offers?");
  check("TEST 2: 'any offers?' -> OFFER_QUERY, no products", r.intent === "OFFER_QUERY" && r.products.length === 0, r.intent);

  r = await send("do you have airpods?");
  check("TEST 3: airpods -> NeuralSound", productNames(r).some((n) => n.includes("NeuralSound")), productNames(r).join(","));

  r = await send("show me the watch");
  check("TEST 4: show watch -> Aegis", productNames(r).some((n) => n.includes("Aegis")), productNames(r).join(","));

  r = await send("what are its features?");
  check(
    "TEST 5: 'what are its features?' -> Aegis features, not earbuds",
    r.intent === "PRODUCT_FEATURE_QUERY" && productNames(r).some((n) => n.includes("Aegis")) && !productNames(r).some((n) => n.includes("NeuralSound")),
    `${r.intent} / ${productNames(r).join(",")}`
  );

  r = await send("now earbuds");
  check("TEST 6: 'now earbuds' -> switches to NeuralSound", productNames(r).some((n) => n.includes("NeuralSound")), productNames(r).join(","));

  r = await send("what are its features?");
  check(
    "TEST 7: 'what are its features?' -> NOW earbuds, not watch",
    r.intent === "PRODUCT_FEATURE_QUERY" && productNames(r).some((n) => n.includes("NeuralSound")) && !productNames(r).some((n) => n.includes("Aegis")),
    `${r.intent} / ${productNames(r).join(",")}`
  );

  r = await send("how much is it?");
  check(
    "TEST 8: 'how much is it?' -> NeuralSound price",
    r.intent === "PRODUCT_PRICE_QUERY" && productNames(r).some((n) => n.includes("NeuralSound")),
    `${r.intent} / ${productNames(r).join(",")}`
  );

  r = await send("compare watch and earbuds");
  check(
    "TEST 9: comparison of both products",
    r.intent === "PRODUCT_COMPARISON" && productNames(r).some((n) => n.includes("Aegis")) && productNames(r).some((n) => n.includes("NeuralSound")),
    `${r.intent} / ${productNames(r).join(",")}`
  );

  r = await send("why is the watch expensive?");
  check("TEST 10: objection about watch", r.intent === "OBJECTION", r.intent);

  r = await send("under $200 watch");
  const aegisShown = (r.products ?? []).some((p) => p.name.includes("Aegis") && p.price > 200);
  const labeledAsOverBudget = /closest|doesn'?t fit|nothing.*fit|above.*budget|over budget/i.test(r.reply);
  check(
    "TEST 11: never presents $299 watch as a normal in-budget match",
    !aegisShown || labeledAsOverBudget,
    aegisShown ? `shown but labeled: "${r.reply}"` : "not shown"
  );

  r = await send("ok thanks bye");
  check("TEST 12: GOODBYE, no products", r.intent === "GOODBYE" && r.products.length === 0, r.intent);

  r = await send("what can you do?");
  check("TEST 13: GENERAL_HELP, no products", r.intent === "GENERAL_HELP" && r.products.length === 0, r.intent);

  r = await send("any discount available?");
  check("TEST 14: OFFER_QUERY, no product recommendation", r.intent === "OFFER_QUERY" && r.products.length === 0, r.intent);

  r = await send("I'm confused");
  check("TEST 15: clarification question", r.intent === "CLARIFICATION", r.intent);

  r = await send("show me something for coding");
  check("TEST 16: CyberDeck for coding", productNames(r).some((n) => n.includes("CyberDeck")), productNames(r).join(","));

  r = await send("match my needs");
  check("TEST 17: 'match' must NOT resolve to smartwatch", !productNames(r).some((n) => n.includes("Aegis")), productNames(r).join(","));

  // Re-anchor context to the watch before testing "explain that"
  await send("show me the watch");
  r = await send("can you explain that?");
  check(
    "TEST 18: 'explain that?' uses active product context (watch)",
    productNames(r).some((n) => n.includes("Aegis")),
    productNames(r).join(",")
  );

  r = await send("now show the watch instead");
  check("TEST 19: switches active product to watch", productNames(r).some((n) => n.includes("Aegis")), productNames(r).join(","));

  r = await send("thanks");
  check(
    "TEST 20: natural response, no random product",
    r.products.length === 0,
    `${r.intent} / ${productNames(r).join(",")}`
  );

  console.log("\n" + "=".repeat(60));
  console.log(`RESULTS: ${passed} passed, ${failed} failed (${passed + failed} total)`);
  console.log("=".repeat(60));
  process.exit(failed > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error("Test suite crashed:", err);
  process.exit(1);
});
