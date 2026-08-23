import type { Product } from "../types/product";

/**
 * MOCK / TEST PRODUCT DATA.
 * This is a small hard-coded catalog used to power search, filters,
 * and substitute suggestions in this assessment project. It is not
 * connected to any real inventory or pricing system.
 */
export const PRODUCT_CATALOG: Product[] = [
  { id: "milk-amul", name: "Amul Milk", normalizedName: "milk", category: "Dairy", brand: "Amul", size: "1L", price: 65, seasonal: false, substitutes: ["almond-milk", "soy-milk"] },
  { id: "almond-milk", name: "Almond Breeze Almond Milk", normalizedName: "almond milk", category: "Dairy", brand: "Almond Breeze", size: "1L", price: 180, seasonal: false, substitutes: ["milk-amul", "soy-milk"] },
  { id: "soy-milk", name: "Sofit Soy Milk", normalizedName: "soy milk", category: "Dairy", brand: "Sofit", size: "1L", price: 150, seasonal: false, substitutes: ["milk-amul", "almond-milk"] },
  { id: "bread-britannia", name: "Britannia Bread", normalizedName: "bread", category: "Bakery", brand: "Britannia", size: "400g", price: 45, seasonal: false, substitutes: ["bread-modern"] },
  { id: "bread-modern", name: "Modern Bread", normalizedName: "bread", category: "Bakery", brand: "Modern", size: "400g", price: 40, seasonal: false, substitutes: ["bread-britannia"] },
  { id: "apples", name: "Fresh Apples", normalizedName: "apples", category: "Produce", brand: "Generic", size: "1kg", price: 180, seasonal: true, season: "winter", substitutes: ["pears"] },
  { id: "bananas", name: "Fresh Bananas", normalizedName: "bananas", category: "Produce", brand: "Generic", size: "1 dozen", price: 60, seasonal: false, substitutes: [] },
  { id: "pears", name: "Fresh Pears", normalizedName: "pears", category: "Produce", brand: "Generic", size: "1kg", price: 160, seasonal: true, season: "winter", substitutes: ["apples"] },
  { id: "rice", name: "India Gate Basmati Rice", normalizedName: "rice", category: "Pantry", brand: "India Gate", size: "5kg", price: 550, seasonal: false, substitutes: [] },
  { id: "toothpaste-colgate", name: "Colgate Toothpaste", normalizedName: "toothpaste", category: "Personal Care", brand: "Colgate", size: "100g", price: 90, seasonal: false, substitutes: ["toothpaste-pepsodent"] },
  { id: "toothpaste-pepsodent", name: "Pepsodent Toothpaste", normalizedName: "toothpaste", category: "Personal Care", brand: "Pepsodent", size: "100g", price: 70, seasonal: false, substitutes: ["toothpaste-colgate"] },
  { id: "shampoo", name: "Head & Shoulders Shampoo", normalizedName: "shampoo", category: "Personal Care", brand: "Head & Shoulders", size: "340ml", price: 320, seasonal: false, substitutes: [] },
  { id: "soap", name: "Dove Soap", normalizedName: "soap", category: "Personal Care", brand: "Dove", size: "100g", price: 55, seasonal: false, substitutes: [] },
  { id: "eggs", name: "Farm Fresh Eggs", normalizedName: "eggs", category: "Dairy", brand: "Generic", size: "12 pcs", price: 84, seasonal: false, substitutes: [] },
  { id: "yogurt", name: "Amul Yogurt", normalizedName: "yogurt", category: "Dairy", brand: "Amul", size: "400g", price: 45, seasonal: false, substitutes: [] },
  { id: "butter", name: "Amul Butter", normalizedName: "butter", category: "Dairy", brand: "Amul", size: "500g", price: 265, seasonal: false, substitutes: [] },
  { id: "cheese", name: "Amul Cheese Slices", normalizedName: "cheese", category: "Dairy", brand: "Amul", size: "200g", price: 130, seasonal: false, substitutes: [] },
  { id: "tomatoes", name: "Fresh Tomatoes", normalizedName: "tomatoes", category: "Produce", brand: "Generic", size: "1kg", price: 40, seasonal: false, substitutes: [] },
  { id: "potatoes", name: "Fresh Potatoes", normalizedName: "potatoes", category: "Produce", brand: "Generic", size: "1kg", price: 30, seasonal: false, substitutes: [] },
  { id: "onions", name: "Fresh Onions", normalizedName: "onions", category: "Produce", brand: "Generic", size: "1kg", price: 35, seasonal: false, substitutes: [] },
  { id: "chicken", name: "Fresh Chicken", normalizedName: "chicken", category: "Meat", brand: "Generic", size: "1kg", price: 220, seasonal: false, substitutes: [] },
  { id: "coffee", name: "Nescafe Coffee", normalizedName: "coffee", category: "Beverages", brand: "Nescafe", size: "200g", price: 300, seasonal: false, substitutes: ["tea"] },
  { id: "tea", name: "Tata Tea", normalizedName: "tea", category: "Beverages", brand: "Tata", size: "500g", price: 240, seasonal: false, substitutes: ["coffee"] },
];
