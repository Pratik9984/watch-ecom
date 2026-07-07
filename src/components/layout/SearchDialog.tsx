"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Search, X, Loader2, ArrowRight, CornerDownLeft } from "lucide-react";
import { useProducts } from "@/contexts/ProductsContext";
import { Product } from "@/types";
import { AnimatePresence, motion } from "motion/react";

interface SearchDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SearchDialog({ isOpen, onClose }: SearchDialogProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { products } = useProducts();
  const [queryText, setQueryText] = useState("");
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const lastPathname = useRef(pathname);

  // Close search overlay on route change (navigation)
  useEffect(() => {
    if (lastPathname.current !== pathname) {
      onClose();
      lastPathname.current = pathname;
    }
  }, [pathname, onClose]);

  // Autofocus input when dialog opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  // Handle escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // Perform client-side recommendation filtering
  useEffect(() => {
    if (!queryText.trim()) {
      setSuggestions([]);
      return;
    }

    const tokens = queryText.toLowerCase().split(/\s+/).filter(Boolean);
    const matches = products.filter((product) => {
      const name = product.name.toLowerCase();
      const brand = product.brand.toLowerCase();
      const category = product.category.toLowerCase();
      
      return tokens.every(
        (token) =>
          name.includes(token) ||
          brand.includes(token) ||
          category.includes(token)
      );
    });

    setSuggestions(matches.slice(0, 5));
  }, [queryText, products]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!queryText.trim()) return;

    onClose();
    router.push(`/search?q=${encodeURIComponent(queryText.trim())}`);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs"
          />

          {/* Search Dialog Box */}
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-x-0 top-16 sm:top-24 z-55 mx-auto w-full max-w-2xl px-4"
          >
            <div className="w-full bg-white border border-steel/15 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
              {/* Input Form */}
              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-3 px-5 py-4 border-b border-steel/10"
              >
                <Search className="h-5 w-5 text-steel shrink-0" />
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Search for classic, automatic, chronograph..."
                  value={queryText}
                  onChange={(e) => setQueryText(e.target.value)}
                  className="flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-steel/50"
                />
                {queryText && (
                  <button
                    type="button"
                    onClick={() => setQueryText("")}
                    className="p-1 rounded-full hover:bg-secondary text-steel cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="submit"
                  className="hidden sm:flex items-center gap-1.5 border border-steel/20 hover:border-ink hover:bg-secondary rounded px-2.5 py-1 text-[10px] font-bold text-steel hover:text-ink cursor-pointer transition-colors"
                >
                  <CornerDownLeft className="h-3 w-3" /> Enter
                </button>
              </form>

              {/* Suggestions Panel */}
              <div className="flex-1 overflow-y-auto px-5 py-4">
                {queryText.trim() === "" ? (
                  /* Popular Searches / Welcome prompt */
                  <div>
                    <h3 className="text-[10px] font-mono font-bold uppercase tracking-widest text-steel mb-3">
                      Popular Searches
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {["Classic", "Automatic", "Chronograph", "Diver", "Minimalist", "Steel Link"].map(
                        (term) => (
                          <button
                            key={term}
                            onClick={() => {
                              setQueryText(term);
                              inputRef.current?.focus();
                            }}
                            className="px-3.5 py-1.5 rounded-full border border-steel/15 bg-white hover:border-ink text-xs font-semibold text-steel hover:text-ink cursor-pointer transition-colors"
                          >
                            {term}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                ) : suggestions.length === 0 ? (
                  /* No Suggestions */
                  <div className="py-8 text-center text-sm text-steel">
                    No instant suggestions for &ldquo;{queryText}&rdquo;. Press Enter to search the catalog.
                  </div>
                ) : (
                  /* Suggestions List */
                  <div className="space-y-4">
                    <h3 className="text-[10px] font-mono font-bold uppercase tracking-widest text-steel">
                      Suggested Products
                    </h3>
                    <div className="space-y-2">
                      {suggestions.map((prod) => (
                        <Link
                          key={prod.id}
                          href={`/product/${prod.slug}`}
                          onClick={onClose}
                          className="flex items-center gap-3 p-2 rounded-lg border border-transparent hover:border-steel/10 hover:bg-secondary/40 transition-colors group"
                        >
                          <div className="h-10 w-10 shrink-0 rounded border border-steel/10 bg-secondary/10 flex items-center justify-center overflow-hidden">
                            {prod.images && prod.images.length > 0 ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={prod.images[0]}
                                alt={prod.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <span className="font-display text-xs font-bold text-steel/20">
                                {prod.name.charAt(0)}
                              </span>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-mono font-bold text-steel uppercase leading-none">
                              {prod.brand}
                            </p>
                            <p className="text-sm font-bold text-ink leading-snug truncate mt-0.5">
                              {prod.name}
                            </p>
                          </div>
                          <ArrowRight className="h-4 w-4 text-steel/30 group-hover:text-ink group-hover:translate-x-0.5 transition-all" />
                        </Link>
                      ))}
                    </div>

                    <button
                      onClick={handleSubmit}
                      className="w-full text-center text-xs font-bold text-ink underline hover:text-black py-2 cursor-pointer"
                    >
                      Search all matching products
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
