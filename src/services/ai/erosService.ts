import { Type } from "@google/genai";
import { FirestoreProduct } from "@/types/product";
import { getGeminiClient, GEMINI_MODEL } from "@/lib/ai/geminiClient";
import {
  resolveProductsForMessage,
  resolveActiveProduct,
  hasExplicitProductMention,
} from "@/services/ai/productResolver";
import {
  parseSpecConstraints,
  filterProductsBySpec,
  describeConstraints,
  inferProductTypeFromMessage,
} from "@/services/products/specSearchService";
import { getProducts } from "@/services/products/productService";
import {
  compareProducts,
  ProductComparison,
  RecommendationRequirements,
} from "@/services/products/intelligenceService";

export type ErosIntent =
  | "GREETING"
  | "GENERAL_HELP"
  | "PRODUCT_SEARCH"
  | "PRODUCT_RECOMMENDATION"
  | "PRODUCT_FEATURE_QUERY"
  | "PRODUCT_PRICE_QUERY"
  | "PRODUCT_AVAILABILITY"
  | "PRODUCT_COMPARISON"
  | "OFFER_QUERY"
  | "OBJECTION"
  | "CART_HELP"
  | "ORDER_HELP"
  | "GOODBYE"
  | "CLARIFICATION"
  | "GENERAL_CONVERSATION";

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface ErosResponse {
  success: true;
  reply: string;
  intent: ErosIntent;
  products: FirestoreProduct[];
  activeProduct: FirestoreProduct | null;
  comparison: ProductComparison | null;
  offer: null; // Offers are not implemented yet (Step 19+) — always null in Step 17.
  metadata: { source: "gemini" | "fallback"; grounded: boolean };
}

/** What Gemini is allowed to return — pure intent/entity extraction, no product facts. */
interface GeminiExtraction {
  intent: ErosIntent;
  reply: string;
  mentionedTerms: string[];
  budget: number | null;
  useCase: string | null;
  comparisonRequested: boolean;
  resolvedReferenceToPrevious: boolean;
}

const SYSTEM_INSTRUCTION = `
You are E.R.O.S. (Expert Recommendation & Optimized Sales Agent), a conversational
sales assistant for an e-commerce store. You are conversational, concise, and
context-aware.

CRITICAL RULE: You do not know real product prices, stock, or specs. Never invent
any commercial fact (products, prices, discounts, features, stock, offers). Your
only job is to (a) classify the customer's intent, (b) write a short natural-
language reply consistent with the product context you're given, and (c) extract
any budget/use-case/product terms mentioned.

Intents:
GREETING, GENERAL_HELP, PRODUCT_SEARCH, PRODUCT_RECOMMENDATION, PRODUCT_FEATURE_QUERY,
PRODUCT_PRICE_QUERY, PRODUCT_AVAILABILITY, PRODUCT_COMPARISON, OFFER_QUERY, OBJECTION,
CART_HELP, ORDER_HELP, GOODBYE, CLARIFICATION, GENERAL_CONVERSATION.

Rules:
- "hi"/"hello"/"hey" -> GREETING. Reply naturally. Do not mention products.
- "thanks"/"bye"/"thank you"/"goodbye" -> GOODBYE. Reply naturally. Do not mention products.
- "what can you do?" -> GENERAL_HELP. Explain your capabilities. Do not recommend a product.
- Offer/discount/coupon questions -> OFFER_QUERY. Do not turn this into a recommendation.
- "too expensive"/objections -> OBJECTION. Acknowledge naturally; do not invent a discount.
- Order status/tracking questions -> ORDER_HELP. Do not invent order details.
- If the message clearly names a product (by name or category, even with a typo)
  -> PRODUCT_SEARCH, PRODUCT_FEATURE_QUERY, PRODUCT_PRICE_QUERY, or PRODUCT_AVAILABILITY
  as appropriate.
- If the message asks about features/price/availability WITHOUT naming a new product
  (e.g. "what are its features?", "how much is it?", "list the features") -> still
  classify as PRODUCT_FEATURE_QUERY / PRODUCT_PRICE_QUERY / PRODUCT_AVAILABILITY and
  set resolvedReferenceToPrevious=true so the app resolves the product from history.
  Do NOT downgrade these to GENERAL_CONVERSATION just because no product was named.
- If the message asks to compare two named products -> PRODUCT_COMPARISON.
- If the message is a vague need ("something for travel", "under $200") ->
  PRODUCT_RECOMMENDATION, and extract useCase/budget.
- If the message uses a pronoun ("it", "that", "its price") with no new product
  noun, set resolvedReferenceToPrevious=true so the app resolves it from history.
- If the user explicitly names a NEW product, that always overrides any previous
  product in conversation memory — never let old context override a fresh mention.
- If ambiguous or the user expresses confusion, use CLARIFICATION and ask a short
  clarifying question in "reply".

Your "reply" text should sound natural and match the intent (e.g. do not write a
product-recommendation-style sentence for a GREETING or GOODBYE). Keep replies to
1-3 sentences. The application will attach real product data separately — you do
not need to include exact prices or specs in your reply text.
`.trim();

