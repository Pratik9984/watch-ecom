import { NextResponse } from "next/server";
import { SEED_PRODUCTS } from "@/data/products";
import { db } from "@/lib/firebase/client";
import { collection, query, where, getDocs } from "firebase/firestore";
import Razorpay from "razorpay";

// Check if Firebase is configured
const isFirebaseConfigured = () => {
  return !!(
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
  );
};

export async function POST(request: Request) {
  try {
    const { items = [] } = (await request.json()) as {
      items: { productId: string; sku: string; qty: number }[];
    };

    if (items.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    // Recompute total amount on the server (never trust the client price)
    let subtotal = 0;
    
    // Fetch products either from Firestore or fallback to local seed data
    if (isFirebaseConfigured() && db && (typeof db.collection === "function" || db.type)) {
      // Query Firestore for each product referenced
      for (const item of items) {
        const q = query(collection(db, "products"), where("id", "==", item.productId));
        const snap = await getDocs(q);
        if (snap.empty) {
          return NextResponse.json(
            { error: `Product not found: ${item.productId}` },
            { status: 404 }
          );
        }
        const productData = snap.docs[0].data();
        const variant = productData.variants?.find((v: any) => v.sku === item.sku);
        if (!variant) {
          return NextResponse.json(
            { error: `SKU variant not found: ${item.sku}` },
            { status: 404 }
          );
        }
        subtotal += variant.price * item.qty;
      }
    } else {
      // Local fallback
      for (const item of items) {
        const product = SEED_PRODUCTS.find((p) => p.id === item.productId);
        const variant = product?.variants.find((v) => v.sku === item.sku);
        if (!product || !variant) {
          return NextResponse.json(
            { error: `Product/SKU fallback not found: ${item.sku}` },
            { status: 404 }
          );
        }
        subtotal += variant.price * item.qty;
      }
    }

    // Shipping rules
    const shippingFee = subtotal >= 999 ? 0 : 99;
    const totalAmount = subtotal + shippingFee;

    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    // Direct mock order bypass if Razorpay is not configured in local environment
    if (!keyId || !keySecret) {
      console.log("⚠️ Razorpay credentials missing. Placing order in MOCK mode.");
      return NextResponse.json({
        orderId: `mock_order_${Date.now()}_${Math.random().toString(36).substring(7)}`,
        amount: totalAmount * 100, // in paisa
        currency: "INR",
        keyId: "mock_key_id",
        isMock: true,
      });
    }

    // Initialize Razorpay
    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    // Create Razorpay Order
    const order = await razorpay.orders.create({
      amount: totalAmount * 100, // Razorpay takes amount in paisa (1 INR = 100 Paisa)
      currency: "INR",
      receipt: `rcpt_order_${Date.now()}`,
    });

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: keyId,
      isMock: false,
    });
  } catch (err: any) {
    console.error("❌ Razorpay order creation failed:", err);
    return NextResponse.json(
      { error: err.message || "Failed to create payment order" },
      { status: 500 }
    );
  }
}
