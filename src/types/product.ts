import type { ProductTypeId } from "@/types/productType";

export type IntelligenceLevel = "basic" | "advanced" | "premium";

export interface ProductIntelligence {
  aiCapabilities: string[];
  useCases: string[];
  idealFor: string[];
  strengths: string[];
  limitations: string[];
  tags: string[];
  compatibility: string[];
  intelligenceLevel: IntelligenceLevel;
}

/**
 * Specification value can be text, number, or boolean depending on the
 * SpecFieldDef.type registered in productSpecSchemas.ts for this product's
 * productType. Keyed by SpecFieldDef.key.
 */
export type ProductSpecifications = Record<string, string | number | boolean>;

export interface FirestoreProduct {
  id: string;
  name: string;
  description: string;
  price: number; // AUTHORITATIVE, unchanged — USD, used by cart/checkout/Razorpay exactly as before
  image: string; // unchanged — existing primary image field, still authoritative for old code
  category: string;
  stock: number;
  features?: string[];
  intelligence?: ProductIntelligence;
  createdAt?: string | number;
  updatedAt?: string | number;

  // --- Additive fields (Product Type System upgrade) — all optional so
  // existing products with none of these still load and render correctly. ---
  brand?: string;
  productType?: ProductTypeId;
  /** Derived/cached INR display value — NEVER authoritative, recompute from `price` if missing. */
  priceINR?: number;
  exchangeRate?: number;
  /** Additional gallery images beyond the primary `image` field. */
  gallery?: string[];
  /** Type-specific specifications, keyed by the productType's schema in productSpecSchemas.ts. */
  specifications?: ProductSpecifications;
  warranty?: string;
}

export type Product = FirestoreProduct;
