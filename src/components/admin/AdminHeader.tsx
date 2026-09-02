"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function AdminHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    router.replace("/admin/login");
  };

  const navLinks = [
    { name: "Dashboard", href: "/admin" },
    { name: "Products", href: "/admin/products" },
    { name: "Orders", href: "/admin/orders" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white shadow-sm px-4 sm:px-6 py-3 font-sans text-slate-900">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Brand & Auth Status Badge */}
        <div className="flex items-center space-x-3">
          <Link href="/admin" className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-teal-400 font-black text-white text-xs flex items-center justify-center shadow">
              VG
            </div>
            <span className="text-lg font-black tracking-tight text-slate-900">
              VoltGear Admin
            </span>
          </Link>
          <span className="px-2.5 py-0.5 text-[10px] font-bold rounded bg-emerald-100 text-emerald-800 border border-emerald-200">
            ✓ AUTHENTICATED
          </span>
        </div>

        {/* Navigation, Admin Info & Logout */}
        <div className="flex flex-wrap items-center justify-between md:justify-end gap-4 text-xs font-bold">
          <nav className="flex items-center space-x-6">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`transition-colors py-1 ${
                    isActive
                      ? "text-indigo-600 font-black border-b-2 border-indigo-600"
                      : "text-slate-600 hover:text-indigo-600 font-semibold"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Admin User Info & Logout Button */}
          <div className="flex items-center space-x-3 pl-2 border-l border-slate-200">
            {user?.email && (
              <span className="text-xs font-mono text-slate-500 hidden sm:inline">
                {user.email}
              </span>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="text-xs font-bold text-rose-700 hover:text-rose-900 bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-lg transition-colors"
            >
              Logout
            </button>
            <Link
              href="/customer/products"
              className="text-xs font-bold text-slate-700 hover:text-slate-900 bg-slate-100 border border-slate-300 px-3 py-1.5 rounded-lg transition-colors"
            >
              ← Storefront
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
