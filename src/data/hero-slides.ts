export interface HeroSlide {
  id: string;
  macroStrip: string;
  title: string;
  highlightedText: string;
  description: string;
  ctaText: string;
  ctaLink: string;
  initial: string; // Fallback initial
  image: string; // Slide watch image
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "slide-1",
    macroStrip: "AUTOMATIC CALIBER · SAPPHIRE CRYSTAL · 316L STEEL",
    title: "Crafted Mechanical.",
    highlightedText: "Skeleton Automatic.",
    description: "Witness the heartbeat of absolute mechanical purity. Cased in surgical steel with an exhibition back.",
    ctaText: "Shop Automatic",
    ctaLink: "/product/chronos-skeleton-automatic",
    initial: "A",
    image: "https://images.unsplash.com/photo-1619134778706-7015533a6150?q=80&w=800",
  },
  {
    id: "slide-2",
    macroStrip: "SWISS MOVEMENT · SAPPHIRE GLASS · 2-YEAR WARRANTY",
    title: "Timeless Dress.",
    highlightedText: "Heritage Leather.",
    description: "A clean, ultra-thin case paired with handcrafted Italian calf leather straps. Timeless boardroom aesthetics.",
    ctaText: "Shop Heritage",
    ctaLink: "/product/chronos-heritage-leather",
    initial: "H",
    image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?q=80&w=800",
  },
  {
    id: "slide-3",
    macroStrip: "ANODIZED BEZEL · 200m DEPTH RATING · OYSTER STEEL",
    title: "Marine Endurance.",
    highlightedText: "Minimal Diver.",
    description: "A heavy-duty rotating bezel diver cased in solid oyster steel. Calibrated for professional depth submersions.",
    ctaText: "Explore Diver",
    ctaLink: "/product/chronos-abyss-professional-diver",
    initial: "D",
    image: "https://images.unsplash.com/photo-1547996160-81dfa63595aa?q=80&w=800",
  },
];
