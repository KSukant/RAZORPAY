"use client";

import React, { useState } from "react";
import Image from "next/image";
import { FirestoreProduct } from "@/types/product";
import { PRODUCT_TYPES, ProductTypeId, getProductTypeMeta } from "@/types/productType";
import { DEFAULT_INTELLIGENCE, compareMultipleProducts } from "@/services/products/intelligenceService";
import { formatINR } from "@/services/products/currencyUtils";
import { useCart } from "@/context/CartContext";

interface Props {
  allProducts?: FirestoreProduct[];
  selectedProducts: FirestoreProduct[];
  isOpen: boolean;
  onClose: () => void;
  onRemoveProduct: (id: string) => void;
  onAddProduct?: (product: FirestoreProduct) => void;
}

export default function ProductComparisonModal({
  allProducts = [],
  selectedProducts,
  isOpen,
  onClose,
  onRemoveProduct,
  onAddProduct,
}: Props) {
  const { addToCart } = useCart();

  // Filters State
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [minBudgetINR, setMinBudgetINR] = useState<number>(0);
  const [maxBudgetINR, setMaxBudgetINR] = useState<number>(200000);
  const [searchPicker, setSearchPicker] = useState<string>("");

  if (!isOpen) return null;

  // Filter available candidate products for picker dropdown
  const filteredCandidates = allProducts.filter((p) => {
    if (selectedProducts.some((sp) => sp.id === p.id)) return false;

    const inr = p.priceINR || Math.round(p.price * 87.5);
    const matchesCategory = selectedCategory === "All" || p.category.toLowerCase() === selectedCategory.toLowerCase();

    const matchesPrice = inr >= minBudgetINR && inr <= maxBudgetINR;
    const matchesSearch = searchPicker === "" || p.name.toLowerCase().includes(searchPicker.toLowerCase()) || p.category.toLowerCase().includes(searchPicker.toLowerCase());

    return matchesCategory && matchesPrice && matchesSearch;
  });

  // Calculate winner badges
  const comparisonResults = compareMultipleProducts(selectedProducts);
  const categoriesList = ["All", ...Array.from(new Set(allProducts.map((p) => p.category)))];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto font-sans">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-6xl w-full p-6 md:p-8 space-y-6 shadow-2xl relative my-8 max-h-[92vh] overflow-y-auto text-slate-900">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-4 gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 text-[10px] font-extrabold rounded bg-blue-100 text-blue-800 border border-blue-200 uppercase">
                Product Spec Matrix
              </span>
              <span className="text-xs text-slate-500 font-mono">INR (₹) Base</span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 mt-1">
              Side-by-Side Product Specification Matrix ({selectedProducts.length} Selected)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 font-medium">
              Compare technical features, sub-category specifications & winner badges side-by-side.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-500 hover:text-slate-800 px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-bold self-start sm:self-auto"
          >
            ✕ Close Matrix
          </button>
        </div>

        {/* Category & Custom INR Price Range Filters + Product Add Picker */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 bg-slate-50 border border-slate-200 p-4 rounded-xl">
          {/* Category Filter */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 block">Category Filter</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full bg-white border border-slate-300 text-slate-900 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-blue-600 font-medium"
            >
              {categoriesList.map((cat) => (
                <option key={cat} value={cat}>
                  Category: {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Min Starting INR Price Input */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-emerald-700 block">Starting Price (₹)</label>
            <input
              type="number"
              min="0"
              max="200000"
              step="1000"
              value={minBudgetINR}
              onChange={(e) => setMinBudgetINR(Math.max(0, Number(e.target.value)))}
              className="w-full bg-white border border-slate-300 text-slate-900 rounded-lg px-3 py-2 text-xs font-bold focus:outline-none focus:border-blue-600"
              placeholder="e.g. 10000"
            />
          </div>

          {/* Max Ending INR Price Input */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-emerald-700 block">Ending Price (₹)</label>
            <input
              type="number"
              min="0"
              max="250000"
              step="1000"
              value={maxBudgetINR}
              onChange={(e) => setMaxBudgetINR(Math.max(minBudgetINR, Number(e.target.value)))}
              className="w-full bg-white border border-slate-300 text-slate-900 rounded-lg px-3 py-2 text-xs font-bold focus:outline-none focus:border-blue-600"
              placeholder="e.g. 20000"
            />
          </div>

          {/* Add Product to Comparison Column */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-blue-700 block">+ Add Product to Compare</label>
            <select
              value=""
              onChange={(e) => {
                const p = allProducts.find((item) => item.id === e.target.value);
                if (p && onAddProduct) onAddProduct(p);
              }}
              disabled={selectedProducts.length >= 4}
              className="w-full bg-white border border-slate-300 text-slate-900 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-blue-600 disabled:opacity-40 font-medium"
            >
              <option value="">
                {selectedProducts.length >= 4 ? "Max 4 Products Selected" : `Select Product (${filteredCandidates.length} available)...`}
              </option>
              {filteredCandidates.map((cand) => {
                const inr = cand.priceINR || Math.round(cand.price * 87.5);
                return (
                  <option key={cand.id} value={cand.id}>
                    {cand.name} — {formatINR(inr)} ({cand.category})
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        {selectedProducts.length === 0 ? (
          <div className="text-center py-16 space-y-3 bg-slate-50 rounded-xl border border-dashed border-slate-300">
            <span className="text-3xl">🛍️</span>
            <h3 className="text-base font-bold text-slate-900">No Products Selected for Comparison</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Select products from the dropdown above or click "+ Compare" on product cards in the catalog to build a side-by-side comparison matrix.
            </p>
          </div>
        ) : (
          /* Comparison Matrix Table */
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr>
                  <th className="p-4 bg-slate-100 border-b border-slate-200 w-44 font-bold text-slate-700 uppercase tracking-wider text-[11px]">
                    Attribute / Sub-Category
                  </th>
                  {selectedProducts.map((prod) => {
                    const inr = prod.priceINR || Math.round(prod.price * 87.5);
                    const typeMeta = prod.productType ? getProductTypeMeta(prod.productType) : null;
                    const isBestValue = comparisonResults.bestValueId === prod.id;
                    const isMaxRam = comparisonResults.maxRamId === prod.id;
                    const isLongestBatt = comparisonResults.longestBatteryId === prod.id;
                    const isTopDisplay = comparisonResults.topDisplayId === prod.id;

                    return (
                      <th key={prod.id} className="p-4 bg-slate-50 border-b border-slate-200 text-center font-bold text-slate-900 min-w-[220px] max-w-[280px]">
                        <div className="flex flex-col items-center space-y-2">
                          <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 p-1">
                            <Image src={prod.image} alt={prod.name} fill className="object-cover" />
                          </div>

                          <div className="space-y-1">
                            <span className="text-sm font-extrabold text-slate-900 block line-clamp-1">{prod.name}</span>
                            <div className="flex items-center justify-center space-x-1.5">
                              <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-blue-50 text-blue-800 border border-blue-200">
                                {typeMeta ? typeMeta.label : prod.category}
                              </span>
                              {prod.brand && (
                                <span className="text-[10px] text-slate-500 font-mono">by {prod.brand}</span>
                              )}
                            </div>
                            <div className="text-base font-black text-slate-900 mt-1">
                              {formatINR(inr)}
                            </div>
                          </div>

                          {/* Winner Badges */}
                          <div className="flex flex-wrap items-center justify-center gap-1 pt-1">
                            {isBestValue && (
                              <span className="px-2 py-0.5 text-[9px] font-black rounded bg-emerald-100 text-emerald-800 border border-emerald-300 uppercase">
                                🏷️ Best Value
                              </span>
                            )}
                            {isMaxRam && (
                              <span className="px-2 py-0.5 text-[9px] font-black rounded bg-blue-100 text-blue-800 border border-blue-300 uppercase">
                                ⚡ Max Memory
                              </span>
                            )}
                            {isLongestBatt && (
                              <span className="px-2 py-0.5 text-[9px] font-black rounded bg-amber-100 text-amber-800 border border-amber-300 uppercase">
                                🔋 Longest Battery
                              </span>
                            )}
                            {isTopDisplay && (
                              <span className="px-2 py-0.5 text-[9px] font-black rounded bg-rose-100 text-rose-800 border border-rose-300 uppercase">
                                🖥️ High Refresh
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => onRemoveProduct(prod.id)}
                            className="text-[10px] font-semibold text-rose-600 hover:text-rose-800 underline pt-1"
                          >
                            ✕ Remove Column
                          </button>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200">
                {/* SUB-CATEGORY 1: OVERVIEW & PRICING */}
                <tr className="bg-slate-100">
                  <td colSpan={selectedProducts.length + 1} className="p-2.5 font-black text-blue-900 text-xs uppercase tracking-wider pl-4">
                    1. Overview & Pricing (INR ₹)
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-semibold text-slate-700 bg-slate-50">Price in INR (₹)</td>
                  {selectedProducts.map((p) => {
                    const inr = p.priceINR || Math.round(p.price * 87.5);
                    return (
                      <td key={p.id} className="p-3 text-center font-black text-slate-900 text-sm">
                        {formatINR(inr)}
                      </td>
                    );
                  })}
                </tr>

                <tr>
                  <td className="p-3 font-semibold text-slate-700 bg-slate-50">Warranty</td>
                  {selectedProducts.map((p) => (
                    <td key={p.id} className="p-3 text-center text-slate-700 font-medium">
                      {p.warranty || "1 Year Standard Warranty"}
                    </td>
                  ))}
                </tr>

                {/* SUB-CATEGORY 2: DISPLAY & SCREEN SPECS */}
                <tr className="bg-slate-100">
                  <td colSpan={selectedProducts.length + 1} className="p-2.5 font-black text-blue-900 text-xs uppercase tracking-wider pl-4">
                    2. Display & Screen Sub-Category Specs
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-semibold text-slate-700 bg-slate-50">Display Size</td>
                  {selectedProducts.map((p) => {
                    const specs = p.specifications || {};
                    return (
                      <td key={p.id} className="p-3 text-center font-bold text-slate-900">
                        {specs.displaySize ? `${specs.displaySize}"` : specs.screenSize ? `${specs.screenSize}"` : "N/A"}
                      </td>
                    );
                  })}
                </tr>

                <tr>
                  <td className="p-3 font-semibold text-slate-700 bg-slate-50">Display Type / Technology</td>
                  {selectedProducts.map((p) => {
                    const specs = p.specifications || {};
                    return (
                      <td key={p.id} className="p-3 text-center text-slate-700">
                        {specs.displayType || specs.panelType || specs.displayTechnology || "Standard"}
                      </td>
                    );
                  })}
                </tr>

                <tr>
                  <td className="p-3 font-semibold text-slate-700 bg-slate-50">Resolution & Refresh Rate</td>
                  {selectedProducts.map((p) => {
                    const specs = p.specifications || {};
                    const res = specs.displayResolution || specs.resolution || "HD";
                    const hz = specs.refreshRate ? `${specs.refreshRate}Hz` : "";
                    return (
                      <td key={p.id} className="p-3 text-center text-slate-700">
                        <div>{res}</div>
                        {hz && <div className="text-[10px] font-bold text-blue-700">{hz}</div>}
                      </td>
                    );
                  })}
                </tr>

                {/* SUB-CATEGORY 3: PERFORMANCE & MEMORY SPECS */}
                <tr className="bg-slate-100">
                  <td colSpan={selectedProducts.length + 1} className="p-2.5 font-black text-blue-900 text-xs uppercase tracking-wider pl-4">
                    3. Performance, Memory & Hardware Sub-Category Specs
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-semibold text-slate-700 bg-slate-50">Processor / Chipset / NPU</td>
                  {selectedProducts.map((p) => {
                    const specs = p.specifications || {};
                    return (
                      <td key={p.id} className="p-3 text-center font-semibold text-slate-800">
                        {specs.processor || specs.chipset || specs.cpu || specs.imageProcessor || "Integrated SoC"}
                      </td>
                    );
                  })}
                </tr>

                <tr>
                  <td className="p-3 font-semibold text-slate-700 bg-slate-50">RAM & Storage Capacity</td>
                  {selectedProducts.map((p) => {
                    const specs = p.specifications || {};
                    const ram = typeof specs.ramGB === "number" ? `${specs.ramGB}GB RAM` : "";
                    const storage = typeof specs.storageGB === "number" ? `${specs.storageGB}GB Storage` : "";
                    return (
                      <td key={p.id} className="p-3 text-center font-bold text-blue-800">
                        {ram || storage ? `${ram} ${ram && storage ? "•" : ""} ${storage}` : "Standard Memory"}
                      </td>
                    );
                  })}
                </tr>

                {/* SUB-CATEGORY 4: BATTERY & POWER SPECS */}
                <tr className="bg-slate-100">
                  <td colSpan={selectedProducts.length + 1} className="p-2.5 font-black text-blue-900 text-xs uppercase tracking-wider pl-4">
                    4. Battery & Power Sub-Category Specs
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-semibold text-slate-700 bg-slate-50">Battery Life / Capacity</td>
                  {selectedProducts.map((p) => {
                    const specs = p.specifications || {};
                    const days = specs.batteryLifeDays ? `${specs.batteryLifeDays} Days` : "";
                    const hrs = specs.batteryLifeHours ? `${specs.batteryLifeHours} Hours` : "";
                    const cap = specs.batteryCapacity ? `${specs.batteryCapacity} mAh` : "";
                    return (
                      <td key={p.id} className="p-3 text-center font-bold text-amber-800">
                        {days || hrs || cap || "Standard Battery"}
                      </td>
                    );
                  })}
                </tr>

                {/* SUB-CATEGORY 5: CONNECTIVITY, HEALTH & SENSORS SPECS */}
                <tr className="bg-slate-100">
                  <td colSpan={selectedProducts.length + 1} className="p-2.5 font-black text-blue-900 text-xs uppercase tracking-wider pl-4">
                    5. Connectivity, Health & Sensors Sub-Category Specs
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-semibold text-slate-700 bg-slate-50">ANC Noise Cancellation</td>
                  {selectedProducts.map((p) => {
                    const specs = p.specifications || {};
                    const hasAnc = specs.anc === true;
                    return (
                      <td key={p.id} className="p-3 text-center">
                        <span
                          className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                            hasAnc ? "bg-emerald-100 text-emerald-800 border border-emerald-200" : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {hasAnc ? "✓ Active ANC" : "✕ No"}
                        </span>
                      </td>
                    );
                  })}
                </tr>

                <tr>
                  <td className="p-3 font-semibold text-slate-700 bg-slate-50">Health ECG & Vitals Tracker</td>
                  {selectedProducts.map((p) => {
                    const specs = p.specifications || {};
                    const hasEcg = specs.ecg === true;
                    return (
                      <td key={p.id} className="p-3 text-center">
                        <span
                          className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                            hasEcg ? "bg-rose-100 text-rose-800 border border-rose-200" : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {hasEcg ? "✓ ECG & Vitals" : "✕ No"}
                        </span>
                      </td>
                    );
                  })}
                </tr>

                {/* SUB-CATEGORY 6: ACTIONS */}
                <tr>
                  <td className="p-4 font-extrabold text-slate-900 bg-slate-100">Actions</td>
                  {selectedProducts.map((p) => (
                    <td key={p.id} className="p-4 text-center">
                      <button
                        type="button"
                        onClick={() => addToCart(p)}
                        className="px-5 py-2.5 bg-[#2874f0] hover:bg-blue-700 text-white font-black text-xs rounded-lg transition-all shadow-sm w-full"
                      >
                        Add to Cart
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
