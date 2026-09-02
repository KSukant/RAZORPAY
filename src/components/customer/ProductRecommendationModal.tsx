"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FirestoreProduct } from "@/types/product";
import { PRODUCT_TYPES, ProductTypeId, getProductTypeMeta } from "@/types/productType";
import { recommendProducts, explainProductRecommendation, RecommendationResult } from "@/services/products/intelligenceService";
import { formatINR } from "@/services/products/currencyUtils";
import { useCart } from "@/context/CartContext";

interface FeatureOption {
  id: string;
  label: string;
  key: string;
  value?: boolean;
  minVal?: number;
  matchStr?: string;
}

interface Props {
  products: FirestoreProduct[];
  isOpen: boolean;
  onClose: () => void;
}

export default function ProductRecommendationModal({ products, isOpen, onClose }: Props) {
  const { addToCart } = useCart();

  // Primary Selection States
  const [selectedProductType, setSelectedProductType] = useState<ProductTypeId | "All">("All");

  // Custom User-Adjustable INR (₹) Starting & Ending Price Range
  const [minBudgetINR, setMinBudgetINR] = useState<number>(0);
  const [maxBudgetINR, setMaxBudgetINR] = useState<number>(150000);

  // Selected Category-Specific Feature IDs
  const [selectedFeatureIds, setSelectedFeatureIds] = useState<string[]>([]);

  const [results, setResults] = useState<RecommendationResult[] | null>(null);

  if (!isOpen) return null;

  // Helper to resolve 2-3 dynamic feature options for the selected product type / category
  const getCategoryFeatures = (type: ProductTypeId | "All"): FeatureOption[] => {
    switch (type) {
      case "smartphone":
        return [
          { id: "5g", label: "5G Support", key: "has5G", value: true },
          { id: "ram", label: "12GB+ High RAM", key: "ramGB", minVal: 12 },
          { id: "camera", label: "48MP+ Camera System", key: "rearCamera", matchStr: "48mp" },
        ];
      case "smartwatch":
        return [
          { id: "ecg", label: "ECG & Cardiac Health Monitoring", key: "ecg", value: true },
          { id: "gps", label: "Built-in GPS Navigation", key: "gps", value: true },
          { id: "battery", label: "5-Day+ Battery Life", key: "batteryLifeDays", minVal: 5 },
        ];
      case "earbuds":
      case "headphones":
        return [
          { id: "anc", label: "Active Noise Cancellation (ANC)", key: "anc", value: true },
          { id: "spatial", label: "Spatial Audio Support", key: "spatialAudio", value: true },
          { id: "battery", label: "Extended Battery Life", key: "caseBatteryHours", minVal: 20 },
        ];
      case "laptop":
      case "tablet":
        return [
          { id: "ram", label: "16GB+ Unified Memory / RAM", key: "ramGB", minVal: 16 },
          { id: "storage", label: "512GB+ High-Speed SSD", key: "storageGB", minVal: 500 },
          { id: "display", label: "OLED / High Refresh Screen", key: "displayType", matchStr: "oled" },
        ];
      case "smart_ring":
        return [
          { id: "temp", label: "Body Temperature & Sleep HRV", key: "bodyTemperature", value: true },
          { id: "water", label: "10 ATM Waterproofing", key: "waterResistance", matchStr: "10" },
          { id: "battery", label: "7-Day Long Battery", key: "batteryLifeDays", minVal: 7 },
        ];
      case "camera":
        return [
          { id: "video", label: "8K / 4K RAW Video Recording", key: "videoResolution", matchStr: "8k" },
          { id: "sensor", label: "Full-Frame Sensor", key: "sensorType", matchStr: "full-frame" },
          { id: "ibis", label: "5-Axis In-Body Stabilization", key: "inBodyStabilization", value: true },
        ];
      case "television":
        return [
          { id: "oled", label: "4K OLED Display Panel", key: "displayTechnology", matchStr: "oled" },
          { id: "hz", label: "120Hz VRR Gaming Engine", key: "refreshRate", minVal: 120 },
          { id: "hdr", label: "Dolby Vision & Atmos", key: "hdrSupport", matchStr: "dolby" },
        ];
      case "gaming_console":
        return [
          { id: "fps", label: "4K 120FPS Gaming", key: "maxFps", minVal: 120 },
          { id: "ssd", label: "1TB High-Speed NVMe SSD", key: "storageGB", minVal: 1000 },
          { id: "rt", label: "Hardware Ray Tracing", key: "rayTracing", value: true },
        ];
      case "router":
        return [
          { id: "wifi7", label: "Wi-Fi 7 (802.11be)", key: "wifiStandard", matchStr: "wifi 7" },
          { id: "mesh", label: "Mesh Network Support", key: "meshSupport", value: true },
          { id: "speed", label: "10Gbps Ultra Speed", key: "maxSpeed", matchStr: "10" },
        ];
      case "printer":
        return [
          { id: "speed", label: "40+ ppm Print Speed", key: "printSpeedPpm", minVal: 40 },
          { id: "duplex", label: "Auto Duplex Printing", key: "duplexPrinting", value: true },
          { id: "ocr", label: "AI OCR Document Scanner", key: "scannerType", matchStr: "flatbed" },
        ];
      case "keyboard":
      case "mouse":
        return [
          { id: "wireless", label: "Wireless Tri-Mode / Bluetooth", key: "bluetooth", value: true },
          { id: "hotswap", label: "Hot-Swappable / 26K DPI", key: "hotSwappable", value: true },
          { id: "battery", label: "Long Rechargeable Battery", key: "batteryLifeDays", minVal: 30 },
        ];
      case "fitness_band":
        return [
          { id: "battery", label: "14-Day Extended Battery", key: "batteryLifeDays", minVal: 14 },
          { id: "vitals", label: "24/7 Heart Rate & SpO2", key: "spo2", value: true },
          { id: "water", label: "50m Waterproofing", key: "waterResistance", matchStr: "50m" },
        ];
      case "smart_speaker":
      case "smart_glasses":
        return [
          { id: "edge", label: "On-Device Edge AI / HUD", key: "voiceAssistant", value: true },
          { id: "hub", label: "Matter & Zigbee Support", key: "smartHomeCompat", matchStr: "matter" },
        ];
      default:
        return [
          { id: "anc", label: "Noise Cancellation (ANC)", key: "anc", value: true },
          { id: "health", label: "Health & Cardiac ECG", key: "ecg", value: true },
          { id: "gps", label: "Built-in GPS Navigation", key: "gps", value: true },
        ];
    }
  };

  const categoryFeatures = getCategoryFeatures(selectedProductType);

  const toggleFeature = (id: string) => {
    setSelectedFeatureIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Handle Product Type Change
  const handleProductTypeChange = (newType: ProductTypeId | "All") => {
    setSelectedProductType(newType);
    setSelectedFeatureIds([]); // reset category features for new category
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();

    const requiredSpecs: Record<string, string | number | boolean> = {};

    categoryFeatures.forEach((feat) => {
      if (selectedFeatureIds.includes(feat.id)) {
        if (feat.value !== undefined) requiredSpecs[feat.key] = feat.value;
        if (feat.minVal !== undefined) requiredSpecs[feat.key] = feat.minVal;
        if (feat.matchStr !== undefined) requiredSpecs[feat.key] = feat.matchStr;
      }
    });

    const reqs = {
      productType: selectedProductType === "All" ? undefined : selectedProductType,
      requiredSpecs,
    };

    const ranked = recommendProducts(reqs, products);

    // Apply strict filtering by Product Type & Custom INR Starting/Ending Price Range
    const filtered = ranked.filter(({ product }) => {
      const inr = product.priceINR || Math.round(product.price * 87.5);

      // Custom User-Adjusted Starting & Ending Price Range Check
      if (inr < minBudgetINR || inr > maxBudgetINR) {
        return false;
      }

      // Product Type check
      if (selectedProductType !== "All" && product.productType !== selectedProductType) {
        return false;
      }

      // Feature Check
      const specs = product.specifications || {};
      for (const feat of categoryFeatures) {
        if (selectedFeatureIds.includes(feat.id)) {
          const specVal = specs[feat.key];
          if (feat.value === true && specVal !== true) return false;
          if (feat.minVal !== undefined && (typeof specVal !== "number" || specVal < feat.minVal)) return false;
          if (feat.matchStr && (!specVal || !String(specVal).toLowerCase().includes(feat.matchStr.toLowerCase()))) return false;
        }
      }

      return true;
    });

    setResults(filtered.length > 0 ? filtered : ranked);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto font-sans">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full p-6 md:p-8 space-y-6 shadow-2xl relative my-8 max-h-[90vh] overflow-y-auto text-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white text-xl shadow">
              🤖
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900">AI Growth Spec Matcher</h2>
              <p className="text-slate-500 text-xs font-medium">
                Select category, starting/ending INR prices, and technical specs.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-2 rounded-lg bg-slate-100 font-bold text-sm"
          >
            ✕
          </button>
        </div>

        {/* Input Form */}
        <form onSubmit={handleSearch} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Product Type / Category Selector */}
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-bold uppercase tracking-wider text-blue-700 block">
                1. Select Product Category (20 Available Product Types)
              </label>
              <select
                value={selectedProductType}
                onChange={(e) => handleProductTypeChange(e.target.value as ProductTypeId | "All")}
                className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-blue-600 font-bold"
              >
                <option value="All">All Product Categories</option>
                {PRODUCT_TYPES.map((pt) => (
                  <option key={pt.id} value={pt.id}>
                    {pt.label} ({pt.category})
                  </option>
                ))}
              </select>
            </div>

            {/* Custom Starting Price (INR ₹) */}
            <div className="space-y-1.5 bg-slate-50 border border-slate-200 p-3.5 rounded-xl">
              <div className="flex justify-between items-center text-xs font-bold text-slate-700">
                <span>Starting Price (INR ₹)</span>
                <span className="text-emerald-700 font-black">{formatINR(minBudgetINR)}</span>
              </div>
              <input
                type="number"
                min="0"
                max="200000"
                step="1000"
                value={minBudgetINR}
                onChange={(e) => {
                  const val = Math.max(0, Number(e.target.value));
                  setMinBudgetINR(val);
                  if (val > maxBudgetINR) setMaxBudgetINR(val + 5000);
                }}
                className="w-full bg-white border border-slate-300 text-slate-900 rounded-lg px-3 py-2 text-xs font-bold focus:outline-none focus:border-blue-600"
                placeholder="e.g. 10000"
              />
              <input
                type="range"
                min="0"
                max="150000"
                step="2500"
                value={minBudgetINR}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setMinBudgetINR(val);
                  if (val > maxBudgetINR) setMaxBudgetINR(val + 5000);
                }}
                className="w-full accent-blue-600 cursor-pointer pt-1"
              />
            </div>

            {/* Custom Ending Price (INR ₹) */}
            <div className="space-y-1.5 bg-slate-50 border border-slate-200 p-3.5 rounded-xl">
              <div className="flex justify-between items-center text-xs font-bold text-slate-700">
                <span>Ending Price (INR ₹)</span>
                <span className="text-emerald-700 font-black">{formatINR(maxBudgetINR)}</span>
              </div>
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
              <input
                type="range"
                min="5000"
                max="200000"
                step="2500"
                value={maxBudgetINR}
                onChange={(e) => setMaxBudgetINR(Math.max(minBudgetINR, Number(e.target.value)))}
                className="w-full accent-blue-600 cursor-pointer pt-1"
              />
            </div>
          </div>

          {/* User Price Range Highlight Badge */}
          <div className="text-center bg-blue-50 border border-blue-200 rounded-xl py-2 px-3">
            <span className="text-xs text-blue-900 font-semibold">
              Selected Price Range: <strong className="text-emerald-700">{formatINR(minBudgetINR)}</strong> to <strong className="text-emerald-700">{formatINR(maxBudgetINR)}</strong>
            </span>
          </div>

          {/* Category-Specific Dynamic Technical Feature Options */}
          <div className="pt-3 border-t border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-800 block">
                3. Select Desired Features for {selectedProductType === "All" ? "Products" : getProductTypeMeta(selectedProductType as ProductTypeId).label}
              </span>
              <span className="text-[11px] text-slate-500 font-medium">
                Tailored options based on category choice
              </span>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {categoryFeatures.map((feat) => {
                const isSelected = selectedFeatureIds.includes(feat.id);
                return (
                  <button
                    key={feat.id}
                    type="button"
                    onClick={() => toggleFeature(feat.id)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all border flex items-center space-x-2 ${
                      isSelected
                        ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    <span>{isSelected ? "✓" : "+"}</span>
                    <span>{feat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3.5 bg-[#2874f0] hover:bg-blue-700 text-white font-black text-sm rounded-xl transition-all shadow-md"
            >
              Find Matching Products Now →
            </button>
          </div>
        </form>

        {/* Ranked Results Display */}
        {results && (
          <div className="space-y-4 pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Matching Products Found ({results.length})
              </h3>
            </div>

            <div className="space-y-4 max-h-[420px] overflow-y-auto pr-1">
              {results.map(({ product, score, reasons }, idx) => {
                const inr = product.priceINR || Math.round(product.price * 87.5);
                const explanation = explainProductRecommendation(product, {
                  productType: selectedProductType === "All" ? undefined : selectedProductType,
                });
                const typeMeta = product.productType ? getProductTypeMeta(product.productType) : null;
                const specs = product.specifications || {};

                return (
                  <div
                    key={product.id}
                    className={`rounded-2xl border p-5 transition-all flex flex-col sm:flex-row gap-4 ${
                      idx === 0
                        ? "border-blue-400 bg-blue-50/50 shadow-md"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <div className="relative w-24 h-24 rounded-xl overflow-hidden shrink-0 bg-slate-100 border border-slate-200 p-2">
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        className="object-cover"
                      />
                    </div>

                    <div className="flex-1 space-y-2.5">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center space-x-2">
                            <h4 className="font-bold text-slate-900 text-base">{product.name}</h4>
                            {idx === 0 && (
                              <span className="px-2.5 py-0.5 text-[10px] font-extrabold rounded bg-emerald-100 text-emerald-800 border border-emerald-300 uppercase">
                                ★ Top Choice
                              </span>
                            )}
                          </div>
                          <div className="flex items-center space-x-2 mt-0.5">
                            <span className="text-sm font-black text-slate-900">{formatINR(inr)}</span>
                            <span className="text-[10px] text-slate-400">•</span>
                            <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-slate-100 text-slate-700 border border-slate-200">
                              {typeMeta ? typeMeta.label : product.productType || product.category}
                            </span>
                          </div>
                        </div>
                        <span className="px-3 py-1 text-xs font-black rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                          {score}% Match
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 italic">"{explanation}"</p>

                      {/* Technical Feature Badges */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {specs.anc === true && (
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                            ✓ ANC Noise Cancellation
                          </span>
                        )}
                        {specs.ecg === true && (
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-rose-50 text-rose-800 border border-rose-200">
                            ✓ ECG Health Tracker
                          </span>
                        )}
                        {specs.gps === true && (
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-blue-50 text-blue-800 border border-blue-200">
                            ✓ Built-in GPS
                          </span>
                        )}
                        {typeof specs.ramGB === "number" && (
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-slate-100 text-slate-700 border border-slate-200">
                            ⚡ {specs.ramGB}GB RAM
                          </span>
                        )}
                        {typeof specs.batteryLifeDays === "number" && (
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-amber-50 text-amber-800 border border-amber-200">
                            🔋 {specs.batteryLifeDays}-Day Battery
                          </span>
                        )}

                        {reasons.slice(0, 3).map((r, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 text-[10px] font-medium rounded bg-slate-100 text-slate-600 border border-slate-200"
                          >
                            ✓ {r}
                          </span>
                        ))}
                      </div>

                      <div className="pt-2 flex items-center space-x-3">
                        <button
                          type="button"
                          onClick={() => addToCart(product)}
                          className="px-4 py-2 bg-[#2874f0] hover:bg-blue-700 text-white font-extrabold text-xs rounded-lg transition-colors shadow-sm"
                        >
                          Add to Cart
                        </button>
                        <Link
                          href={`/customer/product/${product.id}`}
                          className="text-xs text-blue-600 hover:text-blue-800 font-bold"
                          onClick={onClose}
                        >
                          View Full Product Specs →
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
