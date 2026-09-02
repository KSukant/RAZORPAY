import { FirestoreProduct, ProductIntelligence } from "@/types/product";
import { ProductTypeId, getProductTypeMeta } from "@/types/productType";
import { getProductById } from "@/services/products/productService";

export interface RecommendationRequirements {
  useCase?: string;
  budget?: number;
  preferredCategory?: string;
  productType?: ProductTypeId;
  requiredCapabilities?: string[];
  requiredSpecs?: Record<string, string | number | boolean>;
  brand?: string;
}

export interface RecommendationResult {
  product: FirestoreProduct;
  score: number;
  reasons: string[];
}

export interface ProductComparison {
  productA: FirestoreProduct;
  productB: FirestoreProduct;
  priceDiff: number;
  sharedCapabilities: string[];
  sharedUseCases: string[];
  uniqueCapabilitiesA: string[];
  uniqueCapabilitiesB: string[];
}

/**
 * Safe default intelligence object for products missing intelligence data.
 */
export const DEFAULT_INTELLIGENCE: ProductIntelligence = {
  aiCapabilities: [],
  useCases: [],
  idealFor: [],
  strengths: [],
  limitations: [],
  tags: [],
  compatibility: [],
  intelligenceLevel: "basic",
};

/**
 * Retrieves structured product intelligence for a given product ID from Firestore.
 */
export async function getProductIntelligence(productId: string): Promise<ProductIntelligence> {
  const product = await getProductById(productId);
  if (!product || !product.intelligence) {
    return DEFAULT_INTELLIGENCE;
  }
  return product.intelligence;
}

/**
 * Compares two products deterministically side-by-side.
 */
export function compareProducts(
  productA: FirestoreProduct,
  productB: FirestoreProduct
): ProductComparison {
  const intelA = productA.intelligence || DEFAULT_INTELLIGENCE;
  const intelB = productB.intelligence || DEFAULT_INTELLIGENCE;

  const priceDiff = Math.abs(productA.price - productB.price);

  const sharedCapabilities = intelA.aiCapabilities.filter((cap) =>
    intelB.aiCapabilities.some((bCap) => bCap.toLowerCase() === cap.toLowerCase())
  );

  const sharedUseCases = intelA.useCases.filter((uc) =>
    intelB.useCases.some((bUc) => bUc.toLowerCase() === uc.toLowerCase())
  );

  const uniqueCapabilitiesA = intelA.aiCapabilities.filter(
    (cap) => !intelB.aiCapabilities.some((bCap) => bCap.toLowerCase() === cap.toLowerCase())
  );

  const uniqueCapabilitiesB = intelB.aiCapabilities.filter(
    (cap) => !intelA.aiCapabilities.some((bCap) => bCap.toLowerCase() === cap.toLowerCase())
  );

  return {
    productA,
    productB,
    priceDiff,
    sharedCapabilities,
    sharedUseCases,
    uniqueCapabilitiesA,
    uniqueCapabilitiesB,
  };
}

export interface MultiProductComparisonResult {
  products: FirestoreProduct[];
  bestValueId: string | null;
  maxRamId: string | null;
  longestBatteryId: string | null;
  topDisplayId: string | null;
}

/**
 * Compares 2 to 4 products and calculates winner highlights (best INR value, max RAM, battery life, display).
 */
export function compareMultipleProducts(
  selectedProducts: FirestoreProduct[]
): MultiProductComparisonResult {
  if (selectedProducts.length === 0) {
    return {
      products: [],
      bestValueId: null,
      maxRamId: null,
      longestBatteryId: null,
      topDisplayId: null,
    };
  }

  let bestValue: FirestoreProduct = selectedProducts[0];
  let maxRamProduct: FirestoreProduct | null = null;
  let maxRamVal = 0;
  let longestBatteryProduct: FirestoreProduct | null = null;
  let longestBatteryVal = 0;
  let topDisplayProduct: FirestoreProduct | null = null;
  let topDisplayRate = 0;

  selectedProducts.forEach((p) => {
    // Best value (lowest price)
    if (p.price < bestValue.price) {
      bestValue = p;
    }

    const specs = p.specifications || {};

    // RAM
    if (typeof specs.ramGB === "number" && specs.ramGB > maxRamVal) {
      maxRamVal = specs.ramGB;
      maxRamProduct = p;
    }

    // Battery Life
    const battDays = typeof specs.batteryLifeDays === "number" ? specs.batteryLifeDays * 24 : 0;
    const battHours = typeof specs.batteryLifeHours === "number" ? specs.batteryLifeHours : 0;
    const totalBatt = Math.max(battDays, battHours);
    if (totalBatt > longestBatteryVal) {
      longestBatteryVal = totalBatt;
      longestBatteryProduct = p;
    }

    // Refresh Rate
    if (typeof specs.refreshRate === "number" && specs.refreshRate > topDisplayRate) {
      topDisplayRate = specs.refreshRate;
      topDisplayProduct = p;
    }
  });

  return {
    products: selectedProducts,
    bestValueId: bestValue ? bestValue.id : null,
    maxRamId: maxRamProduct ? (maxRamProduct as FirestoreProduct).id : null,
    longestBatteryId: longestBatteryProduct ? (longestBatteryProduct as FirestoreProduct).id : null,
    topDisplayId: topDisplayProduct ? (topDisplayProduct as FirestoreProduct).id : null,
  };
}

