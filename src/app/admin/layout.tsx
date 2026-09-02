"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, isAdmin, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    // If auth state is resolved, user is logged out, and not on login page -> redirect to /admin/login
    if (!loading && !user && !isLoginPage) {
      router.replace("/admin/login");
    }
  }, [user, loading, isLoginPage, router]);

  // Public /admin/login page bypasses protection wrapper
  if (isLoginPage) {
    return <>{children}</>;
  }

  // 1. Loading State
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col items-center justify-center font-sans space-y-4">
        <div className="w-12 h-12 border-4 border-rose-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-600 text-sm font-mono animate-pulse">
          Initializing Auth & Admin Authorization...
        </p>
      </div>
    );
  }

  // 2. Unauthenticated State
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col items-center justify-center font-sans space-y-4 p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-white border border-slate-300 shadow-md flex items-center justify-center text-rose-600 text-2xl">
          🔒
        </div>
        <h1 className="text-2xl font-black text-slate-900">Authentication Required</h1>
        <p className="text-slate-600 text-sm max-w-md">
          You must be logged in with an authorized admin account to access the Admin Portal.
        </p>
        <Link
          href="/admin/login"
          className="px-6 py-3 text-sm font-extrabold rounded-xl bg-rose-600 hover:bg-rose-700 text-white transition-colors shadow-md"
        >
          Proceed to Admin Login →
        </Link>
      </div>
    );
  }

  // 3. Authenticated but Unauthorized (Non-Admin Allowlist Email)
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col items-center justify-center font-sans space-y-6 p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-rose-100 border border-rose-300 text-rose-600 flex items-center justify-center text-3xl shadow-sm">
          🚫
        </div>
        <div className="space-y-2">
          <span className="px-3 py-1 text-xs font-bold rounded-full bg-rose-100 text-rose-800 border border-rose-300">
            Access Denied
          </span>
          <h1 className="text-3xl font-black text-slate-900">Unauthorized Admin Account</h1>
          <p className="text-slate-600 text-sm max-w-md">
            Logged in as <span className="font-mono text-indigo-700 font-bold">{user.email}</span>. This account is not present in the authorized admin allowlist.
          </p>
        </div>

        <div className="flex items-center space-x-4 pt-2">
          <button
            type="button"
            onClick={() => logout()}
            className="px-5 py-2.5 text-xs font-bold rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 transition-colors"
          >
            Sign Out
          </button>
          <Link
            href="/customer"
            className="px-5 py-2.5 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition-colors shadow-sm"
          >
            Return to Storefront →
          </Link>
        </div>
      </div>
    );
  }

  // 4. Authenticated & Authorized Admin
  return <>{children}</>;
}

