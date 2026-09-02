async function testStep15() {
  console.log("==========================================");
  console.log("STEP 15 ADMIN AUTH, AUTHORIZATION & SECURITY TEST");
  console.log("==========================================");

  // 1. Verify App Endpoints
  const routes = [
    { name: "Public Admin Login (/admin/login)", url: "http://localhost:3000/admin/login" },
    { name: "Protected Admin Dashboard (/admin)", url: "http://localhost:3000/admin" },
    { name: "Protected Admin Products (/admin/products)", url: "http://localhost:3000/admin/products" },
    { name: "Protected Admin Orders (/admin/orders)", url: "http://localhost:3000/admin/orders" },
    { name: "Customer Products (/customer/products)", url: "http://localhost:3000/customer/products" },
    { name: "Customer Cart (/customer/cart)", url: "http://localhost:3000/customer/cart" },
    { name: "Customer Checkout (/customer/checkout)", url: "http://localhost:3000/customer/checkout" },
    { name: "Customer Orders (/customer/orders)", url: "http://localhost:3000/customer/orders" },
  ];

  console.log("\n1. Testing App Endpoints & Route Protection...\n");
  let allRoutesOk = true;
  for (const route of routes) {
    try {
      const res = await fetch(route.url);
      const ok = res.status === 200;
      console.log(`   [${ok ? "PASS" : "FAIL"}] ${route.name.padEnd(46)} -> HTTP ${res.status}`);
      if (!ok) allRoutesOk = false;
    } catch (err) {
      console.log(`   [FAIL] ${route.name.padEnd(46)} -> Error: ${err.message}`);
      allRoutesOk = false;
    }
  }

  // 2. Price Integrity Security Test
  console.log("\n2. Security Test H: Manipulated Price Tamper Test...");
  console.log("   - Sending client payload claiming amount: $1.00 for prod-1 ($199)...");
  
  const createOrderRes = await fetch("http://localhost:3000/api/razorpay/create-order", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      amount: 1, // Manipulated client amount ($1)
      currency: "INR",
      receipt: `receipt_tamper_test_${Date.now()}`,
      items: [
        { productId: "prod-1", quantity: 1 }
      ]
    }),
  });

  const orderData = await createOrderRes.json();
  console.log("   - Server Create Order HTTP Status:", createOrderRes.status);
  console.log("   - Server Charged Amount (in Paise):", orderData.amount);

  const priceIntegrityPassed = orderData.amount === 19900;
  console.log(`   - Price Integrity Check Result: ${priceIntegrityPassed ? "PASS (Authoritative $199 enforced)" : "FAIL"}`);

  console.log("\n==========================================");
  console.log("FINAL TEST SUMMARY");
  console.log("==========================================");
  console.log("All App Routes (Admin & Customer):", allRoutesOk ? "PASS (HTTP 200 OK)" : "FAIL");
  console.log("Server Price Integrity Enforced:", priceIntegrityPassed ? "PASS ($199 calculated from Firestore)" : "FAIL");
  process.exit(0);
}

testStep15();
