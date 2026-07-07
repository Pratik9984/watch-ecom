"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase/client";
import { collection, query, where, getDocs, limit, doc, getDoc } from "firebase/firestore";
import { ShoppingBag, MapPin, User, ArrowRight, ShieldCheck, Mail, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";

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

export default function AccountPage() {
  const { user, profile } = useAuth();
  const [orderCount, setOrderCount] = useState<number | null>(null);
  const [defaultAddress, setDefaultAddress] = useState<Address | null>(null);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchStats = async () => {
      try {
        setLoadingStats(true);
        
        // 1. Fetch order count
        if (db && (typeof db.collection === "function" || db.type)) {
          const ordersQuery = query(
            collection(db, "orders"),
            where("userId", "==", user.uid)
          );
          const ordersSnap = await getDocs(ordersQuery);
          setOrderCount(ordersSnap.size);
        } else {
          setOrderCount(0);
        }

        // 2. Fetch default address
        if (db && (typeof db.collection === "function" || db.type)) {
          const addressQuery = query(
            collection(db, "users", user.uid, "addresses"),
            where("isDefault", "==", true),
            limit(1)
          );
          const addressSnap = await getDocs(addressQuery);
          if (!addressSnap.empty) {
            const addressDoc = addressSnap.docs[0];
            setDefaultAddress({
              id: addressDoc.id,
              ...addressDoc.data(),
            } as Address);
          } else {
            // Take first available address if no default is marked
            const allAddressesQuery = query(
              collection(db, "users", user.uid, "addresses"),
              limit(1)
            );
            const allAddressesSnap = await getDocs(allAddressesQuery);
            if (!allAddressesSnap.empty) {
              const addressDoc = allAddressesSnap.docs[0];
              setDefaultAddress({
                id: addressDoc.id,
                ...addressDoc.data(),
              } as Address);
            }
          }
        }
      } catch (e) {
        console.error("❌ Error fetching dashboard statistics:", e);
      } finally {
        setLoadingStats(false);
      }
    };

    fetchStats();
  }, [user]);

  if (!user) return null;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink md:text-3xl">
          Welcome, {profile?.displayName || user.displayName || "Customer"}
        </h1>
        <p className="mt-1 text-sm text-steel">
          Manage your orders, profile details, and address configurations from one place.
        </p>
      </div>

      {/* Stats Summary Widgets */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
        
        {/* Widget 1: Order Stats */}
        <div className="col-span-1 border border-steel/15 rounded-lg p-4 md:p-5 bg-white flex flex-col justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 md:h-10 md:w-10 items-center justify-center rounded-md bg-secondary text-ink shrink-0">
              <ShoppingBag className="h-4.5 w-4.5 md:h-5 md:w-5" />
            </div>
            <div>
              <p className="font-mono text-[9px] uppercase tracking-widest text-steel">
                Orders
              </p>
              <p className="text-base md:text-xl font-bold text-ink mt-0.5 leading-none">
                {loadingStats ? "..." : orderCount ?? 0}
              </p>
            </div>
          </div>
          <Link
            href="/account/orders"
            className="flex items-center gap-1 text-[10px] md:text-xs font-bold text-ink hover:underline mt-4 pt-3.5 border-t border-steel/5"
          >
            <span>History</span> <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {/* Widget 2: Addresses */}
        <div className="col-span-1 border border-steel/15 rounded-lg p-4 md:p-5 bg-white flex flex-col justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 md:h-10 md:w-10 items-center justify-center rounded-md bg-secondary text-ink shrink-0">
              <MapPin className="h-4.5 w-4.5 md:h-5 md:w-5" />
            </div>
            <div className="overflow-hidden">
              <p className="font-mono text-[9px] uppercase tracking-widest text-steel">
                Address
              </p>
              <p className="text-xs md:text-sm font-semibold text-ink mt-0.5 truncate leading-none">
                {loadingStats ? "..." : defaultAddress ? `${defaultAddress.city}` : "Empty"}
              </p>
            </div>
          </div>
          <Link
            href="/account/addresses"
            className="flex items-center gap-1 text-[10px] md:text-xs font-bold text-ink hover:underline mt-4 pt-3.5 border-t border-steel/5"
          >
            <span>Manage</span> <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {/* Widget 3: Account Verification (spans 2 columns on mobile, 1 on desktop) */}
        <div className="col-span-2 md:col-span-1 border border-steel/15 rounded-lg p-4 md:p-5 bg-white flex flex-col justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 md:h-10 md:w-10 items-center justify-center rounded-md bg-secondary text-ink shrink-0">
              <ShieldCheck className="h-4.5 w-4.5 md:h-5 md:w-5" />
            </div>
            <div>
              <p className="font-mono text-[9px] uppercase tracking-widest text-steel">
                Account Status
              </p>
              <p className="text-[10px] md:text-xs font-bold text-green-700 mt-0.5 tracking-wider">
                ACTIVE CUSTOMER
              </p>
            </div>
          </div>
          <Link
            href="/account/profile"
            className="flex items-center gap-1 text-[10px] md:text-xs font-bold text-ink hover:underline mt-4 pt-3.5 border-t border-steel/5"
          >
            <span>Edit Profile</span> <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>

      {/* Detailed Info Blocks */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Profile Card */}
        <div className="border border-steel/15 rounded-lg p-6 bg-white space-y-4">
          <h2 className="text-base font-bold text-ink flex items-center gap-2 border-b border-steel/10 pb-3">
            <User className="h-4.5 w-4.5 text-steel" /> Profile Overview
          </h2>
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-steel font-medium">Display Name:</span>
              <span className="text-ink font-bold">{profile?.displayName || "Not set"}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-steel font-medium">Email Address:</span>
              <span className="text-ink font-semibold flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-steel" /> {user.email}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-steel font-medium">Phone Number:</span>
              <span className="text-ink font-semibold">{profile?.phone || user.phoneNumber || "Not linked"}</span>
            </div>
          </div>
        </div>

        {/* Default Shipping Address Detail */}
        <div className="border border-steel/15 rounded-lg p-6 bg-white space-y-4">
          <h2 className="text-base font-bold text-ink flex items-center gap-2 border-b border-steel/10 pb-3">
            <MapPin className="h-4.5 w-4.5 text-steel" /> Default Address
          </h2>
          {loadingStats ? (
            <p className="text-sm text-steel">Loading address...</p>
          ) : defaultAddress ? (
            <div className="text-sm space-y-1">
              <p className="font-bold text-ink flex items-center gap-1.5">
                {defaultAddress.fullName}
                {defaultAddress.isDefault && (
                  <span className="bg-ink text-white text-[9px] px-2 py-0.5 rounded font-mono font-bold">
                    DEFAULT
                  </span>
                )}
              </p>
              <p className="text-steel">{defaultAddress.line1}</p>
              {defaultAddress.line2 && <p className="text-steel">{defaultAddress.line2}</p>}
              <p className="text-steel">
                {defaultAddress.city}, {defaultAddress.state} - <span className="font-mono font-semibold text-ink">{defaultAddress.pincode}</span>
              </p>
              <p className="text-steel mt-2">Phone: {defaultAddress.phone}</p>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-4 text-center">
              <p className="text-sm text-steel">No default shipping address set.</p>
              <Link
                href="/account/addresses"
                className="mt-2 text-xs font-bold text-ink underline hover:text-black"
              >
                Add shipping address
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
