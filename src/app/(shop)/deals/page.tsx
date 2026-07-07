"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Tag, Check, Copy, AlertCircle, ShoppingBag, ArrowRight } from "lucide-react";
import { toast } from "sonner";

interface Coupon {
  code: string;
  discount: string;
  description: string;
  minSpend?: number;
  expiry: string;
  terms: string;
}

export default function DealsPage() {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const coupons: Coupon[] = [
    {
      code: "PROTEIN10",
      discount: "Flat ₹100 Off",
      description: "Get flat ₹100 discount on your order subtotal. Applicable on all premium timepieces.",
      minSpend: 999,
      expiry: "Valid till 31st Dec 2026",
      terms: "Valid on orders above ₹999. Can be combined with free shipping offers."
    },
    {
      code: "WELCOME5",
      discount: "5% Off Storewide",
      description: "Special onboarding coupon for your first purchase of handcrafted Chronos watches.",
      expiry: "Limited Time Offer",
      terms: "No minimum spend required. Single-use coupon per user account."
    },
    {
      code: "BULK15",
      discount: "Flat 15% Off Combos",
      description: "Big savings when you stock up. Applicable on box sets and select automatic series.",
      minSpend: 4999,
      expiry: "Valid till 31st Dec 2026",
      terms: "Valid on order totals above ₹4,999. Applicable on classic collections only."
    }
  ];

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    toast.success(`Coupon code "${code}" copied to clipboard!`);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-12">
        {/* Page Header */}
        <div className="border-b border-steel/10 pb-6">
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink md:text-3xl">
            Active Deals & Coupons
          </h1>
          <p className="mt-1 text-sm text-steel">
            Copy discount codes to apply during checkout. Enjoy free delivery on order subtotals above ₹999.
          </p>
        </div>

        {/* Coupons Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {coupons.map((coupon) => (
            <div
              key={coupon.code}
              className="flex flex-col justify-between border border-steel/15 rounded-xl bg-white overflow-hidden hover:border-steel/25 transition-all shadow-xs"
            >
              {/* Promo Detail */}
              <div className="p-6 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="bg-secondary/35 rounded-lg p-2.5 shrink-0">
                    <Tag className="h-5 w-5 text-ink" />
                  </div>
                  <div className="text-right">
                    <span className="inline-block text-[10px] font-mono font-bold uppercase tracking-wider text-green-700 bg-green-50 border border-green-200 px-2 py-0.5 rounded">
                      Active Code
                    </span>
                    <p className="text-[10px] text-steel mt-1.5 font-mono">{coupon.expiry}</p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <h2 className="text-lg font-bold text-ink font-display">{coupon.discount}</h2>
                  <p className="text-xs text-steel leading-relaxed select-text">
                    {coupon.description}
                  </p>
                </div>
              </div>

              {/* Code Copier Bar */}
              <div className="bg-secondary/15 border-t border-steel/10 p-5 space-y-4">
                <div className="flex items-center justify-between gap-3 border border-dashed border-steel/30 rounded-lg p-2.5 bg-white">
                  <span className="font-mono text-sm font-bold text-ink tracking-wider pl-1.5 select-all">
                    {coupon.code}
                  </span>
                  <button
                    onClick={() => handleCopyCode(coupon.code)}
                    className="flex items-center gap-1.5 rounded bg-ink hover:bg-black text-white px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors"
                  >
                    {copiedCode === coupon.code ? (
                      <>
                        <Check className="h-3.5 w-3.5" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> Copy Code
                      </>
                    )}
                  </button>
                </div>

                <div className="flex gap-1.5 items-start text-[10px] text-steel leading-relaxed">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                  <p className="select-text">
                    <strong>Terms:</strong> {coupon.terms}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Special Merchandising Banners */}
        <div className="border border-steel/15 rounded-xl bg-white overflow-hidden p-6 sm:p-8 flex flex-col md:flex-row justify-between items-center gap-6 shadow-xs">
          <div className="space-y-2 text-center md:text-left">
            <h2 className="text-lg font-bold text-ink font-display">Need assistance choosing a model?</h2>
            <p className="text-xs text-steel max-w-lg leading-relaxed select-text">
              Explore our sizing guide or schedule a complimentary virtual horology consultation to find the perfect dial for your wrist profile.
            </p>
          </div>
          <Link
            href="/shop"
            className="flex items-center gap-2 rounded-md bg-ink hover:bg-black text-white px-6 py-3 text-sm font-semibold tracking-wide cursor-pointer transition-colors shrink-0"
          >
            Explore Collections <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
