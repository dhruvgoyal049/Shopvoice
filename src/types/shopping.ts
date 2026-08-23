export type Category =
  | "Dairy"
  | "Produce"
  | "Bakery"
  | "Meat"
  | "Beverages"
  | "Personal Care"
  | "Pantry"
  | "Other";

export interface ShoppingItem {
  id: string;
  name: string;
  normalizedName: string;
  quantity: number;
  unit: string;
  category: Category;
  purchased: boolean;
  brand?: string;
  createdAt: number;
  updatedAt: number;
}

export interface HistoryEntry {
  id: string;
  name: string;
  normalizedName: string;
  quantity: number;
  category: Category;
  purchasedAt: number;
}

export type VoiceState =
  | "idle"
  | "listening"
  | "processing"
  | "success"
  | "error";
