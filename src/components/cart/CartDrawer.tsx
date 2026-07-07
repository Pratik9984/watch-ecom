"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/store/cart-store";
import { useProducts } from "@/contexts/ProductsContext";
import { formatPrice } from "@/lib/utils";
import { X, Plus, Minus, Trash2, ShoppingBag, Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

export default function CartDrawer() {
  const { items, isOpen, closeCart, updateQty, removeItem } = useCartStore();
  const { products } = useProducts();
  const router = useRouter();

  // Prevent background scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  // Resolve cart item details from live products
  const cartDetails = items.map((item) => {
    const product = products.find((p) => p.id === item.productId);
    const variant = product?.variants.find((v) => v.sku === item.sku);
    return {
      ...item,
      product,
      variant,
    };
  }).filter((item) => item.product && item.variant);

  const subtotal = cartDetails.reduce(
    (sum, item) => sum + (item.variant?.price || 0) * item.qty,
    0
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 220 }}
            className="fixed right-0 top-0 bottom-0 z-50 flex h-full w-full max-w-md flex-col bg-white border-l border-steel/15 text-ink shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-steel/10 px-5 py-4">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-ink" />
                <h2 className="font-display text-lg font-bold text-ink">
                  Shopping Cart ({items.reduce((acc, curr) => acc + curr.qty, 0)})
                </h2>
              </div>
              <button
                onClick={closeCart}
                className="rounded-full p-1.5 hover:bg-secondary text-steel hover:text-ink transition-colors cursor-pointer"
                aria-label="Close cart"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto px-5 py-4 divide-y divide-steel/5">
              {cartDetails.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-12">
                  <ShoppingBag className="h-12 w-12 text-steel/20 mb-4" />
                  <p className="text-sm font-bold text-ink">Your cart is empty</p>
                  <p className="text-xs text-steel mt-1 max-w-[200px] leading-relaxed">
                    Select premium, pure supplements from our shop to achieve your goals.
                  </p>
                  <button
                    onClick={closeCart}
                    className="mt-6 rounded-md bg-ink hover:bg-black text-white px-5 py-2.5 text-xs font-semibold tracking-wide cursor-pointer transition-colors"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                cartDetails.map((item) => {
                  const product = item.product!;
                  const variant = item.variant!;

                  return (
                    <div key={item.sku} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                      {/* Product Thumbnail */}
                      <div className="h-20 w-20 shrink-0 overflow-hidden rounded border border-steel/10 bg-secondary/20 relative">
                        {product.images && product.images.length > 0 ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={product.images[0]}
                            alt={product.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center font-display text-2xl font-bold text-steel/15">
                            {product.name.charAt(0)}
                          </div>
                        )}
                      </div>

                      {/* Item Details */}
                      <div className="flex-1 flex flex-col justify-between min-w-0">
                        <div>
                          <div className="flex justify-between items-start gap-2">
                            <h3 className="text-sm font-bold text-ink leading-tight truncate">
                              <Link
                                href={`/product/${product.slug}`}
                                onClick={closeCart}
                                className="hover:underline"
                              >
                                {product.name}
                              </Link>
                            </h3>
                            <p className="text-sm font-bold text-ink shrink-0">
                              {formatPrice(variant.price * item.qty)}
                            </p>
                          </div>
                          <p className="text-[10px] text-steel mt-0.5 capitalize">
                            Brand: {product.brand}
                          </p>
                          <p className="text-xs text-steel/80 mt-1 font-semibold flex items-center gap-1.5">
                            <span>Flavor: {variant.flavor}</span>
                            <span className="h-1 w-1 rounded-full bg-steel/20" />
                            <span>Size: {variant.size}</span>
                          </p>
                        </div>

                        <div className="flex justify-between items-center mt-3 pt-1">
                          {/* Quantity Selector */}
                          <div className="flex items-center border border-steel/20 rounded bg-white">
                            <button
                              onClick={() => updateQty(item.sku, item.qty - 1)}
                              className="p-1 hover:bg-secondary text-steel hover:text-ink cursor-pointer disabled:opacity-30"
                              aria-label="Decrease quantity"
                              disabled={item.qty <= 1}
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="px-3 text-xs font-bold font-mono text-ink select-none">
                              {item.qty}
                            </span>
                            <button
                              onClick={() => updateQty(item.sku, item.qty + 1)}
                              className="p-1 hover:bg-secondary text-steel hover:text-ink cursor-pointer disabled:opacity-30"
                              aria-label="Increase quantity"
                              disabled={item.qty >= variant.stock}
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          {/* Delete Action */}
                          <button
                            onClick={() => {
                              removeItem(item.sku);
                            }}
                            className="p-1.5 text-steel hover:text-rust transition-colors cursor-pointer rounded"
                            aria-label="Remove item"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer Summary & Checkout */}
            {cartDetails.length > 0 && (
              <div className="border-t border-steel/10 bg-secondary/20 p-5 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-semibold text-steel">Subtotal:</span>
                  <span className="text-lg font-bold text-ink">{formatPrice(subtotal)}</span>
                </div>
                <p className="text-[10px] text-steel">
                  Shipping and taxes calculated at checkout. Free shipping on orders above ₹999.
                </p>
                <button
                  onClick={() => {
                    closeCart();
                    router.push("/checkout");
                  }}
                  className="w-full flex items-center justify-center rounded-md bg-ink hover:bg-black text-white py-3 text-sm font-semibold tracking-wide cursor-pointer transition-colors"
                >
                  Checkout
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
