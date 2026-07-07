"use client";

import React, { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase/client";
import { doc, onSnapshot, updateDoc } from "firebase/firestore";
import { formatPrice } from "@/lib/utils";
import {
  Loader2,
  ArrowLeft,
  MapPin,
  Calendar,
  CheckCircle,
  Truck,
  PackageCheck,
  ShoppingBag,
  CreditCard,
  ShieldAlert
} from "lucide-react";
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

interface OrderAddress {
  fullName: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
}

interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  address: OrderAddress;
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentId: string;
  createdAt: string;
  status?: "processing" | "shipped" | "delivered";
}

export default function OrderDetailPage() {
  const { id } = useParams() as { id: string };
  const { user } = useAuth();
  const router = useRouter();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!id || !user) return;
    if (!db) return;

    setLoading(true);
    const docRef = doc(db, "orders", id);
    
    const unsubscribe = onSnapshot(
      docRef,
      (snap) => {
        if (snap.exists()) {
          setOrder({ id: snap.id, ...snap.data() } as Order);
        } else {
          toast.error("Order details not found.");
        }
        setLoading(false);
      },
      (err) => {
        console.error("❌ Error loading order details in real-time:", err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [id, user]);

  const handleCancelOrder = async () => {
    if (!order || !db) return;
    if (!confirm("Are you sure you want to cancel this order? This action cannot be undone.")) return;

    startTransition(async () => {
      try {
        const docRef = doc(db, "orders", order.id);
        await updateDoc(docRef, { status: "cancelled" });
        toast.success("Order cancelled successfully.");
      } catch (err: any) {
        console.error(err);
        toast.error("Failed to cancel order. Please try again.");
      }
    });
  };

  const handleReturnOrder = async () => {
    if (!order || !db) return;
    if (!confirm("Are you sure you want to return this timepiece? We will request a pickup at your delivery address.")) return;

    startTransition(async () => {
      try {
        const docRef = doc(db, "orders", order.id);
        await updateDoc(docRef, { status: "returned" });
        toast.success("Return request submitted successfully.");
      } catch (err: any) {
        console.error(err);
        toast.error("Failed to submit return request. Please try again.");
      }
    });
  };

  const handleSimulateStatus = async (newStatus: "processing" | "shipped" | "delivered") => {
    if (!order || !db) return;
    
    startTransition(async () => {
      try {
        const docRef = doc(db, "orders", order.id);
        await updateDoc(docRef, { status: newStatus });
        toast.success(`Order status updated to: ${newStatus.toUpperCase()}`);
        
        // Refresh local state
        setOrder((prev) => prev ? { ...prev, status: newStatus } : null);
      } catch (err: any) {
        console.error(err);
        toast.error("Failed to update status in Firestore.");
      }
    });
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center bg-white">
        <Loader2 className="h-8 w-8 animate-spin text-ink" />
        <p className="mt-4 font-mono text-xs uppercase tracking-widest text-steel">
          Loading order details...
        </p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-12 space-y-4">
        <p className="text-sm text-steel">Order not found.</p>
        <Link
          href="/account/orders"
          className="text-xs font-bold text-ink underline hover:text-black"
        >
          Back to Order History
        </Link>
      </div>
    );
  }

  const dateStr = order.createdAt
    ? new Date(order.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      })
    : "Pending";

  const currentStatus = (order.status || "processing").toLowerCase();
  const isCancellable = currentStatus !== "shipped" && currentStatus !== "delivered" && currentStatus !== "cancelled" && currentStatus !== "returned";

  // Timeline Step calculation
  const steps = [
    {
      title: "Order Placed",
      description: "Payment confirmed, reference code registered.",
      icon: CheckCircle,
      isCompleted: true,
      time: dateStr
    },
    {
      title: "Processing",
      description: "Item packaging and watch verification complete.",
      icon: ShoppingBag,
      isCompleted: true,
      time: "Processed"
    },
    {
      title: "Shipped",
      description: "Dispatched via Delivery Express (Ref: PP9081232).",
      icon: Truck,
      isCompleted: currentStatus === "shipped" || currentStatus === "delivered",
      time: currentStatus === "shipped" || currentStatus === "delivered" ? "In Transit" : "Pending"
    },
    {
      title: "Delivered",
      description: "Package successfully handed off at destination.",
      icon: PackageCheck,
      isCompleted: currentStatus === "delivered",
      time: currentStatus === "delivered" ? "Delivered" : "Pending"
    }
  ];

  return (
    <div className="space-y-8 text-left">
      {/* Top action header */}
      <div className="flex flex-row justify-between items-center border-b border-steel/10 pb-5">
        <Link
          href="/account/orders"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-steel hover:text-ink transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to History
        </Link>

        {currentStatus !== "delivered" && currentStatus !== "cancelled" && currentStatus !== "returned" && (
          <button
            onClick={handleCancelOrder}
            disabled={isPending}
            className="px-4 py-2 border border-rust/35 text-rust bg-white hover:bg-red-50 text-[10px] font-mono font-bold uppercase tracking-wider rounded transition-all active:scale-98 cursor-pointer"
          >
            {isPending ? "Cancelling..." : "Cancel Order"}
          </button>
        )}

        {currentStatus === "delivered" && (
          <button
            onClick={handleReturnOrder}
            disabled={isPending}
            className="px-4 py-2 border border-steel/30 text-steel bg-white hover:bg-secondary text-[10px] font-mono font-bold uppercase tracking-wider rounded transition-all active:scale-98 cursor-pointer"
          >
            {isPending ? "Submitting..." : "Return Order"}
          </button>
        )}
      </div>

      {currentStatus === "cancelled" && (
        <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-4 text-xs font-mono flex items-center gap-3">
          <ShieldAlert className="h-5.5 w-5.5 text-red-600 shrink-0 stroke-[1.8]" />
          <div>
            <p className="font-bold uppercase tracking-wider">Order Cancelled</p>
            <p className="text-[10px] text-red-700 mt-0.5 leading-relaxed font-sans">
              This transaction has been terminated. A refund will be credited back to your original payment method within 5-7 business days.
            </p>
          </div>
        </div>
      )}

      {currentStatus === "returned" && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-lg p-4 text-xs font-mono flex items-center gap-3 text-left">
          <ShieldAlert className="h-5.5 w-5.5 text-amber-600 shrink-0 stroke-[1.8]" />
          <div>
            <p className="font-bold uppercase tracking-wider">Timepiece Returned</p>
            <p className="text-[10px] text-amber-700 mt-0.5 leading-relaxed font-sans">
              A reverse pickup courier has been dispatched. Once our service center verifies the watch seals, your refund will be completed.
            </p>
          </div>
        </div>
      )}

      {/* Main Order Details layout */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left 2 Columns: Items & Address details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Timeline Tracking Block */}
          <div className="border border-steel/15 rounded-lg p-6 bg-white space-y-6">
            <h2 className="text-base font-bold text-ink border-b border-steel/10 pb-3 uppercase tracking-wide">
              Shipment Status Timeline
            </h2>

            {/* Vertical Progress Bar */}
            <div className="space-y-8 relative pl-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-steel/10">
              {steps.map((step, idx) => {
                const Icon = step.icon;
                return (
                  <div key={idx} className="relative flex gap-4 items-start">
                    {/* Circle Node indicator */}
                    <div className={`absolute -left-6 flex h-4.5 w-4.5 items-center justify-center rounded-full border-2 transition-all ${
                      step.isCompleted
                        ? "bg-ink border-ink text-white"
                        : "bg-white border-steel/20 text-steel"
                    }`}>
                      {step.isCompleted && <div className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />}
                    </div>

                    <div className="flex-1 text-xs">
                      <div className="flex justify-between items-start gap-4">
                        <h3 className={`font-bold uppercase tracking-wide ${
                          step.isCompleted ? "text-ink" : "text-steel"
                        }`}>
                          {step.title}
                        </h3>
                        <span className={`font-mono text-[9px] uppercase tracking-wider font-bold rounded px-2 py-0.5 ${
                          step.isCompleted ? "bg-secondary text-ink" : "bg-secondary/50 text-steel"
                        }`}>
                          {step.time}
                        </span>
                      </div>
                      <p className="text-steel mt-1 text-xs leading-relaxed max-w-md">
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Items Summary list */}
          <div className="border border-steel/15 rounded-lg p-6 bg-white space-y-4">
            <h2 className="text-base font-bold text-ink border-b border-steel/10 pb-3 uppercase tracking-wide">
              Order Receipt Details
            </h2>
            <div className="divide-y divide-steel/5">
              {order.items.map((item) => (
                <div key={item.sku} className="flex justify-between items-start py-4 first:pt-0 last:pb-0 text-sm">
                  <div className="min-w-0 pr-4">
                    <p className="font-bold text-ink leading-tight truncate">{item.name}</p>
                    <p className="text-xs text-steel mt-1 font-semibold flex items-center gap-1.5">
                      <span>Flavor: {item.flavor}</span>
                      <span className="h-1 w-1 rounded-full bg-steel/20" />
                      <span>Size: {item.size}</span>
                      <span className="h-1 w-1 rounded-full bg-steel/20" />
                      <span>Qty: {item.qty}</span>
                    </p>
                  </div>
                  <span className="font-bold text-ink shrink-0">
                    {formatPrice(item.price * item.qty)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 1 Column: Summary details */}
        <div className="space-y-6">
          {/* Shipping Address */}
          <div className="border border-steel/15 rounded-lg p-5 bg-white space-y-3">
            <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-steel border-b border-steel/10 pb-2 flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" /> Delivery Destination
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

          {/* Billing Breakdown */}
          <div className="border border-steel/15 rounded-lg p-5 bg-white space-y-3">
            <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-steel border-b border-steel/10 pb-2">
              Payment Summary
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-steel">
                <span>Subtotal:</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-steel">
                <span>Delivery:</span>
                <span>{order.shippingFee === 0 ? "FREE" : formatPrice(order.shippingFee)}</span>
              </div>
              <div className="flex justify-between items-center text-sm font-bold text-ink pt-3 border-t border-steel/5">
                <span>Total Paid:</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>
            
            <div className="bg-secondary/20 rounded p-3 text-[10px] font-mono text-steel space-y-1 mt-4">
              <div className="flex items-center justify-between">
                <span>Payment Mode:</span>
                <span className="font-bold text-ink">Razorpay (Paid)</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Transaction Ref:</span>
                <span className="font-bold text-ink select-all">{order.paymentId.substring(0, 15)}...</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