const EXTRACTION_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    intent: {
      type: Type.STRING,
      enum: [
        "GREETING",
        "GENERAL_HELP",
        "PRODUCT_SEARCH",
        "PRODUCT_RECOMMENDATION",
        "PRODUCT_FEATURE_QUERY",
        "PRODUCT_PRICE_QUERY",
        "PRODUCT_AVAILABILITY",
        "PRODUCT_COMPARISON",
        "OFFER_QUERY",
        "OBJECTION",
        "CART_HELP",
        "ORDER_HELP",
        "GOODBYE",
        "CLARIFICATION",
        "GENERAL_CONVERSATION",
      ],
    },
    reply: { type: Type.STRING },
    mentionedTerms: { type: Type.ARRAY, items: { type: Type.STRING } },
    budget: { type: Type.NUMBER, nullable: true },
    useCase: { type: Type.STRING, nullable: true },
    comparisonRequested: { type: Type.BOOLEAN },
    resolvedReferenceToPrevious: { type: Type.BOOLEAN },
  },
  required: [
    "intent",
    "reply",
    "mentionedTerms",
    "comparisonRequested",
    "resolvedReferenceToPrevious",
  ],
};

/** Keyword-only fallback classifier used when Gemini is unavailable or errors. */
function fallbackClassify(message: string): GeminiExtraction {
  const lower = message.toLowerCase().trim();

  const isGreeting = /^(hi|hello|hey)\b/.test(lower);
  const isGoodbye = /(bye|goodbye|thank(s| you))/.test(lower);
  const isHelp = /what can you do|help me choose|how does this work/.test(lower);
  const isOffer = /(offer|discount|coupon|deal|promo)/.test(lower);
  const isObjection = /(too expensive|too costly|not worth|cheaper|why.*expensive|expensive.*why|not interested|maybe later|i'?ll think about it|don'?t need|not suitable|doesn'?t support|don'?t want this)/.test(lower);
  const isCompare = /(compare|vs\.?|versus|which is better|better one)/.test(lower);
  const isOrderHelp = /(my order|track.*order|order status|where is my order|order\s?#?\s?\d)/.test(lower);
  const isConfused = /(i'?m confused|don'?t understand|not sure what|what do you mean)/.test(lower);
  const isPrice = /(price|cost|how much|expensive\??$)/.test(lower);
  // BUG FIX: this used to require hasExplicitProductMention(lower) as well, which
  // meant pure follow-ups like "what are its features?" or "list the features"
  // (no product noun, just a pronoun/ellipsis) fell through to GENERAL_CONVERSATION
  // instead of resolving the active product from conversation memory. Feature
  // queries must be classified independent of whether a product was named —
  // resolveActiveProduct() is what handles the memory-vs-explicit-mention logic.
  const isFeatures = /(feature|spec|capab|explain (that|it|this)|what.*(do|does).*(have|include))/.test(lower);
  const isAvailability = /(available|in stock|do you have)/.test(lower);

  let intent: ErosIntent = "GENERAL_CONVERSATION";
  if (isGreeting) intent = "GREETING";
  else if (isGoodbye) intent = "GOODBYE";
  else if (isHelp) intent = "GENERAL_HELP";
  else if (isOffer) intent = "OFFER_QUERY";
  else if (isObjection) intent = "OBJECTION";
  else if (isOrderHelp) intent = "ORDER_HELP";
  else if (isConfused) intent = "CLARIFICATION";
  else if (isCompare) intent = "PRODUCT_COMPARISON";
  else if (isFeatures) intent = "PRODUCT_FEATURE_QUERY";
  else if (isPrice) intent = "PRODUCT_PRICE_QUERY";
  else if (isAvailability) intent = "PRODUCT_AVAILABILITY";
  else if (hasExplicitProductMention(lower)) intent = "PRODUCT_SEARCH";
  else if (inferProductTypeFromMessage(lower)) intent = "PRODUCT_SEARCH"; // e.g. "which phone has 12GB RAM"
  else if (/\bunder\b|\bbelow\b|\bbudget\b|need something|looking for|want something|show me something|something for|anything for/.test(lower))
    intent = "PRODUCT_RECOMMENDATION";

  const budgetMatch = lower.match(/(\$?\s?(\d{2,5}))/);
  const budget = budgetMatch ? Number(budgetMatch[2]) : null;

  // BUG FIX: useCase was never extracted in fallback mode, so recommendProducts()'s
  // use-case scoring (30 of ~100 points) never activated for phrases like "something
  // for coding" or "I need something for travel" — recommendations degraded to
  // near-arbitrary ranking. Pull a simple use-case hint out of "for <word(s)>".
  const useCaseMatch = lower.match(/for ([a-z]+(?:\s[a-z]+)?)\b/);
  const useCase = useCaseMatch ? useCaseMatch[1] : null;

  const noExplicitMention = !hasExplicitProductMention(lower);
  const looksLikeReference = /\b(it|that|its|this one|the previous one)\b/.test(lower);

  return {
    intent,
    reply: "", // filled in by caller based on intent + grounded product data
    mentionedTerms: [],
    budget,
    useCase,
    comparisonRequested: intent === "PRODUCT_COMPARISON",
    resolvedReferenceToPrevious: noExplicitMention && looksLikeReference,
  };
}

async function callGemini(
  message: string,
  history: ChatTurn[]
): Promise<GeminiExtraction | null> {
  const client = getGeminiClient();
  if (!client) return null;

  console.log("[E.R.O.S.] GEMINI_REQUEST_STARTED");

  try {
    const conversationText = history
      .slice(-20)
      .map((t) => `${t.role === "user" ? "Customer" : "E.R.O.S."}: ${t.content}`)
      .join("\n");

    const prompt = conversationText
      ? `Conversation so far:\n${conversationText}\n\nNew customer message: ${message}`
      : `New customer message: ${message}`;

    const response = await client.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: EXTRACTION_SCHEMA,
        temperature: 0.3,
        maxOutputTokens: 500,
      },
    });

    const text = response.text;
    if (!text) {
      console.warn("[E.R.O.S.] GEMINI_REQUEST_FAILED — empty response text");
      return null;
    }

    const parsed = JSON.parse(text) as GeminiExtraction;
    console.log("[E.R.O.S.] GEMINI_REQUEST_SUCCEEDED");
    return parsed;
  } catch (err) {
    console.error("[E.R.O.S.] GEMINI_REQUEST_FAILED:", err);
    return null;
  }
}

