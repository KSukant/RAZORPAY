import Link from "next/link";
import CustomerHeader from "@/components/customer/CustomerHeader";

export default function CustomerPortalPage() {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans">
      {/* Header */}
      <CustomerHeader />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 md:p-8 space-y-6">
        {/* VoltGear Hero Section */}
        <section className="rounded-2xl border border-indigo-500/20 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-8 text-white shadow-md relative overflow-hidden">
          <div className="max-w-2xl space-y-3 z-10 relative">
            <span className="inline-block px-3 py-1 text-xs font-black rounded-full bg-teal-400 text-slate-950 uppercase tracking-wider shadow">
              VoltGear Storefront
            </span>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
              Welcome to VoltGear
            </h1>
            <p className="text-slate-300 text-sm leading-relaxed font-medium">
              Experience next-gen hardware shopping powered by autonomous agentic assistance. Explore recommendations, side-by-side spec comparison, and express delivery.
            </p>
            <div className="pt-2">
              <Link
                href="/customer/products"
                className="inline-block px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs rounded-xl shadow transition-colors"
              >
                Browse Product Catalog →
              </Link>
            </div>
          </div>
        </section>

        {/* Feature Navigation Cards Grid (Light Mode White Cards) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Hardware Catalog Card */}
          <Link
            href="/customer/products"
            className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between space-y-4 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all group"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                🛍️
              </div>
              <h2 className="text-lg font-black text-slate-900 group-hover:text-indigo-600 transition-colors">
                Product Catalog Grid
              </h2>
              <p className="text-xs text-slate-500 leading-relaxed font-medium">
                Browse all 20 AI-enhanced products across 10 product categories with price range filters and specification toggles.
              </p>
            </div>
            <span className="text-xs font-bold text-indigo-600 flex items-center space-x-1">
              <span>Explore Products</span>
              <span>→</span>
            </span>
          </Link>

          {/* AI Sales Agent Card */}
          <Link
            href="/customer/sales-agent"
            className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between space-y-4 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all group"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                🤖
              </div>
              <h2 className="text-lg font-black text-slate-900 group-hover:text-indigo-600 transition-colors">
                E.R.O.S. Sales Assistant
              </h2>
              <p className="text-xs text-slate-500 leading-relaxed font-medium">
                Real-time conversational AI agent for product inquiries, live comparisons, and personalized recommendations.
              </p>
            </div>
            <span className="text-xs font-bold text-indigo-600 flex items-center space-x-1">
              <span>Chat with E.R.O.S.</span>
              <span>→</span>
            </span>
          </Link>

          {/* Cart & Orders Card */}
          <Link
            href="/customer/cart"
            className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between space-y-4 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all group"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                🛒
              </div>
              <h2 className="text-lg font-black text-slate-900 group-hover:text-indigo-600 transition-colors">
                Shopping Cart & Checkout
              </h2>
              <p className="text-xs text-slate-500 leading-relaxed font-medium">
                Review items, manage quantity, select address, and process Razorpay test mode payments.
              </p>
            </div>
            <span className="text-xs font-bold text-indigo-600 flex items-center space-x-1">
              <span>View Cart & Checkout</span>
              <span>→</span>
            </span>
          </Link>

          {/* Admin Portal Card */}
          <Link
            href="/admin"
            className="rounded-2xl border border-rose-200 bg-rose-50/40 p-6 flex flex-col justify-between space-y-4 shadow-sm hover:shadow-md hover:border-rose-400 transition-all group"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-rose-100 border border-rose-200 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                ⚙️
              </div>
              <h2 className="text-lg font-black text-slate-900 group-hover:text-rose-700 transition-colors">
                Admin Control Center
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed font-medium">
                Manage products catalog, edit inventory/prices, view customer orders, and update order statuses.
              </p>
            </div>
            <span className="text-xs font-bold text-rose-700 flex items-center space-x-1">
              <span>Open Admin Operations</span>
              <span>→</span>
            </span>
          </Link>
        </div>
      </main>
    </div>
  );
}
