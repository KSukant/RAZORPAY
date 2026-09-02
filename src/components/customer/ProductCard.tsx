import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Product } from "@/data/products";
import { formatINR } from "@/services/products/currencyUtils";

interface ProductCardProps {
  product: Product;
  onAddToCart?: (p: Product) => void;
  onToggleCompare?: (id: string) => void;
  isComparing?: boolean;
}

export default function ProductCard({
  product,
  onAddToCart,
  onToggleCompare,
  isComparing = false,
}: ProductCardProps) {

  const inr = product.priceINR || Math.round(product.price * 87.5);
  const mrpINR = Math.round(inr * 1.22);
  const discountPercent = Math.round(((mrpINR - inr) / mrpINR) * 100);

  const intel = product.intelligence;
  const specs = product.specifications || {};

  return (
    <div className="group relative flex flex-col rounded-xl border border-slate-200 bg-white p-4 transition-all duration-300 hover:shadow-lg hover:border-indigo-300">
      {/* Compare Checkbox & Badges Header */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="px-2 py-0.5 text-[10px] font-extrabold rounded bg-slate-100 text-slate-700 border border-slate-200 uppercase tracking-wider">
          {product.category}
        </span>

        {onToggleCompare && (
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => onToggleCompare(product.id)}
            className={`px-2 py-0.5 text-[10px] font-bold rounded transition-colors border ${
              isComparing
                ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-indigo-50 hover:text-indigo-600"
            }`}
          >
            {isComparing ? "✓ Comparing" : "+ Compare"}
          </button>
        )}
      </div>

      {/* Product Image */}
      <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-slate-50 mb-3 border border-slate-100 flex items-center justify-center p-2">
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
        />
        {intel?.intelligenceLevel && (
          <span className="absolute bottom-2 left-2 px-2 py-0.5 text-[9px] font-extrabold rounded bg-indigo-950/90 text-teal-300 uppercase backdrop-blur-sm shadow">
            ⚡ {intel.intelligenceLevel} AI
          </span>
        )}
      </div>

      {/* Details & Specs */}
      <div className="flex flex-col flex-1 justify-between space-y-3">
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1">
            <Link href={`/customer/product/${product.id}`}>{product.name}</Link>
          </h3>
          <p className="text-xs text-slate-500 line-clamp-2 leading-snug">
            {product.description}
          </p>

          {/* Quick Technical Specs Highlights */}
          <div className="flex flex-wrap gap-1 pt-1">
            {specs.anc === true && (
              <span className="px-1.5 py-0.5 text-[9px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 rounded">
                ANC Noise Cancel
              </span>
            )}
            {specs.ecg === true && (
              <span className="px-1.5 py-0.5 text-[9px] font-semibold bg-rose-50 text-rose-700 border border-rose-200 rounded">
                ECG Vitals
              </span>
            )}
            {specs.has5G === true && (
              <span className="px-1.5 py-0.5 text-[9px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 rounded">
                5G Speed
              </span>
            )}
            {typeof specs.ramGB === "number" && (
              <span className="px-1.5 py-0.5 text-[9px] font-semibold bg-slate-100 text-slate-700 border border-slate-200 rounded">
                {specs.ramGB}GB RAM
              </span>
            )}
          </div>
        </div>

        {/* Pricing Section */}
        <div className="pt-2 border-t border-slate-100">
          <div className="flex items-baseline space-x-2">
            <span className="text-lg font-black text-slate-900">
              {formatINR(inr)}
            </span>
            <span className="text-xs text-slate-400 line-through">
              {formatINR(mrpINR)}
            </span>
            <span className="text-xs font-bold text-emerald-600">
              {discountPercent}% off
            </span>
          </div>

          <span className="text-[10px] text-slate-400 block font-medium">
            Free delivery • Top Rated Product
          </span>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <Link
            href={`/customer/product/${product.id}`}
            className="py-2 text-center text-xs font-bold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors border border-slate-200"
          >
            Details
          </Link>
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => onAddToCart && onAddToCart(product)}
            className="py-2 text-center text-xs font-extrabold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-colors shadow-sm"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
