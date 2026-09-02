"use client";

import Image from "next/image";
import Link from "next/link";
import CustomerHeader from "@/components/customer/CustomerHeader";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/services/products/currencyUtils";

export default function CustomerCartPage() {
  const { items, updateQuantity, removeFromCart, clearCart, totalItems, isFirestoreSynced } = useCart();

  // Sum exact INR price across all cart items for 100% mathematical precision
  const totalINR = items.reduce((acc, { product, quantity }) => {
    const itemINR = product.priceINR || Math.round(product.price * 87.5);
    return acc + itemINR * quantity;
  }, 0);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans">
      {/* Navigation Header */}
      <CustomerHeader />

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 md:p-8 space-y-6">
        {/* Page Header Bar */}
        <section className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 text-[10px] font-extrabold rounded bg-blue-100 text-blue-800 border border-blue-200 uppercase">
                Customer Checkout
              </span>
              {isFirestoreSynced && (
                <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                  ✓ Synced Live
                </span>
              )}
            </div>
            <h1 className="text-2xl font-black text-slate-900 mt-1">Shopping Cart</h1>
            <p className="text-slate-500 text-xs font-medium">
              Review your items and proceed to secure checkout.
            </p>
          </div>

          {items.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="text-xs font-bold text-rose-700 hover:text-rose-900 bg-rose-50 border border-rose-200 px-3.5 py-2 rounded-lg transition-colors self-start sm:self-auto"
            >
              Clear Cart
            </button>
          )}
        </section>

        {/* Empty Cart View */}
        {items.length === 0 ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-12 flex flex-col items-center justify-center text-center space-y-4 shadow-sm min-h-[380px]">
            <div className="w-20 h-20 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-4xl text-slate-500 shadow-inner">
              🛒
            </div>
            <h2 className="text-xl font-black text-slate-900">Your Cart is Empty</h2>
            <p className="text-slate-500 text-xs max-w-md">
              Looks like you haven&apos;t added any products to your cart yet. Explore our hardware store catalog to get started.
            </p>
            <Link
              href="/customer/products"
              className="px-6 py-3 text-xs font-black rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition-colors shadow-sm mt-2"
            >
              Browse Hardware Products →
            </Link>
          </section>
        ) : (
          /* Cart Grid View */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* Left 2 Columns: Items List */}
            <div className="lg:col-span-2 space-y-4">
              {items.map(({ product, quantity }) => {
                const itemINR = product.priceINR || Math.round(product.price * 87.5);
                const subtotalINR = itemINR * quantity;
                return (
                  <div
                    key={product.id}
                    className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-blue-300"
                  >
                    {/* Item Image & Info */}
                    <div className="flex items-center space-x-4 w-full sm:w-auto">
                      <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-slate-50 border border-slate-200 flex-shrink-0 p-1">
                        <Image
                          src={product.image}
                          alt={product.name}
                          fill
                          className="object-cover object-center"
                        />
                      </div>
                      <div className="space-y-1">
                        <Link
                          href={`/customer/product/${product.id}`}
                          className="text-base font-extrabold text-slate-900 hover:text-[#2874f0] transition-colors line-clamp-1"
                        >
                          {product.name}
                        </Link>
                        <div className="flex items-center space-x-2 text-xs text-slate-500">
                          <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 font-semibold">
                            {product.category}
                          </span>
                          <span className="font-bold text-slate-900">{formatINR(itemINR)} each</span>
                        </div>
                      </div>
                    </div>

                    {/* Quantity Controls & Subtotal */}
                    <div className="flex items-center justify-between sm:justify-end space-x-6 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                      {/* Quantity Selector */}
                      <div className="flex items-center border border-slate-300 rounded-lg bg-slate-50 p-1">
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, quantity - 1)}
                          className="w-7 h-7 flex items-center justify-center text-slate-700 hover:bg-slate-200 rounded font-bold transition-colors"
                        >
                          -
                        </button>
                        <span className="w-8 text-center text-xs font-black text-slate-900">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, quantity + 1)}
                          disabled={quantity >= product.stock}
                          className="w-7 h-7 flex items-center justify-center text-slate-700 hover:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed rounded font-bold transition-colors"
                        >
                          +
                        </button>
                      </div>

                      {/* Subtotal */}
                      <div className="text-right min-w-[100px]">
                        <span className="text-[10px] text-slate-400 font-bold block uppercase">Subtotal</span>
                        <span className="text-base font-black text-slate-900">{formatINR(subtotalINR)}</span>
                      </div>

                      {/* Remove Button */}
                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        className="text-slate-400 hover:text-rose-600 p-2 transition-colors text-base"
                        title="Remove item"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right Column: Order Summary */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5 shadow-sm">
              <h2 className="text-lg font-black text-slate-900 border-b border-slate-100 pb-3">
                Order Summary
              </h2>

              <div className="space-y-3 text-xs font-medium">
                <div className="flex justify-between text-slate-600">
                  <span>Total Items</span>
                  <span className="font-extrabold text-slate-900">{totalItems}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-extrabold text-slate-900">{formatINR(totalINR)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Delivery Charge</span>
                  <span className="font-black text-emerald-600">FREE</span>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4 flex justify-between items-baseline">
                <span className="text-sm font-bold text-slate-900">Total Amount</span>
                <span className="text-2xl font-black text-slate-900">{formatINR(totalINR)}</span>
              </div>

              <div className="space-y-2 pt-2">
                <Link
                  href="/customer/checkout"
                  className="block w-full py-3.5 px-4 text-xs font-black text-center rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition-colors shadow-sm"
                >
                  Proceed to Checkout →
                </Link>
                <p className="text-[10px] text-center text-slate-400 font-medium">
                  Verified Price • Tax Included • Instant Dispatch
                </p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
