import { useMemo } from "react";
import { SearchBar } from "../components/SearchBar";
import { ProductCard } from "../components/ProductCard";
import { PRODUCT_CATALOG } from "../data/products";
import type { Product, ProductFilters } from "../types/product";
import type { ParsedItem } from "../types/ai";

interface Props {
  query: string;
  onQueryChange: (q: string) => void;
  filters: ProductFilters;
  onFiltersChange: (filters: ProductFilters) => void;
  onClearFilters: () => void;
  onAddCatalogItem: (item: ParsedItem) => void;
}

export function Search({
  query,
  onQueryChange,
  filters,
  onFiltersChange,
  onClearFilters,
  onAddCatalogItem,
}: Props) {
  // Extract unique brands and sizes dynamically from the product catalog
  const uniqueBrands = useMemo(() => {
    const brandsSet = new Set(PRODUCT_CATALOG.map((p) => p.brand).filter(Boolean));
    return Array.from(brandsSet).sort();
  }, []);

  const uniqueSizes = useMemo(() => {
    const sizesSet = new Set(PRODUCT_CATALOG.map((p) => p.size).filter(Boolean));
    return Array.from(sizesSet).sort();
  }, []);

  // Filter local product list
  const filteredProducts = useMemo(() => {
    return PRODUCT_CATALOG.filter((product) => {
      // 1. Query matching
      if (query.trim()) {
        const q = query.toLowerCase();
        const matchesName = product.name.toLowerCase().includes(q);
        const matchesCategory = product.category.toLowerCase().includes(q);
        const matchesBrand = product.brand.toLowerCase().includes(q);
        if (!matchesName && !matchesCategory && !matchesBrand) {
          return false;
        }
      }

      // 2. Brand matching
      if (filters.brand && product.brand.toLowerCase() !== filters.brand.toLowerCase()) {
        return false;
      }

      // 3. Size matching
      if (filters.size && product.size !== filters.size) {
        return false;
      }

      // 4. Min Price matching
      if (filters.minPrice != null && product.price < filters.minPrice) {
        return false;
      }

      // 5. Max Price matching
      if (filters.maxPrice != null && product.price > filters.maxPrice) {
        return false;
      }

      return true;
    });
  }, [query, filters]);

  // Handler to add a catalog element to the active shopping list
  const handleAddNewItem = (prod: Product, quantity: number) => {
    onAddCatalogItem({
      name: prod.name,
      quantity,
      unit: prod.size,
      category: prod.category,
      brand: prod.brand,
    });
  };

  // If a user selects a substitute product, filter the search view directly for it
  const handleSelectSubstitute = (subId: string) => {
    const subItem = PRODUCT_CATALOG.find((p) => p.id === subId);
    if (subItem) {
      onQueryChange(subItem.name);
      onClearFilters();
    }
  };

  // If search returns nothing, pull some popular suggestions
  const fallbackSuggestions = useMemo(() => {
    // Show first 4 items as default recommendations
    return PRODUCT_CATALOG.slice(0, 4);
  }, []);

  return (
    <div className="flex flex-col flex-1 pb-24 bg-neutral-50/50">
      <SearchBar
        query={query}
        onQueryChange={onQueryChange}
        filters={filters}
        onFiltersChange={onFiltersChange}
        onClear={onClearFilters}
        brands={uniqueBrands}
        sizes={uniqueSizes}
      />

      <div className="flex-1 px-5 py-4">
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredProducts.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                onAdd={handleAddNewItem}
                onSelectSubstitute={handleSelectSubstitute}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <span className="text-4xl mb-3">🔍</span>
            <h3 className="font-semibold text-neutral-700">No products match your search</h3>
            <p className="text-xs text-neutral-500 max-w-xs mt-1">
              Double-check your filters or try a different term. Here are some options from the dairy and pantry departments:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 w-full text-left">
              {fallbackSuggestions.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onAdd={handleAddNewItem}
                  onSelectSubstitute={handleSelectSubstitute}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
