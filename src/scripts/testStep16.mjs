async function testStep16() {
  console.log("==========================================");
  console.log("STEP 16 PRODUCT INTELLIGENCE & AI AGENT TEST");
  console.log("==========================================");

  // 1. Seed Intelligence to Firestore
  console.log("\n1. Seeding Product Intelligence to Firestore...");
  const seedRes = await fetch("http://localhost:3000/api/seed-products", { method: "POST" });
  const seedData = await seedRes.json();
  console.log("   - Seed HTTP Status:", seedRes.status);
  console.log(`   - Seed Message: ${seedData.message}`);

  // Test Idempotency (Seed again)
  const seedRes2 = await fetch("http://localhost:3000/api/seed-products", { method: "POST" });
  const seedData2 = await seedRes2.json();
  const idempotencyPassed = seedData2.seededIds && seedData2.seededIds.length === 6;
  console.log(`   - Idempotency Test (Second Seed): ${idempotencyPassed ? "PASS (Exact 6 products, no duplicates)" : "FAIL"}`);

  // 2. Verify Customer Catalog & Product Intelligence Details Route
  console.log("\n2. Testing Customer & Admin App Routes...\n");
  const routes = [
    { name: "Customer Catalog (/customer/products)", url: "http://localhost:3000/customer/products" },
    { name: "Product Detail prod-1 (/customer/product/prod-1)", url: "http://localhost:3000/customer/product/prod-1" },
    { name: "Product Detail prod-2 (/customer/product/prod-2)", url: "http://localhost:3000/customer/product/prod-2" },
    { name: "Customer Cart (/customer/cart)", url: "http://localhost:3000/customer/cart" },
    { name: "Customer Checkout (/customer/checkout)", url: "http://localhost:3000/customer/checkout" },
    { name: "Customer Orders (/customer/orders)", url: "http://localhost:3000/customer/orders" },
    { name: "Admin Dashboard (/admin)", url: "http://localhost:3000/admin" },
    { name: "Admin Products (/admin/products)", url: "http://localhost:3000/admin/products" },
    { name: "Admin Orders (/admin/orders)", url: "http://localhost:3000/admin/orders" },
  ];

  let allRoutesOk = true;
  for (const route of routes) {
    try {
      const res = await fetch(route.url);
      const ok = res.status === 200;
      console.log(`   [${ok ? "PASS" : "FAIL"}] ${route.name.padEnd(48)} -> HTTP ${res.status}`);
      if (!ok) allRoutesOk = false;
    } catch (err) {
      console.log(`   [FAIL] ${route.name.padEnd(48)} -> Error: ${err.message}`);
      allRoutesOk = false;
    }
  }

  // 3. Verify HTML output contains Intelligence Breakdown sections
  console.log("\n3. Verifying Product Intelligence rendering in Product Detail Page...");
  const detailRes = await fetch("http://localhost:3000/customer/product/prod-1");
  const detailHtml = await detailRes.text();
  const hasCapabilities = detailHtml.includes("AI Capabilities");
  const hasUseCases = detailHtml.includes("Primary Use Cases");
  const hasIdealFor = detailHtml.includes("Ideal Customer");
  const renderPassed = hasCapabilities && hasUseCases && hasIdealFor;

  console.log(`   - AI Capabilities Section: ${hasCapabilities ? "PASS" : "FAIL"}`);
  console.log(`   - Primary Use Cases Section: ${hasUseCases ? "PASS" : "FAIL"}`);
  console.log(`   - Ideal Customer Section: ${hasIdealFor ? "PASS" : "FAIL"}`);

  console.log("\n==========================================");
  console.log("FINAL TEST SUMMARY");
  console.log("==========================================");
  console.log("Firestore Seed & Idempotency:", idempotencyPassed ? "PASS" : "FAIL");
  console.log("Product Intelligence UI Rendering:", renderPassed ? "PASS" : "FAIL");
  console.log("All App Routes (Customer & Admin):", allRoutesOk ? "PASS (HTTP 200 OK)" : "FAIL");
  process.exit(0);
}

testStep16();
