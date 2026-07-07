import { NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/lib/firebase/client";
import { collection, query, where, getDocs, doc, setDoc, writeBatch } from "firebase/firestore";

// Check if Firebase is configured
const isFirebaseConfigured = () => {
  return !!(
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
  );
};

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature");
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!webhookSecret) {
      console.warn("⚠️ Razorpay Webhook Secret missing. Rejecting webhook request.");
      return NextResponse.json({ error: "Webhook not configured" }, { status: 500 });
    }

    if (!signature) {
      return NextResponse.json({ error: "Missing signature header" }, { status: 400 });
    }

    // Verify webhook signature
    const expectedSignature = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest("hex");

    if (expectedSignature !== signature) {
      console.error("❌ Razorpay Webhook signature verification failed.");
      return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
    }

    const payload = JSON.parse(rawBody);
    const event = payload.event;
    console.log(`ℹ️ Razorpay Webhook event received: ${event}`);

    // Handle payment capture for fallback reconciliation
    if (event === "payment.captured" || event === "order.paid") {
      const paymentEntity = payload.payload.payment.entity;
      const razorpayOrderId = paymentEntity.order_id;
      const paymentId = paymentEntity.id;

      if (!razorpayOrderId) {
        return NextResponse.json({ received: true });
      }

      // Check if order already exists in Firestore
      if (isFirebaseConfigured() && db && (typeof db.collection === "function" || db.type)) {
        const q = query(
          collection(db, "orders"),
          where("razorpayOrderId", "==", razorpayOrderId)
        );
        const snap = await getDocs(q);

        if (snap.empty) {
          // Webhook reconciliation needed: order payment succeeded but browser closed before verify-payment ran!
          console.log(`🚨 Webhook reconciliation required for Razorpay Order: ${razorpayOrderId}`);
          // Note: In a full production app, the metadata payload of the Razorpay order contains
          // the serialized cart items & shipping address to reconstruct the order here.
          // For the MVP, we acknowledge receipt and log.
        } else {
          // Order already logged by client checkout flow
          console.log(`✅ Order ${snap.docs[0].id} already verified and created.`);
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (err: any) {
    console.error("❌ Webhook error:", err);
    return NextResponse.json({ error: err.message || "Webhook processing failed" }, { status: 500 });
  }
}
