import { Sparkles, Plus } from "lucide-react";
import type { Category } from "../types/shopping";

export interface Recommendation {
  id: string;
  type: "frequency" | "co-occurrence" | "seasonal";
  name: string;
  category: Category;
  reason: string;
  brand?: string;
  price?: number;
  size?: string;
}

interface Props {
  recommendation: Recommendation;
  onAdd: (rec: Recommendation) => void;
}

export function RecommendationCard({ recommendation, onAdd }: Props) {
  const typeStyles = {
    frequency: "bg-emerald-50 text-emerald-705 border-emerald-100",
    "co-occurrence": "bg-indigo-50 text-indigo-705 border-indigo-100",
    seasonal: "bg-amber-50 text-amber-705 border-amber-100",
  }[recommendation.type];

  const typeIcon = {
    frequency: "🔄",
    "co-occurrence": "🤝",
    seasonal: "🍂",
  }[recommendation.type];

  return (
    <div className="flex items-center justify-between gap-3 p-3.5 bg-neutral-50/50 border border-neutral-100 rounded-xl hover:bg-neutral-50 transition-colors">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span
            className={`text-[9px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider flex items-center gap-1 ${typeStyles}`}
          >
            <span className="text-[10px]">{typeIcon}</span>
            {recommendation.type === "co-occurrence" ? "Frequently Bought With" : recommendation.type}
          </span>
          {recommendation.price && (
            <span className="text-xs font-semibold text-neutral-500">₹{recommendation.price}</span>
          )}
        </div>
        <h4 className="text-sm font-semibold text-neutral-800 truncate">
          {recommendation.name}
          {recommendation.brand && (
            <span className="text-neutral-450 font-normal text-xs"> · {recommendation.brand}</span>
          )}
        </h4>
        <p className="text-xs text-neutral-500 mt-0.5 flex items-center gap-1 leading-relaxed">
          <Sparkles className="w-3 h-3 text-amber-500 shrink-0" />
          {recommendation.reason}
        </p>
      </div>

      <button
        type="button"
        onClick={() => onAdd(recommendation)}
        title="Add to list"
        className="w-8 h-8 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center shadow-xs hover:shadow-md transition-all shrink-0 cursor-pointer"
      >
        <Plus className="w-4 h-4" />
      </button>
    </div>
  );
}
