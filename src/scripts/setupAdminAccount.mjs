async function setupAdmin() {
  console.log("Setting up Admin Accounts in Firebase Authentication...");

  const accounts = [
    { email: "ksukant6555@gmail.com", password: "Admin123456!" },
    { email: "admin@example.com", password: "Admin123456!" }
  ];

  for (const acc of accounts) {
    try {
      const res = await fetch("http://localhost:3000/api/admin/create-admin-account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(acc),
      });

      const data = await res.json();
      console.log(`[${res.ok ? "SUCCESS" : "FAIL"}] Account: ${acc.email} ->`, data);
    } catch (err) {
      console.error(`Error setting up ${acc.email}:`, err.message);
    }
  }
}

setupAdmin();
