"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function AdminLoginPage() {
  const { user, isAdmin, login } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Auto-redirect if already logged in as authorized admin
  useEffect(() => {
    if (user && isAdmin) {
      router.replace("/admin");
    }
  }, [user, isAdmin, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanEmail = email.trim();
    const cleanPassword = password.trim();

    if (!cleanEmail || !cleanPassword) {
      setErrorMessage("Please enter both email address and password.");
      return;
    }

    setIsSubmitting(true);

    try {
      await login(cleanEmail, cleanPassword);
      // AuthContext listener will set isAdmin and useEffect will handle redirect
    } catch (err: unknown) {
      setIsSubmitting(false);
      const msg = err instanceof Error ? err.message : "Failed to authenticate with Firebase.";

      if (msg.includes("auth/invalid-credential") || msg.includes("auth/user-not-found") || msg.includes("auth/wrong-password")) {
        setErrorMessage("Invalid credentials. Please check your email and password.");
      } else if (msg.includes("auth/too-many-requests")) {
        setErrorMessage("Too many failed attempts. Access temporarily disabled by Firebase.");
      } else {
        setErrorMessage(`Authentication Error: ${msg}`);
      }
    }
  };

  const handleFillDemoCreds = () => {
    setEmail("admin@example.com");
    setPassword("Admin123456!");
    setErrorMessage(null);
  };

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900 flex flex-col items-center justify-center p-4 sm:p-6 font-sans relative overflow-hidden">
      {/* Background Soft Accents */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-rose-200/40 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-indigo-200/40 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-lg space-y-6 relative z-10">
        {/* Header Section */}
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-rose-600 via-pink-600 to-indigo-600 flex items-center justify-center font-black text-white text-2xl mx-auto shadow-lg tracking-wider">
            VG
          </div>
          <div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900">
              VoltGear Admin Portal
            </h1>
            <p className="text-slate-600 text-sm font-medium mt-1">
              Sign in to manage catalog, product inventory & customer orders.
            </p>
          </div>
        </div>

        {/* Quick Demo Fill Pill Banner */}
        <div className="bg-white border border-slate-200 p-3.5 rounded-2xl flex items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center space-x-2.5 text-xs text-slate-700">
            <span className="text-base">🔑</span>
            <div>
              <span className="font-extrabold text-slate-900 block">Demo Admin Credentials</span>
              <span className="font-mono text-[11px] text-slate-500">admin@example.com / Admin123456!</span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleFillDemoCreds}
            className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold transition-all shrink-0 active:scale-95 cursor-pointer"
          >
            Auto Fill ✨
          </button>
        </div>

        {/* Login Form Card */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6 shadow-xl">
          {errorMessage && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-2xl text-xs font-medium flex items-center space-x-3">
              <span className="text-lg">⚠️</span>
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Field */}
            <div className="space-y-2">
              <label htmlFor="admin-email" className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Admin Email Address
              </label>
              <div className="relative">
                <input
                  id="admin-email"
                  type="email"
                  required
                  placeholder="admin@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-slate-50 border border-slate-300 text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-rose-600 focus:ring-2 focus:ring-rose-500/20 text-sm font-medium transition-all"
                />
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-base">📧</span>
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <label htmlFor="admin-password" className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type="password"
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-slate-50 border border-slate-300 text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-rose-600 focus:ring-2 focus:ring-rose-500/20 text-sm font-medium transition-all"
                />
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-base">🔒</span>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 px-6 text-sm font-extrabold rounded-2xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white transition-all shadow-md active:scale-[0.99] flex items-center justify-center space-x-2 cursor-pointer mt-2"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Authenticating...</span>
                </>
              ) : (
                <span>Sign In to Admin Portal →</span>
              )}
            </button>
          </form>
        </div>

        {/* Footer Navigation */}
        <div className="flex items-center justify-between text-xs font-bold px-2">
          <Link
            href="/"
            className="text-slate-600 hover:text-slate-900 transition-colors flex items-center space-x-1"
          >
            <span>← Home Portal Hub</span>
          </Link>

          <Link
            href="/customer/products"
            className="text-indigo-600 hover:text-indigo-800 transition-colors flex items-center space-x-1"
          >
            <span>VoltGear Storefront →</span>
          </Link>
        </div>
      </div>
    </main>
  );
}


