"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Timer } from "lucide-react";
import { useProducts } from "@/contexts/ProductsContext";
import { SEED_PRODUCTS } from "@/data/products";
import { formatMacroStrip } from "@/lib/utils";
import PriceTag from "@/components/shared/PriceTag";

export default function DealCountdown() {
  const { products } = useProducts();
  
  // Let's feature the discounted Skeleton Automatic (w6)
  const product = products.find((p) => p.id === "w6") || products[0] || SEED_PRODUCTS.find((p) => p.id === "w6") || SEED_PRODUCTS[0];
  const cheapestVariant = product.variants[0];

  // Set deal ending time (14 hours from page load or static end of today)
  const [timeLeft, setTimeLeft] = useState({ hours: 14, minutes: 30, seconds: 0 });

  useEffect(() => {
    // Basic countdown ticking down seconds
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        } else {
          // Reset to 24 hours when it hits 0
          return { hours: 23, minutes: 59, seconds: 59 };
        }
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatTime = (num: number) => num.toString().padStart(2, "0");

  return (
    <section className="px-4 py-8 md:py-16 bg-white border-y border-steel/15">
      <div className="mx-auto max-w-7xl bg-bone-dark/20 rounded-xl border border-steel/15 p-4 md:p-12 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-center">
          {/* Left Column: Product visual */}
          <div className="lg:col-span-5 flex justify-center w-full">
            <div className="relative aspect-square w-full max-w-[280px] md:max-w-sm rounded-lg bg-white border border-steel/15 flex items-center justify-center overflow-hidden shadow-xs group">
              {product.images && product.images.length > 0 ? (
                <img
                  src={product.images[0]}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />
              ) : (
                <span className="font-display text-7xl md:text-9xl font-bold text-steel/10 group-hover:scale-105 transition-transform duration-500 select-none">
                  %
                </span>
              )}
              <span className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white/95 border border-steel/15 px-3 py-1 rounded text-[10px] font-mono font-bold tracking-[0.2em] text-rust uppercase shadow-xxs">
                DEAL OF THE DAY
              </span>
              {/* Discount Tag */}
              <span className="absolute top-4 left-4 bg-rust text-white px-3 py-1 rounded-sm text-xs font-bold tracking-wider uppercase shadow-sm z-10">
                Save 17%
              </span>
            </div>
          </div>

          {/* Right Column: Deal details and Timer */}
          <div className="lg:col-span-7 flex flex-col space-y-4 md:space-y-6 text-left">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rust/10 px-3.5 py-1 text-xs font-bold text-rust uppercase tracking-wider">
                <Timer className="h-3.5 w-3.5 animate-pulse" />
                Limited Offer
              </span>

              {/* Countdown numbers */}
              <div className="flex items-center gap-1 font-mono text-base font-bold text-ink">
                <span className="bg-ink text-bone px-2.5 py-1 rounded-md text-sm md:text-base">
                  {formatTime(timeLeft.hours)}
                </span>
                <span>:</span>
                <span className="bg-ink text-bone px-2.5 py-1 rounded-md text-sm md:text-base">
                  {formatTime(timeLeft.minutes)}
                </span>
                <span>:</span>
                <span className="bg-ink text-bone px-2.5 py-1 rounded-md text-sm md:text-base">
                  {formatTime(timeLeft.seconds)}
                </span>
              </div>
            </div>

            <div className="space-y-1 md:space-y-2">
              <span className="text-[10px] md:text-xs font-mono tracking-widest text-steel uppercase">
                {product.brand}
              </span>
              <h2 className="font-display text-xl md:text-4xl font-bold leading-tight text-ink">
                {product.name}
              </h2>
              <div className="font-mono text-[9px] md:text-xs text-steel/80 tracking-wider leading-relaxed pt-1 uppercase">
                {formatMacroStrip(product.nutrition)}
              </div>
            </div>

            <p className="hidden md:block text-xs md:text-sm text-steel leading-relaxed max-w-xl">
              {product.description}
            </p>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 pt-2">
              <PriceTag
                price={cheapestVariant.price}
                mrp={cheapestVariant.mrp}
                size="lg"
              />
              <Link
                href={`/product/${product.slug}`}
                className="inline-flex h-12 w-full sm:w-auto items-center justify-center rounded-lg bg-ink px-8 text-sm font-semibold text-white shadow-xs hover:bg-black transition-colors duration-200 cursor-pointer"
              >
                Claim Deal &rarr;
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
