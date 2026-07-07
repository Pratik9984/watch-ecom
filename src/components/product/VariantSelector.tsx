"use client";

import { useMemo } from "react";
import { ProductVariant } from "@/types";
import { cn } from "@/lib/utils";

interface VariantSelectorProps {
  variants: ProductVariant[];
  selectedVariant: ProductVariant;
  onVariantChange: (variant: ProductVariant) => void;
}

export default function VariantSelector({
  variants,
  selectedVariant,
  onVariantChange,
}: VariantSelectorProps) {
  // Extract unique flavors and sizes
  const uniqueFlavors = useMemo(() => {
    return Array.from(new Set(variants.map((v) => v.flavor)));
  }, [variants]);

  const uniqueSizes = useMemo(() => {
    return Array.from(new Set(variants.map((v) => v.size)));
  }, [variants]);

  // Handle flavor change
  const handleFlavorSelect = (flavor: string) => {
    // Try to find a variant with the new flavor and the currently selected size
    let target = variants.find((v) => v.flavor === flavor && v.size === selectedVariant.size);
    // If not found, fall back to any variant with the new flavor
    if (!target) {
      target = variants.find((v) => v.flavor === flavor);
    }
    if (target) {
      onVariantChange(target);
    }
  };

  // Handle size change
  const handleSizeSelect = (size: string) => {
    // Try to find a variant with the currently selected flavor and the new size
    let target = variants.find((v) => v.flavor === selectedVariant.flavor && v.size === size);
    // If not found, fall back to any variant with the new size
    if (!target) {
      target = variants.find((v) => v.size === size);
    }
    if (target) {
      onVariantChange(target);
    }
  };

  // Check if a size is out of stock for the currently selected flavor
  const isSizeOutOfStock = (size: string) => {
    const match = variants.find((v) => v.flavor === selectedVariant.flavor && v.size === size);
    return match ? match.stock <= 0 : true; // Disabled if combination doesn't exist
  };

  // Check if a flavor is out of stock for the currently selected size
  const isFlavorOutOfStock = (flavor: string) => {
    const match = variants.find((v) => v.flavor === flavor && v.size === selectedVariant.size);
    return match ? match.stock <= 0 : true;
  };

  return (
    <div className="space-y-5">
      {/* Flavors Select */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-mono font-bold tracking-wider text-steel uppercase">
            Dial / Strap
          </span>
          <span className="text-ink font-medium font-mono">{selectedVariant.flavor}</span>
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          {uniqueFlavors.map((fl) => {
            const isSelected = selectedVariant.flavor === fl;
            const outOfStock = isFlavorOutOfStock(fl);

            return (
              <button
                key={fl}
                onClick={() => handleFlavorSelect(fl)}
                className={cn(
                  "rounded-md border px-4 py-2 text-xs font-semibold tracking-wide transition-all",
                  isSelected
                    ? "bg-ink text-bone border-ink shadow-xs"
                    : "bg-white text-ink border-steel/20 hover:border-steel/40",
                  outOfStock && !isSelected && "opacity-50 line-through"
                )}
              >
                {fl}
                {outOfStock && <span className="text-[9px] font-normal pl-1.5 opacity-70">(Out of Stock)</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sizes Select */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-mono font-bold tracking-wider text-steel uppercase">
            Case Diameter
          </span>
          <span className="text-ink font-medium font-mono">{selectedVariant.size}</span>
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          {uniqueSizes.map((sz) => {
            const isSelected = selectedVariant.size === sz;
            const outOfStock = isSizeOutOfStock(sz);

            return (
              <button
                key={sz}
                onClick={() => handleSizeSelect(sz)}
                className={cn(
                  "rounded-md border px-4 py-2 text-xs font-semibold tracking-wide transition-all",
                  isSelected
                    ? "bg-ink text-bone border-ink shadow-xs"
                    : "bg-white text-ink border-steel/20 hover:border-steel/40",
                  outOfStock && !isSelected && "opacity-50 line-through"
                )}
              >
                {sz}
                {outOfStock && <span className="text-[9px] font-normal pl-1.5 opacity-70">(Out)</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* SKU & Stock Availability Indicator */}
      <div className="flex items-center justify-between border-t border-b border-steel/10 py-3 font-mono text-[11px] text-steel">
        <span>SKU: {selectedVariant.sku}</span>
        <span>
          {selectedVariant.stock > 0 ? (
            <span className="text-sage font-bold uppercase tracking-wider">
              In Stock ({selectedVariant.stock})
            </span>
          ) : (
            <span className="text-rust font-bold uppercase tracking-wider">
              Out of Stock
            </span>
          )}
        </span>
      </div>
    </div>
  );
}
