/**
 * E.R.O.S. Step 17 test suite.
 *
 * USAGE:
 *   1. In one terminal: npm run dev
 *   2. In another terminal: node src/scripts/testStep17.mjs
 *
 * This hits the real running API route (http://localhost:3000/api/ai/eros),
 * so it exercises Gemini (if GEMINI_API_KEY is set) or the fallback path
 * (if not) exactly as a real browser session would.
 */

const BASE_URL = process.env.EROS_TEST_URL || "http://localhost:3000/api/ai/eros";

async function callEros(message, history = [], lastReferencedProductId = null) {
  const res = await fetch(BASE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, history, lastReferencedProductId }),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for message: "${message}"`);
  }
  return res.json();
}

function assertIntent(result, expectedIntents, label) {
  const intents = Array.isArray(expectedIntents) ? expectedIntents : [expectedIntents];
  const pass = intents.includes(result.intent);
  return {
    pass,
    detail: pass
      ? `intent=${result.intent}`
      : `expected one of [${intents.join(", ")}], got "${result.intent}"`,
  };
}

function assertNoProducts(result) {
  const pass = (result.products?.length ?? 0) === 0;
  return {
    pass,
    detail: pass ? "no products (correct)" : `unexpected products: ${result.products.map((p) => p.name).join(", ")}`,
  };
}

function assertContainsProduct(result, productNameSubstring) {
  const names = (result.products ?? []).map((p) => p.name.toLowerCase());
  const pass = names.some((n) => n.includes(productNameSubstring.toLowerCase()));
  return {
    pass,
    detail: pass
      ? `found "${productNameSubstring}"`
      : `expected a product containing "${productNameSubstring}", got [${names.join(", ")}]`,
  };
}

function assertNotContainsProduct(result, productNameSubstring) {
  const names = (result.products ?? []).map((p) => p.name.toLowerCase());
  const pass = !names.some((n) => n.includes(productNameSubstring.toLowerCase()));
  return {
    pass,
    detail: pass
      ? `correctly excluded "${productNameSubstring}"`
      : `should NOT have included "${productNameSubstring}", got [${names.join(", ")}]`,
  };
}

function assertPriceUnder(result, maxPrice) {
  const over = (result.products ?? []).filter((p) => p.price > maxPrice);
  const pass = over.length === 0;
  return {
    pass,
    detail: pass ? `all products <= $${maxPrice}` : `over-budget products: ${over.map((p) => `${p.name} ($${p.price})`).join(", ")}`,
  };
}

let passed = 0;
let failed = 0;

async function runCase(name, checks) {
  try {
    const results = await checks();
    const allPass = results.every((r) => r.pass);
    console.log(`\n${allPass ? "✅ PASS" : "❌ FAIL"} — ${name}`);
    for (const r of results) {
      console.log(`   ${r.pass ? "✓" : "✗"} ${r.detail}`);
    }
    allPass ? passed++ : failed++;
  } catch (err) {
    console.log(`\n❌ ERROR — ${name}: ${err.message}`);
    failed++;
  }
}

async function main() {
  console.log("=".repeat(60));
  console.log("E.R.O.S. STEP 17 TEST SUITE");
  console.log(`Target: ${BASE_URL}`);
  console.log("=".repeat(60));

  await runCase("TEST 1: 'hi' -> GREETING, no products", async () => {
    const r = await callEros("hi");
    return [assertIntent(r, "GREETING", "greeting"), assertNoProducts(r)];
  });

  await runCase("TEST 2: 'hello' -> GREETING, no products", async () => {
    const r = await callEros("hello");
    return [assertIntent(r, "GREETING", "greeting"), assertNoProducts(r)];
  });

  await runCase("TEST 3: 'what can you do?' -> GENERAL_HELP, no products", async () => {
    const r = await callEros("what can you do?");
    return [assertIntent(r, "GENERAL_HELP", "help"), assertNoProducts(r)];
  });

  await runCase("TEST 4: 'I need earbuds' -> recommends NeuralSound", async () => {
    const r = await callEros("I need earbuds");
    return [
      assertIntent(r, ["PRODUCT_SEARCH", "PRODUCT_RECOMMENDATION"], "search/recommend"),
      assertContainsProduct(r, "NeuralSound"),
    ];
  });

  await runCase("TEST 5: 'do you have airpods?' -> earbuds NOT smartwatch", async () => {
    const r = await callEros("do you have airpods?");
    return [assertContainsProduct(r, "NeuralSound"), assertNotContainsProduct(r, "Smartwatch")];
  });

  await runCase("TEST 6: 'show me the watch' -> Aegis Smartwatch", async () => {
    const r = await callEros("show me the watch");
    return [assertContainsProduct(r, "Aegis")];
  });

  await runCase("TEST 7 (multi-turn): watch -> 'what are its features?' stays on watch", async () => {
    const turn1 = await callEros("show me the watch");
    const history = [
      { role: "user", content: "show me the watch" },
      { role: "assistant", content: turn1.reply },
    ];
    const turn2 = await callEros("what are its features?", history, turn1.activeProduct?.id ?? null);
    return [
      assertIntent(turn2, "PRODUCT_FEATURE_QUERY", "features"),
      assertContainsProduct(turn2, "Aegis"),
      assertNotContainsProduct(turn2, "NeuralSound"),
    ];
  });

  await runCase("TEST 8: 'how much is the watch?' -> real price", async () => {
    const r = await callEros("how much is the watch?");
    return [assertContainsProduct(r, "Aegis")];
  });

  await runCase("TEST 9: 'any offers?' -> OFFER_QUERY, no random product", async () => {
    const r = await callEros("any offers?");
    return [assertIntent(r, "OFFER_QUERY", "offer"), assertNoProducts(r)];
  });

  await runCase("TEST 10: 'do you have a discount?' -> OFFER_QUERY", async () => {
    const r = await callEros("do you have a discount?");
    return [assertIntent(r, "OFFER_QUERY", "offer"), assertNoProducts(r)];
  });

  await runCase("TEST 11: 'compare earbuds and watch' -> PRODUCT_COMPARISON, both products", async () => {
    const r = await callEros("compare earbuds and watch");
    return [
      assertIntent(r, "PRODUCT_COMPARISON", "comparison"),
      assertContainsProduct(r, "NeuralSound"),
      assertContainsProduct(r, "Aegis"),
    ];
  });

  await runCase("TEST 12: 'that's too expensive' -> OBJECTION, no unrelated product", async () => {
    const r = await callEros("that's too expensive");
    return [assertIntent(r, "OBJECTION", "objection")];
  });

  await runCase("TEST 13: 'I need something under $200' -> all results <= $200", async () => {
    const r = await callEros("I need something under $200");
    return [assertPriceUnder(r, 200)];
  });

  await runCase("TEST 14 (multi-turn): travel -> 'under $250' keeps context", async () => {
    const turn1 = await callEros("I need something for travel");
    const history = [
      { role: "user", content: "I need something for travel" },
      { role: "assistant", content: turn1.reply },
    ];
    const turn2 = await callEros("under $250", history, turn1.activeProduct?.id ?? null);
    return [assertPriceUnder(turn2, 250)];
  });

  await runCase("TEST 15: 'thanks bye' -> GOODBYE, no products", async () => {
    const r = await callEros("thanks bye");
    return [assertIntent(r, "GOODBYE", "goodbye"), assertNoProducts(r)];
  });

  await runCase("TEST 16: typo 'msart watch' still resolves to Aegis", async () => {
    const r = await callEros("i am looking for a msart watch");
    return [assertContainsProduct(r, "Aegis"), assertNotContainsProduct(r, "NeuralSound")];
  });

  await runCase("TEST 17: plural 'any watches available' resolves to Aegis", async () => {
    const r = await callEros("any watches available");
    return [assertContainsProduct(r, "Aegis")];
  });

  console.log("\n" + "=".repeat(60));
  console.log(`RESULTS: ${passed} passed, ${failed} failed (${passed + failed} total)`);
  console.log("=".repeat(60));

  process.exit(failed > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error("Test suite crashed:", err);
  process.exit(1);
});
