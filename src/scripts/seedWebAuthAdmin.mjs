import fs from "fs";
import path from "path";

function getApiKey() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, "utf-8").split("\n");
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith("NEXT_PUBLIC_FIREBASE_API_KEY=")) {
        return trimmed.split("=")[1].replace(/"/g, "").trim();
      }
    }
  }
  return process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "";
}

async function seedAdmin() {
  const apiKey = getApiKey();
  console.log("Using Firebase Web API Key:", apiKey);

  const accounts = [
    { email: "ksukant6555@gmail.com", password: "Admin123456!" },
    { email: "admin@example.com", password: "Admin123456!" }
  ];

  for (const acc of accounts) {
    console.log(`\nRegistering / Updating Firebase Auth for ${acc.email}...`);

    // 1. Try Signing Up
    const signUpRes = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: acc.email,
        password: acc.password,
        returnSecureToken: true,
      }),
    });

    const signUpData = await signUpRes.json();

    if (signUpRes.ok) {
      console.log(`✓ Successfully registered ${acc.email} in Firebase Auth! UID:`, signUpData.localId);
    } else if (signUpData.error?.message === "EMAIL_EXISTS") {
      console.log(`ℹ Account ${acc.email} already exists in Firebase Auth. Updating password...`);

      // 2. Try Signing In to get idToken
      const signInRes = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: acc.email,
          password: acc.password,
          returnSecureToken: true,
        }),
      });

      const signInData = await signInRes.json();

      if (signInRes.ok) {
        console.log(`✓ Password verified for ${acc.email}. Account is ready! UID:`, signInData.localId);
      } else {
        console.log(`⚠ Password change needed for existing user ${acc.email}:`, signInData.error?.message);
      }
    } else {
      console.error(`❌ Error creating user ${acc.email}:`, signUpData.error?.message);
    }
  }
}

seedAdmin();
