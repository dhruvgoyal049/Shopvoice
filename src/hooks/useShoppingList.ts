import { useCallback, useEffect, useMemo, useState } from "react";
import type { ShoppingItem } from "../types/shopping";
import type { ParsedItem } from "../types/ai";
import { normalizeName } from "../utils/formatters";
import {
  addShoppingItem,
  clearShoppingList,
  deleteShoppingItem,
  removeShoppingItemByName,
  subscribeToItems,
  toggleShoppingItemPurchased,
  updateShoppingItemQuantity,
} from "../services/shoppingService";

export function useShoppingList(userId: string | null) {
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    setLoading(true);
    const unsubscribe = subscribeToItems(
      userId,
      (nextItems) => {
        setItems(nextItems);
        setLoading(false);
      },
      (message) => {
        setError(message);
        setLoading(false);
      }
    );
    return unsubscribe;
  }, [userId]);

  const addItem = useCallback(
    async (parsed: ParsedItem) => {
      if (!userId) return;
      try {
        await addShoppingItem(userId, parsed, items);
      } catch (err) {
        console.error(err);
        setError("Couldn't add that item. Please try again.");
      }
    },
    [userId, items]
  );

  const addItems = useCallback(
    async (parsedItems: ParsedItem[]) => {
      for (const item of parsedItems) {
        await addItem(item);
      }
    },
    [addItem]
  );

  const removeItemByName = useCallback(
    async (name: string) => {
      if (!userId) return;
      try {
        await removeShoppingItemByName(userId, name, items);
      } catch (err) {
        console.error(err);
        setError("Couldn't remove that item. Please try again.");
      }
    },
    [userId, items]
  );

  const updateQuantity = useCallback(
    async (itemId: string, quantity: number) => {
      if (!userId) return;
      try {
        await updateShoppingItemQuantity(userId, itemId, quantity);
      } catch (err) {
        console.error(err);
        setError("Couldn't update the quantity. Please try again.");
      }
    },
    [userId]
  );

  const updateQuantityByName = useCallback(
    async (name: string, quantity: number) => {
      const normalized = normalizeName(name);
      const match = items.find((i) => i.normalizedName === normalized);
      if (match) await updateQuantity(match.id, quantity);
    },
    [items, updateQuantity]
  );

  const togglePurchased = useCallback(
    async (id: string) => {
      if (!userId) return;
      const item = items.find((i) => i.id === id);
      if (!item) return;
      try {
        await toggleShoppingItemPurchased(userId, item);
      } catch (err) {
        console.error(err);
        setError("Couldn't update that item. Please try again.");
      }
    },
    [userId, items]
  );

  const deleteItem = useCallback(
    async (id: string) => {
      if (!userId) return;
      try {
        await deleteShoppingItem(userId, id);
      } catch (err) {
        console.error(err);
        setError("Couldn't delete that item. Please try again.");
      }
    },
    [userId]
  );

  const clearList = useCallback(async () => {
    if (!userId) return;
    try {
      await clearShoppingList(userId);
    } catch (err) {
      console.error(err);
      setError("Couldn't clear the list. Please try again.");
    }
  }, [userId]);

  const groupedByCategory = useMemo(() => {
    const groups: Record<string, ShoppingItem[]> = {};
    for (const item of items) {
      if (!groups[item.category]) groups[item.category] = [];
      groups[item.category].push(item);
    }
    return groups;
  }, [items]);

  return {
    items,
    groupedByCategory,
    loading,
    error,
    clearError: () => setError(null),
    addItem,
    addItems,
    removeItemByName,
    updateQuantity,
    updateQuantityByName,
    togglePurchased,
    deleteItem,
    clearList,
  };
}
