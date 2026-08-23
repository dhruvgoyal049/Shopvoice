import type { Category } from "./shopping";
import type { ProductFilters } from "./product";

export type Intent =
  | "ADD_ITEM"
  | "ADD_ITEMS"
  | "REMOVE_ITEM"
  | "REMOVE_ITEMS"
  | "UPDATE_QUANTITY"
  | "CLEAR_LIST"
  | "SEARCH_PRODUCT"
  | "FILTER_PRODUCTS"
  | "GET_RECOMMENDATIONS"
  | "GET_SUBSTITUTES"
  | "UNKNOWN";

export interface ParsedItem {
  name: string;
  quantity: number;
  unit: string;
  category: Category;
  brand?: string;
}

// This is exactly what the Firebase Cloud Function returns after
// calling Gemini and validating its output. The frontend trusts
// nothing beyond this shape.
export interface AICommandResponse {
  intent: Intent;
  confidence: number;
  items: ParsedItem[];
  search: string | null;
  filters: ProductFilters | null;
  message: string;
}