/**
 * Main entry point. Orchestrates: Gemini intent extraction (or fallback) ->
 * product resolution/grounding -> final ErosResponse. Never throws — always
 * returns a safe ErosResponse so the API route never has to 500 on AI failure.
 */
export async function getErosResponse(
  message: string,
  history: ChatTurn[],
  lastReferencedProductId: string | null
): Promise<ErosResponse> {
  const geminiResult = await callGemini(message, history);
  const usedGemini = geminiResult !== null;
  if (!usedGemini) {
    console.log("[E.R.O.S.] FALLBACK_USED");
  }
  const extraction = geminiResult ?? fallbackClassify(message);

  const requirements: RecommendationRequirements = {
    useCase: extraction.useCase ?? undefined,
    budget: extraction.budget ?? undefined,
  };

  switch (extraction.intent) {
    case "GREETING":
      return build("Hi! 👋 I'm E.R.O.S. What are you looking for today?", extraction, [], null, null, usedGemini);

    case "GOODBYE":
      return build("You're welcome! 👋 Have a great day.", extraction, [], null, null, usedGemini);

    case "GENERAL_HELP":
      return build(
        "I can help you discover products, explain features, compare devices, answer pricing questions, and guide you through your purchase.",
        extraction,
        [],
        null,
        null,
        usedGemini
      );

    case "OFFER_QUERY":
      // Offer engine doesn't exist yet (Step 19+) — always answer honestly.
      return build(
        "I don't have an active offer available for you right now.",
        extraction,
        [],
        null,
        null,
        usedGemini
      );

    case "ORDER_HELP":
      // Order lookups use the existing orders system, not invented here —
      // point the customer to it rather than fabricating order details.
      return build(
        "I can help point you in the right direction — you can check your order status anytime under 'My Orders'. Do you have an order ID you'd like me to look into?",
        extraction,
        [],
        null,
        null,
        usedGemini
      );

    case "OBJECTION": {
      const active = await resolveActiveProduct(message, lastReferencedProductId);
      const reply = active
        ? `I understand — ${active.name} is $${active.price}. If you'd like, I can look for a more affordable option that still fits your needs.`
        : "I understand. If budget is a priority, let me know your range and I'll find something that fits.";
      return build(reply, extraction, active ? [active] : [], active, null, usedGemini);
    }

    case "PRODUCT_FEATURE_QUERY":
    case "PRODUCT_PRICE_QUERY":
    case "PRODUCT_AVAILABILITY": {
      const active = await resolveActiveProduct(message, lastReferencedProductId);
      if (!active) {
        return build(
          "Which product would you like me to look into?",
          { ...extraction, intent: "CLARIFICATION" },
          [],
          null,
          null,
          usedGemini
        );
      }
      const reply = describeProduct(extraction.intent, active);
      return build(reply, extraction, [active], active, null, usedGemini);
    }

    case "PRODUCT_COMPARISON": {
      const { results } = await resolveProductsForMessage(message, requirements);
      if (results.length < 2) {
        return build(
          "Which two products would you like me to compare?",
          { ...extraction, intent: "CLARIFICATION" },
          results.map((r) => r.product),
          null,
          null,
          usedGemini
        );
      }
      const [a, b] = results;
      const comparison = compareProducts(a.product, b.product);
      const reply = `Comparing ${a.product.name} ($${a.product.price}) and ${b.product.name} ($${b.product.price}).`;
      return build(reply, extraction, [a.product, b.product], null, comparison, usedGemini);
    }

    case "PRODUCT_SEARCH":
    case "PRODUCT_RECOMMENDATION": {
      // ADDITIVE spec-query fast path (Product Intelligence Foundation upgrade).
      // Only engages when the message actually contains a spec-like pattern
      // (e.g. "12GB RAM", "has ECG") AND a resolvable product type — every
      // previously-tested conversation ("show me the watch", "something for
      // coding", etc.) contains neither, so this never changes prior behavior.
      const inferredType = inferProductTypeFromMessage(message);
      if (inferredType) {
        const constraints = parseSpecConstraints(message, inferredType);
        if (constraints.length > 0) {
          const allProducts = await getProducts();
          const matches = filterProductsBySpec(allProducts, inferredType, constraints);
          const constraintDesc = describeConstraints(constraints);
          if (matches.length === 0) {
            return build(
              `I couldn't find a product in our catalog matching ${constraintDesc}.`,
              extraction,
              [],
              null,
              null,
              usedGemini
            );
          }
          const reply = `Found ${matches.length === 1 ? "one match" : `${matches.length} matches`} for ${constraintDesc}: ${matches.map((p) => p.name).join(", ")}.`;
          return build(reply, extraction, matches, matches[0], null, usedGemini);
        }
      }

      const { results, budgetExceededAlternative } = await resolveProductsForMessage(message, requirements);

      if (results.length === 0 && budgetExceededAlternative) {
        const alt = budgetExceededAlternative.product;
        const reply = `Nothing in our catalog fits that budget exactly, but the closest option is ${alt.name} at $${alt.price}. Want me to show it anyway?`;
        return build(reply, extraction, [alt], alt, null, usedGemini);
      }

      if (results.length === 0) {
        return build(
          "I couldn't find a matching product in our current catalog for that request.",
          extraction,
          [],
          null,
          null,
          usedGemini
        );
      }
      const top = results[0];
      const reply = `${top.product.name} ($${top.product.price}) is a great match. ${top.reasons[0] ?? ""}`.trim();
      return build(reply, extraction, [top.product], top.product, null, usedGemini);
    }

    case "CLARIFICATION":
    case "GENERAL_CONVERSATION":
    default:
      return build(
        extraction.reply || "Could you tell me a bit more about what you're looking for?",
        extraction,
        [],
        null,
        null,
        usedGemini
      );
  }
}

