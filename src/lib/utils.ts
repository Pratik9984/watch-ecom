import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { ProductNutrition } from "@/types";

/**
 * Tailwind class merging utility (shadcn standard)
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format a number as INR price: 2499 → "₹2,499"
 */
export function formatPrice(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Calculate discount percentage: (mrp, price) → "17% OFF"
 */
export function formatDiscount(mrp: number, price: number): string {
  const discount = Math.round(((mrp - price) / mrp) * 100);
  return `${discount}% OFF`;
}

export function formatMacroStrip(nutrition: ProductNutrition): string {
  if (!nutrition) return "";
  const strap = nutrition.protein || "";
  const glass = nutrition.calories || "";
  const movement = nutrition.servingSize || "";

  return `${strap} · ${glass} · ${movement}`;
}

/**
 * Slugify a string: "Rich Chocolate" → "rich-chocolate"
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Serialize a single product to a plain object by converting Firestore Timestamp
 * to a plain JSON object (removing prototype methods like toJSON/toDate which break SSR limits)
 */
export function serializeProduct<T extends { createdAt?: any }>(item: T): T {
  if (!item) return item;
  
  const serialized = { ...item };
  if (serialized.createdAt) {
    // Extract plain seconds and nanoseconds
    const seconds = typeof serialized.createdAt.seconds === "number"
      ? serialized.createdAt.seconds
      : Math.floor(Date.now() / 1000);
      
    const nanoseconds = typeof serialized.createdAt.nanoseconds === "number"
      ? serialized.createdAt.nanoseconds
      : 0;

    serialized.createdAt = { seconds, nanoseconds } as any;
  }
  return serialized;
}

/**
 * Serialize an array of products
 */
export function serializeProducts<T extends { createdAt?: any }>(items: T[]): T[] {
  return items.map((item) => serializeProduct(item));
}

