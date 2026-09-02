import { NextRequest, NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase/admin";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const targetEmail =
      body.email || process.env.INITIAL_ADMIN_EMAIL || "admin@example.com";

    // Basic protection check: Only allow setting claim for INITIAL_ADMIN_EMAIL or if secret header matches
    const initialAdminEmail = process.env.INITIAL_ADMIN_EMAIL || "admin@example.com";
    const headerSecret = req.headers.get("x-bootstrap-secret");
    const expectedSecret = process.env.ADMIN_BOOTSTRAP_SECRET;

    if (
      targetEmail.toLowerCase() !== initialAdminEmail.toLowerCase() &&
      (!expectedSecret || headerSecret !== expectedSecret)
    ) {
      return NextResponse.json(
        {
          error: "Unauthorized bootstrap attempt. Target email is not the configured INITIAL_ADMIN_EMAIL.",
        },
        { status: 403 }
      );
    }

    try {
      // Lookup user in Firebase Auth by Email
      const user = await adminAuth.getUserByEmail(targetEmail.trim());

      // Set Custom Claim admin: true
      await adminAuth.setCustomUserClaims(user.uid, { admin: true });

      return NextResponse.json({
        success: true,
        message: `Firebase Custom Claim 'admin: true' successfully assigned to ${user.email}`,
        uid: user.uid,
        email: user.email,
        admin: true,
      });
    } catch (authErr: unknown) {
      const msg = authErr instanceof Error ? authErr.message : "User lookup error";
      return NextResponse.json(
        {
          error: `Account '${targetEmail}' not found in Firebase Auth. Register the account in Firebase Authentication first.`,
          details: msg,
        },
        { status: 404 }
      );
    }
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to set custom claim";
    return NextResponse.json(
      { error: `Bootstrap error: ${msg}` },
      { status: 400 }
    );
  }
}
