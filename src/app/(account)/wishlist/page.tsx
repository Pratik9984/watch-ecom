"use client";

import React from "react";
import Link from "next/link";
import { useWishlistStore } from "@/store/wishlist-store";
import { useCartStore } from "@/store/cart-store";
import { useProducts } from "@/contexts/ProductsContext";
import { SEED_PRODUCTS } from "@/data/products";
import { Trash2, ShoppingBag, Heart, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import PriceTag from "@/components/shared/PriceTag";
import RatingStars from "@/components/shared/RatingStars";

export default function WishlistPage() {
  const { productIds: wishlistIds = [], removeItem } = useWishlistStore();
  const addItemToCart = useCartStore((state) => state.addItem);
  const { products } = useProducts();

  // Resolve wishlist items to product objects
  const wishlistedProducts = products.filter((product) =>
    wishlistIds.includes(product.id)
  );

  const handleMoveToCart = (productId: string) => {
    const product = products.find((p) => p.id === productId) || SEED_PRODUCTS.find((p) => p.id === productId);
    if (!product) return;

    const firstVariant = product.variants[0];
    if (!firstVariant || firstVariant.stock <= 0) {
      toast.error("This product is currently out of stock.");
      return;
    }

    // Add to cart
    addItemToCart({
      productId: product.id,
      sku: firstVariant.sku,
      qty: 1,
    });

    // Remove from wishlist
    removeItem(productId);
    toast.success(`Moved ${product.name} to your cart`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink md:text-3xl">
          My Wishlist
        </h1>
        <p className="mt-1 text-sm text-steel">
          Items you've saved to buy later. Move them to your cart when you are ready.
        </p>
      </div>

      {wishlistedProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center border border-dashed border-steel/20 rounded-lg py-16 px-4 text-center">
          <Heart className="h-10 w-10 text-steel/30 mb-3" />
          <h3 className="text-sm font-bold text-ink">Your wishlist is empty</h3>
          <p className="text-xs text-steel mt-1 max-w-xs">
            Tap the heart icon on any product page or catalog card to save items here.
          </p>
          <Link
            href="/shop"
            className="mt-4 flex items-center gap-1.5 text-xs font-bold text-ink underline hover:text-black cursor-pointer"
          >
            Explore our catalog <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      ) : (
        /* Wishlist Grid */
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {wishlistedProducts.map((product) => {
            const defaultVariant = product.variants[0];
            return (
              <div
                key={product.id}
                className="group relative flex flex-col justify-between overflow-hidden rounded-lg border border-steel/15 bg-white transition-all hover:-translate-y-0.5 hover:border-steel/30"
              >
                {/* Remove from wishlist button */}
                <button
                  onClick={() => {
                    removeItem(product.id);
                    toast.info(`Removed ${product.name} from wishlist`);
                  }}
                  className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/80 border border-steel/10 shadow-xs hover:bg-white text-steel hover:text-rust transition-colors cursor-pointer"
                  aria-label="Remove from wishlist"
                >
                  <Trash2 className="h-4 w-4" />
                </button>

                {/* Product Info Link */}
                <Link href={`/product/${product.slug}`} className="block">
                  <div className="relative aspect-square w-full flex items-center justify-center overflow-hidden bg-secondary/10 border-b border-steel/10">
                    {product.images && product.images.length > 0 ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <span className="font-display text-4xl font-bold text-steel/15">
                        {product.name.charAt(0)}
                      </span>
                    )}
                  </div>

                  <div className="p-4 space-y-1">
                    <p className="text-[10px] font-mono font-bold tracking-wider text-steel uppercase">
                      {product.brand}
                    </p>
                    <h3 className="text-sm font-bold text-ink leading-tight truncate">
                      {product.name}
                    </h3>
                    <div className="flex items-center gap-2 pt-1">
                      <RatingStars rating={product.rating} showText={false} />
                      <span className="text-[10px] text-steel">({product.reviewCount})</span>
                    </div>
                    <div className="pt-2">
                      <PriceTag
                        price={defaultVariant?.price || 0}
                        mrp={defaultVariant?.mrp}
                        size="sm"
                      />
                    </div>
                  </div>
                </Link>

                {/* Move to Cart CTA */}
                <div className="p-4 pt-0">
                  <button
                    onClick={() => handleMoveToCart(product.id)}
                    className="w-full flex items-center justify-center gap-2 rounded-md bg-ink hover:bg-black text-white py-2 text-xs font-semibold tracking-wide cursor-pointer transition-colors"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" /> Move to Cart
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
