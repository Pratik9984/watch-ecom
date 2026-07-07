"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

interface ImageGalleryProps {
  images: string[];
  productName: string;
  category: string;
}

export default function ImageGallery({ images, productName, category }: ImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  // If no images exist, render styled placeholders
  const displayImages = images.length > 0 ? images : [""];

  const getPlaceholderBg = (cat: string) => {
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
    return bgs[cat] || "bg-steel/5";
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Active Image Display */}
      <div className={cn("relative aspect-square w-full rounded-lg border border-steel/15 flex items-center justify-center overflow-hidden shadow-xs", getPlaceholderBg(category))}>
        {images.length > 0 ? (
          // In Phase 2, if images are loaded from Firestore, show them:
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={displayImages[activeIndex]}
            alt={`${productName} - Display ${activeIndex + 1}`}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center select-none p-6 text-center">
            <span className="font-display text-[150px] font-bold text-steel/10 leading-none">
              {productName.charAt(0)}
            </span>
            <span className="text-[10px] font-mono font-bold tracking-[0.25em] text-steel/30 uppercase mt-4">
              Chronos Product Range
            </span>
          </div>
        )}
      </div>

      {/* Thumbnails list (only show if multiple images exist) */}
      {images.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setActiveIndex(idx)}
              className={cn(
                "h-16 w-16 flex-none rounded-md border overflow-hidden focus:outline-none transition-all duration-200",
                activeIndex === idx ? "border-brass ring-1 ring-brass" : "border-steel/20 hover:border-steel/40"
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img} alt="Thumbnail" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