/**
 * Evaluates customer requirements against products using 20 Product Types,
 * technical feature specifications, and intelligence metadata.
 */
export function recommendProducts(
  requirements: RecommendationRequirements,
  products: FirestoreProduct[]
): RecommendationResult[] {
  const results: RecommendationResult[] = products.map((product) => {
    const intel = product.intelligence || DEFAULT_INTELLIGENCE;
    const specs = product.specifications || {};
    let score = 0;
    const reasons: string[] = [];

    // 1. Product Type & Category Matching (Max 25 pts)
    if (requirements.productType && requirements.productType !== "other") {
      if (product.productType === requirements.productType) {
        score += 25;
        const typeMeta = getProductTypeMeta(requirements.productType);
        reasons.push(`Exact match for ${typeMeta.label}`);
      } else {
        const reqMeta = getProductTypeMeta(requirements.productType);
        if (product.category.toLowerCase() === reqMeta.category.toLowerCase()) {
          score += 15;
          reasons.push(`Matching category '${product.category}'`);
        }
      }
    } else if (
      requirements.preferredCategory &&
      requirements.preferredCategory.toLowerCase() !== "all"
    ) {
      if (product.category.toLowerCase() === requirements.preferredCategory.toLowerCase()) {
        score += 20;
        reasons.push(`Direct match for category '${product.category}'`);
      }
    } else {
      score += 15;
    }

    // 2. Budget Compatibility (Max 20 pts)
    if (requirements.budget && requirements.budget > 0) {
      if (product.price <= requirements.budget) {
        score += 20;
        reasons.push(`Fits comfortably within your $${requirements.budget} budget ($${product.price})`);
      } else {
        const overPercent = (product.price - requirements.budget) / requirements.budget;
        if (overPercent <= 0.2) {
          score += 10;
          reasons.push(`Slightly above budget ($${product.price}) for premium capabilities`);
        }
      }
    } else {
      score += 15;
    }

    // 3. Use-Case & Intended Audience Matching (Max 20 pts)
    if (requirements.useCase && requirements.useCase.trim().length > 0) {
      const targetUc = requirements.useCase.toLowerCase();
      const matchedUc = intel.useCases.find(
        (uc) => uc.toLowerCase().includes(targetUc) || targetUc.includes(uc.toLowerCase())
      );
      const tagMatch = intel.tags.find((t) => t.toLowerCase().includes(targetUc));

      if (matchedUc) {
        score += 20;
        reasons.push(`Specifically engineered for ${matchedUc}`);
      } else if (tagMatch) {
        score += 15;
        reasons.push(`Tagged for ${tagMatch}`);
      } else if (product.description.toLowerCase().includes(targetUc)) {
        score += 10;
        reasons.push(`Matches your focus on ${requirements.useCase}`);
      }
    } else {
      score += 15;
    }

    // 4. Technical Feature Specifications Matching (Max 20 pts)
    let specMatches = 0;

    // Check explicit requested specs if provided
    if (requirements.requiredSpecs) {
      Object.entries(requirements.requiredSpecs).forEach(([key, val]) => {
        const specVal = specs[key];
        if (specVal !== undefined) {
          if (typeof val === "boolean" && specVal === true) {
            specMatches++;
            reasons.push(`Supports ${key.toUpperCase()}`);
          } else if (typeof val === "number" && typeof specVal === "number" && specVal >= val) {
            specMatches++;
            reasons.push(`Spec ${key}: ${specVal} (≥ ${val})`);
          } else if (String(specVal).toLowerCase() === String(val).toLowerCase()) {
            specMatches++;
            reasons.push(`Spec ${key}: ${specVal}`);
          }
        }
      });
    }

    // Highlight key technical feature specs in reasons
    if (specs.anc === true) reasons.push("Features Active Noise Cancellation (ANC)");
    if (specs.ecg === true) reasons.push("Equipped with ECG & Cardiac Health Monitoring");
    if (specs.gps === true) reasons.push("Built-in GPS Navigation");
    if (specs.has5G === true) reasons.push("5G Cellular Connectivity");
    if (specs.waterResistance) reasons.push(`Water resistant (${specs.waterResistance})`);
    if (typeof specs.ramGB === "number" && specs.ramGB > 0) reasons.push(`${specs.ramGB}GB RAM & High Performance Memory`);
    if (typeof specs.batteryLifeDays === "number" && specs.batteryLifeDays > 0) reasons.push(`${specs.batteryLifeDays}-Day Battery Life`);

    if (specMatches > 0) {
      score += Math.min(20, specMatches * 10);
    } else if (Object.keys(specs).length > 0) {
      score += 10;
    }

    // 5. Required AI Capabilities & Custom Features Matching (Max 15 pts)
    if (requirements.requiredCapabilities && requirements.requiredCapabilities.length > 0) {
      let capMatches = 0;
      requirements.requiredCapabilities.forEach((reqCap) => {
        const foundAi = intel.aiCapabilities.some((aiCap) =>
          aiCap.toLowerCase().includes(reqCap.toLowerCase())
        );
        const foundFeature = product.features?.some((f) =>
          f.toLowerCase().includes(reqCap.toLowerCase())
        );
        if (foundAi || foundFeature) {
          capMatches++;
          reasons.push(`Includes capability: ${reqCap}`);
        }
      });

      if (capMatches > 0) {
        score += Math.min(15, (capMatches / requirements.requiredCapabilities.length) * 15);
      }
    } else {
      score += 10;
    }

    // Normalize final score between 0 and 100
    const finalScore = Math.min(100, Math.round(score));

    // Deduplicate reasons
    const uniqueReasons = Array.from(new Set(reasons));

    if (uniqueReasons.length === 0) {
      uniqueReasons.push(`Versatile ${product.category} device featuring ${intel.intelligenceLevel} AI capabilities.`);
    }

    return {
      product,
      score: finalScore,
      reasons: uniqueReasons,
    };
  });

  return results.sort((a, b) => b.score - a.score);
}

