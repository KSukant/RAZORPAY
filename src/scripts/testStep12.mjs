async function testStep12() {
  console.log("==========================================");
  console.log("STEP 12 ADMIN PORTAL VERIFICATION TEST");
  console.log("==========================================");

  const routes = [
    { name: "Admin Dashboard", url: "http://localhost:3000/admin" },
    { name: "Admin Products", url: "http://localhost:3000/admin/products" },
    { name: "Admin Orders", url: "http://localhost:3000/admin/orders" },
    { name: "Admin Order Detail (Non-existent)", url: "http://localhost:3000/admin/orders/invalid-order-999" },
    { name: "Customer Products", url: "http://localhost:3000/customer/products" },
    { name: "Customer Cart", url: "http://localhost:3000/customer/cart" },
    { name: "Customer Checkout", url: "http://localhost:3000/customer/checkout" },
    { name: "Customer Orders", url: "http://localhost:3000/customer/orders" },
  ];

  console.log("\nTesting all Admin and Customer route endpoints...\n");

  let allPassed = true;
  for (const route of routes) {
    try {
      const res = await fetch(route.url);
      const ok = res.status === 200;
      console.log(`[${ok ? "PASS" : "FAIL"}] ${route.name.padEnd(35)} -> HTTP ${res.status}`);
      if (!ok) allPassed = false;
    } catch (err) {
      console.log(`[FAIL] ${route.name.padEnd(35)} -> Error: ${err.message}`);
      allPassed = false;
    }
  }

  console.log("\n==========================================");
  console.log("FINAL ADMIN PORTAL TEST SUMMARY");
  console.log("==========================================");
  console.log("All Admin & Customer Routes:", allPassed ? "ALL PASSED (HTTP 200 OK)" : "SOME FAILED");
  process.exit(0);
}

testStep12();
