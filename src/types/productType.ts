/**
 * Centralized Product Type system. This is the foundation E.R.O.S. and the
 * admin form both depend on — do not duplicate this list anywhere else.
 */
export type ProductTypeId =
  | "smartphone"
  | "normal_watch"
  | "smartwatch"
  | "earbuds"
  | "headphones"
  | "laptop"
  | "tablet"
  | "smart_speaker"
  | "smart_glasses"
  | "fitness_band"
  | "smart_ring"
  | "camera"
  | "television"
  | "gaming_console"
  | "keyboard"
  | "mouse"
  | "monitor"
  | "printer"
  | "router"
  | "other";

export interface ProductTypeMeta {
  id: ProductTypeId;
  label: string;
  category: string; // general/customer-facing category, distinct from the internal type id
}

/** The single source of truth for all 20 product types + their general category. */
export const PRODUCT_TYPES: ProductTypeMeta[] = [
  { id: "smartphone", label: "Smartphone", category: "Mobile Devices" },
  { id: "normal_watch", label: "Normal Watch", category: "Watches" },
  { id: "smartwatch", label: "Smartwatch", category: "Wearables" },
  { id: "earbuds", label: "AirPods / TWS Earbuds", category: "Audio" },
  { id: "headphones", label: "Headphones", category: "Audio" },
  { id: "laptop", label: "Laptop", category: "Computers" },
  { id: "tablet", label: "Tablet", category: "Mobile Devices" },
  { id: "smart_speaker", label: "Smart Speaker", category: "Smart Home" },
  { id: "smart_glasses", label: "Smart Glasses", category: "Wearables" },
  { id: "fitness_band", label: "Fitness Band", category: "Wearables" },
  { id: "smart_ring", label: "Smart Ring", category: "Wearables" },
  { id: "camera", label: "Camera", category: "Photography" },
  { id: "television", label: "Television", category: "Home Entertainment" },
  { id: "gaming_console", label: "Gaming Console", category: "Gaming" },
  { id: "keyboard", label: "Keyboard", category: "Computer Accessories" },
  { id: "mouse", label: "Mouse", category: "Computer Accessories" },
  { id: "monitor", label: "Monitor", category: "Computer Accessories" },
  { id: "printer", label: "Printer", category: "Office Equipment" },
  { id: "router", label: "Router", category: "Networking" },
  { id: "other", label: "Other", category: "Other" },
];

const PRODUCT_TYPE_MAP = new Map(PRODUCT_TYPES.map((t) => [t.id, t]));

export function isValidProductType(id: string): id is ProductTypeId {
  return PRODUCT_TYPE_MAP.has(id as ProductTypeId);
}

export function getProductTypeMeta(id: ProductTypeId): ProductTypeMeta {
  return PRODUCT_TYPE_MAP.get(id) ?? PRODUCT_TYPE_MAP.get("other")!;
}
