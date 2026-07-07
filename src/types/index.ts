import { Timestamp } from "firebase/firestore";

// ─── Users ───────────────────────────────────────────────

export interface User {
  uid: string;
  email: string;
  displayName: string;
  phone?: string;
  photoURL?: string;
  role: "customer" | "admin";
  createdAt: Timestamp;
}

// ─── Addresses (subcollection: users/{uid}/addresses/{addressId}) ───

export interface Address {
  id: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  type: "home" | "work" | "other";
  isDefault: boolean;
}

// ─── Products ────────────────────────────────────────────

export interface ProductNutrition {
  servingSize: string;
  servingsPerContainer: number;
  protein: string;
  calories: string;
  carbs: string;
  fat: string;
}

export interface ProductVariant {
  sku: string;
  flavor: string;
  size: string;
  price: number; // selling price, INR
  mrp: number; // strike-through price
  stock: number;
}

export type ProductTag = "bestseller" | "new" | "deal" | "combo";

export interface Product {
  id: string;
  name: string;
  slug: string;
  brand: string;
  category: string;
  description: string;
  howToUse?: string;
  images: string[];
  tags: ProductTag[];
  nutrition: ProductNutrition;
  variants: ProductVariant[];
  rating: number;
  reviewCount: number;
  isActive: boolean;
  createdAt: Timestamp;
}

// ─── Categories ──────────────────────────────────────────

export interface Category {
  id: string;
  name: string;
  slug: string;
  image: string;
  order: number;
}

// ─── Cart ────────────────────────────────────────────────

export interface CartItem {
  productId: string;
  sku: string;
  qty: number;
}

export interface Cart {
  items: CartItem[];
  updatedAt: Timestamp;
}

// ─── Wishlist ────────────────────────────────────────────

export interface Wishlist {
  productIds: string[];
}

// ─── Orders ──────────────────────────────────────────────

export interface OrderItem {
  productId: string;
  sku: string;
  name: string;
  image: string;
  flavor: string;
  size: string;
  price: number;
  qty: number;
}

export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export type OrderStatus =
  | "placed"
  | "confirmed"
  | "shipped"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"
  | "returned";

export interface StatusHistoryEntry {
  status: string;
  timestamp: Timestamp;
}

export interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  address: Address;
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  couponCode?: string;
  paymentId: string;
  razorpayOrderId: string;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  statusHistory: StatusHistoryEntry[];
  trackingNumber?: string;
  courierName?: string;
  createdAt: Timestamp;
}

// ─── Reviews ─────────────────────────────────────────────

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  title?: string;
  comment: string;
  images?: string[];
  verifiedPurchase: boolean;
  createdAt: Timestamp;
}

// ─── Coupons ─────────────────────────────────────────────

export interface Coupon {
  code: string;
  type: "flat" | "percentage";
  value: number;
  minOrderValue: number;
  maxDiscount?: number;
  expiresAt: Timestamp;
  usageLimit: number;
  usedCount: number;
  isActive: boolean;
}
