import React from "react";
import Link from "next/link";
import { getProducts } from "@/lib/firebase/products";
import { Product } from "@/types";
import ProductCard from "@/components/shared/ProductCard";
import { Search, ArrowRight } from "lucide-react";
import { serializeProducts } from "@/lib/utils";

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q = "" } = await searchParams;
  const decodedQuery = decodeURIComponent(q).trim();

  const products = await getProducts();

  // Perform search matching
  let results: Product[] = [];
  if (decodedQuery) {
    const tokens = decodedQuery.toLowerCase().split(/\s+/).filter(Boolean);
    results = products.filter((product) => {
      const name = product.name.toLowerCase();
      const brand = product.brand.toLowerCase();
      const category = product.category.toLowerCase();
      const desc = product.description.toLowerCase();
      const tags = product.tags.join(" ").toLowerCase();

      return tokens.every(
        (token) =>
          name.includes(token) ||
          brand.includes(token) ||
          category.includes(token) ||
          desc.includes(token) ||
          tags.includes(token)
      );
    });
  }

  // Serialize before passing to client components (like ProductCard, which is "use client")
  const serializedResults = serializeProducts(results);

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="border-b border-steel/10 pb-6 mb-8">
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink md:text-3xl">
            Search Results
          </h1>
          <p className="mt-1 text-sm text-steel">
            {decodedQuery ? (
              <span>
                Found {results.length} {results.length === 1 ? "result" : "results"} for &ldquo;
                <strong className="text-ink">{decodedQuery}</strong>&rdquo;
              </span>
            ) : (
              "Please enter a search query."
            )}
          </p>
        </div>

        {/* Results Content */}
        {!decodedQuery || results.length === 0 ? (
          <div className="flex flex-col items-center justify-center border border-dashed border-steel/20 rounded-lg py-16 px-4 text-center">
            <Search className="h-10 w-10 text-steel/30 mb-3" />
            <h3 className="text-sm font-bold text-ink">
              {decodedQuery ? "No matches found" : "Start typing to search"}
            </h3>
            <p className="text-xs text-steel mt-1 max-w-xs">
              {decodedQuery
                ? "Try checking your spelling, using more general search terms, or try one of the popular categories below."
                : "Enter key terms to explore our luxury timepieces collections."}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 mt-6">
              {["Classic", "Chronograph", "Automatic", "Minimalist", "Diver"].map((term) => (
                <Link
                  key={term}
                  href={`/search?q=${term}`}
                  className="px-3.5 py-1.5 rounded-full border border-steel/15 hover:border-ink bg-white text-xs font-semibold text-steel hover:text-ink transition-colors"
                >
                  Search &ldquo;{term}&rdquo;
                </Link>
              ))}
            </div>
          </div>
        ) : (
          /* Products Grid */
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {serializedResults.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export const revalidate = 3600; // Cache search fallback for 1 hour
