import { ProductComparison } from "@/services/products/intelligenceService";
import { formatINR } from "@/services/products/currencyUtils";

export default function ProductComparisonTable({
  comparison,
}: {
  comparison: ProductComparison;
}) {
  const { productA, productB, sharedCapabilities, uniqueCapabilitiesA, uniqueCapabilitiesB } =
    comparison;

  const inrA = productA.priceINR || Math.round(productA.price * 87.5);
  const inrB = productB.priceINR || Math.round(productB.price * 87.5);
  const inrDiff = Math.abs(inrA - inrB);

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden mt-2 text-slate-900">
      <div className="grid grid-cols-2 divide-x divide-slate-200">
        <div className="p-4 space-y-2">
          <h4 className="font-extrabold text-slate-900 text-sm">{productA.name}</h4>
          <span className="text-base font-black text-slate-900">{formatINR(inrA)}</span>
          <ul className="text-xs text-slate-600 space-y-1 pt-2">
            {uniqueCapabilitiesA.slice(0, 4).map((cap) => (
              <li key={cap}>• {cap}</li>
            ))}
          </ul>
        </div>
        <div className="p-4 space-y-2">
          <h4 className="font-extrabold text-slate-900 text-sm">{productB.name}</h4>
          <span className="text-base font-black text-slate-900">{formatINR(inrB)}</span>
          <ul className="text-xs text-slate-600 space-y-1 pt-2">
            {uniqueCapabilitiesB.slice(0, 4).map((cap) => (
              <li key={cap}>• {cap}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-200 p-3 bg-slate-50 text-xs font-semibold text-slate-700">
        Price difference: {formatINR(inrDiff)}
        {sharedCapabilities.length > 0 && (
          <span> · Shared: {sharedCapabilities.slice(0, 3).join(", ")}</span>
        )}
      </div>
    </div>
  );
}
