"use client";

import React, { useState, useEffect, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useCartStore } from "@/store/cart-store";
import { useProducts } from "@/contexts/ProductsContext";
import { formatPrice } from "@/lib/utils";
import { db } from "@/lib/firebase/client";
import { collection, query, getDocs, doc, writeBatch } from "firebase/firestore";
import { Loader2, MapPin, ShoppingBag, CreditCard, ChevronRight, Check, Plus, AlertCircle } from "lucide-react";
import { toast } from "sonner";

interface Address {
  id: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { user, profile, loading } = useAuth();
  const { items, clearCart } = useCartStore();
  const { products } = useProducts();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>("");
  const [loadingAddresses, setLoadingAddresses] = useState(false);

  // Coupon
  const [couponCode, setCouponCode] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [activeCoupon, setActiveCoupon] = useState("");

  const [isPending, startTransition] = useTransition();

  // Enforce customer authentication
  useEffect(() => {
    if (!loading && !user) {
      toast.error("Authentication required. Redirecting to login...");
      router.push("/login?redirect=%2Fcheckout");
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-white text-center">
        <Loader2 className="h-8 w-8 animate-spin text-ink" />
        <p className="mt-4 text-xs font-mono text-steel">Verifying customer credentials...</p>
      </div>
    );
  }

  // Load addresses from Firestore
  useEffect(() => {
    if (!user) return;

    const fetchAddresses = async () => {
      try {
        setLoadingAddresses(true);
        if (db && (typeof db.collection === "function" || db.type)) {
          const q = collection(db, "users", user.uid, "addresses");
          const snap = await getDocs(q);
          const list = snap.docs.map((docSnap) => ({
            id: docSnap.id,
            ...docSnap.data(),
          })) as Address[];
          setAddresses(list);

          // Pre-select default address
          const defaultAddress = list.find((a) => a.isDefault);
          if (defaultAddress) {
            setSelectedAddressId(defaultAddress.id);
          } else if (list.length > 0) {
            setSelectedAddressId(list[0].id);
          }
        }
      } catch (e) {
        console.error("❌ Error loading checkout addresses:", e);
      } finally {
        setLoadingAddresses(false);
      }
    };

    fetchAddresses();
  }, [user]);

  // Load Razorpay Script dynamically
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  // Cart item detail lookup
  const cartDetails = items
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      const variant = product?.variants.find((v) => v.sku === item.sku);
      return {
        ...item,
        product,
        variant,
      };
    })
    .filter((item) => item.product && item.variant);

  if (items.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center bg-white px-4 py-16">
        <ShoppingBag className="h-16 w-16 text-steel/20 mb-4" />
        <h1 className="font-display text-2xl font-bold text-ink">Your cart is empty</h1>
        <p className="text-sm text-steel mt-2 max-w-sm">
          You need to add products to your cart before proceeding to checkout.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex items-center gap-2 rounded-md bg-ink hover:bg-black text-white px-6 py-3 text-sm font-semibold tracking-wide cursor-pointer transition-colors"
        >
          Browse Shop <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  const subtotal = cartDetails.reduce(
    (sum, item) => sum + (item.variant?.price || 0) * item.qty,
    0
  );

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = couponCode.trim().toUpperCase();

    if (cleanCode === "WELCOME5") {
      const discount = Math.round(subtotal * 0.05);
      setAppliedDiscount(discount);
      setActiveCoupon("WELCOME5");
      toast.success(`Coupon 'WELCOME5' applied! 5% discount (₹${discount}) added.`);
    } else {
      toast.error("Invalid coupon code. Try 'WELCOME5'");
    }
  };

  const getShippingAddress = () => {
    const selected = addresses.find((a) => a.id === selectedAddressId);
    if (!selected) return null;
    return {
      fullName: selected.fullName,
      phone: selected.phone,
      line1: selected.line1,
      city: selected.city,
      state: selected.state,
      pincode: selected.pincode,
      email: user?.email || "",
    };
  };

  const handlePlaceOrder = async () => {
    const address = getShippingAddress();
    if (!address) {
      toast.error("Please provide or select a complete shipping address.");
      return;
    }

    startTransition(async () => {
      try {
        // 1. Create order token via backend
        const response = await fetch("/api/razorpay/create-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items }),
        });

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.error || "Failed to create order token");
        }

        const orderData = await response.json();

        // 2. Handle Mock order checkout bypass (for local dev without keys)
        if (orderData.isMock) {
          toast.info("Processing simulated mock checkout...");
          
          const verifyRes = await fetch("/api/razorpay/verify-payment", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              razorpay_order_id: orderData.orderId,
              razorpay_payment_id: `mock_pay_${Date.now()}`,
              razorpay_signature: "mock_signature",
              shippingAddress: address,
              userId: user?.uid || `guest_${Date.now()}`,
              items: items,
              isMock: true,
            }),
          });

          if (!verifyRes.ok) {
            const errVerify = await verifyRes.json();
            throw new Error(errVerify.error || "Failed to complete mock payment validation");
          }

          const verifyData = await verifyRes.json();
          toast.success("Simulated checkout successful!");
          clearCart();
          router.push(`/checkout/success?id=${verifyData.orderId}`);
          return;
        }

        // 3. Handle live Razorpay checkout verification
        if (!(window as any).Razorpay) {
          throw new Error("Razorpay checkout SDK failed to load. Check your internet connection.");
        }

        const options = {
          key: orderData.keyId,
          amount: orderData.amount,
          currency: orderData.currency,
          name: "Chronos",
          description: "Luxury Watchmaking Purchase",
          order_id: orderData.orderId,
          prefill: {
            name: profile?.displayName || user?.displayName || "",
            email: user?.email || "",
            contact: profile?.phone || "",
          },
          theme: {
            color: "#16140F", // Monochromatic ink theme matching styling rules
          },
          handler: async function (response: any) {
            try {
              toast.loading("Verifying payment transaction...");
              
              const verifyRes = await fetch("/api/razorpay/verify-payment", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                  shippingAddress: address,
                  userId: user?.uid || `guest_${Date.now()}`,
                  items: items,
                  isMock: false,
                }),
              });

              if (!verifyRes.ok) {
                const errVerify = await verifyRes.json();
                throw new Error(errVerify.error || "Payment verification failed");
              }

              const verifyData = await verifyRes.json();
              toast.dismiss();
              toast.success("Payment successful! Order placed.");
              clearCart();
              router.push(`/checkout/success?id=${verifyData.orderId}`);
            } catch (err: any) {
              console.error(err);
              toast.dismiss();
              toast.error(err.message || "Payment verification failed.");
            }
          },
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.open();
      } catch (err: any) {
        console.error("❌ Place order process failed:", err);
        toast.error(err.message || "Failed to process transaction.");
      }
    });
  };

  const shippingFee = subtotal >= 999 ? 0 : 99;
  const finalTotal = subtotal + shippingFee - appliedDiscount;

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink md:text-3xl mb-8">
          Checkout
        </h1>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Column: Shipping details */}
          <div className="lg:col-span-7 space-y-6">
            {/* Logged In Address Book selection */}
            <div className="border border-steel/15 rounded-lg p-6 bg-white space-y-4">
              <h2 className="text-base font-bold text-ink flex items-center gap-2 border-b border-steel/10 pb-3">
                <MapPin className="h-4.5 w-4.5 text-steel" /> Select Shipping Address
              </h2>

              {loadingAddresses ? (
                <div className="flex justify-center py-4">
                  <Loader2 className="h-6 w-6 animate-spin text-steel" />
                </div>
              ) : addresses.length === 0 ? (
                <div className="text-center py-6 space-y-3">
                  <p className="text-sm text-steel">No addresses saved in your profile yet.</p>
                  <Link
                    href="/account/addresses"
                    className="inline-block rounded bg-ink hover:bg-black text-white px-4 py-2 text-xs font-semibold cursor-pointer"
                  >
                    Create Address
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3">
                  {addresses.map((addr) => (
                    <button
                      key={addr.id}
                      onClick={() => setSelectedAddressId(addr.id)}
                      className={`text-left p-4 rounded-lg border text-sm flex items-start gap-3 transition-all ${
                        selectedAddressId === addr.id
                          ? "border-ink bg-secondary/20 font-semibold"
                          : "border-steel/10 hover:border-steel/20 bg-white"
                      }`}
                    >
                      <div className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        selectedAddressId === addr.id ? "border-ink bg-ink text-white" : "border-steel/30 bg-white"
                      }`}>
                        {selectedAddressId === addr.id && <Check className="h-3 w-3 stroke-[3]" />}
                      </div>
                      <div>
                        <p className="font-bold text-ink">{addr.fullName}</p>
                        <p className="text-steel text-xs mt-0.5">
                          {addr.line1}, {addr.line2 && `${addr.line2}, `} {addr.city}, {addr.state} - {addr.pincode}
                        </p>
                        <p className="text-steel text-[11px] mt-1 font-mono">Contact: {addr.phone}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>      </div>

          {/* Right Column: Order summary and payment */}
          <div className="lg:col-span-5 space-y-6">
            <div className="border border-steel/15 rounded-lg p-6 bg-white space-y-5">
              <h2 className="text-base font-bold text-ink flex items-center gap-2 border-b border-steel/10 pb-3">
                <ShoppingBag className="h-4.5 w-4.5 text-steel" /> Order Summary
              </h2>

              {/* Items Summary list */}
              <div className="divide-y divide-steel/5 max-h-[25vh] overflow-y-auto pr-1">
                {cartDetails.map((item) => (
                  <div key={item.sku} className="flex justify-between items-start py-2.5 first:pt-0 last:pb-0 text-xs">
                    <div className="min-w-0 pr-4">
                      <p className="font-bold text-ink truncate">{item.product?.name}</p>
                      <p className="text-[10px] text-steel mt-0.5">
                        Qty: {item.qty} &middot; {item.variant?.flavor} &middot; {item.variant?.size}
                      </p>
                    </div>
                    <span className="font-bold text-ink shrink-0">
                      {formatPrice((item.variant?.price || 0) * item.qty)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Coupon Form */}
              <form onSubmit={handleApplyCoupon} className="flex gap-2 pt-2 border-t border-steel/10">
                <input
                  type="text"
                  placeholder="Coupon code (WELCOME5)"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="flex-1 rounded border border-steel/20 bg-white px-3 py-1.5 text-xs outline-none focus:border-ink uppercase font-mono"
                />
                <button
                  type="submit"
                  className="rounded bg-ink hover:bg-black text-white px-4 py-1.5 text-xs font-semibold cursor-pointer transition-colors shrink-0"
                >
                  Apply
                </button>
              </form>

              {/* Bill Details */}
              <div className="space-y-2.5 text-xs pt-4 border-t border-steel/10">
                <div className="flex justify-between text-steel">
                  <span>Subtotal:</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                {appliedDiscount > 0 && (
                  <div className="flex justify-between text-green-700 font-semibold">
                    <span>Coupon Discount ({activeCoupon}):</span>
                    <span>-{formatPrice(appliedDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-steel">
                  <span>Delivery Charges:</span>
                  <span>{shippingFee === 0 ? "FREE" : formatPrice(shippingFee)}</span>
                </div>
                <div className="flex justify-between items-center text-sm font-bold text-ink pt-3 border-t border-steel/5">
                  <span>Grand Total:</span>
                  <span>{formatPrice(finalTotal)}</span>
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={handlePlaceOrder}
                disabled={isPending}
                className="w-full flex items-center justify-center gap-2 rounded-md bg-ink hover:bg-black text-white py-3 text-sm font-semibold tracking-wide cursor-pointer transition-colors disabled:opacity-50 mt-4"
              >
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Preparing Checkout...
                  </>
                ) : (
                  <>
                    <CreditCard className="h-4 w-4" /> Place Order
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
