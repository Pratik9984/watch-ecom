"use client";

import { useState } from "react";
import { CATEGORIES } from "@/constants/categories";
import { cn } from "@/lib/utils";
import { Star, X } from "lucide-react";

export interface FilterState {
  category: string;
  goal: string;
  flavor: string;
  size: string;
  rating: number;
  minPrice: number;
  maxPrice: number;
}

interface ProductFiltersProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  onClearAll: () => void;
  isMobileSheet?: boolean;
}

export default function ProductFilters({
  filters,
  onFilterChange,
  onClearAll,
  isMobileSheet = false,
}: ProductFiltersProps) {
  // Pre-configured options from seed data
  const goals = ["muscle-gain", "weight-loss", "wellness", "performance"];
  const flavors = [
    "Double Rich Chocolate",
    "Rich Chocolate",
    "Chocolate Fudge",
    "Chocolate Mania",
    "Chocolate Coconut",
    "Vanilla Ice Cream",
    "Strawberry Blast",
    "Banana Split",
    "Orange Fizz",
    "Cola Crush",
    "Cafe Mocha",
    "Unflavored",
  ];
  const sizes = ["1kg", "2kg", "3kg", "5kg", "250g", "500g", "30 Servings", "60 Tabs", "Combo Pack"];

  const handleGoalToggle = (goal: string) => {
    onFilterChange({
      ...filters,
      goal: filters.goal === goal ? "" : goal,
    });
  };

  const handleCategoryToggle = (category: string) => {
    onFilterChange({
      ...filters,
      category: filters.category === category ? "" : category,
    });
  };

  const handleFlavorToggle = (flavor: string) => {
    onFilterChange({
      ...filters,
      flavor: filters.flavor === flavor ? "" : flavor,
    });
  };

  const handleSizeToggle = (size: string) => {
    onFilterChange({
      ...filters,
      size: filters.size === size ? "" : size,
    });
  };

  const handleRatingToggle = (rating: number) => {
    onFilterChange({
      ...filters,
      rating: filters.rating === rating ? 0 : rating,
    });
  };

  const handlePriceChange = (field: "minPrice" | "maxPrice", val: string) => {
    const num = val === "" ? 0 : parseInt(val, 10);
    onFilterChange({
      ...filters,
      [field]: isNaN(num) ? 0 : num,
    });
  };

  return (
    <div className={cn("flex flex-col space-y-6 bg-white rounded-lg p-5 border border-steel/15", isMobileSheet && "border-none p-2")}>
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-steel/10">
        <h3 className="font-display text-lg font-semibold text-ink">Filters</h3>
        <button
          onClick={onClearAll}
          className="text-xs font-mono text-steel hover:text-brass transition-colors uppercase font-bold"
        >
          Clear All
        </button>
      </div>

      {/* Category Filter */}
      <div className="space-y-2">
        <h4 className="text-xs font-mono font-bold tracking-wider text-steel uppercase">
          Category
        </h4>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {CATEGORIES.map((cat) => {
            const isSelected = filters.category === cat.slug;
            return (
              <button
                key={cat.slug}
                onClick={() => handleCategoryToggle(cat.slug)}
                className={cn(
                  "rounded-md px-3 py-1.5 text-xs font-medium border transition-colors leading-none",
                  isSelected
                    ? "bg-brass text-white border-brass"
                    : "bg-bone text-ink border-steel/20 hover:border-steel/40"
                )}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>

      <hr className="divider" />

      {/* Goal Filter */}
      <div className="space-y-2">
        <h4 className="text-xs font-mono font-bold tracking-wider text-steel uppercase">
          Training Goal
        </h4>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {goals.map((g) => {
            const isSelected = filters.goal === g;
            return (
              <button
                key={g}
                onClick={() => handleGoalToggle(g)}
                className={cn(
                  "rounded-md px-3 py-1.5 text-xs font-medium border transition-colors leading-none capitalize",
                  isSelected
                    ? "bg-brass text-white border-brass"
                    : "bg-bone text-ink border-steel/20 hover:border-steel/40"
                )}
              >
                {g.replace("-", " ")}
              </button>
            );
          })}
        </div>
      </div>

      <hr className="divider" />

      {/* Price Range Filter */}
      <div className="space-y-2">
        <h4 className="text-xs font-mono font-bold tracking-wider text-steel uppercase">
          Price Range (₹)
        </h4>
        <div className="flex items-center gap-2 pt-1">
          <input
            type="number"
            placeholder="Min"
            value={filters.minPrice || ""}
            onChange={(e) => handlePriceChange("minPrice", e.target.value)}
            className="w-full rounded-md border border-steel/20 bg-bone px-3 py-1.5 text-xs text-ink font-mono focus:outline-none focus:border-brass/40"
          />
          <span className="text-steel font-mono text-xs">to</span>
          <input
            type="number"
            placeholder="Max"
            value={filters.maxPrice || ""}
            onChange={(e) => handlePriceChange("maxPrice", e.target.value)}
            className="w-full rounded-md border border-steel/20 bg-bone px-3 py-1.5 text-xs text-ink font-mono focus:outline-none focus:border-brass/40"
          />
        </div>
      </div>

      <hr className="divider" />

      {/* Flavor Filter */}
      <div className="space-y-2">
        <h4 className="text-xs font-mono font-bold tracking-wider text-steel uppercase">
          Flavor
        </h4>
        <div className="flex flex-wrap gap-1.5 pt-1 max-h-44 overflow-y-auto pr-1">
          {flavors.map((fl) => {
            const isSelected = filters.flavor === fl;
            return (
              <button
                key={fl}
                onClick={() => handleFlavorToggle(fl)}
                className={cn(
                  "rounded-md px-3 py-1.5 text-xs font-medium border transition-colors leading-none",
                  isSelected
                    ? "bg-brass text-white border-brass"
                    : "bg-bone text-ink border-steel/20 hover:border-steel/40"
                )}
              >
                {fl}
              </button>
            );
          })}
        </div>
      </div>

      <hr className="divider" />

      {/* Size Filter */}
      <div className="space-y-2">
        <h4 className="text-xs font-mono font-bold tracking-wider text-steel uppercase">
          Pack Size
        </h4>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {sizes.map((sz) => {
            const isSelected = filters.size === sz;
            return (
              <button
                key={sz}
                onClick={() => handleSizeToggle(sz)}
                className={cn(
                  "rounded-md px-3 py-1.5 text-xs font-medium border transition-colors leading-none",
                  isSelected
                    ? "bg-brass text-white border-brass"
                    : "bg-bone text-ink border-steel/20 hover:border-steel/40"
                )}
              >
                {sz}
              </button>
            );
          })}
        </div>
      </div>

      <hr className="divider" />

      {/* Rating Filter */}
      <div className="space-y-2">
        <h4 className="text-xs font-mono font-bold tracking-wider text-steel uppercase">
          Minimum Rating
        </h4>
        <div className="flex flex-col space-y-1.5 pt-1">
          {[4.5, 4.0].map((rate) => {
            const isSelected = filters.rating === rate;
            return (
              <button
                key={rate}
                onClick={() => handleRatingToggle(rate)}
                className={cn(
                  "flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium border text-left transition-colors",
                  isSelected
                    ? "bg-brass text-white border-brass"
                    : "bg-bone text-ink border-steel/20 hover:border-steel/40"
                )}
              >
                <div className="flex items-center text-current">
                  <Star className={cn("h-3.5 w-3.5 fill-current", isSelected ? "text-white" : "text-brass")} />
                </div>
                <span>{rate.toFixed(1)} &amp; Above</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
