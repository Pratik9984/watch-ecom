"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useProducts } from "@/contexts/ProductsContext";
import ProductCard from "@/components/shared/ProductCard";

export default function BestsellerRail() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const { products } = useProducts();

  const bestsellers = products.filter((p) => p.tags.includes("bestseller"));

  const scroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const scrollAmount = 300;
      scrollContainerRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  return (
    <section className="px-4 py-16 md:py-24 bg-bone overflow-hidden">
      <div className="mx-auto max-w-7xl relative">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="text-left max-w-xl select-none">
            <span className="text-[10px] font-mono tracking-widest text-steel uppercase font-bold bg-white px-2.5 py-1 rounded-sm border border-steel/10">
              Curated
            </span>
            <h2 className="font-display text-3xl font-semibold text-ink md:text-4xl mt-3">
              Our Bestsellers
            </h2>
            <p className="mt-2 text-sm text-steel leading-relaxed">
              Highly rated watch calibers trusted by timepiece enthusiasts across India.
            </p>
          </div>

          {/* Nav arrows on desktop */}
          <div className="hidden md:flex gap-2">
            <button
              onClick={() => scroll("left")}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white hover:bg-secondary border border-steel/15 text-ink transition-colors cursor-pointer"
              aria-label="Scroll left"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => scroll("right")}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white hover:bg-secondary border border-steel/15 text-ink transition-colors cursor-pointer"
              aria-label="Scroll right"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Container */}
        <div
          ref={scrollContainerRef}
          className="flex gap-4 overflow-x-auto pb-4 scrollbar-none snap-x snap-mandatory scroll-smooth -mx-4 px-4 md:mx-0 md:px-0 select-none"
          style={{ scrollbarWidth: "none" }}
        >
          {bestsellers.map((product) => (
            <div
              key={product.id}
              className="min-w-[260px] sm:min-w-[280px] md:min-w-[290px] max-w-[300px] flex-none snap-start"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