/**
 * Dynamically generates a natural language explanation citing updated specifications & features.
 */
export function explainProductRecommendation(
  product: FirestoreProduct,
  requirements: RecommendationRequirements
): string {
  const intel = product.intelligence || DEFAULT_INTELLIGENCE;
  const specs = product.specifications || {};
  const parts: string[] = [];

  parts.push(`${product.name} ($${product.price}) is recommended for your request.`);

  if (requirements.useCase) {
    parts.push(`Its specialized design for ${requirements.useCase} directly matches your primary goal.`);
  }

  // Cite dynamic specifications
  const specHighlights: string[] = [];
  if (specs.anc === true) specHighlights.push("Active Noise Cancellation (ANC)");
  if (specs.ecg === true) specHighlights.push("ECG monitoring");
  if (specs.gps === true) specHighlights.push("built-in GPS");
  if (specs.waterResistance) specHighlights.push(`water resistance (${specs.waterResistance})`);
  if (specs.processor) specHighlights.push(`powered by ${specs.processor}`);
  if (typeof specs.ramGB === "number") specHighlights.push(`${specs.ramGB}GB RAM`);
  if (typeof specs.batteryLifeDays === "number") specHighlights.push(`${specs.batteryLifeDays}-day battery life`);

  if (specHighlights.length > 0) {
    parts.push(`Key technical features include: ${specHighlights.slice(0, 3).join(", ")}.`);
  } else if (intel.strengths.length > 0) {
    parts.push(`Key advantages include: ${intel.strengths.slice(0, 2).join(" and ")}.`);
  }

  if (requirements.budget && product.price <= requirements.budget) {
    parts.push(`It fits comfortably within your specified budget of $${requirements.budget}.`);
  }

  return parts.join(" ");
}
