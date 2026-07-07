"use client";

import { useState, useMemo } from "react";
import { Product, Category } from "@/types";
import ProductFilters, { FilterState } from "./ProductFilters";
import ProductCard from "@/components/shared/ProductCard";
import { Grid, SlidersHorizontal, ChevronDown } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

interface ShopCatalogProps {
  initialProducts: Product[];
  initialCategories: Category[];
  preselectedCategorySlug?: string;
  preselectedGoal?: string;
}

type SortOption = "popularity" | "price-asc" | "price-desc" | "rating" | "newest";

export default function ShopCatalog({
  initialProducts,
  initialCategories,
  preselectedCategorySlug = "",
  preselectedGoal = "",
}: ShopCatalogProps) {
  // Filters state
  const [filters, setFilters] = useState<FilterState>({
    category: preselectedCategorySlug,
    goal: preselectedGoal,
    flavor: "",
    size: "",
    rating: 0,
    minPrice: 0,
    maxPrice: 0,
  });

  // Sort state
  const [sortBy, setSortBy] = useState<SortOption>("popularity");
  const [isSortOpen, setIsSortOpen] = useState(false);

  const clearAllFilters = () => {
    setFilters({
      category: "",
      goal: "",
      flavor: "",
      size: "",
      rating: 0,
      minPrice: 0,
      maxPrice: 0,
    });
  };

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    return initialProducts
      .filter((product) => {
        // Category filter
        if (filters.category && product.category !== filters.category) return false;

        // Goal filter
        if (filters.goal) {
          // Check if goal matches categories or if product tags list goals
          // Seed goals map: muscle-gain -> whey-protein/isolate/gainer, weight-loss -> low-carb, performance -> pre-workout/creatine/eaa
          const matchesGoal =
            (filters.goal === "muscle-gain" &&
              ["whey-protein", "whey-isolate", "mass-gainer"].includes(product.category)) ||
            (filters.goal === "weight-loss" &&
              ["plant-protein"].includes(product.category)) ||
            (filters.goal === "wellness" &&
              ["multivitamins-wellness"].includes(product.category)) ||
            (filters.goal === "performance" &&
              ["pre-workout", "creatine", "bcaa-eaa"].includes(product.category));
          if (!matchesGoal) return false;
        }

        // Rating filter
        if (filters.rating && product.rating < filters.rating) return false;

        // Price variants matching
        const prices = product.variants.map((v) => v.price);
        const minVal = Math.min(...prices);
        const maxVal = Math.max(...prices);

        if (filters.minPrice && maxVal < filters.minPrice) return false;
        if (filters.maxPrice && minVal > filters.maxPrice) return false;

        // Flavor variant filter
        if (filters.flavor) {
          const hasFlavor = product.variants.some((v) => v.flavor === filters.flavor);
          if (!hasFlavor) return false;
        }

        // Size variant filter
        if (filters.size) {
          const hasSize = product.variants.some((v) => v.size === filters.size);
          if (!hasSize) return false;
        }

        return true;
      })
      .sort((a, b) => {
        // Find prices
        const priceA = Math.min(...a.variants.map((v) => v.price));
        const priceB = Math.min(...b.variants.map((v) => v.price));

        if (sortBy === "price-asc") return priceA - priceB;
        if (sortBy === "price-desc") return priceB - priceA;
        if (sortBy === "rating") return b.rating - a.rating;
        if (sortBy === "newest") {
          const timeA = a.createdAt?.toDate?.()?.getTime() || a.createdAt?.seconds * 1000 || 0;
          const timeB = b.createdAt?.toDate?.()?.getTime() || b.createdAt?.seconds * 1000 || 0;
          return timeB - timeA;
        }
        // Popularity: sort by reviewCount desc
        return b.reviewCount - a.reviewCount;
      });
  }, [initialProducts, filters, sortBy]);

  const sortLabelMap: Record<SortOption, string> = {
    popularity: "Popularity",
    "price-asc": "Price: Low to High",
    "price-desc": "Price: High to Low",
    rating: "Customer Rating",
    newest: "Newest Arrivals",
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-steel/15 pb-6 mb-8 gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink md:text-4xl">
            {filters.category
              ? initialCategories.find((c) => c.slug === filters.category)?.name || "Catalog"
              : "Shop All Products"}
          </h1>
          <p className="mt-2 text-sm text-steel">
            Showing {filteredProducts.length} premium supplements
          </p>
        </div>

        {/* Sort & Mobile filter trigger */}
        <div className="flex items-center gap-3 self-end w-full md:w-auto justify-between md:justify-end">
          {/* Mobile Filter Sheet */}
          <Sheet>
            <SheetTrigger className="flex md:hidden items-center gap-2 rounded-lg border border-steel/20 bg-white px-4 py-2 text-xs font-semibold text-ink shadow-xs cursor-pointer">
              <SlidersHorizontal className="h-4 w-4 text-steel" />
              Filters
            </SheetTrigger>
            <SheetContent side="left" className="w-80 p-0 overflow-y-auto bg-white">
              <SheetHeader className="p-4 border-b border-steel/10 bg-white">
                <SheetTitle className="font-display text-lg text-ink font-semibold">
                  Refine Results
                </SheetTitle>
              </SheetHeader>
              <div className="p-4">
                <ProductFilters
                  filters={filters}
                  onFilterChange={setFilters}
                  onClearAll={clearAllFilters}
                  isMobileSheet
                />
              </div>
            </SheetContent>
          </Sheet>

          {/* Sort Selector */}
          <div className="relative">
            <button
              onClick={() => setIsSortOpen(!isSortOpen)}
              className="flex items-center gap-2 rounded-lg border border-steel/20 bg-white px-4 py-2.5 text-xs font-semibold text-ink shadow-xs hover:border-steel/30 transition-colors"
            >
              <span>Sort: {sortLabelMap[sortBy]}</span>
              <ChevronDown className="h-3.5 w-3.5 opacity-60" />
            </button>

            {isSortOpen && (
              <div className="absolute right-0 top-full mt-1.5 z-20 w-48 rounded-lg bg-white p-1.5 shadow-lg border border-steel/15 animate-in fade-in slide-in-from-top-1 duration-150">
                {Object.keys(sortLabelMap).map((key) => (
                  <button
                    key={key}
                    onClick={() => {
                      setSortBy(key as SortOption);
                      setIsSortOpen(false);
                    }}
                    className="w-full rounded-md px-3 py-2 text-left text-xs font-medium text-ink hover:bg-secondary hover:text-brass transition-colors"
                  >
                    {sortLabelMap[key as SortOption]}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Grid Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Desktop Filter Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <ProductFilters
            filters={filters}
            onFilterChange={setFilters}
            onClearAll={clearAllFilters}
          />
        </aside>

        {/* Product Cards Grid */}
        <main className="lg:col-span-9">
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-center py-20 bg-white border border-steel/10 rounded-lg p-6">
              <span className="text-4xl">📭</span>
              <h3 className="mt-4 font-display text-lg font-semibold text-ink">
                No supplements found
              </h3>
              <p className="mt-2 text-sm text-steel max-w-sm leading-relaxed">
                We couldn't find any products matching your specific filters. Try loosening your criteria or resetting values.
              </p>
              <button
                onClick={clearAllFilters}
                className="mt-6 inline-flex h-10 items-center justify-center rounded-lg bg-brass px-6 text-xs font-semibold text-white shadow-xs hover:bg-brass-light transition-colors"
              >
                Reset All Filters
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
