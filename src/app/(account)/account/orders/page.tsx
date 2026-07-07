"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase/client";
import { collection, query, where, onSnapshot, doc, updateDoc } from "firebase/firestore";
import { ShoppingBag, ArrowRight, Loader2, Calendar, ClipboardCheck } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { toast } from "sonner";

interface OrderItem {
  productId: string;
  sku: string;
  name: string;
  image: string;
  flavor: string;
  size: string;
  price: number;
  qty: number;
}

interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  total: number;
  paymentStatus: string;
  createdAt: string;
  status?: string; // status: processing, shipped, delivered
}

export default function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const handleCancelOrder = async (orderId: string) => {
    if (!db) return;
    if (!confirm("Are you sure you want to cancel this order? This action cannot be undone.")) return;
    try {
      const docRef = doc(db, "orders", orderId);
      await updateDoc(docRef, { status: "cancelled" });
      toast.success("Order cancelled successfully.");
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to cancel order.");
    }
  };

  const handleReturnOrder = async (orderId: string) => {
    if (!db) return;
    if (!confirm("Are you sure you want to return this timepiece? We will request a pickup at your delivery address.")) return;
    try {
      const docRef = doc(db, "orders", orderId);
      await updateDoc(docRef, { status: "returned" });
      toast.success("Return request submitted successfully.");
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to submit return request.");
    }
  };

  useEffect(() => {
    if (!user) return;
    if (!db) return;

    setLoading(true);
    const q = query(
      collection(db, "orders"),
      where("userId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        })) as Order[];
        
        // Client-side sort to avoid requiring composite Firestore indexes
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setOrders(list);
        setLoading(false);
      },
      (err) => {
        console.error("❌ Error loading order history in real-time:", err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  if (!user) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink md:text-3xl">
          Order History
        </h1>
        <p className="mt-1 text-sm text-steel">
          Track shipment statuses and review your past horology purchases.
        </p>
      </div>

      {loading ? (
        <div className="flex min-h-[30vh] items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-steel" />
        </div>
      ) : orders.length === 0 ? (
        /* Empty State */
        <div className="flex flex-col items-center justify-center border border-dashed border-steel/20 rounded-lg py-16 px-4 text-center">
          <ShoppingBag className="h-10 w-10 text-steel/30 mb-3" />
          <h3 className="text-sm font-bold text-ink">No orders found</h3>
          <p className="text-xs text-steel mt-1 max-w-xs">
            You haven't placed any orders yet. Select your timepieces and checkout to get started.
          </p>
          <Link
            href="/shop"
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-ink underline hover:text-black cursor-pointer"
          >
            Start Shopping <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        /* Orders List */
        <div className="space-y-4">
          {orders.map((order) => {
            const itemCount = order.items.reduce((sum, item) => sum + item.qty, 0);
            const dateStr = order.createdAt
              ? new Date(order.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })
              : "Pending";

            // Map status
            const currentStatus = (order.status || "processing").toLowerCase();
            const isCancellable = currentStatus !== "shipped" && currentStatus !== "delivered" && currentStatus !== "cancelled" && currentStatus !== "returned";

            return (
              <div
                key={order.id}
                className="border border-steel/15 rounded-lg overflow-hidden bg-white hover:border-steel/25 transition-all"
              >
                {/* Header Summary Row */}
                <div className="bg-secondary/15 border-b border-steel/10 px-5 py-3 flex flex-wrap justify-between items-center gap-4 text-xs">
                  <div className="flex gap-4">
                    <div>
                      <p className="font-mono text-[9px] uppercase tracking-wider text-steel">
                        Order Placed
                      </p>
                      <p className="font-semibold text-ink mt-0.5">{dateStr}</p>
                    </div>
                    <div>
                      <p className="font-mono text-[9px] uppercase tracking-wider text-steel">
                        Grand Total
                      </p>
                      <p className="font-bold text-ink mt-0.5">{formatPrice(order.total)}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <span className={`inline-flex items-center rounded px-2.5 py-0.5 text-[9px] font-mono font-bold uppercase tracking-wider ${
                      currentStatus === "delivered"
                        ? "bg-green-50 text-green-700 border border-green-200"
                        : currentStatus === "shipped"
                        ? "bg-blue-50 text-blue-700 border border-blue-200"
                        : currentStatus === "cancelled"
                        ? "bg-red-50 text-red-700 border border-red-200"
                        : currentStatus === "returned"
                        ? "bg-amber-50 text-amber-700 border border-amber-200"
                        : "bg-secondary text-ink border border-steel/10"
                    }`}>
                      {currentStatus}
                    </span>
                    <span className="font-mono text-steel text-[10px]">
                      Ref: {order.id.substring(0, 8)}...
                    </span>
                  </div>
                </div>

                {/* Items & Track CTA Row */}
                <div className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  {/* Thumbnails */}
                  <div className="flex items-center gap-2 overflow-x-auto max-w-full pb-1">
                    {order.items.map((item, idx) => (
                      <div
                        key={item.sku || idx}
                        className="h-14 w-14 shrink-0 rounded border border-steel/10 bg-secondary/5 overflow-hidden relative group"
                        title={`${item.name} (${item.qty}x)`}
                      >
                        {item.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center font-display text-base font-bold text-steel/20">
                            {item.name.charAt(0)}
                          </div>
                        )}
                        <span className="absolute bottom-0 right-0 bg-ink text-white font-mono text-[9px] px-1 rounded-tl font-bold select-none">
                          x{item.qty}
                        </span>
                      </div>
                    ))}
                    <div className="ml-2 text-xs text-steel">
                      <p className="font-semibold text-ink">{itemCount} {itemCount === 1 ? "Item" : "Items"}</p>
                      <p className="truncate max-w-[150px]">{order.items[0]?.name}</p>
                    </div>
                  </div>

                  {/* CTA Action */}
                  <div className="flex flex-wrap gap-2 w-full sm:w-auto justify-end">
                    {currentStatus !== "delivered" && currentStatus !== "cancelled" && currentStatus !== "returned" && (
                      <button
                        onClick={() => handleCancelOrder(order.id)}
                        className="flex-1 sm:flex-none border border-rust/35 hover:bg-red-50 text-rust px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider rounded cursor-pointer transition-colors"
                      >
                        Cancel
                      </button>
                    )}
                    {currentStatus === "delivered" && (
                      <button
                        onClick={() => handleReturnOrder(order.id)}
                        className="flex-1 sm:flex-none border border-steel/30 hover:bg-secondary text-steel px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider rounded cursor-pointer transition-colors"
                      >
                        Return
                      </button>
                    )}
                    <Link
                      href={`/account/orders/${order.id}`}
                      className="flex-1 sm:flex-none flex items-center justify-center gap-2 rounded border border-steel/20 hover:border-ink hover:bg-secondary text-ink px-4 py-2 text-xs font-semibold cursor-pointer transition-colors"
                    >
                      <ClipboardCheck className="h-4 w-4" /> Track Order
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
