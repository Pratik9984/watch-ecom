import { Product } from "@/types";

// Helper for dates to match plain timestamp structures used in seed scripts
const mockTimestamp = {
  seconds: Math.floor(Date.now() / 1000),
  nanoseconds: 0,
};

export const SEED_PRODUCTS: Product[] = [
  // ─── Classic Watches ────────────────────────────────────
  {
    id: "w1",
    name: "Chronos Heritage Leather",
    slug: "chronos-heritage-leather",
    brand: "Chronos",
    category: "classic",
    description: "A timeless dress watch defined by clean lines and understated elegance. Featuring a hand-stitched Italian leather strap and an ultra-thin stainless steel casing, the Heritage is designed for formal refinement and boardroom sophistication.",
    howToUse: "Keep strap away from heavy water submersions. Clean leather with a dry microfiber cloth. Pull crown out one notch to adjust time.",
    images: [
      "https://images.unsplash.com/photo-1524592094714-0f0654e20314?q=80&w=800",
      "https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?q=80&w=800"
    ],
    tags: ["bestseller"],
    rating: 4.8,
    reviewCount: 34,
    isActive: true,
    createdAt: mockTimestamp as any,
    nutrition: {
      servingSize: "Swiss Quartz Movement",
      servingsPerContainer: 30, // represents "30m (3 ATM) Water Resistance"
      protein: "Genuine Italian Calf Leather",
      calories: "Scratch-Resistant Sapphire Crystal",
      carbs: "316L Surgical Stainless Steel Case",
      fat: "2 Years International Warranty"
    },
    variants: [
      {
        sku: "W1-BLK-40",
        flavor: "Onyx Black Dial",
        size: "40mm Case",
        price: 12900,
        mrp: 15900,
        stock: 12
      },
      {
        sku: "W1-BRN-40",
        flavor: "Amber Brown Dial",
        size: "40mm Case",
        price: 12900,
        mrp: 15900,
        stock: 15
      }
    ]
  },
  {
    id: "w2",
    name: "Chronos Regent Gold",
    slug: "chronos-regent-gold",
    brand: "Chronos",
    category: "classic",
    description: "The Regent represents royal craftsmanship. Engineered with an 18k yellow gold-plated steel bezel, Roman numeral markings, and a luxury crocodile-pattern leather band. Truly a statement of legacy.",
    howToUse: "Wind dial forward to set calendar. Protect leather strap from humidity.",
    images: [
      "https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?q=80&w=800"
    ],
    tags: ["new"],
    rating: 4.9,
    reviewCount: 18,
    isActive: true,
    createdAt: mockTimestamp as any,
    nutrition: {
      servingSize: "Swiss Quartz Caliber",
      servingsPerContainer: 50, // "50m (5 ATM)"
      protein: "Crocodile Embossed Leather",
      calories: "Domed Sapphire Crystal",
      carbs: "18k Yellow Gold Plated Bezel / 316L Steel",
      fat: "2 Years International Warranty"
    },
    variants: [
      {
        sku: "W2-GLD-42",
        flavor: "Classic Gold / White Dial",
        size: "42mm Case",
        price: 18500,
        mrp: 22000,
        stock: 8
      }
    ]
  },
  {
    id: "w3",
    name: "Chronos Monarch Minimal",
    slug: "chronos-monarch-minimal",
    brand: "Chronos",
    category: "classic",
    description: "The Monarch combines vintage proportions with contemporary layouts. Featuring slim baton indices, a slender profile, and a soft-brushed silver dial face for daily executive wear.",
    howToUse: "Pull dial out fully to adjust time. Battery life averages 3 years.",
    images: [
      "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?q=80&w=800"
    ],
    tags: [],
    rating: 4.6,
    reviewCount: 22,
    isActive: true,
    createdAt: mockTimestamp as any,
    nutrition: {
      servingSize: "Miyota Japanese Quartz",
      servingsPerContainer: 30, // "30m"
      protein: "Saffiano Suede Leather",
      calories: "Mineral Glass Dial Guard",
      carbs: "Polished Stainless Steel",
      fat: "1 Year Domestic Warranty"
    },
    variants: [
      {
        sku: "W3-SLV-38",
        flavor: "Satin Silver / Slate Strap",
        size: "38mm Case",
        price: 9500,
        mrp: 11000,
        stock: 20
      }
    ]
  },

  // ─── Chronographs ───────────────────────────────────────
  {
    id: "w4",
    name: "Chronos Pilot Chrono",
    slug: "chronos-pilot-chrono",
    brand: "Chronos",
    category: "chronograph",
    description: "An aviation icon designed for calculated precision. Features full stopwatch sub-dials, date calendar, and highly visible luminescent markings. Cased in matte-finished black steel.",
    howToUse: "Press top pusher to start/pause stopwatch. Press bottom pusher to reset stopwatch dials.",
    images: [
      "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?q=80&w=800"
    ],
    tags: ["bestseller"],
    rating: 4.7,
    reviewCount: 45,
    isActive: true,
    createdAt: mockTimestamp as any,
    nutrition: {
      servingSize: "Japanese Chronograph Quartz",
      servingsPerContainer: 100, // "100m (10 ATM)"
      protein: "PVD Matte Black Stainless Link",
      calories: "Anti-Reflective Sapphire Crystal",
      carbs: "Tactical Matte Black Steel",
      fat: "2 Years International Warranty"
    },
    variants: [
      {
        sku: "W4-BLK-42",
        flavor: "Carbon Black Link",
        size: "42mm Case",
        price: 15900,
        mrp: 18900,
        stock: 14
      }
    ]
  },
  {
    id: "w5",
    name: "Chronos Vanguard Racing",
    slug: "chronos-vanguard-racing",
    brand: "Chronos",
    category: "chronograph",
    description: "Inspired by vintage motorsports and dashboard instrumentation. Features a robust tachymeter bezel, detailed sub-second markers, and dynamic red chronograph hands.",
    howToUse: "Use tachymeter outer scale to measure speed over fixed distance.",
    images: [
      "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?q=80&w=800"
    ],
    tags: ["new"],
    rating: 4.8,
    reviewCount: 29,
    isActive: true,
    createdAt: mockTimestamp as any,
    nutrition: {
      servingSize: "Miyota 6S20 Chronograph",
      servingsPerContainer: 100,
      protein: "Perforated Racing Leather Strap",
      calories: "Scratch-Resistant Sapphire Crystal",
      carbs: "Brushed 316L Stainless Steel",
      fat: "2 Years International Warranty"
    },
    variants: [
      {
        sku: "W5-SLV-43",
        flavor: "Motorsport Silver / Red Accents",
        size: "43mm Case",
        price: 17200,
        mrp: 19900,
        stock: 10
      }
    ]
  },

  // ─── Automatic Mechanical ──────────────────────────────
  {
    id: "w6",
    name: "Chronos Skeleton Automatic",
    slug: "chronos-skeleton-automatic",
    brand: "Chronos",
    category: "automatic",
    description: "Witness the heartbeat of absolute mechanical purity. The Skeleton collection features an open-heart exhibition dial showing the balance wheel and intricate automatic self-winding gears in motion.",
    howToUse: "Powered by wrist movement. Worn daily, it requires no battery. Manual wind clockwise 20-30 times if left unworn.",
    images: [
      "https://images.unsplash.com/photo-1619134778706-7015533a6150?q=80&w=800",
      "https://images.unsplash.com/photo-1539874754764-5a96559165b0?q=80&w=800"
    ],
    tags: ["bestseller", "deal"],
    rating: 4.9,
    reviewCount: 52,
    isActive: true,
    createdAt: mockTimestamp as any,
    nutrition: {
      servingSize: "24-Jewel Automatic Self-Winding",
      servingsPerContainer: 50, // "50m"
      protein: "Luxury Oyster Stainless Link",
      calories: "Double-Domed Sapphire Crystal",
      carbs: "Polished Stainless Steel (Exhibition Back)",
      fat: "3 Years Premium Warranty"
    },
    variants: [
      {
        sku: "W6-SLV-41",
        flavor: "Exhibition Silver Link",
        size: "41mm Case",
        price: 24900,
        mrp: 29900,
        stock: 5
      },
      {
        sku: "W6-GLD-41",
        flavor: "Exhibition Gold Link",
        size: "41mm Case",
        price: 27900,
        mrp: 32900,
        stock: 3
      }
    ]
  },
  {
    id: "w7",
    name: "Chronos Caliber 9 Automatic",
    slug: "chronos-caliber-9-automatic",
    brand: "Chronos",
    category: "automatic",
    description: "An masterclass in premium watchmaking. Incorporates a 40-hour power reserve indicator, self-winding mechanical gears, and a display-case back revealing Geneva-striped finishes.",
    howToUse: "Gently wind dial in position 0. Watch charges naturally via kinetic wrist motion.",
    images: [
      "https://images.unsplash.com/photo-1539874754764-5a96559165b0?q=80&w=800"
    ],
    tags: [],
    rating: 4.7,
    reviewCount: 15,
    isActive: true,
    createdAt: mockTimestamp as any,
    nutrition: {
      servingSize: "Seiko NH35 Automatic Movement",
      servingsPerContainer: 50,
      protein: "Alligator Leather Textured Strap",
      calories: "Sapphire Crystal Guard",
      carbs: "Oyster Steel Casing",
      fat: "2 Years International Warranty"
    },
    variants: [
      {
        sku: "W7-BLK-40",
        flavor: "Onyx Black Mechanical",
        size: "40mm Case",
        price: 21900,
        mrp: 25000,
        stock: 6
      }
    ]
  },

  // ─── Minimalist Watches ──────────────────────────────────
  {
    id: "w8",
    name: "Chronos Bauhaus Minimalist",
    slug: "chronos-bauhaus-minimalist",
    brand: "Chronos",
    category: "minimalist",
    description: "True design clarity rooted in the Bauhaus movement. Clean dial layouts, thin indices, and a flush-profile casing that sits flat under executive shirt cuffs. Refinement through reduction.",
    howToUse: "Pull dial crown one notch to set time. Water-resistant for handwashing only.",
    images: [
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800",
      "https://images.unsplash.com/photo-1509048191080-d2984bad6ae5?q=80&w=800"
    ],
    tags: ["bestseller"],
    rating: 4.8,
    reviewCount: 58,
    isActive: true,
    createdAt: mockTimestamp as any,
    nutrition: {
      servingSize: "Ultra-Thin Swiss Quartz",
      servingsPerContainer: 30, // "30m"
      protein: "Sleek Milanese Stainless Mesh",
      calories: "Hardened Mineral Glass",
      carbs: "Polished Stainless Steel Casing",
      fat: "2 Years International Warranty"
    },
    variants: [
      {
        sku: "W8-SLV-40",
        flavor: "Silver Bauhaus Mesh",
        size: "40mm Case",
        price: 8900,
        mrp: 11900,
        stock: 18
      },
      {
        sku: "W8-BLK-40",
        flavor: "All-Black Bauhaus Mesh",
        size: "40mm Case",
        price: 9400,
        mrp: 12400,
        stock: 12
      }
    ]
  },
  {
    id: "w9",
    name: "Chronos Eclipse Minimalist",
    slug: "chronos-eclipse-minimalist",
    brand: "Chronos",
    category: "minimalist",
    description: "An avant-garde exploration of shadow and matte textures. Features an all-matte black dial face, dark hands, and a premium black suede strap for low-profile modern styling.",
    howToUse: "Best cleaned with dry microfiber cloths to maintain matte finishing.",
    images: [
      "https://images.unsplash.com/photo-1509048191080-d2984bad6ae5?q=80&w=800"
    ],
    tags: ["new"],
    rating: 4.5,
    reviewCount: 16,
    isActive: true,
    createdAt: mockTimestamp as any,
    nutrition: {
      servingSize: "Miyota Japanese Quartz",
      servingsPerContainer: 30,
      protein: "Matte Black Suede Strap",
      calories: "Hardened Mineral Crystal",
      carbs: "Anodized Black Steel",
      fat: "1 Year Domestic Warranty"
    },
    variants: [
      {
        sku: "W9-MAT-39",
        flavor: "Matte Black Eclipse",
        size: "39mm Case",
        price: 7900,
        mrp: 9900,
        stock: 25
      }
    ]
  },

  // ─── Diver Watches ───────────────────────────────────────
  {
    id: "w10",
    name: "Chronos Abyss Professional Diver",
    slug: "chronos-abyss-professional-diver",
    brand: "Chronos",
    category: "diver",
    description: "A marine instrument built for deep-sea endurance. Featuring an anodized ceramic rotating bezel, super-luminova hands, and a screw-down crown protecting the automatic mechanical core down to 200m depth.",
    howToUse: "Screw down the crown tightly before entering water. Spin bezel counter-clockwise to log immersion times.",
    images: [
      "https://images.unsplash.com/photo-1547996160-81dfa63595aa?q=80&w=800",
      "https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?q=80&w=800"
    ],
    tags: ["bestseller"],
    rating: 4.9,
    reviewCount: 41,
    isActive: true,
    createdAt: mockTimestamp as any,
    nutrition: {
      servingSize: "24-Jewel Automatic Mechanical",
      servingsPerContainer: 200, // "200m (20 ATM) Professional Water Rating"
      protein: "Solid Oyster Stainless Links",
      calories: "Thick Scratch-Resistant Sapphire Crystal",
      carbs: "Brushed 316L Surgical Steel Case",
      fat: "3 Years Premium Warranty"
    },
    variants: [
      {
        sku: "W10-SLV-42",
        flavor: "Oceanic Blue Dial",
        size: "42mm Case",
        price: 26900,
        mrp: 31900,
        stock: 6
      },
      {
        sku: "W10-GRN-42",
        flavor: "Emerald Green Dial",
        size: "42mm Case",
        price: 26900,
        mrp: 31900,
        stock: 4
      }
    ]
  },
  {
    id: "w11",
    name: "Chronos Submariner Diver",
    slug: "chronos-submariner-diver",
    brand: "Chronos",
    category: "diver",
    description: "The gold standard of diver watches. Incorporates a date cyclops magnifier window, highly polished center links, and a heavy unidirectional ceramic rotating click-bezel.",
    howToUse: "Pull crown to first click to adjust calendar. Push and turn clockwise to screw shut.",
    images: [
      "https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?q=80&w=800"
    ],
    tags: ["deal"],
    rating: 4.8,
    reviewCount: 38,
    isActive: true,
    createdAt: mockTimestamp as any,
    nutrition: {
      servingSize: "Japanese Automatic Movement",
      servingsPerContainer: 200,
      protein: "Polished Stainless Link Band",
      calories: "Sapphire Crystal with Cyclops Magnifier",
      carbs: "Marine Grade Brushed Steel",
      fat: "2 Years Premium Warranty"
    },
    variants: [
      {
        sku: "W11-BLK-41",
        flavor: "Classic Black Submariner",
        size: "41mm Case",
        price: 23500,
        mrp: 27900,
        stock: 7
      }
    ]
  }
];
