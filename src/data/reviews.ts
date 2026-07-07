export interface SeedReview {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  productName: string;
  date: string;
}

export const SEED_REVIEWS: SeedReview[] = [
  {
    id: "r1",
    userName: "Aarav Sharma",
    rating: 5,
    comment: "Absolutely in love with the mixability and the Double Rich Chocolate flavor of the Whey Gold. Zero bloating and highly effective for recovery.",
    verifiedPurchase: true,
    productName: "Whey Gold Standard",
    date: "June 25, 2026",
  },
  {
    id: "r2",
    userName: "Priya Patel",
    rating: 5,
    comment: "This Isolate Gold is incredibly pure. Zero carbs and high protein content helped me maintain lean muscle during my cutting phase.",
    verifiedPurchase: true,
    productName: "Whey Isolate Gold",
    date: "July 1, 2026",
  },
  {
    id: "r3",
    userName: "Rahul Verma",
    rating: 5,
    comment: "Pure Creatine. Noticed significant strength gains in about 2 weeks. The powder is highly micronized and mixes well with normal water.",
    verifiedPurchase: true,
    productName: "Creatine Monohydrate Pure",
    date: "June 18, 2026",
  },
  {
    id: "r4",
    userName: "Sneha Nair",
    rating: 4,
    comment: "The Organic Vegan Blend is a great alternative. It's not chalky like other plant proteins. The Cafe Mocha flavor is quite good.",
    verifiedPurchase: true,
    productName: "Organic Vegan Blend",
    date: "May 30, 2026",
  },
  {
    id: "r5",
    userName: "Vikram Malhotra",
    rating: 4,
    comment: "Mass Gainer chocolate flavor is delicious. Mixed with milk, it gives an easy 900+ clean calories. Highly recommend for hard gainers.",
    verifiedPurchase: true,
    productName: "Extreme Mass Gainer",
    date: "June 10, 2026",
  },
  {
    id: "r6",
    userName: "Ananya Rao",
    rating: 5,
    comment: "EAA Pro has become a staple for my long workouts. The Blue Raspberry taste is extremely refreshing, and recovery is much faster.",
    verifiedPurchase: true,
    productName: "EAA Pro Recovery",
    date: "June 29, 2026",
  },
  {
    id: "r7",
    userName: "Kabir Singh",
    rating: 5,
    comment: "Great deal on the Ultimate Stack! Bought Isolate + Creatine combo, saved a lot of money, and both are top-shelf quality.",
    verifiedPurchase: true,
    productName: "Ultimate Stack (Isolate + Creatine)",
    date: "June 22, 2026",
  },
  {
    id: "r8",
    userName: "Meera Deshmukh",
    rating: 4,
    comment: "Leak-proof shaker, does exactly what it says. Whisk ball breaks up the whey completely. Sleek steel looks very premium.",
    verifiedPurchase: true,
    productName: "Premium Shaker Leak-Proof",
    date: "June 15, 2026",
  },
];
