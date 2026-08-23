import { ShoppingList } from "../components/ShoppingList";
import { RecommendationCard, type Recommendation } from "../components/RecommendationCard";
import { useRecommendations } from "../hooks/useRecommendations";
import type { ShoppingItem } from "../types/shopping";
import type { ParsedItem } from "../types/ai";
import { Sparkles } from "lucide-react";

interface Props {
  userId: string | null;
  items: ShoppingItem[];
  groupedByCategory: Record<string, ShoppingItem[]>;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onQuantityChange: (id: string, quantity: number) => void;
  onClearList: () => void;
  onAddRecommendation: (item: ParsedItem) => void;
}

export function Home({
  userId,
  items,
  groupedByCategory,
  onToggle,
  onDelete,
  onQuantityChange,
  onClearList,
  onAddRecommendation,
}: Props) {
  const { recommendations, loading: recsLoading } = useRecommendations(userId, items);

  const handleAddRec = (rec: Recommendation) => {
    onAddRecommendation({
      name: rec.name,
      quantity: 1,
      unit: rec.size || "pcs",
      category: rec.category,
      brand: rec.brand,
    });
  };

  return (
    <div className="flex flex-col gap-6 pb-24">
      {/* Active Shopping List */}
      <ShoppingList
        groupedByCategory={groupedByCategory}
        onToggle={onToggle}
        onDelete={onDelete}
        onQuantityChange={onQuantityChange}
        onClearList={onClearList}
      />

      {/* AI Recommendations Area */}
      {userId && !recsLoading && recommendations.length > 0 && (
        <div className="px-5 mt-2 flex flex-col gap-3">
          <div className="flex items-center gap-1.5 border-t border-neutral-100 pt-5">
            <h3 className="text-sm font-semibold text-neutral-800 flex items-center gap-1">
              <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" /> Smart Suggestions
            </h3>
            <span className="text-[10px] text-neutral-450 font-medium">
              (Based on your history)
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            {recommendations.map((rec) => (
              <RecommendationCard
                key={rec.id}
                recommendation={rec}
                onAdd={handleAddRec}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
