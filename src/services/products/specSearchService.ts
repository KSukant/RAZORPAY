import type { FirestoreProduct } from "@/types/product";
import type { ProductTypeId } from "@/types/productType";
import { getSpecSchema } from "@/config/productSpecSchemas";

/** Lightweight keyword -> productType inference, used ONLY for spec queries
 * ("which phone has 12GB RAM") — separate from productResolver.ts's
 * specific-product-ID resolution, since spec queries are about a TYPE of
 * product ("smartphone"), not one specific catalog item. */
const TYPE_KEYWORDS: Record<string, ProductTypeId> = {
  phone: "smartphone",
  smartphone: "smartphone",
  watch: "smartwatch", // catalog currently only has smartwatches, not normal watches
  smartwatch: "smartwatch",
  earbud: "earbuds",
  earbuds: "earbuds",
  airpods: "earbuds",
  headphone: "headphones",
  headphones: "headphones",
  laptop: "laptop",
  tablet: "tablet",
  speaker: "smart_speaker",
  glasses: "smart_glasses",
  band: "fitness_band",
  ring: "smart_ring",
  camera: "camera",
  tv: "television",
  television: "television",
  console: "gaming_console",
  keyboard: "keyboard",
  mouse: "mouse",
  monitor: "monitor",
  printer: "printer",
  router: "router",
};

export function inferProductTypeFromMessage(message: string): ProductTypeId | null {
  const lower = message.toLowerCase();
  for (const [keyword, type] of Object.entries(TYPE_KEYWORDS)) {
    if (lower.includes(keyword)) return type;
  }
  return null;
}

export interface SpecConstraint {
  fieldKey: string;
  label: string;
  op: "gte" | "eq" | "true";
  value: number | boolean;
}

/**
 * Maps common conversational feature words to a schema field key that should
 * be treated as `true` (boolean specs). Kept small and explicit rather than
 * fuzzy-matched — a wrong spec match is worse than no match (would silently
 * misinform the customer about what a product actually supports).
 */
const BOOLEAN_FEATURE_ALIASES: Record<string, string> = {
  ecg: "ecg",
  "spo2": "spo2",
  gps: "gps",
  nfc: "nfc",
  anc: "anc",
  "noise cancellation": "anc",
  "noise cancelling": "anc",
  "spatial audio": "spatialAudio",
  "wireless charging": "wirelessCharging",
  "fast charging": "fastCharging",
  "fingerprint": "fingerprintSensor",
  "face unlock": "faceUnlock",
  "heart rate": "heartRate",
  "blood pressure": "bloodPressure",
  "sleep tracking": "sleepTracking",
  "fall detection": "fallDetection",
  "5g": "has5G",
  "wifi": "wifi",
};

/** Numeric spec patterns like "12gb ram", "8gb ram", "256gb storage". */
const NUMERIC_FIELD_ALIASES: Record<string, string> = {
  ram: "ramGB",
  storage: "storageGB",
};

/**
 * Extracts spec constraints from a natural-language message for a GIVEN
 * product type (the caller — erosService — is responsible for first
 * resolving which product type is being discussed; this function does not
 * guess the type itself).
 */
export function parseSpecConstraints(message: string, productType: ProductTypeId): SpecConstraint[] {
  const lower = message.toLowerCase();
  const schema = getSpecSchema(productType);
  const schemaKeys = new Set(schema.map((f) => f.key));
  const constraints: SpecConstraint[] = [];

  // Numeric: "12gb ram", "256 gb storage"
  for (const [word, fieldKey] of Object.entries(NUMERIC_FIELD_ALIASES)) {
    if (!schemaKeys.has(fieldKey)) continue;
    const pattern = new RegExp(`(\\d+)\\s*gb\\s*${word}|${word}[^\\d]{0,10}(\\d+)\\s*gb`, "i");
    const match = lower.match(pattern);
    if (match) {
      const num = Number(match[1] ?? match[2]);
      if (!Number.isNaN(num)) {
        const fieldDef = schema.find((f) => f.key === fieldKey)!;
        constraints.push({ fieldKey, label: fieldDef.label, op: "gte", value: num });
      }
    }
  }

  // Boolean features: "has ECG", "with ANC", "supports NFC"
  for (const [phrase, fieldKey] of Object.entries(BOOLEAN_FEATURE_ALIASES)) {
    if (!schemaKeys.has(fieldKey)) continue;
    if (lower.includes(phrase)) {
      const fieldDef = schema.find((f) => f.key === fieldKey)!;
      constraints.push({ fieldKey, label: fieldDef.label, op: "true", value: true });
    }
  }

  return constraints;
}

/**
 * Filters REAL products (already fetched from Firestore by the caller) by
 * product type + spec constraints. Never fabricates a match — a product
 * with a missing/undefined spec field simply doesn't qualify.
 */
export function filterProductsBySpec(
  products: FirestoreProduct[],
  productType: ProductTypeId,
  constraints: SpecConstraint[]
): FirestoreProduct[] {
  const candidates = products.filter((p) => p.productType === productType);
  if (constraints.length === 0) return candidates;

  return candidates.filter((p) => {
    const specs = p.specifications ?? {};
    return constraints.every((c) => {
      const value = specs[c.fieldKey];
      if (value === undefined) return false;
      if (c.op === "true") return value === true;
      if (c.op === "gte") return typeof value === "number" && value >= (c.value as number);
      if (c.op === "eq") return value === c.value;
      return false;
    });
  });
}

/** Human-readable summary of what was searched for, for E.R.O.S.'s reply text. */
export function describeConstraints(constraints: SpecConstraint[]): string {
  return constraints
    .map((c) => (c.op === "true" ? c.label : `${c.label} ≥ ${c.value}`))
    .join(", ");
}
