"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Product, ProductVariant } from "@/types";
import { formatPrice, formatDiscount } from "@/lib/utils";
import ImageGallery from "./ImageGallery";
import VariantSelector from "./VariantSelector";
import NutritionTable from "./NutritionTable";
import PincodeChecker from "./PincodeChecker";
import PriceTag from "@/components/shared/PriceTag";
import RatingStars from "@/components/shared/RatingStars";
import ProductCard from "@/components/shared/ProductCard";
import ProductReviews from "./ProductReviews";
import { useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { Heart, ShoppingBag, CreditCard, ChevronRight, Plus, Minus, Star, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface ProductDetailProps {
  product: Product;
  relatedProducts: Product[];
}

export default function ProductDetail({ product, relatedProducts }: ProductDetailProps) {
  const router = useRouter();
  const addItemToCart = useCartStore((state) => state.addItem);
  const { toggleItem, isWishlisted } = useWishlistStore();

  const wishlisted = isWishlisted(product.id);

  // Initialize selected variant to first available
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant>(
    product.variants[0]
  );

  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<"info" | "nutrition" | "reviews">("info");

  const incrementQty = () => {
    if (quantity < selectedVariant.stock) {
      setQuantity((q) => q + 1);
    }
  };

  const decrementQty = () => {
    if (quantity > 1) {
      setQuantity((q) => q - 1);
    }
  };

  const handleAddToCart = () => {
    if (selectedVariant.stock <= 0) {
      toast.error("This variant is currently out of stock.");
      return;
    }
    addItemToCart({
      productId: product.id,
      sku: selectedVariant.sku,
      qty: quantity,
    });
    toast.success(`Added ${quantity}x ${product.name} (${selectedVariant.flavor}, ${selectedVariant.size}) to cart`);
  };

  const handleBuyNow = () => {
    if (selectedVariant.stock <= 0) {
      toast.error("This variant is currently out of stock.");
      return;
    }
    // Setup buy now express checkout: prepare cart with just this item
    const cartStore = useCartStore.getState();
    cartStore.clearCart();
    // We add the item and close the cart drawer so it doesn't overlap checkout
    addItemToCart({
      productId: product.id,
      sku: selectedVariant.sku,
      qty: quantity,
    });
    cartStore.closeCart();
    router.push("/checkout");
  };

  const handleWishlistToggle = () => {
    toggleItem(product.id);
    if (!wishlisted) {
      toast.success(`${product.name} added to wishlist`);
    } else {
      toast.info(`${product.name} removed from wishlist`);
    }
  };



  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 font-mono text-[10px] text-steel uppercase tracking-wider mb-6">
        <Link href="/" className="hover:text-brass transition-colors">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/shop" className="hover:text-brass transition-colors">Shop</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href={`/category/${product.category}`} className="hover:text-brass transition-colors">{product.category.replace("-", " ")}</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-ink font-semibold max-w-[120px] truncate">{product.name}</span>
      </nav>

      {/* Main product card grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
        {/* Left Column: Image Gallery */}
        <div className="lg:col-span-6">
          <ImageGallery
            images={product.images}
            productName={product.name}
            category={product.category}
          />
        </div>

        {/* Right Column: Actions and info */}
        <div className="lg:col-span-6 flex flex-col space-y-6 text-left">
          {/* Title & Brand */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-mono tracking-widest text-brass uppercase font-bold">
                {product.brand}
              </span>
              <button
                onClick={handleWishlistToggle}
                className={`p-2 rounded-full border border-steel/15 hover:bg-bone transition-colors ${
                  wishlisted ? "text-rust bg-red-50/50" : "text-steel"
                }`}
                aria-label="Toggle Wishlist"
              >
                <Heart className={`h-4.5 w-4.5 ${wishlisted ? "fill-current" : ""}`} />
              </button>
            </div>
            <h1 className="font-display text-3xl font-semibold leading-tight text-ink md:text-4xl">
              {product.name}
            </h1>
            <div className="flex items-center gap-3">
              <RatingStars rating={product.rating} count={product.reviewCount} />
              <span className="text-xs text-steel">|</span>
              <span className="text-xs text-sage font-bold tracking-wider uppercase">2 Year Warranty</span>
            </div>
          </div>

          <hr className="divider" />

          {/* Pricing Row */}
          <div>
            <PriceTag
              price={selectedVariant.price}
              mrp={selectedVariant.mrp}
              size="lg"
            />
            <p className="text-[10px] text-steel font-mono mt-1">Prices are inclusive of all taxes.</p>
          </div>

          {/* Variant Selectors */}
          <VariantSelector
            variants={product.variants}
            selectedVariant={selectedVariant}
            onVariantChange={(v) => {
              setSelectedVariant(v);
              setQuantity(1); // Reset qty on variant swap
            }}
          />

          {/* Quantity and Actions */}
          {selectedVariant.stock > 0 && (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
              {/* Stepper */}
              <div className="flex items-center border border-steel/20 rounded-md bg-bone h-12 w-full sm:w-32 justify-between px-3 select-none">
                <button
                  onClick={decrementQty}
                  disabled={quantity <= 1}
                  className="p-1 hover:text-brass text-steel disabled:opacity-30 disabled:hover:text-steel transition-colors"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="font-mono font-bold text-sm text-ink">{quantity}</span>
                <button
                  onClick={incrementQty}
                  disabled={quantity >= selectedVariant.stock}
                  className="p-1 hover:text-brass text-steel disabled:opacity-30 disabled:hover:text-steel transition-colors"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              {/* Add to Cart */}
              <button
                onClick={handleAddToCart}
                className="flex-1 flex h-12 items-center justify-center gap-2 rounded-lg bg-white border-2 border-ink text-sm font-bold text-ink hover:bg-secondary active:bg-bone transition-colors"
              >
                <ShoppingBag className="h-4 w-4" />
                Add to Cart
              </button>

              {/* Buy Now */}
              <button
                onClick={handleBuyNow}
                className="flex-1 flex h-12 items-center justify-center gap-2 rounded-lg bg-brass text-sm font-bold text-white hover:bg-brass-light active:bg-brass-dark shadow-xs transition-colors"
              >
                <CreditCard className="h-4 w-4" />
                Buy Now
              </button>
            </div>
          )}

          {/* Pincode Checker */}
          <PincodeChecker />
        </div>
      </div>

      {/* Tabs description section */}
      <div className="border-t border-steel/15 pt-10 mb-16 text-left">
        {/* Tab Buttons */}
        <div className="flex gap-6 border-b border-steel/10 pb-2.5 mb-6 overflow-x-auto">
          {[
            { id: "info", label: "Winding & Care" },
            { id: "nutrition", label: "Specifications" },
            { id: "reviews", label: `Reviews (${product.reviewCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`font-mono text-xs font-bold tracking-wider uppercase pb-2 transition-colors relative cursor-pointer ${
                activeTab === tab.id ? "text-ink" : "text-steel hover:text-ink"
              }`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-ink animate-in fade-in" />
              )}
            </button>
          ))}
        </div>

        {/* Tab Contents */}
        <div className="animate-in fade-in duration-200">
          {activeTab === "info" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl">
              <div>
                <h3 className="font-display text-lg font-bold text-ink mb-3">Product Description</h3>
                <p className="text-sm text-steel leading-relaxed">{product.description}</p>
              </div>
              {product.howToUse && (
                <div>
                  <h3 className="font-display text-lg font-bold text-ink mb-3">Winding & Care Instructions</h3>
                  <p className="text-sm text-steel leading-relaxed">{product.howToUse}</p>
                </div>
              )}
            </div>
          )}

          {activeTab === "nutrition" && (
            <div className="flex justify-start">
              <NutritionTable nutrition={product.nutrition} />
            </div>
          )}

          {activeTab === "reviews" && (
            <div className="pt-2">
              <ProductReviews productId={product.id} productName={product.name} />
            </div>
          )}
        </div>
      </div>

      {/* Related Products Rail */}
      {relatedProducts.length > 0 && (
        <div className="border-t border-steel/15 pt-12 text-left">
          <h2 className="font-display text-2xl font-semibold text-ink mb-8">Related Supplements</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}

      {/* Sticky Bottom Bar on Mobile viewports */}
      {selectedVariant.stock > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-steel/15 px-4 py-3 md:hidden flex items-center justify-between shadow-[0_-4px_12px_rgba(0,0,0,0.03)] animate-in slide-in-from-bottom duration-300">
          <div className="flex flex-col text-left">
            <span className="text-[9px] font-mono text-steel tracking-wide leading-none mb-1 uppercase">Case: {selectedVariant.size}</span>
            <span className="font-mono text-base font-bold text-ink leading-none">{formatPrice(selectedVariant.price)}</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleAddToCart}
              className="bg-white border border-ink text-ink font-bold text-xs h-10 px-4 rounded-md transition-colors flex items-center gap-1"
            >
              <ShoppingBag className="h-3.5 w-3.5" /> Cart
            </button>
            <button
              onClick={handleBuyNow}
              className="bg-brass text-white font-bold text-xs h-10 px-5 rounded-md transition-colors shadow-xs"
            >
              Buy Now
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
