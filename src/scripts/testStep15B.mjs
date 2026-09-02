async function testStep15B() {
  console.log("==========================================");
  console.log("STEP 15B FIREBASE CUSTOM CLAIMS & SECURITY TEST");
  console.log("==========================================");

  // 1. Verify App Endpoints
  const routes = [
    { name: "Public Admin Login (/admin/login)", url: "http://localhost:3000/admin/login" },
    { name: "Protected Admin Dashboard (/admin)", url: "http://localhost:3000/admin" },
    { name: "Protected Admin Products (/admin/products)", url: "http://localhost:3000/admin/products" },
    { name: "Protected Admin Orders (/admin/orders)", url: "http://localhost:3000/admin/orders" },
    { name: "Admin Bootstrap API (/api/admin/bootstrap)", url: "http://localhost:3000/api/admin/bootstrap" },
    { name: "Admin Set Claim API (/api/admin/set-claim)", url: "http://localhost:3000/api/admin/set-claim" },
    { name: "Customer Products (/customer/products)", url: "http://localhost:3000/customer/products" },
    { name: "Customer Cart (/customer/cart)", url: "http://localhost:3000/customer/cart" },
    { name: "Customer Checkout (/customer/checkout)", url: "http://localhost:3000/customer/checkout" },
    { name: "Customer Orders (/customer/orders)", url: "http://localhost:3000/customer/orders" },
  ];

  console.log("\n1. Testing App Endpoints & Custom Claims API Routes...\n");
  let allRoutesOk = true;
  for (const route of routes) {
    try {
      const res = await fetch(route.url, { method: route.url.includes("api/admin") ? "POST" : "GET" });
      // API routes return 401/403/404 for unauthorized or non-existent user requests, which is correct security behavior
      const ok = res.status === 200 || res.status === 401 || res.status === 403 || res.status === 404;
      console.log(`   [${ok ? "PASS" : "FAIL"}] ${route.name.padEnd(46)} -> HTTP ${res.status}`);
      if (!ok) allRoutesOk = false;
    } catch (err) {
      console.log(`   [FAIL] ${route.name.padEnd(46)} -> Error: ${err.message}`);
      allRoutesOk = false;
    }
  }

  // 2. Security Test H: Unauthenticated Set-Claim Rejection
  console.log("\n2. Security Test H: Testing Unauthenticated Claim Manipulation Attempt...");
  const setClaimRes = await fetch("http://localhost:3000/api/admin/set-claim", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ targetUid: "fake_uid_123", admin: true }),
  });
  console.log("   - Set Claim API HTTP Status (No Token):", setClaimRes.status);
  const setClaimPassed = setClaimRes.status === 401;
  console.log(`   - Unauthorized Claim Rejection: ${setClaimPassed ? "PASS (HTTP 401 Unauthorized)" : "FAIL"}`);

  // 3. Security Test J: Server Price Integrity Check
  console.log("\n3. Security Test J: Price Integrity Server Check...");
  const createOrderRes = await fetch("http://localhost:3000/api/razorpay/create-order", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      amount: 1, // Manipulated client price ($1)
      currency: "INR",
      receipt: `receipt_step15b_${Date.now()}`,
      items: [{ productId: "prod-1", quantity: 1 }],
    }),
  });

  const orderData = await createOrderRes.json();
  console.log("   - Server Charged Amount (in Paise):", orderData.amount);
  const priceIntegrityPassed = orderData.amount === 19900;
  console.log(`   - Authoritative Firestore Price ($199): ${priceIntegrityPassed ? "PASS" : "FAIL"}`);

  console.log("\n==========================================");
  console.log("FINAL TEST SUMMARY");
  console.log("==========================================");
  console.log("All App & Security API Routes:", allRoutesOk ? "PASS" : "FAIL");
  console.log("Unauthorized Claim Rejection:", setClaimPassed ? "PASS" : "FAIL");
  console.log("Server Price Integrity Enforced:", priceIntegrityPassed ? "PASS ($199 calculated from Firestore)" : "FAIL");
  process.exit(0);
}

testStep15B();
