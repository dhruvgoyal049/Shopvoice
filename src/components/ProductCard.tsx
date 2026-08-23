import { useState } from "react";
import type { Product } from "../types/product";
import { Plus, Minus, Shuffle } from "lucide-react";
import { PRODUCT_CATALOG } from "../data/products";

interface Props {
  product: Product;
  onAdd: (product: Product, quantity: number) => void;
  onSelectSubstitute?: (subId: string) => void;
}

export function ProductCard({ product, onAdd, onSelectSubstitute }: Props) {
  const [qty, setQty] = useState(1);

  const increment = () => setQty((prev) => prev + 1);
  const decrement = () => setQty((prev) => Math.max(1, prev - 1));

  const handleAdd = () => {
    onAdd(product, qty);
    setQty(1); // reset counter after adding
  };

  // Find substitutes names
  const substituteProducts = product.substitutes
    .map((subId) => PRODUCT_CATALOG.find((p) => p.id === subId))
    .filter((p): p is Product => !!p);

  const currentSeasonEmoji = {
    summer: "☀️ Summer",
    winter: "❄️ Winter",
    monsoon: "🌧️ Monsoon",
    all: "✨ All-Season",
  }[product.season || "all"];

  return (
    <div className="bg-white p-4 rounded-xl border border-neutral-100 shadow-xs hover:shadow-md hover:border-emerald-100 transition-all flex flex-col gap-3 group">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="inline-block text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full uppercase tracking-wider mb-1.5">
            {product.category}
          </span>
          <h4 className="text-sm font-semibold text-neutral-800 leading-tight">
            {product.name}
          </h4>
          <p className="text-xs text-neutral-400 mt-0.5">
            {product.brand} · {product.size}
          </p>
        </div>

        <div className="text-right">
          <p className="text-sm font-bold text-neutral-800">₹{product.price}</p>
          {product.seasonal && (
            <span className="inline-block text-[9px] font-medium text-emerald-800 bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded-sm mt-1">
              {currentSeasonEmoji}
            </span>
          )}
        </div>
      </div>

      {/* Substitutes Section */}
      {substituteProducts.length > 0 && (
        <div className="pt-2 border-t border-neutral-50 flex flex-col gap-1">
          <span className="text-[10px] text-neutral-400 font-medium flex items-center gap-1">
            <Shuffle className="w-3.5 h-3.5 shrink-0 text-emerald-600" /> Alternatives:
          </span>
          <div className="flex flex-wrap gap-1.5 mt-0.5">
            {substituteProducts.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => onSelectSubstitute?.(sub.id)}
                className="text-[10px] bg-neutral-50 hover:bg-emerald-50 text-neutral-600 hover:text-emerald-700 border border-neutral-200 hover:border-emerald-250 py-0.5 px-2 rounded-full transition-colors cursor-pointer"
              >
                {sub.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Action panel */}
      <div className="flex items-center gap-2 mt-auto pt-2">
        <div className="flex items-center border border-neutral-250 rounded-lg overflow-hidden shrink-0 bg-neutral-50/50">
          <button
            type="button"
            onClick={decrement}
            className="p-1.5 hover:bg-neutral-100 text-neutral-650 transition-colors cursor-pointer"
            aria-label="Decrease quantity"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span className="text-xs font-semibold px-2 w-6 text-center tabular-nums text-neutral-750">
            {qty}
          </span>
          <button
            type="button"
            onClick={increment}
            className="p-1.5 hover:bg-neutral-100 text-neutral-650 transition-colors cursor-pointer"
            aria-label="Increase quantity"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-xs hover:shadow-sm transition-all cursor-pointer"
        >
          Add to List
        </button>
      </div>
    </div>
  );
}
