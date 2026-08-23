import type { ShoppingItem as ShoppingItemType } from "../types/shopping";
import { ShoppingItem } from "./ShoppingItem";

const CATEGORY_EMOJI: Record<string, string> = {
  Dairy: "🥛",
  Produce: "🥦",
  Bakery: "🍞",
  Meat: "🥩",
  Beverages: "☕",
  "Personal Care": "🧴",
  Pantry: "🫙",
  Other: "🛒",
};

interface Props {
  category: string;
  items: ShoppingItemType[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onQuantityChange: (id: string, quantity: number) => void;
}

export function CategorySection({ category, items, onToggle, onDelete, onQuantityChange }: Props) {
  const purchased = items.filter((i) => i.purchased).length;
  const total = items.length;

  return (
    <section className="mb-2 animate-fadeInUp">
      <div className="flex items-center justify-between px-1 pt-4 pb-1.5">
        <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-400 flex items-center gap-1.5">
          <span className="text-base leading-none">{CATEGORY_EMOJI[category] ?? "🛒"}</span>
          {category}
        </h3>
        {purchased > 0 && (
          <span className="text-[10px] text-emerald-600 font-semibold">
            {purchased}/{total} done
          </span>
        )}
      </div>
      <ul className="divide-y divide-neutral-100 bg-white rounded-xl border border-neutral-100 px-3 shadow-xs">
        {items.map((item) => (
          <ShoppingItem
            key={item.id}
            item={item}
            onToggle={onToggle}
            onDelete={onDelete}
            onQuantityChange={onQuantityChange}
          />
        ))}
      </ul>
    </section>
  );
}
