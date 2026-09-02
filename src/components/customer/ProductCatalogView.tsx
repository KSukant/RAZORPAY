"use client";

import React, { useState } from "react";
import { FirestoreProduct } from "@/types/product";
import { useCart } from "@/context/CartContext";
import CustomerHeader from "@/components/customer/CustomerHeader";
import ProductCard from "@/components/customer/ProductCard";
import ProductRecommendationModal from "@/components/customer/ProductRecommendationModal";
import ProductComparisonModal from "@/components/customer/ProductComparisonModal";

interface Props {
  products: FirestoreProduct[];
}

export default function ProductCatalogView({ products }: Props) {
  const { addToCart } = useCart();

  // Filter & Search State
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedForCompare, setSelectedForCompare] = useState<string[]>([]);
  const [isRecommendOpen, setIsRecommendOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);

  // Helper function to match category & sub-option selections accurately
  const matchesSelectedCategory = (p: FirestoreProduct, cat: string): boolean => {
    if (cat === "All" || cat === "For You") return true;

    const categoryLower = (p.category || "").toLowerCase();
    const typeLower = (p.productType || "").toLowerCase();

    switch (cat) {
      case "Mobiles":
        return categoryLower.includes("mobile") || typeLower === "smartphone" || typeLower === "mobile";
      case "Audio":
        return categoryLower.includes("audio") || typeLower === "earbuds" || typeLower === "headphones" || typeLower === "smart_speaker";
      case "Wearables":
        return categoryLower.includes("wearable") || categoryLower.includes("watch") || typeLower === "smartwatch" || typeLower === "smart_ring" || typeLower === "fitness_band" || typeLower === "smart_glasses" || typeLower === "normal_watch";
      case "Computers":
        return categoryLower.includes("computer") || typeLower === "laptop" || typeLower === "tablet" || typeLower === "workstation";
      case "Smart Home":
        return categoryLower.includes("smart home") || typeLower === "smart_speaker";
      case "Gaming":
        return categoryLower.includes("gaming") || typeLower === "gaming_console";
      case "TVs":
        return categoryLower.includes("home entertainment") || categoryLower.includes("tv") || typeLower === "television";
      case "Cameras":
        return categoryLower.includes("photography") || categoryLower.includes("camera") || typeLower === "camera";
      case "Accessories":
        return categoryLower.includes("computer accessories") || categoryLower.includes("office equipment") || categoryLower.includes("other") || typeLower === "keyboard" || typeLower === "mouse" || typeLower === "monitor" || typeLower === "printer" || typeLower === "other";
      case "Networking":
        return categoryLower.includes("networking") || typeLower === "router";
      default:
        return categoryLower.includes(cat.toLowerCase()) || typeLower.includes(cat.toLowerCase());
    }
  };

  // Filtered Products Logic
  const filteredProducts = products.filter((p) => {
    const matchesCategory = matchesSelectedCategory(p, selectedCategory);

    const matchesSearch =
      searchTerm === "" ||
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.description.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const toggleCompare = (id: string) => {
    setSelectedForCompare((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : prev.length < 4 ? [...prev, id] : prev
    );
  };

  const comparisonProducts = products.filter((p) => selectedForCompare.includes(p.id));

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans flex flex-col">
      {/* Header with Search & Interactive Category Bar */}
      <CustomerHeader
        onSearchChange={(term) => setSearchTerm(term)}
        onSelectCategory={(cat) => setSelectedCategory(cat)}
        activeCategory={selectedCategory}
        onOpenMatcher={() => setIsRecommendOpen(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6">
        {/* Modern Custom Color Palette Promotional Deal Banners */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Banner 1 - Purple to Indigo */}
          <div className="bg-gradient-to-r from-purple-700 via-indigo-700 to-indigo-800 rounded-xl p-5 text-white flex items-center justify-between shadow-md relative overflow-hidden group">
            <div className="space-y-1 z-10">
              <span className="bg-teal-400 text-slate-950 font-black text-[10px] uppercase px-2 py-0.5 rounded shadow">
                FESTIVE TECH DEALS
              </span>
              <h3 className="text-xl font-black tracking-tight">AI Mobiles & Audio</h3>
              <p className="text-xs text-purple-100 font-medium">Up to 40% Instant Savings</p>
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => setSelectedCategory("Mobiles")}
                className="mt-2 text-xs font-black bg-white text-indigo-900 px-3.5 py-1.5 rounded-lg hover:bg-teal-300 transition-colors shadow"
              >
                Shop Mobiles →
              </button>
            </div>
            <span className="text-6xl opacity-30 group-hover:scale-110 transition-transform">📱</span>
          </div>

          {/* Banner 2 - Teal to Cyan */}
          <div className="bg-gradient-to-r from-teal-700 via-teal-800 to-cyan-800 rounded-xl p-5 text-white flex items-center justify-between shadow-md relative overflow-hidden group">
            <div className="space-y-1 z-10">
              <span className="bg-amber-300 text-slate-950 font-black text-[10px] uppercase px-2 py-0.5 rounded shadow">
                UNDER ₹25,000 DEALS
              </span>
              <h3 className="text-xl font-black tracking-tight">Smartwatches & Wearables</h3>
              <p className="text-xs text-teal-100 font-medium">ECG, GPS & Vitals Monitoring</p>
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => setSelectedCategory("Wearables")}
                className="mt-2 text-xs font-black bg-white text-teal-950 px-3.5 py-1.5 rounded-lg hover:bg-amber-200 transition-colors shadow"
              >
                Explore Wearables →
              </button>
            </div>
            <span className="text-6xl opacity-30 group-hover:scale-110 transition-transform">⌚</span>
          </div>

          {/* Banner 3 - Rose to Violet */}
          <div className="bg-gradient-to-r from-rose-700 via-rose-800 to-purple-800 rounded-xl p-5 text-white flex items-center justify-between shadow-md relative overflow-hidden group">
            <div className="space-y-1 z-10">
              <span className="bg-white text-rose-950 font-black text-[10px] uppercase px-2 py-0.5 rounded shadow">
                POWER WORKSTATIONS
              </span>
              <h3 className="text-xl font-black tracking-tight">Laptops & 4K OLED TVs</h3>
              <p className="text-xs text-rose-100 font-medium">No Cost EMI Options Available</p>
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => setSelectedCategory("Computers")}
                className="mt-2 text-xs font-black bg-white text-rose-950 px-3.5 py-1.5 rounded-lg hover:bg-rose-200 transition-colors shadow"
              >
                View Computers →
              </button>
            </div>
            <span className="text-6xl opacity-30 group-hover:scale-110 transition-transform">💻</span>
          </div>
        </section>

        {/* Toolbar & Active Filters Indicator */}
        <section className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-lg font-black text-slate-900">
                {selectedCategory === "All" ? "Featured Product Catalog" : `Category: ${selectedCategory}`}
              </h2>
              <span className="bg-indigo-100 text-indigo-800 font-extrabold text-xs px-2.5 py-0.5 rounded-full">
                {filteredProducts.length} Product{filteredProducts.length === 1 ? "" : "s"} Visible
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {selectedCategory !== "All" && (
                <span>Showing products filtered strictly by sub-category: <strong className="text-indigo-600">{selectedCategory}</strong></span>
              )}
              {searchTerm && (
                <span className="ml-2">Matching search: <strong className="text-slate-900">"{searchTerm}"</strong></span>
              )}
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center space-x-3">
            {selectedCategory !== "All" && (
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => {
                  setSelectedCategory("All");
                  setSearchTerm("");
                }}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg border border-slate-300 transition-colors"
              >
                Show All Categories
              </button>
            )}

            {selectedForCompare.length > 0 && (
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => setIsCompareOpen(true)}
                className="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-extrabold rounded-lg border border-indigo-200 transition-colors flex items-center space-x-2 shadow-sm"
              >
                <span>⚖ Compare Selected ({selectedForCompare.length})</span>
              </button>
            )}

            <button
              type="button"
              suppressHydrationWarning
              onClick={() => setIsRecommendOpen(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black rounded-lg transition-colors shadow-sm flex items-center space-x-2"
            >
              <span>🤖 AI Spec Matcher</span>
            </button>
          </div>
        </section>

        {/* Filtered Product Catalog Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center space-y-3 shadow-sm">
            <span className="text-4xl">🔍</span>
            <h3 className="text-lg font-bold text-slate-900">No Products Found for "{selectedCategory}"</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              No items match your selected sub-category or search term right now. Click below to reset filters.
            </p>
            <button
              type="button"
              suppressHydrationWarning
              onClick={() => {
                setSearchTerm("");
                setSelectedCategory("All");
              }}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg shadow-sm transition-colors"
            >
              Show All 20 Products
            </button>
          </div>
        ) : (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={(p) => addToCart(p)}
                onToggleCompare={(id) => toggleCompare(id)}
                isComparing={selectedForCompare.includes(product.id)}
              />
            ))}
          </section>
        )}
      </main>

      {/* Light Theme Modals */}
      <ProductRecommendationModal
        products={products}
        isOpen={isRecommendOpen}
        onClose={() => setIsRecommendOpen(false)}
      />

      <ProductComparisonModal
        allProducts={products}
        selectedProducts={comparisonProducts}
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        onRemoveProduct={(id) => setSelectedForCompare((prev) => prev.filter((i) => i !== id))}
        onAddProduct={(p) => toggleCompare(p.id)}
      />
    </div>
  );
}
