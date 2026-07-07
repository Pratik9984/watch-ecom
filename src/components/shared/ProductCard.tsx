"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useWishlistStore } from "@/store/wishlist-store";
import { Product } from "@/types";
import { formatMacroStrip, cn } from "@/lib/utils";
import PriceTag from "./PriceTag";
import RatingStars from "./RatingStars";
import { toast } from "sonner";

interface ProductCardProps {
  product: Product;
  className?: string;
}

export default function ProductCard({ product, className }: ProductCardProps) {
  const { toggleItem, isWishlisted } = useWishlistStore();
  const wishlisted = isWishlisted(product.id);

  // Get lowest price variant
  const cheapestVariant = product.variants.reduce((prev, curr) =>
    prev.price < curr.price ? prev : curr
  );

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleItem(product.id);
    if (!wishlisted) {
      toast.success(`${product.name} added to wishlist`);
    } else {
      toast.info(`${product.name} removed from wishlist`);
    }
  };

  // Generate placeholder color based on category
  const getPlaceholderBg = (category: string) => {
    const bgs: Record<string, string> = {
      "whey-protein": "bg-brass/5",
      "whey-isolate": "bg-sage/5",
      "mass-gainer": "bg-rust/5",
      "plant-protein": "bg-emerald-500/5",
      creatine: "bg-amber-500/5",
      "bcaa-eaa": "bg-sky-500/5",
      "pre-workout": "bg-purple-500/5",
      "multivitamins-wellness": "bg-teal-500/5",
      combos: "bg-rose-500/5",
      accessories: "bg-slate-500/5",
    };
    return bgs[category] || "bg-steel/5";
  };

  return (
    <Link
      href={`/product/${product.slug}`}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-lg border border-steel/15 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-brass/30 hover:shadow-sm",
        className
      )}
    >
      {/* Wishlist Button */}
      <button
        onClick={handleWishlistClick}
        className={cn(
          "absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/80 backdrop-blur-xs border border-steel/10 shadow-xs transition-colors hover:bg-white",
          wishlisted ? "text-rust hover:text-rust" : "text-steel hover:text-brass"
        )}
        aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
      >
        <Heart className={cn("h-4.5 w-4.5", wishlisted ? "fill-current stroke-[2]" : "stroke-[1.8]")} />
      </button>

      {/* Image / Placeholder Area */}
      <div className={cn("relative aspect-square w-full flex items-center justify-center overflow-hidden border-b border-steel/10", getPlaceholderBg(product.category))}>
        {product.images && product.images.length > 0 ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.images[0]}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          /* Placeholder styling */
          <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
            <span className="font-display text-4xl md:text-5xl font-bold text-steel/15 tracking-tight group-hover:scale-110 transition-transform duration-500 select-none">
              {product.name.charAt(0)}
            </span>
            <span className="mt-2 text-[9px] font-mono font-bold tracking-[0.2em] text-steel/30 uppercase select-none">
              {product.brand}
            </span>
          </div>
        )}

        {/* Dynamic Tags */}
        {product.tags.length > 0 && (
          <div className="absolute left-3 top-3 flex flex-col gap-1 z-10">
            {product.tags.map((tag) => (
              <span
                key={tag}
                className={cn(
                  "rounded-xs px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider",
                  tag === "bestseller" && "bg-brass text-white",
                  tag === "new" && "bg-ink text-bone",
                  tag === "deal" && "bg-rust text-white",
                  tag === "combo" && "bg-sage text-white"
                )}
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="flex flex-1 flex-col p-4">
        {/* Macro strip - Signature element */}
        <div className="macro-strip text-[9px] text-steel/75 mb-2 leading-none">
          {formatMacroStrip(product.nutrition)}
        </div>

        {/* Brand */}
        <span className="text-[10px] font-mono tracking-widest text-steel uppercase leading-none mb-1">
          {product.brand}
        </span>

        {/* Name */}
        <h3 className="text-sm font-medium text-ink line-clamp-1 leading-snug group-hover:text-steel transition-colors mb-2">
          {product.name}
        </h3>

        {/* Rating */}
        <RatingStars rating={product.rating} count={product.reviewCount} className="mb-3" />

        {/* Price & Cart CTA Section */}
        <div className="mt-auto pt-2 flex items-center justify-between border-t border-steel/5">
          <PriceTag price={cheapestVariant.price} mrp={cheapestVariant.mrp} size="sm" />
          <span className="text-[10px] font-mono font-medium text-steel group-hover:text-steel transition-colors">
            View details &rarr;
          </span>
        </div>
      </div>
    </Link>
  );
}
