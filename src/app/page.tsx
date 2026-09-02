import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-100 text-slate-900 flex flex-col items-center justify-center p-4 sm:p-8 font-sans relative overflow-hidden">
      {/* Subtle Light Background Accents */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-200/40 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-rose-200/40 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-2xl w-full text-center space-y-8 bg-white border border-slate-200 p-8 sm:p-12 rounded-3xl shadow-xl relative z-10">
        {/* Brand Badge */}
        <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-900 text-xs font-black tracking-wider uppercase">
          <span>⚡ VoltGear Electronics</span>
        </div>

        {/* Header Title */}
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900">
            Select Portal
          </h1>
          <p className="text-slate-600 text-sm font-medium">
            Choose how you would like to enter the platform:
          </p>
        </div>

        {/* 2-Option Portal Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 text-left">
          {/* Option 1: Customer Portal */}
          <Link
            href="/customer/products"
            className="flex flex-col justify-between p-6 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-indigo-50/70 hover:border-indigo-300 hover:shadow-lg hover:scale-[1.02] transition-all group shadow-sm"
          >
            <div className="space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-indigo-100 border border-indigo-200 flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                🛍️
              </div>
              <div>
                <h2 className="text-xl font-black text-slate-900 group-hover:text-indigo-600 transition-colors">
                  Customer Portal
                </h2>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed font-medium">
                  Browse products, chat with E.R.O.S. AI agent & shop gadgets.
                </p>
              </div>
            </div>
            <div className="mt-6 flex items-center text-xs font-extrabold text-indigo-600">
              <span>Enter Storefront →</span>
            </div>
          </Link>

          {/* Option 2: Admin Portal */}
          <Link
            href="/admin"
            className="flex flex-col justify-between p-6 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-rose-50/70 hover:border-rose-300 hover:shadow-lg hover:scale-[1.02] transition-all group shadow-sm"
          >
            <div className="space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-rose-100 border border-rose-200 flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                ⚙️
              </div>
              <div>
                <h2 className="text-xl font-black text-slate-900 group-hover:text-rose-600 transition-colors">
                  Admin Portal
                </h2>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed font-medium">
                  Login to manage inventory, products catalog & customer orders.
                </p>
              </div>
            </div>
            <div className="mt-6 flex items-center text-xs font-extrabold text-rose-600">
              <span>Admin Login / Dashboard →</span>
            </div>
          </Link>
        </div>
      </div>
    </main>
  );
}



