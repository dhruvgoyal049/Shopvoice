import { Trash2, Minus, Plus } from "lucide-react";
import type { ShoppingItem as ShoppingItemType } from "../types/shopping";

interface Props {
  item: ShoppingItemType;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onQuantityChange: (id: string, quantity: number) => void;
}

export function ShoppingItem({ item, onToggle, onDelete, onQuantityChange }: Props) {
  const isPurchased = item.purchased;

  return (
    <li className="flex items-center gap-3 py-3 px-1 group animate-fadeInUp">
      {/* Checkbox */}
      <button
        type="button"
        aria-label={isPurchased ? `Mark ${item.name} as not purchased` : `Mark ${item.name} as purchased`}
        onClick={() => onToggle(item.id)}
        className={`
          w-5 h-5 shrink-0 rounded-full border-2 flex items-center justify-center
          transition-all duration-200 active:scale-90
          ${isPurchased
            ? "bg-emerald-600 border-emerald-600 shadow-sm shadow-emerald-200"
            : "border-neutral-300 hover:border-emerald-400"
          }
        `}
      >
        {isPurchased && (
          <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 12 12">
            <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </button>

      {/* Item details */}
      <div className={`flex-1 min-w-0 transition-opacity ${isPurchased ? "opacity-45" : ""}`}>
        <p
          className={`text-sm font-medium leading-tight truncate ${
            isPurchased ? "line-through text-neutral-500" : "text-neutral-800"
          }`}
        >
          {item.name}
          {item.brand ? (
            <span className="text-neutral-400 font-normal"> · {item.brand}</span>
          ) : null}
        </p>
        {item.unit && item.unit !== "pcs" && (
          <p className="text-[10px] text-neutral-400 font-medium mt-0.5 uppercase tracking-wide">
            per {item.unit}
          </p>
        )}
      </div>

      {/* Quantity stepper */}
      <div className="flex items-center gap-0.5 shrink-0 bg-neutral-100 rounded-full p-0.5">
        <button
          type="button"
          aria-label={`Decrease quantity of ${item.name}`}
          onClick={() => onQuantityChange(item.id, Math.max(1, item.quantity - 1))}
          className="w-6 h-6 rounded-full flex items-center justify-center text-neutral-600 hover:bg-white hover:text-emerald-700 transition-all active:scale-90"
        >
          <Minus className="w-3 h-3" />
        </button>
        <span className="text-sm font-semibold w-6 text-center tabular-nums text-neutral-800">
          {item.quantity}
        </span>
        <button
          type="button"
          aria-label={`Increase quantity of ${item.name}`}
          onClick={() => onQuantityChange(item.id, item.quantity + 1)}
          className="w-6 h-6 rounded-full flex items-center justify-center text-neutral-600 hover:bg-white hover:text-emerald-700 transition-all active:scale-90"
        >
          <Plus className="w-3 h-3" />
        </button>
      </div>

      {/* Delete */}
      <button
        type="button"
        aria-label={`Remove ${item.name} from list`}
        onClick={() => onDelete(item.id)}
        className="
          opacity-0 group-hover:opacity-100 focus:opacity-100
          w-7 h-7 flex items-center justify-center rounded-full
          text-neutral-400 hover:text-red-500 hover:bg-red-50
          transition-all shrink-0 active:scale-90
        "
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </li>
  );
}
