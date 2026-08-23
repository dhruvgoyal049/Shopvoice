import { useState } from "react";
import { Search as SearchIcon, SlidersHorizontal, RotateCcw } from "lucide-react";
import type { ProductFilters } from "../types/product";

interface Props {
  query: string;
  onQueryChange: (q: string) => void;
  filters: ProductFilters;
  onFiltersChange: (f: ProductFilters) => void;
  onClear: () => void;
  brands: string[];
  sizes: string[];
}

export function SearchBar({
  query,
  onQueryChange,
  filters,
  onFiltersChange,
  onClear,
  brands,
  sizes,
}: Props) {
  const [showFilters, setShowFilters] = useState(false);

  const handleFilterChange = (key: keyof ProductFilters, value: any) => {
    onFiltersChange({
      ...filters,
      [key]: value === "" ? null : value,
    });
  };

  const hasActiveFilters =
    filters.brand || filters.minPrice != null || filters.maxPrice != null || filters.size;

  return (
    <div className="w-full bg-white px-5 py-3 border-b border-neutral-100 flex flex-col gap-3">
      {/* Search Input Box */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400">
            <SearchIcon className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder='Search products (e.g. "milk", "toothpaste")...'
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-neutral-200 rounded-lg text-sm bg-neutral-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
          />
        </div>

        <button
          type="button"
          onClick={() => setShowFilters(!showFilters)}
          className={`p-2.5 rounded-lg border flex items-center justify-center transition-colors relative ${
            showFilters || hasActiveFilters
              ? "border-emerald-600 bg-emerald-50 text-emerald-700"
              : "border-neutral-250 text-neutral-600 hover:bg-neutral-50"
          }`}
          aria-label="Filter options"
        >
          <SlidersHorizontal className="w-4 h-4" />
          {hasActiveFilters && (
            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-emerald-600 rounded-full border border-white" />
          )}
        </button>
      </div>

      {/* Expandable Refinement Panel */}
      {showFilters && (
        <div className="p-3.5 bg-neutral-50 rounded-lg border border-neutral-100 flex flex-col gap-3 animate-fadeIn">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-neutral-600 uppercase tracking-wider">
              Filter Catalog
            </h3>
            {(query || hasActiveFilters) && (
              <button
                type="button"
                onClick={onClear}
                className="text-xs text-neutral-500 hover:text-emerald-700 flex items-center gap-1 transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                Reset filters
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Brand Dropdown */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-neutral-500">Brand</label>
              <select
                value={filters.brand || ""}
                onChange={(e) => handleFilterChange("brand", e.target.value)}
                className="w-full text-xs px-2.5 py-1.5 bg-white border border-neutral-200 rounded focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="">All Brands</option>
                {brands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            {/* Size Dropdown */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-neutral-500">Size</label>
              <select
                value={filters.size || ""}
                onChange={(e) => handleFilterChange("size", e.target.value)}
                className="w-full text-xs px-2.5 py-1.5 bg-white border border-neutral-200 rounded focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="">All Sizes</option>
                {sizes.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            {/* Min Price */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-neutral-500">Min Price (₹)</label>
              <input
                type="number"
                placeholder="0"
                value={filters.minPrice ?? ""}
                onChange={(e) =>
                  handleFilterChange(
                    "minPrice",
                    e.target.value === "" ? null : Number(e.target.value)
                  )
                }
                className="w-full text-xs px-2.5 py-1.5 bg-white border border-neutral-200 rounded focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            {/* Max Price */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-neutral-500">Max Price (₹)</label>
              <input
                type="number"
                placeholder="1000"
                value={filters.maxPrice ?? ""}
                onChange={(e) =>
                  handleFilterChange(
                    "maxPrice",
                    e.target.value === "" ? null : Number(e.target.value)
                  )
                }
                className="w-full text-xs px-2.5 py-1.5 bg-white border border-neutral-200 rounded focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
