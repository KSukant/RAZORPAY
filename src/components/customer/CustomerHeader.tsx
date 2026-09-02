"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";

interface HeaderProps {
  onSearchChange?: (term: string) => void;
  onSelectCategory?: (category: string) => void;
  activeCategory?: string;
  onOpenMatcher?: () => void;
}

const PRESET_LOCATIONS = [
  { pincode: "560001", city: "Bengaluru", state: "Karnataka" },
  { pincode: "400001", city: "Mumbai", state: "Maharashtra" },
  { pincode: "110001", city: "New Delhi", state: "Delhi" },
  { pincode: "600001", city: "Chennai", state: "Tamil Nadu" },
  { pincode: "700001", city: "Kolkata", state: "West Bengal" },
  { pincode: "500001", city: "Hyderabad", state: "Telangana" },
];

export default function CustomerHeader({
  onSearchChange,
  onSelectCategory,
  activeCategory = "All",
  onOpenMatcher,
}: HeaderProps) {
  const { totalItems } = useCart();
  const [searchTerm, setSearchTerm] = useState("");

  // Pincode & Delivery Address State
  const [selectedPincode, setSelectedPincode] = useState("560001");
  const [selectedCity, setSelectedCity] = useState("Bengaluru");
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [customPincodeInput, setCustomPincodeInput] = useState("");
  const [customCityInput, setCustomCityInput] = useState("");

  useEffect(() => {
    try {
      const savedPin = localStorage.getItem("user_delivery_pincode");
      const savedCity = localStorage.getItem("user_delivery_city");
      if (savedPin) setSelectedPincode(savedPin);
      if (savedCity) setSelectedCity(savedCity);
    } catch (e) {
      console.error("Error reading saved location:", e);
    }
  }, []);

  const handleSearchInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchTerm(val);
    if (onSearchChange) onSearchChange(val);
  };

  const handleSelectPresetLocation = (pin: string, city: string) => {
    setSelectedPincode(pin);
    setSelectedCity(city);
    try {
      localStorage.setItem("user_delivery_pincode", pin);
      localStorage.setItem("user_delivery_city", city);
    } catch (e) {
      console.error("Failed to save location:", e);
    }
    setIsLocationModalOpen(false);
  };

  const handleSaveCustomLocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customPincodeInput.trim()) return;
    const pin = customPincodeInput.trim();
    const city = customCityInput.trim() || "India";
    setSelectedPincode(pin);
    setSelectedCity(city);
    try {
      localStorage.setItem("user_delivery_pincode", pin);
      localStorage.setItem("user_delivery_city", city);
    } catch (e) {
      console.error("Failed to save location:", e);
    }
    setIsLocationModalOpen(false);
  };

  const categories = [
    { id: "All", label: "For You", icon: "🛍️" },
    { id: "Mobiles", label: "Mobiles", icon: "📱" },
    { id: "Audio", label: "Audio", icon: "🎧" },
    { id: "Wearables", label: "Wearables", icon: "⌚" },
    { id: "Computers", label: "Computers", icon: "💻" },
    { id: "Smart Home", label: "Smart Home", icon: "🏠" },
    { id: "Gaming", label: "Gaming", icon: "🎮" },
    { id: "TVs", label: "TVs", icon: "📺" },
    { id: "Cameras", label: "Cameras", icon: "📷" },
    { id: "Accessories", label: "Accessories", icon: "⌨️" },
    { id: "Networking", label: "Networking", icon: "🌐" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full shadow-md bg-white border-b border-slate-200">
      {/* Top Header Bar - Electric Violet / Indigo Scheme */}
      <div className="bg-slate-900 text-white px-4 py-3 border-b border-indigo-500/20">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Brand Logo & Name */}
          <Link href="/customer/products" className="flex items-center space-x-2.5 shrink-0 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-teal-400 text-white font-black text-sm flex items-center justify-center shadow-md group-hover:scale-105 transition-transform tracking-wider">
              VG
            </div>
            <div className="leading-none">
              <span className="text-base font-black tracking-tight block text-white">
                VoltGear
              </span>
              <span className="text-[10px] text-teal-400 font-extrabold tracking-wider uppercase block mt-0.5">
                Smart Gadget Store ⚡
              </span>
            </div>
          </Link>

          {/* Center Search Input */}
          <div className="flex-1 max-w-2xl relative">
            <div className="relative flex items-center">
              <input
                type="text"
                suppressHydrationWarning
                placeholder="Search for Products, Brands, Specifications and More..."
                value={searchTerm}
                onChange={handleSearchInput}
                className="w-full bg-slate-800/80 text-white placeholder-slate-400 text-xs sm:text-sm pl-10 pr-4 py-2 rounded-lg focus:outline-none focus:bg-slate-800 focus:ring-2 focus:ring-indigo-400 border border-slate-700 transition-all font-medium"
              />
              <span className="absolute left-3 text-slate-400 text-sm">🔍</span>
              {searchTerm && (
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => {
                    setSearchTerm("");
                    if (onSearchChange) onSearchChange("");
                  }}
                  className="absolute right-3 text-slate-400 hover:text-white text-xs font-bold"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Location Pincode Indicator */}
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => setIsLocationModalOpen(true)}
            className="hidden lg:flex items-center space-x-1.5 text-xs text-slate-300 shrink-0 bg-slate-800/90 hover:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700 hover:border-indigo-500/40 transition-colors shadow-sm cursor-pointer"
            title="Click to change your delivery location & pincode"
          >
            <span className="text-teal-400">📍</span>
            <span>
              Deliver to: <strong className="text-white">{selectedPincode}</strong> ({selectedCity}) ▾
            </span>
          </button>

          {/* Navigation & CTAs */}
          <div className="flex items-center space-x-3 shrink-0">
            <Link
              href="/customer/orders"
              className="text-xs font-bold text-slate-300 hover:text-white hidden md:block"
            >
              My Orders
            </Link>

            <Link
              href="/customer/sales-agent"
              className="text-xs font-bold text-slate-300 hover:text-white flex items-center space-x-1"
            >
              <span>🤖 EROS</span>
            </Link>

            <Link
              href="/admin"
              className="text-xs font-bold text-rose-300 hover:text-rose-100 flex items-center space-x-1 bg-rose-950/60 hover:bg-rose-900 px-2.5 py-1.5 rounded-lg border border-rose-500/30 transition-colors"
              title="Access Admin Portal"
            >
              <span>⚙️ Admin Portal</span>
            </Link>

            <Link
              href="/customer/cart"
              className="flex items-center space-x-1.5 bg-indigo-600 hover:bg-indigo-500 text-white px-3.5 py-1.5 rounded-lg font-bold text-xs transition-colors shadow-sm border border-indigo-400/30"
            >
              <span className="text-base">🛒</span>
              <span className="hidden sm:inline">Cart</span>
              <span className="bg-teal-400 text-slate-950 text-[10px] font-black px-1.5 py-0.2 rounded-full">
                {totalItems}
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* Interactive Horizontal Category Icon Navigation Bar */}
      <div className="bg-white border-b border-slate-200 px-4 py-2 overflow-x-auto scrollbar-none">
        <div className="max-w-7xl mx-auto flex items-center justify-between sm:justify-start space-x-6 min-w-max">
          {categories.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                suppressHydrationWarning
                onClick={() => onSelectCategory && onSelectCategory(cat.id)}
                className={`flex flex-col items-center space-y-1 group px-3 py-1.5 rounded-lg transition-all ${
                  isActive
                    ? "text-indigo-600 font-black border-b-2 border-indigo-600 bg-indigo-50/60"
                    : "text-slate-700 hover:text-indigo-600 hover:bg-slate-50 font-semibold"
                }`}
              >
                <span className="text-xl group-hover:scale-110 transition-transform">{cat.icon}</span>
                <span className="text-xs tracking-tight">{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Delivery Address / Pincode Selector Modal */}
      {isLocationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 text-slate-900 font-sans">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center space-x-2">
                <span className="text-2xl text-teal-600">📍</span>
                <div>
                  <h3 className="text-base font-black text-slate-900">Select Delivery Location</h3>
                  <p className="text-slate-500 text-xs font-medium">Choose your pincode to check express delivery availability</p>
                </div>
              </div>
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => setIsLocationModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 font-bold text-sm"
              >
                ✕
              </button>
            </div>

            {/* Popular City Pincode Grid */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-700 block">
                Popular Cities
              </span>
              <div className="grid grid-cols-2 gap-2">
                {PRESET_LOCATIONS.map((loc) => {
                  const isSelected = selectedPincode === loc.pincode;
                  return (
                    <button
                      key={loc.pincode}
                      type="button"
                      suppressHydrationWarning
                      onClick={() => handleSelectPresetLocation(loc.pincode, loc.city)}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        isSelected
                          ? "bg-indigo-50 border-indigo-600 text-indigo-900 font-black shadow-sm"
                          : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 font-semibold"
                      }`}
                    >
                      <div className="text-xs font-bold">{loc.city}</div>
                      <div className="text-[10px] text-slate-500 font-mono">{loc.pincode} • {loc.state}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Pincode Form */}
            <form onSubmit={handleSaveCustomLocation} className="pt-3 border-t border-slate-200 space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700 block">
                Or Enter Custom Pincode & City
              </span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  maxLength={6}
                  suppressHydrationWarning
                  placeholder="e.g. 560001"
                  value={customPincodeInput}
                  onChange={(e) => setCustomPincodeInput(e.target.value.replace(/\D/g, ""))}
                  className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs font-bold text-slate-900 focus:outline-none focus:border-indigo-600"
                />
                <input
                  type="text"
                  suppressHydrationWarning
                  placeholder="City (e.g. Pune)"
                  value={customCityInput}
                  onChange={(e) => setCustomCityInput(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs font-bold text-slate-900 focus:outline-none focus:border-indigo-600"
                />
              </div>
              <button
                type="submit"
                suppressHydrationWarning
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg transition-colors shadow-sm"
              >
                Apply Location →
              </button>
            </form>
          </div>
        </div>
      )}
    </header>
  );
}
