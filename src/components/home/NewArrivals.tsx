"use client";

import { useProducts } from "@/contexts/ProductsContext";
import ProductCard from "@/components/shared/ProductCard";

export default function NewArrivals() {
  const { products } = useProducts();
  const newArrivals = products.filter((p) => p.tags.includes("new"));

  return (
    <section className="px-4 py-16 md:py-24 bg-bone border-b border-steel/15">
      <div className="mx-auto max-w-7xl">
        <div className="text-center md:text-left max-w-xl mb-12 select-none">
          <span className="text-[10px] font-mono tracking-widest text-steel uppercase font-bold bg-white px-2.5 py-1 rounded-sm border border-steel/10">
            Innovation
          </span>
          <h2 className="font-display text-3xl font-semibold text-ink md:text-4xl mt-3">
            New Arrivals
          </h2>
          <p className="mt-2 text-sm text-steel leading-relaxed">
            The latest additions to our mechanical and quartz lineup, hand-inspected for absolute craftsmanship.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
