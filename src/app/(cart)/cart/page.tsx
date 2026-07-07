"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/store/cart-store";
import { useProducts } from "@/contexts/ProductsContext";
import { formatPrice } from "@/lib/utils";
import { ShoppingBag, Trash2, Minus, Plus, ChevronRight, Loader2, ArrowRight } from "lucide-react";
import { toast } from "sonner";

export default function CartPage() {
  const router = useRouter();
  const { items, removeItem, updateQty, clearCart } = useCartStore();
  const { products } = useProducts();
  const [hasMounted, setHasMounted] = useState(false);

  // Hydration guard
  useEffect(() => {
    setHasMounted(true);
  }, []);

  if (!hasMounted) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[60vh] bg-white">
        <Loader2 className="h-8 w-8 animate-spin text-steel" />
      </div>
    );
  }

  // Resolve item details
  const cartDetails = items
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      const variant = product?.variants.find((v) => v.sku === item.sku);
      return {
        ...item,
        product,
        variant,
      };
    })
    .filter((item) => item.product && item.variant);

  if (cartDetails.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center bg-white px-4 py-24 min-h-[65vh]">
        <ShoppingBag className="h-14 w-14 text-steel/20 mb-4 stroke-[1.5]" />
        <h1 className="font-display text-2xl font-bold text-ink">Your collection is empty</h1>
        <p className="text-xs text-steel mt-2 max-w-xs leading-relaxed">
          Select your luxury automatic or dress quartz timepieces to start your collection.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-ink hover:bg-black text-white px-6 py-3 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
        >
          Explore Dials <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  const subtotal = cartDetails.reduce(
    (sum, item) => sum + (item.variant?.price || 0) * item.qty,
    0
  );

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="mb-10 text-left">
          <span className="text-[9px] font-mono tracking-widest text-steel uppercase font-bold bg-bone px-2.5 py-1 rounded-sm border border-steel/10">
            Shopping Cart
          </span>
          <h1 className="font-display text-3xl font-semibold text-ink md:text-4xl mt-3 tracking-tight">
            Selected Timepieces
          </h1>
          <p className="mt-1.5 text-xs text-steel">
            Review your horology selection before proceeding to checkout.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Cart Items List */}
          <div className="lg:col-span-8 space-y-4">
            <div className="divide-y divide-steel/10 border border-steel/15 rounded-xl bg-white overflow-hidden shadow-xxs">
              {cartDetails.map((item) => (
                <div key={item.sku} className="p-4 md:p-6 flex gap-4 md:gap-6 items-start text-left">
                  {/* Thumbnail Cover image */}
                  <div className="h-20 w-20 md:h-24 md:w-24 shrink-0 rounded-lg overflow-hidden border border-steel/15 bg-bone/30">
                    <img
                      src={item.product?.images[0]}
                      alt={item.product?.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Details block */}
                  <div className="flex-1 flex flex-col justify-between self-stretch">
                    <div className="space-y-1">
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <span className="font-mono text-[9px] tracking-widest text-steel uppercase leading-none">
                            {item.product?.brand}
                          </span>
                          <h3 className="text-sm font-bold text-ink leading-tight mt-0.5">
                            {item.product?.name}
                          </h3>
                        </div>
                        <button
                          onClick={() => {
                            removeItem(item.sku);
                            toast.success("Timepiece removed from cart.");
                          }}
                          className="text-steel hover:text-rust p-1 transition-colors cursor-pointer"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-4.5 w-4.5 stroke-[1.8]" />
                        </button>
                      </div>
                      
                      <p className="text-[10px] text-steel font-mono leading-none">
                        Dial: {item.variant?.flavor} &middot; Case: {item.variant?.size}
                      </p>
                    </div>

                    <div className="flex justify-between items-center mt-3 pt-3 border-t border-steel/5">
                      {/* Quantity Selector */}
                      <div className="flex items-center border border-steel/20 rounded-md bg-bone">
                        <button
                          onClick={() => updateQty(item.sku, item.qty - 1)}
                          className="p-1 px-2.5 text-steel hover:text-ink transition-colors cursor-pointer text-xs"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="font-mono font-bold text-xs text-ink px-1 select-none">
                          {item.qty}
                        </span>
                        <button
                          onClick={() => updateQty(item.sku, item.qty + 1)}
                          className="p-1 px-2.5 text-steel hover:text-ink transition-colors cursor-pointer text-xs"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {/* Total Price */}
                      <span className="font-mono text-sm font-bold text-ink">
                        {formatPrice((item.variant?.price || 0) * item.qty)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Clear Cart Button */}
            <div className="flex justify-between">
              <Link
                href="/shop"
                className="text-xs font-mono font-bold uppercase tracking-wider text-steel hover:text-ink transition-colors"
              >
                &larr; Continue Shopping
              </Link>
              <button
                onClick={() => {
                  if (confirm("Clear your entire cart selection?")) {
                    clearCart();
                    toast.success("Cart cleared.");
                  }
                }}
                className="text-xs font-mono font-bold uppercase tracking-wider text-rust/80 hover:text-rust transition-colors cursor-pointer"
              >
                Clear Selections
              </button>
            </div>
          </div>

          {/* Right Column: Order Summary Card */}
          <div className="lg:col-span-4 bg-white border border-steel/15 rounded-xl p-5 md:p-6 shadow-xxs text-left space-y-6 lg:sticky lg:top-24">
            <h2 className="text-sm font-mono font-bold tracking-widest text-steel uppercase border-b border-steel/10 pb-3">
              Order Summary
            </h2>
            
            <div className="space-y-4 text-xs font-mono text-steel">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="text-ink font-semibold">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between border-t border-steel/5 pt-3">
                <span>Delivery Shipping</span>
                <span className="text-sage font-bold uppercase">FREE</span>
              </div>
              <p className="text-[10px] text-steel/70 leading-relaxed font-sans">
                Insured priority courier delivery. Movement warranty included.
              </p>
              
              <div className="flex justify-between border-t border-steel/15 pt-4 text-sm font-bold text-ink">
                <span>Total Est.</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
            </div>

            <div className="pt-2">
              <Link
                href="/checkout"
                className="w-full flex h-11 items-center justify-center gap-2 rounded-lg bg-ink hover:bg-black text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-xs"
              >
                Proceed to Checkout <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
