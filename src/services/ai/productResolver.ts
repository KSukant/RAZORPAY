import { FirestoreProduct } from "@/types/product";
import { getProducts } from "@/services/products/productService";
import {
  recommendProducts,
  RecommendationRequirements,
  RecommendationResult,
} from "@/services/products/intelligenceService";

/**
 * Maps colloquial/typo'd customer terms to a SPECIFIC product ID.
 * IMPORTANT: category alone is not precise enough here — in this catalog
 * both the smartwatch (prod-2) and the health ring (prod-5) share the
 * "Wearables" category, so category-only filtering can't tell them apart.
 * Mapping straight to the product ID avoids that ambiguity.
 *
 * Verify these IDs against your live Firestore product docs — they
 * currently match src/data/products.ts:
 *   prod-1 NeuralSound AI Earbuds   (Audio)
 *   prod-2 Aegis Vision AI Smartwatch (Wearables)
 *   prod-3 Nexus Hub Pro AI Speaker (Smart Home)
 *   prod-4 Clarity AI Smart Glasses (AR / VR)
 *   prod-5 Aura Ring Health Tracker (Wearables)
 *   prod-6 CyberDeck Portable Workstation (Computers)
 */
const TERM_TO_PRODUCT_ID: Record<string, string> = {
  airpod: "prod-1",
  airpods: "prod-1",
  earbud: "prod-1",
  earbuds: "prod-1",
  earphone: "prod-1",
  earphones: "prod-1",

  watch: "prod-2",
  watches: "prod-2",
  smartwatch: "prod-2",

  speaker: "prod-3",
  speakers: "prod-3",

  glasses: "prod-4",
  glass: "prod-4",

  ring: "prod-5",
  rings: "prod-5",

  laptop: "prod-6",
  laptops: "prod-6",
  workstation: "prod-6",

  phone: "prod-7",
  phones: "prod-7",
  smartphone: "prod-7",

  chrono: "prod-8",

  headphone: "prod-9",
  headphones: "prod-9",

  tablet: "prod-10",
  tablets: "prod-10",

  band: "prod-11",

  camera: "prod-12",
  cameras: "prod-12",

  tv: "prod-13",
  tvs: "prod-13",
  television: "prod-13",

  console: "prod-14",
  consoles: "prod-14",

  keyboard: "prod-15",
  keyboards: "prod-15",

  mouse: "prod-16",

  monitor: "prod-17",
  monitors: "prod-17",

  printer: "prod-18",
  printers: "prod-18",

  router: "prod-19",
  routers: "prod-19",

  dock: "prod-20",
  hub: "prod-20",
};

const DICTIONARY = Object.keys(TERM_TO_PRODUCT_ID);

/**
 * BUG FIX: naive fuzzy matching on short words produces false positives —
 * "match" is edit-distance-1 from "watch", "class"/"grass"/"brass" from
 * "glass", "king"/"wing"/"sing"/"rang"/"rung" from "ring". These are common
 * enough in ordinary conversation that they WILL come up, so we explicitly
 * block them from ever fuzzy-matching to a product term.
 */
const FUZZY_MATCH_BLOCKLIST = new Set([
  // collisions with "watch"
  "match", "batch", "catch", "hatch", "latch", "patch", "witch",
  // collisions with "glass"/"glasses"
  "class", "classes", "grass", "brass", "gloss",
  // collisions with "ring"
  "king", "wing", "sing", "ping", "ding", "rang", "rung", "rind", "rink",
]);

function normalize(word: string): string {
  return word.toLowerCase().replace(/[^a-z]/g, "");
}

/** Levenshtein distance — no external dependency needed. */
function levenshtein(a: string, b: string): number {
  const dp: number[][] = Array.from({ length: a.length + 1 }, () =>
    new Array(b.length + 1).fill(0)
  );
  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[a.length][b.length];
}

/** Allows small typos: "msart" -> "smart" style tolerance, with blocklist safety. */
function fuzzyProductIdFor(token: string): string | null {
  if (FUZZY_MATCH_BLOCKLIST.has(token)) return null;

  let best: { productId: string; dist: number } | null = null;
  for (const dictWord of DICTIONARY) {
    const dist = levenshtein(token, dictWord);
    // Tightened: only very long dictionary words (7+) get 2-edit tolerance;
    // everything else requires an exact or single-edit match, to avoid
    // false positives on unrelated common words of similar length.
    const maxAllowed = dictWord.length <= 6 ? 1 : 2;
    if (dist <= maxAllowed && (!best || dist < best.dist)) {
      best = { productId: TERM_TO_PRODUCT_ID[dictWord], dist };
    }
  }
  return best?.productId ?? null;
}

