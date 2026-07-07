"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { HERO_SLIDES } from "@/data/hero-slides";
import { cn } from "@/lib/utils";

export default function HeroCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  }, []);

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  useEffect(() => {
    const timer = setInterval(nextSlide, 6000);
    return () => clearInterval(timer);
  }, [nextSlide]);

  return (
    <section className="relative w-full overflow-hidden bg-bone-dark/50 border-b border-steel/15 min-h-[500px] md:min-h-[600px] flex items-center">
      <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 items-center">
          
          {/* Right Side: Product Image (shown first on mobile via order-first) */}
          <div className="order-first md:order-last flex justify-center items-center w-full aspect-video md:aspect-square rounded-lg overflow-hidden border border-steel/15 shadow-sm bg-white select-none relative group">
            <img
              src={HERO_SLIDES[currentSlide].image}
              alt={HERO_SLIDES[currentSlide].highlightedText}
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-black/15 via-transparent to-transparent pointer-events-none" />
          </div>

          {/* Left Side: Copy and CTA */}
          <div className="flex flex-col justify-center space-y-4 md:space-y-6 text-left max-w-xl animate-in fade-in slide-in-from-left-4 duration-500">
            {/* Signature macro strip */}
            <div className="macro-strip text-[10px] md:text-xs text-steel/80">
              {HERO_SLIDES[currentSlide].macroStrip}
            </div>

            {/* Heading */}
            <h1 className="font-display text-2xl sm:text-4xl lg:text-7xl font-bold leading-tight tracking-tight text-ink">
              {HERO_SLIDES[currentSlide].title}
              <br />
              <span className="text-ink underline decoration-steel/30">{HERO_SLIDES[currentSlide].highlightedText}</span>
            </h1>

            {/* Description */}
            <p className="text-xs sm:text-lg text-steel leading-relaxed">
              {HERO_SLIDES[currentSlide].description}
            </p>

            {/* CTA Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <Link
                href={HERO_SLIDES[currentSlide].ctaLink}
                className="inline-flex h-11 md:h-12 items-center justify-center rounded-lg bg-ink px-8 text-xs md:text-sm font-semibold text-white shadow-xs hover:bg-black transition-colors duration-200 cursor-pointer"
              >
                {HERO_SLIDES[currentSlide].ctaText}
              </Link>
              <Link
                href="/shop"
                className="inline-flex h-11 md:h-12 items-center justify-center rounded-lg border border-steel/30 px-8 text-xs md:text-sm font-semibold text-ink hover:bg-bone-dark transition-colors duration-200 cursor-pointer"
              >
                Browse All Shop
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Nav Controls */}
      <button
        onClick={prevSlide}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-white/70 hover:bg-white border border-steel/15 text-ink transition-colors cursor-pointer"
        aria-label="Previous slide"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        onClick={nextSlide}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-white/70 hover:bg-white border border-steel/15 text-ink transition-colors cursor-pointer"
        aria-label="Next slide"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* Slide Indicators */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
        {HERO_SLIDES.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={cn(
              "h-1.5 rounded-full transition-all duration-300 cursor-pointer",
              currentSlide === index ? "w-6 bg-ink" : "w-1.5 bg-steel/35"
            )}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
