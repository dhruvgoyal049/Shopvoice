import type { Category } from "./shopping";

export interface Product {
  id: string;
  name: string;
  normalizedName: string;
  category: Category;
  brand: string;
  size: string;
  price: number;
  seasonal: boolean;
  season?: "summer" | "winter" | "monsoon" | "all";
  substitutes: string[]; // product ids
}

export interface ProductFilters {
  brand?: string | null;
  minPrice?: number | null;
  maxPrice?: number | null;
  size?: string | null;
}
