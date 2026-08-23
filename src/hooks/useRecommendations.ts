import { useEffect, useState, useMemo } from "react";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { db } from "../services/firebase";
import type { ShoppingItem, Category } from "../types/shopping";
import type { Recommendation } from "../components/RecommendationCard";
import { PRODUCT_CATALOG } from "../data/products";

interface HistoryEntry {
  id: string;
  name: string;
  normalizedName: string;
  quantity: number;
  category: Category;
  purchasedAt: { seconds: number; nanoseconds: number } | any;
}

const getMs = (val: any): number => {
  if (!val) return Date.now();
  if (typeof val.toMillis === "function") return val.toMillis();
  if (typeof val.toDate === "function") return val.toDate().getTime();
  if (val.seconds) return val.seconds * 1000;
  if (val instanceof Date) return val.getTime();
  if (typeof val === "number") return val;
  return Date.now();
};

export function useRecommendations(userId: string | null, currentItems: ShoppingItem[]) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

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

  const recommendations = useMemo(() => {
    if (loading) return [];

    const recsMap = new Map<string, Recommendation>();
    const currentNormNames = new Set(currentItems.map((i) => i.normalizedName.toLowerCase()));

    // --- Helper to fetch catalog details ---
    const getCatalogProduct = (normName: string) => {
      return PRODUCT_CATALOG.find((p) => p.normalizedName.toLowerCase() === normName.toLowerCase());
    };

    // ==========================================
    // 1. SEASONAL RECOMMENDATIONS
    // ==========================================
    const getCurrentSeason = (): "summer" | "winter" | "monsoon" | "all" => {
      const month = new Date().getMonth(); // 0-11
      if ([11, 0, 1].includes(month)) return "winter";
      if ([2, 3, 4].includes(month)) return "summer";
      if ([5, 6, 7, 8].includes(month)) return "monsoon";
      return "all";
    };

    const currentSeason = getCurrentSeason();
    PRODUCT_CATALOG.forEach((p) => {
      if (p.seasonal && p.season === currentSeason) {
        if (!currentNormNames.has(p.normalizedName.toLowerCase())) {
          recsMap.set(p.normalizedName, {
            id: p.id,
            type: "seasonal",
            name: p.name,
            category: p.category,
            brand: p.brand,
            price: p.price,
            size: p.size,
            reason: `It's currently ${
              currentSeason.charAt(0).toUpperCase() + currentSeason.slice(1)
            }! Perfect season to stock up on this.`,
          });
        }
      }
    });

    // If there is no history, we can stop here and just show seasonal items
    if (history.length === 0) {
      return Array.from(recsMap.values());
    }

    // ==========================================
    // 2. PURCHASE FREQUENCY RECOMMENDATIONS
    // ==========================================
    // Group history entries by normalizedName
    const historyByProduct: Record<string, HistoryEntry[]> = {};
    history.forEach((h) => {
      const key = h.normalizedName.toLowerCase();
      if (!historyByProduct[key]) historyByProduct[key] = [];
      historyByProduct[key].push(h);
    });

    Object.entries(historyByProduct).forEach(([prodNormName, purchases]) => {
      // Skip if already in active list
      if (currentNormNames.has(prodNormName)) return;

      const catalogProd = getCatalogProduct(prodNormName);
      if (!catalogProd) return;

      const timestamps = purchases.map((p) => getMs(p.purchasedAt)).sort((a, b) => a - b);
      const purchaseCount = timestamps.length;
      const lastPurchaseTime = timestamps[timestamps.length - 1];
      const daysSinceLast = (Date.now() - lastPurchaseTime) / (1000 * 60 * 60 * 24);

      if (purchaseCount >= 2) {
        // Calculate average days between purchases
        let totalInterval = 0;
        for (let i = 1; i < timestamps.length; i++) {
          totalInterval += timestamps[i] - timestamps[i - 1];
        }
        const avgIntervalDays = totalInterval / (purchaseCount - 1) / (1000 * 65 * 60 * 24); // approx days, normalized

        // If average interval exists (e.g. 7 days) and user is running late
        if (daysSinceLast >= avgIntervalDays || daysSinceLast >= 5) {
          const daysText = Math.max(1, Math.round(avgIntervalDays));
          recsMap.set(prodNormName, {
            id: catalogProd.id,
            type: "frequency",
            name: catalogProd.name,
            category: catalogProd.category,
            brand: catalogProd.brand,
            price: catalogProd.price,
            size: catalogProd.size,
            reason: `You usually buy this every ${daysText} days (purchased ${purchaseCount} times in total).`,
          });
        }
      } else if (purchaseCount === 1 && daysSinceLast >= 6) {
        // Purchased once over 6 days ago, suggest restocking
        recsMap.set(prodNormName, {
          id: catalogProd.id,
          type: "frequency",
          name: catalogProd.name,
          category: catalogProd.category,
          brand: catalogProd.brand,
          price: catalogProd.price,
          size: catalogProd.size,
          reason: `Restock suggestion (last purchased ${Math.round(daysSinceLast)} days ago).`,
        });
      }
    });

    // ==========================================
    // 3. PRODUCT CO-OCCURRENCE (BOUGHT TOGETHER)
    // ==========================================
    // Let's identify "trips" (purchases within 5 minutes of each other)
    const sortedHistory = [...history].sort(
      (a, b) => getMs(a.purchasedAt) - getMs(b.purchasedAt)
    );

    const trips: string[][] = [];
    let currentTrip: string[] = [];
    let lastTime = 0;

    sortedHistory.forEach((h) => {
      const timeMs = getMs(h.purchasedAt);
      // 5 minute threshold = 300,000 ms
      if (currentTrip.length === 0 || timeMs - lastTime < 300000) {
        currentTrip.push(h.normalizedName.toLowerCase());
      } else {
        trips.push(currentTrip);
        currentTrip = [h.normalizedName.toLowerCase()];
      }
      lastTime = timeMs;
    });
    if (currentTrip.length > 0) {
      trips.push(currentTrip);
    }

    // Now look at our items currently in the list
    currentItems.forEach((currentItem) => {
      const itemNorm = currentItem.normalizedName.toLowerCase();

      // Find other items that were in the same trips as this item
      const coOccurrences: Record<string, number> = {};
      trips.forEach((trip) => {
        if (trip.includes(itemNorm)) {
          trip.forEach((other) => {
            if (other !== itemNorm && !currentNormNames.has(other)) {
              coOccurrences[other] = (coOccurrences[other] || 0) + 1;
            }
          });
        }
      });

      // Find the item with highest co-occurrence frequency
      let bestMatch: string | null = null;
      let maxCount = 0;
      Object.entries(coOccurrences).forEach(([name, count]) => {
        if (count > maxCount) {
          maxCount = count;
          bestMatch = name;
        }
      });

      if (bestMatch) {
        const catalogProd = getCatalogProduct(bestMatch);
        if (catalogProd) {
          // Add/Overwrite recommendation with co-occurrence type if not already frequency type
          // frequency type recommendation takes precedence as it's highly user-specific
          const existing = recsMap.get(catalogProd.normalizedName);
          if (!existing || existing.type !== "frequency") {
            recsMap.set(catalogProd.normalizedName, {
              id: catalogProd.id,
              type: "co-occurrence",
              name: catalogProd.name,
              category: catalogProd.category,
              brand: catalogProd.brand,
              price: catalogProd.price,
              size: catalogProd.size,
              reason: `Usually purchased together with "${currentItem.name}".`,
            });
          }
        }
      }
    });

    // Limit to top 4 recommendations
    return Array.from(recsMap.values()).slice(0, 4);
  }, [history, currentItems, loading]);

  return { recommendations, loading };
}
