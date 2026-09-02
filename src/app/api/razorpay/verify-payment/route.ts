import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

    // Validate required fields
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { error: "Missing required payment verification fields." },
        { status: 400 }
      );
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keySecret) {
      return NextResponse.json(
        { error: "Razorpay Key Secret is missing in server environment." },
        { status: 500 }
      );
    }

    // Generate expected HMAC SHA256 signature
    const signatureBody = `${razorpay_order_id}|${razorpay_payment_id}`;
    const generatedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(signatureBody)
      .digest("hex");

    // Perform timing-safe signature comparison
    const generatedBuf = Buffer.from(generatedSignature, "utf-8");
    const receivedBuf = Buffer.from(razorpay_signature, "utf-8");

    const isSignatureValid =
      generatedBuf.length === receivedBuf.length &&
      crypto.timingSafeEqual(generatedBuf, receivedBuf);

    if (!isSignatureValid) {
      return NextResponse.json(
        {
          success: false,
          verified: false,
          error: "Invalid payment signature. Verification failed.",
        },
        { status: 400 }
      );
    }

    // Return verification success payload
    return NextResponse.json({
      success: true,
      verified: true,
      message: "Payment verified successfully.",
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Failed to verify Razorpay payment";
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
