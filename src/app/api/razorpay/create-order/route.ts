import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/config";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { amount, currency = "INR", receipt, items } = body;

    let finalAmount = amount;

    // Security Item 10: Authoritative Price Integrity Check
    // If client passes cart items, calculate the order total server-side directly from Firestore products
    if (Array.isArray(items) && items.length > 0) {
      let calculatedTotal = 0;
      for (const item of items) {
        if (item.productId && typeof item.quantity === "number" && item.quantity > 0) {
          try {
            const prodDoc = await getDoc(doc(db, "products", item.productId));
            if (prodDoc.exists()) {
              const productPrice = Number(prodDoc.data().price) || 0;
              calculatedTotal += productPrice * item.quantity;
            }
          } catch (firestoreErr) {
            console.error(`Error calculating price for product ${item.productId}:`, firestoreErr);
          }
        }
      }

      if (calculatedTotal > 0) {
        finalAmount = calculatedTotal;
      }
    }

    // Validate amount
    if (typeof finalAmount !== "number" || isNaN(finalAmount) || finalAmount <= 0) {
      return NextResponse.json(
        { error: "Invalid amount. Amount must be a positive number." },
        { status: 400 }
      );
    }

    // Retrieve server environment variables
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    // Validate key presence (without exposing secret)
    if (!keyId || !keySecret) {
      return NextResponse.json(
        { error: "Razorpay credentials missing on server. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET." },
        { status: 500 }
      );
    }

    // Convert amount to smallest currency unit (paise)
    const amountInPaise = Math.round(finalAmount * 100);

    // Initialize Razorpay SDK instance
    const instance = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    // Create Razorpay Order
    const orderOptions = {
      amount: amountInPaise,
      currency: currency.toUpperCase(),
      receipt: receipt || `receipt_${Date.now()}`,
    };

    const order = await instance.orders.create(orderOptions);

    // Return order payload to frontend (omitting secret)
    return NextResponse.json({
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: keyId,
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Failed to create Razorpay order";
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
