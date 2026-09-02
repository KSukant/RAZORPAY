import { NextRequest, NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase/admin";

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Authorization header missing. Bearer token required." },
        { status: 401 }
      );
    }

    const token = authHeader.split("Bearer ")[1];
    const decodedToken = await adminAuth.verifyIdToken(token);

    // Verify caller is an authorized admin via custom claim OR is initial admin email
    const isCallerAdmin = decodedToken.admin === true;
    const initialAdminEmail = process.env.INITIAL_ADMIN_EMAIL || "admin@example.com";
    const isInitialAdmin = decodedToken.email?.toLowerCase() === initialAdminEmail.toLowerCase();

    if (!isCallerAdmin && !isInitialAdmin) {
      return NextResponse.json(
        { error: "Access denied. Caller does not possess admin custom claims." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { targetUid, admin = true } = body;

    if (!targetUid || typeof targetUid !== "string") {
      return NextResponse.json(
        { error: "Target UID must be specified." },
        { status: 400 }
      );
    }

    // Set custom claims
    await adminAuth.setCustomUserClaims(targetUid, { admin: Boolean(admin) });

    return NextResponse.json({
      success: true,
      message: `Custom claim admin=${Boolean(admin)} assigned to UID ${targetUid}`,
      targetUid,
      admin: Boolean(admin),
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to set custom claim";
    return NextResponse.json(
      { error: `Set claim error: ${msg}` },
      { status: 500 }
    );
  }
}
