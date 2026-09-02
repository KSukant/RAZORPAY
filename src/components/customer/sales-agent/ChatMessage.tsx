import Image from "next/image";
import Link from "next/link";
import { FirestoreProduct } from "@/types/product";
import { ProductComparison } from "@/services/products/intelligenceService";
import { formatINR } from "@/services/products/currencyUtils";
import AddToCartButton from "@/components/customer/AddToCartButton";
import ProductComparisonTable from "./ProductComparisonTable";
import type { ErosIntent } from "@/services/ai/erosService";

export interface DisplayMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  intent?: ErosIntent;
  products?: FirestoreProduct[];
  comparison?: ProductComparison | null;
  timestamp: number;
}

const TEXT_ONLY_INTENTS: ErosIntent[] = [
  "GREETING",
  "GENERAL_HELP",
  "GOODBYE",
  "CLARIFICATION",
  "OFFER_QUERY",
  "ORDER_HELP",
  "GENERAL_CONVERSATION",
];

function MiniProductCard({ product }: { product: FirestoreProduct }) {
  const inr = product.priceINR || Math.round(product.price * 87.5);
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 flex flex-col gap-2 w-full sm:w-64 shadow-sm hover:shadow-md transition-shadow">
      <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-slate-50 border border-slate-200">
        <Image src={product.image} alt={product.name} fill className="object-cover" sizes="256px" />
      </div>
      <h4 className="text-sm font-bold text-slate-900 line-clamp-1">{product.name}</h4>
      <p className="text-xs text-slate-500 line-clamp-2">{product.description}</p>
      <span className="text-base font-black text-slate-900">{formatINR(inr)}</span>
      <AddToCartButton product={product} />
      <Link
        href={`/customer/product/${product.id}`}
        className="text-xs font-bold text-[#2874f0] hover:underline text-center"
      >
        View Specs →
      </Link>
    </div>
  );
}

export default function ChatMessage({ message }: { message: DisplayMessage }) {
  const isUser = message.role === "user";
  const showProducts =
    !isUser &&
    message.intent &&
    !TEXT_ONLY_INTENTS.includes(message.intent) &&
    message.intent !== "PRODUCT_COMPARISON" &&
    (message.products?.length ?? 0) > 0;

  const showComparison = !isUser && message.intent === "PRODUCT_COMPARISON" && message.comparison;

  return (
    <div className={`flex flex-col ${isUser ? "items-end" : "items-start"} gap-2`}>
      <div className="flex items-center gap-2 text-[11px] font-bold text-slate-400">
        <span>{isUser ? "You" : "🤖 E.R.O.S. Agent"}</span>
        <span suppressHydrationWarning>
          {new Date(message.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </span>
      </div>

      <div
        className={`max-w-lg rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed ${
          isUser
            ? "bg-[#2874f0] text-white font-medium shadow-sm"
            : "bg-white border border-slate-200 text-slate-900 shadow-sm"
        }`}
      >
        {message.text}
      </div>

      {showProducts && (
        <div className="flex flex-wrap gap-3 mt-1">
          {message.products!.map((p) => (
            <MiniProductCard key={p.id} product={p} />
          ))}
        </div>
      )}

      {showComparison && <ProductComparisonTable comparison={message.comparison!} />}
    </div>
  );
}
