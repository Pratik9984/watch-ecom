import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

/**
 * Seeding Script for Protein Plus
 * 
 * To run this script:
 * npx tsx src/scripts/seed-db.ts
 * 
 * Make sure the following environment variables are set in your execution context:
 * - FIREBASE_ADMIN_PROJECT_ID
 * - FIREBASE_ADMIN_CLIENT_EMAIL
 * - FIREBASE_ADMIN_PRIVATE_KEY
 */

import * as fs from "fs";
import * as path from "path";

// Load env variables manually from .env.local if not already in process.env
try {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (fs.existsSync(envPath)) {
    const envFile = fs.readFileSync(envPath, "utf-8");
    envFile.split(/\r?\n/).forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) return;
      const firstEq = trimmed.indexOf("=");
      if (firstEq === -1) return;
      const key = trimmed.substring(0, firstEq).trim();
      let value = trimmed.substring(firstEq + 1).trim();
      if (value.startsWith('"') && value.endsWith('"')) {
        value = value.substring(1, value.length - 1);
      }
      if (!process.env[key]) {
        process.env[key] = value;
      }
    });
  }
} catch (e) {
  console.log("⚠️ Could not read .env.local manually: ", e);
}

const serviceAccount = {
  projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
  clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
  privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n"),
};

if (!serviceAccount.projectId || !serviceAccount.clientEmail || !serviceAccount.privateKey) {
  console.error("❌ Error: Missing Firebase Admin environment variables.");
  console.error("Please set FIREBASE_ADMIN_PROJECT_ID, FIREBASE_ADMIN_CLIENT_EMAIL, and FIREBASE_ADMIN_PRIVATE_KEY in your .env.local.");
  process.exit(1);
}

const app = getApps().length > 0
  ? getApps()[0]
  : initializeApp({
      credential: cert(serviceAccount),
    });

const db = getFirestore(app);

// Seed Categories
const categories = [
  { id: "classic", name: "Classic", slug: "classic", image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?q=80&w=800", order: 1 },
  { id: "chronograph", name: "Chronograph", slug: "chronograph", image: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?q=80&w=800", order: 2 },
  { id: "automatic", name: "Automatic", slug: "automatic", image: "https://images.unsplash.com/photo-1619134778706-7015533a6150?q=80&w=800", order: 3 },
  { id: "minimalist", name: "Minimalist", slug: "minimalist", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800", order: 4 },
  { id: "diver", name: "Diver", slug: "diver", image: "https://images.unsplash.com/photo-1547996160-81dfa63595aa?q=80&w=800", order: 5 },
];

// Seed Products (using local products as source)
import { SEED_PRODUCTS } from "../data/products";

// Seed Coupons
const coupons = [
  {
    code: "PROTEIN10",
    type: "percentage",
    value: 10,
    minOrderValue: 999,
    maxDiscount: 500,
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
    usageLimit: 1000,
    usedCount: 0,
    isActive: true,
  },
  {
    code: "FIT200",
    type: "flat",
    value: 200,
    minOrderValue: 1499,
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    usageLimit: 500,
    usedCount: 0,
    isActive: true,
  },
];

async function seed() {
  console.log("🌱 Starting Firestore Seeding...");

  // Write Categories
  console.log("Adding categories...");
  for (const cat of categories) {
    await db.collection("categories").doc(cat.id).set(cat);
  }

  // Write Products
  console.log("Adding products...");
  for (const prod of SEED_PRODUCTS) {
    const firestoreProduct = {
      ...prod,
      createdAt: new Date(), // Convert mockTimestamp to actual Date object for admin SDK
    };
    await db.collection("products").doc(prod.id).set(firestoreProduct);
  }

  // Write Coupons
  console.log("Adding coupons...");
  for (const coup of coupons) {
    await db.collection("coupons").doc(coup.code).set(coup);
  }

  console.log("✅ Firestore seeded successfully!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("❌ Seeding failed:", err);
  process.exit(1);
});
