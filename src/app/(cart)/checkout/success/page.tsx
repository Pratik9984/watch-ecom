"use client";

import React, { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { db } from "@/lib/firebase/client";
import { doc, getDoc } from "firebase/firestore";
import { CheckCircle, ShoppingBag, ArrowRight, Loader2, MapPin, Calendar } from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface OrderItem {
  productId: string;
  sku: string;
  name: string;
  flavor: string;
  size: string;
  price: number;
  qty: number;
}

interface OrderAddress {
  fullName: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
}

interface OrderDetails {
  id: string;
  userId: string;
  items: OrderItem[];
  address: OrderAddress;
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentId: string;
  createdAt: string;
}

function SuccessPageContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("id");

  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderId) {
      setLoading(false);
      return;
    }

    const fetchOrder = async () => {
      try {
        setLoading(true);
        if (db && (typeof db.collection === "function" || db.type)) {
          const docRef = doc(db, "orders", orderId);
          const snap = await getDoc(docRef);
          if (snap.exists()) {
            setOrder({ id: snap.id, ...snap.data() } as OrderDetails);
          }
        }
      } catch (e) {
        console.error("❌ Error loading success order summary:", e);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center bg-white">
        <Loader2 className="h-8 w-8 animate-spin text-ink" />
        <p className="mt-4 font-mono text-xs uppercase tracking-widest text-steel">
          Loading Order Receipt...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center space-y-4 mb-12">
          <CheckCircle className="mx-auto h-16 w-16 text-green-700 stroke-[1.5]" />
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">
            Order Confirmed!
          </h1>
          <p className="text-sm text-steel max-w-sm mx-auto leading-relaxed">
            Thank you for shopping with Chronos. Your payment has been processed and your timepiece is being prepared for transit.
          </p>
        </div>

        {order ? (
          /* Detailed order receipt */
          <div className="border border-steel/15 rounded-xl bg-white overflow-hidden shadow-xs">
            {/* Header info bar */}
            <div className="bg-secondary/20 border-b border-steel/10 px-6 py-4 flex flex-col sm:flex-row sm:justify-between gap-2 text-xs">
              <div>
                <p className="font-mono font-bold text-steel uppercase tracking-wider">
                  Order ID
                </p>
                <p className="font-mono text-ink font-semibold mt-0.5">{order.id}</p>
              </div>
              <div className="sm:text-right">
                <p className="font-mono font-bold text-steel uppercase tracking-wider">
                  Date
                </p>
                <p className="text-ink font-semibold mt-0.5 flex items-center sm:justify-end gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  {order.createdAt ? new Date(order.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                  }) : "Pending"}
                </p>
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              {/* Product list */}
              <div>
                <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-steel mb-3">
                  Items Purchased
                </h3>
                <div className="divide-y divide-steel/5">
                  {order.items.map((item) => (
                    <div key={item.sku} className="flex justify-between items-start py-3 first:pt-0 last:pb-0 text-sm">
                      <div className="min-w-0 pr-4">
                        <p className="font-bold text-ink truncate">{item.name}</p>
                        <p className="text-xs text-steel mt-0.5">
                          Qty: {item.qty} &middot; {item.flavor} &middot; {item.size}
                        </p>
                      </div>
                      <span className="font-bold text-ink shrink-0">
                        {formatPrice(item.price * item.qty)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-steel/10 pt-6">
                {/* Shipping address details */}
                <div>
                  <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-steel mb-3 flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" /> Shipping Address
                  </h3>
                  <div className="text-xs space-y-1 text-steel">
                    <p className="font-bold text-ink">{order.address.fullName}</p>
                    <p>{order.address.line1}</p>
                    <p>
                      {order.address.city}, {order.address.state} - {order.address.pincode}
                    </p>
                    <p className="mt-2 text-[10px] font-mono">Phone: {order.address.phone}</p>
                  </div>
                </div>

                {/* Billing totals */}
                <div className="space-y-2.5 text-xs">
                  <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-steel mb-3">
                    Billing Details
                  </h3>
                  <div className="flex justify-between text-steel">
                    <span>Subtotal:</span>
                    <span>{formatPrice(order.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-steel">
                    <span>Delivery Charges:</span>
                    <span>{order.shippingFee === 0 ? "FREE" : formatPrice(order.shippingFee)}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm font-bold text-ink pt-3 border-t border-steel/5">
                    <span>Grand Total Paid:</span>
                    <span>{formatPrice(order.total)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Simple confirmation fallback if order not fetched from DB */
          <div className="border border-steel/15 rounded-xl bg-white p-6 sm:p-8 text-center space-y-4 shadow-xs">
            <p className="text-sm text-steel">
              Your order is recorded successfully. Reference order code:
            </p>
            <p className="font-mono text-lg font-bold text-ink select-all bg-secondary/35 py-2.5 rounded max-w-sm mx-auto">
              {orderId || "N/A"}
            </p>
            <p className="text-xs text-steel">
              You will receive an email receipt with shipping details shortly.
            </p>
          </div>
        )}

        {/* Action CTAs */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center mt-12">
          <Link
            href="/shop"
            className="flex items-center justify-center gap-2 rounded-md border border-steel/20 bg-white hover:bg-secondary text-ink px-6 py-3 text-sm font-semibold cursor-pointer transition-colors"
          >
            Continue Shopping
          </Link>
          <Link
            href="/account"
            className="flex items-center justify-center gap-2 rounded-md bg-ink hover:bg-black text-white px-6 py-3 text-sm font-semibold tracking-wide cursor-pointer transition-colors"
          >
            Go to Dashboard <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-[60vh] flex-col items-center justify-center bg-white">
        <Loader2 className="h-8 w-8 animate-spin text-ink" />
      </div>
    }>
      <SuccessPageContent />
    </Suspense>
  );
}