function describeProduct(intent: ErosIntent, product: FirestoreProduct): string {
  const intel = product.intelligence;
  if (intent === "PRODUCT_PRICE_QUERY") {
    return `${product.name} is $${product.price}.`;
  }
  if (intent === "PRODUCT_AVAILABILITY") {
    return product.stock > 0
      ? `Yes, ${product.name} is in stock (${product.stock} available).`
      : `${product.name} is currently out of stock.`;
  }
  // PRODUCT_FEATURE_QUERY
  const caps = intel?.aiCapabilities?.slice(0, 4) ?? product.features ?? [];
  if (caps.length === 0) {
    return `${product.name}: ${product.description}`;
  }
  return `${product.name} includes: ${caps.join(", ")}.`;
}

function build(
  reply: string,
  extraction: Pick<GeminiExtraction, "intent">,
  products: FirestoreProduct[],
  activeProduct: FirestoreProduct | null,
  comparison: ProductComparison | null,
  usedGemini: boolean
): ErosResponse {
  return {
    success: true,
    reply,
    intent: extraction.intent,
    products,
    activeProduct,
    comparison,
    offer: null,
    metadata: {
      source: usedGemini ? "gemini" : "fallback",
      grounded: true, // all product data above is always fetched from Firestore, never from Gemini
    },
  };
}
