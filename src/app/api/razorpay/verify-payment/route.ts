import { NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/lib/firebase/client";
import { collection, doc, writeBatch, query, where, getDocs, setDoc, addDoc, getDoc } from "firebase/firestore";
import { SEED_PRODUCTS } from "@/data/products";
import { sendOrderConfirmationEmail } from "@/lib/email";

// Check if Firebase is configured
const isFirebaseConfigured = () => {
  return !!(
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
  );
};

export async function POST(request: Request) {
  try {
    const {
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
      shippingAddress,
      userId,
      items = [],
      isMock = false,
    } = await request.json();

    if (!userId || items.length === 0 || !shippingAddress) {
      return NextResponse.json({ error: "Missing required order parameters" }, { status: 400 });
    }

    // 1. Signature verification (skip if it is a simulated mock payment)
    if (!isMock) {
      const keySecret = process.env.RAZORPAY_KEY_SECRET;
      if (!keySecret) {
        return NextResponse.json({ error: "Razorpay server configuration error" }, { status: 500 });
      }

      const body = razorpay_order_id + "|" + razorpay_payment_id;
      const expectedSignature = crypto
        .createHmac("sha256", keySecret)
        .update(body.toString())
        .digest("hex");

      if (expectedSignature !== razorpay_signature) {
        console.error("❌ Razorpay signature mismatch.");
        return NextResponse.json({ error: "Invalid transaction signature" }, { status: 400 });
      }
    }

    // 2. Recompute total prices on server to write to order record
    let subtotal = 0;
    const resolvedItems = [];

    if (isFirebaseConfigured() && db && (typeof db.collection === "function" || db.type)) {
      const batch = writeBatch(db);

      for (const item of items) {
        // Find product
        const q = query(collection(db, "products"), where("id", "==", item.productId));
        const snap = await getDocs(q);
        if (snap.empty) {
          return NextResponse.json({ error: `Product not found: ${item.productId}` }, { status: 404 });
        }

        const productDoc = snap.docs[0];
        const productData = productDoc.data();
        const variantIdx = productData.variants?.findIndex((v: any) => v.sku === item.sku);

        if (variantIdx === -1 || variantIdx === undefined) {
          return NextResponse.json({ error: `SKU variant not found: ${item.sku}` }, { status: 404 });
        }

        const variant = productData.variants[variantIdx];
        
        // Enforce stock check
        if (variant.stock < item.qty) {
          return NextResponse.json({ error: `Insufficient stock for ${productData.name}` }, { status: 400 });
        }

        subtotal += variant.price * item.qty;

        resolvedItems.push({
          productId: item.productId,
          sku: item.sku,
          name: productData.name,
          image: productData.images?.[0] || "",
          flavor: variant.flavor,
          size: variant.size,
          price: variant.price,
          qty: item.qty,
        });

        // Decrement stock in transaction batch
        const updatedVariants = [...productData.variants];
        updatedVariants[variantIdx] = {
          ...variant,
          stock: variant.stock - item.qty,
        };

        batch.update(productDoc.ref, { variants: updatedVariants });
      }

      // Write Order document
      const shippingFee = subtotal >= 999 ? 0 : 99;
      const totalAmount = subtotal + shippingFee;

      const orderRef = doc(collection(db, "orders")); // auto generate id
      const orderId = orderRef.id;

      const orderPayload = {
        id: orderId,
        userId,
        items: resolvedItems,
        address: shippingAddress,
        subtotal,
        discount: 0,
        shippingFee,
        total: totalAmount,
        paymentId: razorpay_payment_id || `mock_pay_${Date.now()}`,
        razorpayOrderId: razorpay_order_id,
        paymentStatus: "paid",
        status: "processing",
        createdAt: new Date().toISOString(), // Use string format for absolute SSR safety
      };

      batch.set(orderRef, orderPayload);
      await batch.commit();

      // Send order confirmation email
      try {
        let toEmail = shippingAddress.email || "";
        if (!toEmail && userId && !userId.startsWith("guest_")) {
          const userDocRef = doc(db, "users", userId);
          const userDocSnap = await getDoc(userDocRef);
          if (userDocSnap.exists()) {
            toEmail = userDocSnap.data().email || "";
          }
        }
        if (toEmail) {
          await sendOrderConfirmationEmail({
            to: toEmail,
            order: orderPayload,
          });
        } else {
          console.warn("⚠️ No email address found for order confirmation email.");
        }
      } catch (emailErr) {
        console.error("❌ Failed to send order confirmation email:", emailErr);
      }

      return NextResponse.json({ success: true, orderId });
    } else {
      // Local fallback flow (no database updates)
      console.log("⚠️ No Firebase configuration. Processing order locally.");
      
      for (const item of items) {
        const product = SEED_PRODUCTS.find((p) => p.id === item.productId);
        const variant = product?.variants.find((v) => v.sku === item.sku);
        if (!product || !variant) {
          return NextResponse.json({ error: `Product fallback variant not found: ${item.sku}` }, { status: 404 });
        }
        subtotal += variant.price * item.qty;
        
        resolvedItems.push({
          productId: item.productId,
          sku: item.sku,
          name: product.name,
          image: product.images?.[0] || "",
          flavor: variant.flavor,
          size: variant.size,
          price: variant.price,
          qty: item.qty,
        });
      }

      const shippingFee = subtotal >= 999 ? 0 : 99;
      const totalAmount = subtotal + shippingFee;
      const mockOrderId = `order_${Date.now()}`;
      const localOrderPayload = {
        id: mockOrderId,
        userId,
        items: resolvedItems,
        address: shippingAddress,
        subtotal,
        discount: 0,
        shippingFee,
        total: totalAmount,
        paymentId: razorpay_payment_id || `mock_pay_${Date.now()}`,
        razorpayOrderId: razorpay_order_id || `mock_order_rzp_${Date.now()}`,
        paymentStatus: "paid" as const,
        status: "processing",
        createdAt: new Date().toISOString(),
      };

      try {
        let toEmail = shippingAddress.email || "";
        if (!toEmail && userId && !userId.startsWith("guest_")) {
          if (isFirebaseConfigured() && db && (typeof db.collection === "function" || db.type)) {
            const userDocRef = doc(db, "users", userId);
            const userDocSnap = await getDoc(userDocRef);
            if (userDocSnap.exists()) {
              toEmail = userDocSnap.data().email || "";
            }
          }
        }
        if (toEmail) {
          await sendOrderConfirmationEmail({
            to: toEmail,
            order: localOrderPayload,
          });
        } else {
          console.warn("⚠️ No email address found for local mock order confirmation email.");
        }
      } catch (emailErr) {
        console.error("❌ Failed to send local mock order confirmation email:", emailErr);
      }

      return NextResponse.json({
        success: true,
        orderId: mockOrderId,
        localOrder: localOrderPayload
      });
    }
  } catch (err: any) {
    console.error("❌ Payment verification failed:", err);
    return NextResponse.json(
      { error: err.message || "Failed to process payment validation" },
      { status: 500 }
    );
  }
}
