import { useEffect, useState } from "react";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { db } from "../services/firebase";
import { clearShoppingHistory } from "../services/shoppingService";
import type { Category } from "../types/shopping";
import { Trash2, Calendar, ShoppingBag } from "lucide-react";

interface HistoryEntry {
  id: string;
  name: string;
  normalizedName: string;
  quantity: number;
  category: Category;
  purchasedAt: any;
}

interface Props {
  userId: string | null;
}

export function History({ userId }: Props) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    if (!userId) return;
    setLoading(true);

    const q = query(
      collection(db, "users", userId, "shoppingHistory"),
      orderBy("purchasedAt", "desc")
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as HistoryEntry[];
        setHistory(list);
        setLoading(false);
      },
      (err) => {
        console.error("Error loaded shopping history:", err);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [userId]);

  const handleClearHistory = async () => {
    if (!userId || history.length === 0) return;
    if (!window.confirm("Are you sure you want to permanently clear your shopping history?")) return;

    try {
      setClearing(true);
      await clearShoppingHistory(userId);
    } catch (err) {
      console.error("Error clearing logs:", err);
    } finally {
      setClearing(false);
    }
  };

  const formatDate = (val: any) => {
    if (!val) return "";
    let date: Date;
    if (typeof val.toDate === "function") date = val.toDate();
    else if (val.seconds) date = new Date(val.seconds * 1000);
    else date = new Date(val);

    return date.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  return (
    <div className="px-5 pb-24 flex flex-col gap-4">
      <div className="flex items-center justify-between pt-2">
        <h2 className="text-base font-semibold text-neutral-805">Purchase History</h2>
        {history.length > 0 && (
          <button
            onClick={handleClearHistory}
            disabled={clearing}
            className="text-xs text-neutral-400 hover:text-red-500 flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear history
          </button>
        )}
      </div>

      {loading ? (
        <div className="py-12 flex justify-center items-center text-xs text-neutral-500">
          Loading history logs...
        </div>
      ) : history.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-12 h-12 bg-neutral-100 rounded-full flex items-center justify-center text-xl mb-3">
            📋
          </div>
          <p className="font-semibold text-neutral-705 text-sm">No purchases recorded yet</p>
          <p className="text-xs text-neutral-450 mt-1 max-w-xs leading-relaxed">
            Items you mark as purchased on your shopping lists will show up here to feed recommendations.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {history.map((entry) => (
            <div
              key={entry.id}
              className="bg-white p-3.5 border border-neutral-100 rounded-xl shadow-2xs flex items-center justify-between gap-3 hover:border-neutral-200 transition-colors"
            >
              <div className="min-w-0">
                <h4 className="text-sm font-semibold text-neutral-800 truncate">
                  {entry.name}
                  <span className="text-neutral-400 font-normal"> × {entry.quantity}</span>
                </h4>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[9px] font-bold text-neutral-500 bg-neutral-100 px-2 py-0.5 rounded-full uppercase tracking-wider">
                    {entry.category}
                  </span>
                  <span className="text-[10px] text-neutral-400 flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-neutral-400" />
                    {formatDate(entry.purchasedAt)}
                  </span>
                </div>
              </div>

              <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                <ShoppingBag className="w-4 h-4" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
