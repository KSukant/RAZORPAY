import { NextRequest, NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase/admin";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const email = (body.email || "ksukant6555@gmail.com").trim();
    const password = body.password || "Admin123456!";

    let user;
    try {
      user = await adminAuth.getUserByEmail(email);
      await adminAuth.updateUser(user.uid, { password });
    } catch {
      user = await adminAuth.createUser({
        email,
        password,
        emailVerified: true,
      });
    }

    // Set custom claim admin: true
    await adminAuth.setCustomUserClaims(user.uid, { admin: true });

    return NextResponse.json({
      success: true,
      email: user.email,
      password: password,
      admin: true,
      message: `Admin account ready! Email: ${user.email}, Password: ${password}`,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Error setting up admin account";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
