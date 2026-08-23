import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  writeBatch,
  getDocs,
} from "firebase/firestore";
import { db } from "./firebase";
import type { ShoppingItem } from "../types/shopping";
import type { ParsedItem } from "../types/ai";
import { normalizeName } from "../utils/formatters";

function itemsCollection(userId: string) {
  return collection(db, "users", userId, "shoppingItems");
}

function historyCollection(userId: string) {
  return collection(db, "users", userId, "shoppingHistory");
}

/** Live-subscribes to a user's shopping list. Returns an unsubscribe function. */
export function subscribeToItems(
  userId: string,
  onChange: (items: ShoppingItem[]) => void,
  onError: (message: string) => void
) {
  const q = query(itemsCollection(userId), orderBy("createdAt", "asc"));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as ShoppingItem));
      onChange(items);
    },
    (err) => {
      console.error(err);
      onError("Couldn't load your shopping list. Check your connection.");
    }
  );
}

export async function addShoppingItem(userId: string, parsed: ParsedItem, existing: ShoppingItem[]) {
  const normalized = normalizeName(parsed.name);
  const match = existing.find((i) => i.normalizedName === normalized && !i.purchased);

  if (match) {
    await updateDoc(doc(db, "users", userId, "shoppingItems", match.id), {
      quantity: match.quantity + parsed.quantity,
      updatedAt: serverTimestamp(),
    });
    return;
  }

  await addDoc(itemsCollection(userId), {
    name: parsed.name,
    normalizedName: normalized,
    quantity: parsed.quantity,
    unit: parsed.unit || "pcs",
    category: parsed.category || "Other",
    brand: parsed.brand ?? null,
    purchased: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function removeShoppingItemByName(userId: string, name: string, existing: ShoppingItem[]) {
  const normalized = normalizeName(name);
  const matches = existing.filter((i) => i.normalizedName === normalized);
  const batch = writeBatch(db);
  matches.forEach((m) => batch.delete(doc(db, "users", userId, "shoppingItems", m.id)));
  await batch.commit();
}

export async function updateShoppingItemQuantity(userId: string, itemId: string, quantity: number) {
  await updateDoc(doc(db, "users", userId, "shoppingItems", itemId), {
    quantity,
    updatedAt: serverTimestamp(),
  });
}

export async function toggleShoppingItemPurchased(userId: string, item: ShoppingItem) {
  await updateDoc(doc(db, "users", userId, "shoppingItems", item.id), {
    purchased: !item.purchased,
    updatedAt: serverTimestamp(),
  });

  // Log to history the moment something is marked purchased — this feeds recommendations later.
  if (!item.purchased) {
    await addDoc(historyCollection(userId), {
      name: item.name,
      normalizedName: item.normalizedName,
      quantity: item.quantity,
      category: item.category,
      purchasedAt: serverTimestamp(),
    });
  }
}

export async function deleteShoppingItem(userId: string, itemId: string) {
  await deleteDoc(doc(db, "users", userId, "shoppingItems", itemId));
}

export async function clearShoppingList(userId: string) {
  const snapshot = await getDocs(itemsCollection(userId));
  const batch = writeBatch(db);
  snapshot.docs.forEach((d) => batch.delete(d.ref));
  await batch.commit();
}

export async function clearShoppingHistory(userId: string) {
  const snapshot = await getDocs(historyCollection(userId));
  const batch = writeBatch(db);
  snapshot.docs.forEach((d) => batch.delete(d.ref));
  await batch.commit();
}

