"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import CustomerHeader from "@/components/customer/CustomerHeader";
import { useCart } from "@/context/CartContext";
import { DEV_CART_ID } from "@/services/carts/cartService";
import { createOrder } from "@/services/orders/orderService";
import { auth } from "@/lib/firebase/config";
import { formatINR } from "@/services/products/currencyUtils";

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface VerifiedPaymentResponse {
  paymentId: string;
  orderId: string;
  createdOrderId?: string;
  signature: string;
  verified: boolean;
  message: string;
}

export default function CustomerCheckoutPage() {
  const { items, totalItems, clearCart, isFirestoreSynced } = useCart();

  // Sum exact INR price across all cart items for 100% mathematical precision
  const totalINR = items.reduce((acc, { product, quantity }) => {
    const itemINR = product.priceINR || Math.round(product.price * 87.5);
    return acc + itemINR * quantity;
  }, 0);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [paymentResponse, setPaymentResponse] = useState<VerifiedPaymentResponse | null>(null);

  const processedPaymentRef = useRef<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const loadRazorpaySDK = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if (typeof window !== "undefined" && window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleProceedToPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (items.length === 0 || totalINR <= 0) {
      setErrorMessage("Your cart is empty. Please add items to your cart before proceeding.");
      return;
    }

    if (!formData.name || !formData.email || !formData.phone || !formData.address) {
      setErrorMessage("Please fill in all required shipping fields.");
      return;
    }

    setIsLoading(true);

    try {
      const isLoaded = await loadRazorpaySDK();
      if (!isLoaded) {
        throw new Error("Failed to load Razorpay Checkout SDK. Please check your internet connection.");
      }

      const res = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: totalINR,
          currency: "INR",
          receipt: `receipt_${Date.now()}`,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success || !data.orderId) {
        throw new Error(data.error || "Failed to initialize order with Razorpay server.");
      }

      const keyId = data.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;

      const options = {
        key: keyId,
        amount: data.amount,
        currency: data.currency || "INR",
        name: "AI Growth Commerce",
        description: "Hardware Purchase Order",
        order_id: data.orderId,
        prefill: {
          name: formData.name,
          email: formData.email,
          contact: formData.phone,
        },
        notes: {
          address: formData.address,
        },
        theme: {
          color: "#2874f0",
        },
        handler: async function (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) {
          if (processedPaymentRef.current === response.razorpay_payment_id) {
            return;
          }

          setIsLoading(false);
          setIsVerifying(true);
          setErrorMessage(null);

          try {
            const verifyRes = await fetch("/api/razorpay/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            const verifyData = await verifyRes.json();

            if (!verifyRes.ok || !verifyData.verified) {
              throw new Error(verifyData.error || "Server-side payment verification failed.");
            }

            processedPaymentRef.current = response.razorpay_payment_id;

            const createdOrderId = await createOrder({
              userId: auth.currentUser?.uid || undefined,
              cartId: DEV_CART_ID,
              items: items.map((item) => ({
                productId: item.product.id,
                name: item.product.name,
                price: item.product.priceINR || Math.round(item.product.price * 87.5),
                quantity: item.quantity,
              })),
              totalAmount: totalINR,
              currency: "INR",
              status: "paid",
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              customer: {
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                address: formData.address,
              },
            });

            clearCart();

            setPaymentResponse({
              paymentId: response.razorpay_payment_id,
              orderId: response.razorpay_order_id,
              createdOrderId: createdOrderId,
              signature: response.razorpay_signature,
              verified: true,
              message: verifyData.message || "Payment verified and order created successfully.",
            });
          } catch (verifyErr: unknown) {
            const msg =
              verifyErr instanceof Error
                ? verifyErr.message
                : "Payment verification error occurred.";
            setErrorMessage(`SECURITY WARNING: ${msg}`);
          } finally {
            setIsVerifying(false);
          }
        },
        modal: {
          ondismiss: function () {
            setIsLoading(false);
          },
        },
      };

      const razorpayInstance = new window.Razorpay(options);
      razorpayInstance.on("payment.failed", function (failResponse: any) {
        setIsLoading(false);
        setErrorMessage(
          failResponse.error?.description || "Payment failed or cancelled in Razorpay Checkout modal."
        );
      });

      razorpayInstance.open();
    } catch (err: unknown) {
      setIsLoading(false);
      const msg = err instanceof Error ? err.message : "An error occurred launching payment checkout.";
      setErrorMessage(msg);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      {/* Header */}
      <CustomerHeader />

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 md:p-8 space-y-6">
        {/* Page Banner */}
        <section className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 text-[10px] font-extrabold rounded bg-emerald-100 text-emerald-800 border border-emerald-200 uppercase">
                Secure Checkout
              </span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 mt-1">Razorpay Secure Order Checkout</h1>
            <p className="text-slate-500 text-xs font-medium">
              Verified payments automatically generate paid order records in Firestore.
            </p>
          </div>
          <Link
            href="/customer/cart"
            className="text-xs font-bold text-slate-700 hover:text-slate-900 bg-slate-100 border border-slate-300 px-3.5 py-2 rounded-lg transition-colors self-start sm:self-auto"
          >
            ← Back to Cart
          </Link>
        </section>

        {/* Empty Cart View */}
        {items.length === 0 && !paymentResponse ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-12 flex flex-col items-center justify-center text-center space-y-4 shadow-sm min-h-[380px]">
            <div className="w-20 h-20 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-4xl text-slate-500 shadow-inner">
              🛒
            </div>
            <h2 className="text-xl font-black text-slate-900">Your Cart is Empty</h2>
            <p className="text-slate-500 text-xs max-w-md">
              You need to add products to your cart before proceeding to checkout.
            </p>
            <Link
              href="/customer/products"
              className="px-6 py-3 text-xs font-black rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition-colors shadow-sm mt-2"
            >
              Browse Hardware Catalog →
            </Link>
          </section>
        ) : paymentResponse && paymentResponse.verified ? (
          /* Payment Success View */
          <section className="max-w-2xl mx-auto rounded-2xl border border-emerald-200 bg-white p-8 text-center space-y-6 shadow-md">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200 flex items-center justify-center text-3xl mx-auto shadow-sm">
              🛡️
            </div>
            <div className="space-y-2">
              <span className="px-3 py-1 text-xs font-black rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                Verified Payment • Order Placed
              </span>
              <h2 className="text-2xl font-black text-slate-900">
                Order Confirmed Successfully!
              </h2>
              <p className="text-slate-600 text-xs font-medium">
                Server signature match confirmed. Order recorded in Firestore `orders` collection.
              </p>
            </div>

            {/* Verified Transaction Card */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-left text-xs space-y-3 font-mono">
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500">Order Status</span>
                <span className="font-bold text-emerald-700">✓ PAID & VERIFIED</span>
              </div>
              {paymentResponse.createdOrderId && (
                <div className="flex justify-between border-b border-slate-200 pb-2">
                  <span className="text-slate-500">Firestore Order ID</span>
                  <span className="font-bold text-blue-700">{paymentResponse.createdOrderId}</span>
                </div>
              )}
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500">Razorpay Order ID</span>
                <span className="font-bold text-slate-800">{paymentResponse.orderId}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500">Razorpay Payment ID</span>
                <span className="font-bold text-emerald-700">{paymentResponse.paymentId}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500">Customer</span>
                <span className="font-bold text-slate-900">{formData.name}</span>
              </div>
            </div>

            <Link
              href="/customer/orders"
              className="inline-block px-6 py-3 text-xs font-black rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition-colors shadow-sm"
            >
              View My Orders →
            </Link>
          </section>
        ) : (
          /* Main Checkout Form & Summary Grid */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* Left 2 Columns: Shipping Details Form */}
            <form onSubmit={handleProceedToPayment} className="lg:col-span-2 space-y-6">
              <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-6 shadow-sm">
                <h2 className="text-lg font-black text-slate-900 border-b border-slate-100 pb-3">
                  1. Shipping & Customer Details
                </h2>

                {errorMessage && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl text-xs font-medium">
                    ⚠️ {errorMessage}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="name" className="text-xs font-bold text-slate-700 block">
                      Full Name <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      placeholder="e.g. Alex Morgan"
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-semibold focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="email" className="text-xs font-bold text-slate-700 block">
                      Email Address <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      placeholder="e.g. alex@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-semibold focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <label htmlFor="phone" className="text-xs font-bold text-slate-700 block">
                      Phone Number <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      required
                      placeholder="e.g. 9876543210"
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-semibold focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <label htmlFor="address" className="text-xs font-bold text-slate-700 block">
                      Shipping Address <span className="text-rose-600">*</span>
                    </label>
                    <textarea
                      id="address"
                      name="address"
                      required
                      rows={3}
                      placeholder="e.g. 100 Innovation Way, Suite 400, Bangalore, KA 560001"
                      value={formData.address}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-semibold focus:outline-none focus:border-blue-600 resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={isLoading || isVerifying}
                className="w-full py-4 px-6 text-sm font-black rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white transition-all shadow-sm flex items-center justify-center space-x-2"
              >
                {isLoading ? (
                  <span>Initializing Payment...</span>
                ) : isVerifying ? (
                  <span>Verifying Payment Signature...</span>
                ) : (
                  <span>Pay {formatINR(totalINR)} Now →</span>
                )}
              </button>
            </form>

            {/* Right Column: Order Summary */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5 shadow-sm">
              <h2 className="text-lg font-black text-slate-900 border-b border-slate-100 pb-3">
                2. Summary ({totalItems} items)
              </h2>

              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                {items.map(({ product, quantity }) => {
                  const itemINR = product.priceINR || Math.round(product.price * 87.5);
                  return (
                    <div key={product.id} className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100 last:border-0">
                      <div className="flex items-center space-x-2">
                        <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-slate-50 border border-slate-200 flex-shrink-0 p-0.5">
                          <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div>
                          <span className="font-bold text-slate-900 block line-clamp-1">{product.name}</span>
                          <span className="text-slate-500">{quantity} × {formatINR(itemINR)}</span>
                        </div>
                      </div>
                      <span className="font-black text-slate-900">{formatINR(itemINR * quantity)}</span>
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-slate-100 pt-3 space-y-2 text-xs font-medium">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-bold text-slate-900">{formatINR(totalINR)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Shipping</span>
                  <span className="font-black text-emerald-600">FREE</span>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4 flex justify-between items-baseline">
                <span className="text-sm font-bold text-slate-900">Total Amount</span>
                <span className="text-2xl font-black text-slate-900">{formatINR(totalINR)}</span>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
