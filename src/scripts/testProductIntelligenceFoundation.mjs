/**
 * Product Intelligence Foundation upgrade — test suite.
 * Focused on what's actually built this pass: type system, schema registry,
 * currency utility, and E.R.O.S. spec-search grounding. Admin form UI and
 * image upload UI are NOT covered here — see report for why they're deferred.
 *
 * USAGE: npm run dev (separate terminal), then node src/scripts/testProductIntelligenceFoundation.mjs
 */
const EROS_URL = process.env.EROS_TEST_URL || "http://localhost:3000/api/ai/eros";
let passed = 0, failed = 0;

async function chat(message) {
  const res = await fetch(EROS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, history: [], lastReferencedProductId: null }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for "${message}"`);
  return res.json();
}

function check(label, cond, detail) {
  console.log(`${cond ? "✅" : "❌"} ${label}${detail ? " — " + detail : ""}`);
  cond ? passed++ : failed++;
}

async function main() {
  console.log("PRODUCT INTELLIGENCE FOUNDATION TEST SUITE\n");

  let r = await chat("which smartwatch has ECG?");
  check(
    "A: 'which smartwatch has ECG' -> Aegis only, not earbuds",
    r.products?.some((p) => p.name.includes("Aegis")) && !r.products?.some((p) => p.name.includes("NeuralSound")),
    r.products?.map((p) => p.name).join(",")
  );

  r = await chat("which earbuds have ANC and spatial audio?");
  check(
    "B: 'which earbuds have ANC and spatial audio' -> NeuralSound only",
    r.products?.some((p) => p.name.includes("NeuralSound")) && !r.products?.some((p) => p.name.includes("Aegis")),
    r.products?.map((p) => p.name).join(",")
  );

  r = await chat("which phone has 12GB RAM?");
  check(
    "C: 'which phone has 12GB RAM' -> honestly finds none (no smartphones in catalog), doesn't invent one",
    r.products?.length === 0,
    `reply="${r.reply}"`
  );

  r = await chat("does the watch have GPS?");
  check(
    "D: 'does the watch have GPS' -> Aegis (has gps:true in real specs)",
    r.products?.some((p) => p.name.includes("Aegis")),
    r.products?.map((p) => p.name).join(",")
  );

  console.log(`\nRESULTS: ${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(1); });
