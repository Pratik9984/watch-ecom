import { collection, getDocs, doc, getDoc, query, where, limit } from "firebase/firestore";
import { db } from "./client";
import { Product, Category } from "@/types";
import { SEED_PRODUCTS } from "@/data/products";
import { CATEGORIES } from "@/constants/categories";

// Flag to check if Firebase is configured
const isFirebaseConfigured = () => {
  return !!(
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
  );
};

/**
 * Fetch all categories
 */
export async function getCategories(): Promise<Category[]> {
  if (!isFirebaseConfigured()) {
    console.log("⚠️ Firebase not configured. Falling back to local categories.");
    return CATEGORIES.map((cat, idx) => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      image: "",
      order: cat.order,
    }));
  }

  try {
    const q = query(collection(db, "categories"));
    const snapshot = await getDocs(q);
    const list = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Category[];
    return list.sort((a, b) => a.order - b.order);
  } catch (error) {
    console.error("❌ Firestore getCategories failed, falling back to static:", error);
    return CATEGORIES.map((cat) => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      image: "",
      order: cat.order,
    }));
  }
}

/**
 * Fetch products with optional filtering
 */
export async function getProducts(options?: {
  categorySlug?: string;
  tag?: string;
  limitCount?: number;
}): Promise<Product[]> {
  if (!isFirebaseConfigured()) {
    let list = [...SEED_PRODUCTS];
    if (options?.categorySlug) {
      list = list.filter((p) => p.category === options.categorySlug);
    }
    if (options?.tag) {
      list = list.filter((p) => p.tags.includes(options.tag as any));
    }
    if (options?.limitCount) {
      list = list.slice(0, options.limitCount);
    }
    return list;
  }

  try {
    let q = query(collection(db, "products"), where("isActive", "==", true));

    if (options?.categorySlug) {
      q = query(q, where("category", "==", options.categorySlug));
    }
    if (options?.tag) {
      q = query(q, where("tags", "array-contains", options.tag));
    }
    if (options?.limitCount) {
      q = query(q, limit(options.limitCount));
    }

    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Product[];
  } catch (error) {
    console.error("❌ Firestore getProducts failed, falling back to static:", error);
    let list = [...SEED_PRODUCTS];
    if (options?.categorySlug) {
      list = list.filter((p) => p.category === options.categorySlug);
    }
    if (options?.tag) {
      list = list.filter((p) => p.tags.includes(options.tag as any));
    }
    if (options?.limitCount) {
      list = list.slice(0, options.limitCount);
    }
    return list;
  }
}

/**
 * Fetch a single product by slug
 */
export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (!isFirebaseConfigured()) {
    const product = SEED_PRODUCTS.find((p) => p.slug === slug);
    return product || null;
  }

  try {
    const q = query(collection(db, "products"), where("slug", "==", slug), limit(1));
    const snapshot = await getDocs(q);
    if (snapshot.empty) return null;
    const docSnap = snapshot.docs[0];
    return {
      id: docSnap.id,
      ...docSnap.data(),
    } as Product;
  } catch (error) {
    console.error("❌ Firestore getProductBySlug failed, falling back to static:", error);
    const product = SEED_PRODUCTS.find((p) => p.slug === slug);
    return product || null;
  }
}

/**
 * Fetch related products (same category, excluding current product)
 */
export async function getRelatedProducts(
  currentProduct: Product,
  limitCount = 4
): Promise<Product[]> {
  if (!isFirebaseConfigured()) {
    return SEED_PRODUCTS.filter(
      (p) => p.category === currentProduct.category && p.id !== currentProduct.id
    ).slice(0, limitCount);
  }

  try {
    const q = query(
      collection(db, "products"),
      where("category", "==", currentProduct.category),
      where("isActive", "==", true),
      limit(limitCount + 1)
    );
    const snapshot = await getDocs(q);
    const list = snapshot.docs
      .map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      })) as Product[];
    return list.filter((p) => p.id !== currentProduct.id).slice(0, limitCount);
  } catch (error) {
    console.error("❌ Firestore getRelatedProducts failed, falling back to static:", error);
    return SEED_PRODUCTS.filter(
      (p) => p.category === currentProduct.category && p.id !== currentProduct.id
    ).slice(0, limitCount);
  }
}