/**
 * Resolves specific product IDs explicitly named/typo'd in a raw message.
 * Returns [] if the message has no recognizable product noun at all —
 * callers should treat [] as "no explicit mention" and only THEN fall
 * back to conversation memory / pronoun resolution.
 */
export function resolveProductIdsFromText(message: string): string[] {
  const tokens = message.split(/\s+/).map(normalize).filter(Boolean);
  const productIds = new Set<string>();

  for (const token of tokens) {
    const exact = TERM_TO_PRODUCT_ID[token];
    const productId = exact ?? fuzzyProductIdFor(token);
    if (productId) productIds.add(productId);
  }

  return Array.from(productIds);
}

export function hasExplicitProductMention(message: string): boolean {
  return resolveProductIdsFromText(message).length > 0;
}

/**
 * THE CORE FIX: when the user named a category/product explicitly,
 * HARD FILTER the candidate list to that category before ranking.
 * intelligenceService.recommendProducts() only does soft scoring —
 * it will never exclude an out-of-category product on its own, so the
 * filter must happen here, before we call it.
 */
export async function resolveProductsForMessage(
  message: string,
  requirements: Omit<RecommendationRequirements, "preferredCategory"> = {}
): Promise<{
  explicitProductIds: string[];
  results: RecommendationResult[];
  allProducts: FirestoreProduct[];
  budgetExceededAlternative: RecommendationResult | null;
}> {
  const allProducts = await getProducts();
  const explicitProductIds = resolveProductIdsFromText(message);

  let candidates: FirestoreProduct[];
  if (explicitProductIds.length === 0) {
    candidates = allProducts;
  } else {
    // Hard filter FIRST to exactly the named product(s), then rank within
    // that filtered set only — never let an out-of-scope product leak in.
    candidates = allProducts.filter((p) => explicitProductIds.includes(p.id));
    if (candidates.length === 0) {
      return {
        explicitProductIds,
        results: [],
        allProducts,
        budgetExceededAlternative: null,
      };
    }
  }

  const ranked = recommendProducts(requirements, candidates);

  // BUG FIX: recommendProducts() only ADDS score for being within budget —
  // it never excludes an over-budget product, so a $299 item can still
  // rank #1 on category/use-case score alone. Hard-filter by budget here.
  if (requirements.budget && requirements.budget > 0) {
    const withinBudget = ranked.filter((r) => r.product.price <= requirements.budget!);

    if (withinBudget.length > 0) {
      return {
        explicitProductIds,
        results: withinBudget,
        allProducts,
        budgetExceededAlternative: null,
      };
    }

    // Nothing fits the budget — don't silently return an over-budget item
    // as if it qualified. Surface it separately as an explicit alternative
    // so the caller can say "nothing under $X, but here's the closest one."
    const cheapest = [...ranked].sort((a, b) => a.product.price - b.product.price)[0] ?? null;
    return {
      explicitProductIds,
      results: [],
      allProducts,
      budgetExceededAlternative: cheapest,
    };
  }

  return { explicitProductIds, results: ranked, allProducts, budgetExceededAlternative: null };
}

/**
 * Resolves the single "active" product for feature/price/availability
 * questions. Explicit mention in the CURRENT message always wins over
 * conversation memory (lastReferencedProductId). Memory is only used
 * when the current message has no explicit product noun — i.e. it's a
 * pronoun-style reference ("it", "that", "its price").
 */
export async function resolveActiveProduct(
  message: string,
  lastReferencedProductId: string | null
): Promise<FirestoreProduct | null> {
  const { results, explicitProductIds, allProducts } = await resolveProductsForMessage(message);

  if (explicitProductIds.length > 0 && results.length > 0) {
    return results[0].product; // explicit mention wins, always
  }

  if (lastReferencedProductId) {
    return allProducts.find((p) => p.id === lastReferencedProductId) ?? null;
  }

  return null;
}

export async function getProductByIdSafe(id: string): Promise<FirestoreProduct | null> {
  const allProducts = await getProducts();
  return allProducts.find((p) => p.id === id) ?? null;
}
