import type { ShoppingItem } from "../types/shopping";
import { CATEGORY_ORDER } from "../utils/constants";
import { CategorySection } from "./CategorySection";
import { EmptyState } from "./EmptyState";
import { Trash2 } from "lucide-react";

interface Props {
  groupedByCategory: Record<string, ShoppingItem[]>;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onQuantityChange: (id: string, quantity: number) => void;
  onClearList: () => void;
}

export function ShoppingList({ groupedByCategory, onToggle, onDelete, onQuantityChange, onClearList }: Props) {
  const categories = Object.keys(groupedByCategory).sort(
    (a, b) => (CATEGORY_ORDER[a] ?? 99) - (CATEGORY_ORDER[b] ?? 99)
  );

  const totalItems = categories.reduce(
    (sum, cat) => sum + groupedByCategory[cat].length,
    0
  );
  const purchasedItems = categories.reduce(
    (sum, cat) => sum + groupedByCategory[cat].filter((i) => i.purchased).length,
    0
  );

  if (categories.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="px-4">
      {/* List header */}
      <div className="flex items-center justify-between pt-3 pb-1">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-bold text-neutral-800">Shopping List</h2>
          <span className="text-xs font-semibold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">
            {totalItems} item{totalItems !== 1 ? "s" : ""}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {purchasedItems > 0 && (
            <span className="text-xs text-neutral-400">
              {purchasedItems} checked
            </span>
          )}
          <button
            type="button"
            onClick={onClearList}
            aria-label="Clear all items from shopping list"
            className="flex items-center gap-1 text-xs text-neutral-400 hover:text-red-500 transition-colors"
          >
            <Trash2 className="w-3 h-3" />
            Clear all
          </button>
        </div>
      </div>

      {/* Progress bar */}
      {purchasedItems > 0 && (
        <div className="h-1 bg-neutral-100 rounded-full overflow-hidden mb-1">
          <div
            className="h-full bg-emerald-500 rounded-full transition-all duration-500"
            style={{ width: `${(purchasedItems / totalItems) * 100}%` }}
          />
        </div>
      )}

      {categories.map((category) => (
        <CategorySection
          key={category}
          category={category}
          items={groupedByCategory[category]}
          onToggle={onToggle}
          onDelete={onDelete}
          onQuantityChange={onQuantityChange}
        />
      ))}
    </div>
  );
}
