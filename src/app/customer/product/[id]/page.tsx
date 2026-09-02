import Image from "next/image";
import Link from "next/link";
import CustomerHeader from "@/components/customer/CustomerHeader";
import AddToCartButton from "@/components/customer/AddToCartButton";
import { PRODUCTS } from "@/data/products";
import { getProductById } from "@/services/products/productService";
import { FirestoreProduct } from "@/types/product";
import { DEFAULT_INTELLIGENCE } from "@/services/products/intelligenceService";
import { formatINR } from "@/services/products/currencyUtils";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductDetailsPage({ params }: PageProps) {
  const { id } = await params;
  let product: FirestoreProduct | undefined;

  try {
    const firestoreProd = await getProductById(id);
    if (firestoreProd) {
      product = firestoreProd;
    } else {
      product = PRODUCTS.find((p) => p.id === id);
    }
  } catch (err) {
    console.error(`Failed to fetch product ${id} from Firestore, using fallback:`, err);
    product = PRODUCTS.find((p) => p.id === id);
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans">
        <CustomerHeader />
        <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8 flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 text-2xl shadow">
            🔍
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Product Not Found</h1>
          <p className="text-slate-600 text-sm max-w-md">
            The product with ID &quot;{id}&quot; does not exist or has been removed from our catalog.
          </p>
          <Link
            href="/customer/products"
            className="px-5 py-2.5 text-sm font-bold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-colors shadow"
          >
            ← Back to Products
          </Link>
        </main>
      </div>
    );
  }

  const isLowStock = product.stock > 0 && product.stock <= 10;
  const isOutOfStock = product.stock === 0;

  const intel = product.intelligence || DEFAULT_INTELLIGENCE;
  const inr = product.priceINR || Math.round(product.price * 87.5);
  const mrpINR = Math.round(inr * 1.22);
  const discountPercent = Math.round(((mrpINR - inr) / mrpINR) * 100);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans">
      {/* Header */}
      <CustomerHeader />

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 md:p-8 space-y-8">
        {/* Navigation Breadcrumb */}
        <div>
          <Link
            href="/customer/products"
            className="inline-flex items-center text-xs font-bold text-indigo-600 hover:underline"
          >
            ← Back to Product Catalog
          </Link>
        </div>

        {/* Top Product Hero Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          {/* Left Column: Image */}
          <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-slate-50 border border-slate-200 p-4">
            <Image
              src={product.image}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-center"
            />
          </div>

          {/* Right Column: Key Summary & Action */}
          <div className="space-y-6">
            {/* Category & Intelligence Level */}
            <div className="flex items-center space-x-2 flex-wrap gap-y-2">
              <span className="px-3 py-1 text-xs font-extrabold rounded bg-slate-100 text-slate-700 border border-slate-200 uppercase">
                {product.category}
              </span>

              <span
                className={`px-3 py-1 text-xs font-extrabold rounded uppercase tracking-wider ${
                  intel.intelligenceLevel === "premium"
                    ? "bg-rose-100 text-rose-800 border border-rose-200"
                    : intel.intelligenceLevel === "advanced"
                    ? "bg-indigo-100 text-indigo-800 border border-indigo-200"
                    : "bg-emerald-100 text-emerald-800 border border-emerald-200"
                }`}
              >
                {intel.intelligenceLevel} AI Level
              </span>

              {isOutOfStock ? (
                <span className="px-3 py-1 text-xs font-bold rounded bg-rose-100 text-rose-700 border border-rose-200">
                  Out of Stock
                </span>
              ) : isLowStock ? (
                <span className="px-3 py-1 text-xs font-bold rounded bg-amber-100 text-amber-800 border border-amber-200">
                  Low Stock ({product.stock} left)
                </span>
              ) : (
                <span className="px-3 py-1 text-xs font-bold rounded bg-emerald-100 text-emerald-800 border border-emerald-200">
                  In Stock ({product.stock} available)
                </span>
              )}
            </div>

            {/* Title & Price */}
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {product.name}
              </h1>
              <div className="flex items-baseline space-x-3">
                <span className="text-3xl font-black text-slate-900">
                  {formatINR(inr)}
                </span>
                <span className="text-sm text-slate-400 line-through">
                  {formatINR(mrpINR)}
                </span>
                <span className="text-sm font-extrabold text-emerald-600">
                  {discountPercent}% off
                </span>
              </div>
              <span className="text-xs font-medium text-slate-500 block">
                Inclusive of all taxes • Free Express Delivery by Tomorrow 🚀
              </span>
            </div>

            {/* Description */}
            <p className="text-slate-700 text-sm leading-relaxed border-t border-slate-100 pt-4">
              {product.description}
            </p>

            {/* Basic Hardware Features */}
            {product.features && product.features.length > 0 && (
              <div className="space-y-2 pt-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Key Feature Highlights
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {product.features.map((feature, idx) => (
                    <div
                      key={idx}
                      className="flex items-center space-x-2 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg"
                    >
                      <span className="text-indigo-600 font-bold">•</span>
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CTA */}
            <div className="pt-4 border-t border-slate-100">
              <AddToCartButton product={product} />
            </div>
          </div>
        </div>

        {/* Structured Product Intelligence Dashboard Section */}
        {intel.aiCapabilities.length > 0 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 space-y-6 shadow-sm">
            <div className="border-b border-slate-200 pb-3">
              <span className="text-xs font-black uppercase tracking-wider text-indigo-700">
                Product Intelligence Profile
              </span>
              <h2 className="text-xl font-black text-slate-900 mt-1">
                AI Capabilities & Specification Breakdown
              </h2>
            </div>

            {/* 2x2 Intelligence Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Card 1: AI Capabilities */}
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-5 space-y-3">
                <div className="flex items-center space-x-2">
                  <span className="text-xl">⚡</span>
                  <h3 className="font-extrabold text-slate-900 text-sm">AI Capabilities</h3>
                </div>
                <ul className="space-y-2">
                  {intel.aiCapabilities.map((cap, i) => (
                    <li key={i} className="flex items-start space-x-2 text-xs text-slate-700 font-medium">
                      <span className="text-indigo-600 font-bold">✓</span>
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Card 2: Primary Use Cases */}
              <div className="rounded-xl border border-teal-200 bg-teal-50/40 p-5 space-y-3">
                <div className="flex items-center space-x-2">
                  <span className="text-xl">🎯</span>
                  <h3 className="font-extrabold text-slate-900 text-sm">Primary Use Cases</h3>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {intel.useCases.map((uc, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 text-xs font-bold rounded bg-white text-teal-900 border border-teal-200"
                    >
                      {uc}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
