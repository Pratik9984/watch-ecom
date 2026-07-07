"use client";

import Link from "next/link";
import { CATEGORIES } from "@/constants/categories";
import { SheetClose } from "@/components/ui/sheet";
import { User, Heart, ShoppingBag, Percent, BookOpen, Info, ShieldAlert } from "lucide-react";

export default function MobileNav() {
  return (
    <div className="flex flex-col h-full bg-bone px-2 py-4">
      <div className="space-y-6">
        <div>
          <h2 className="px-3 text-xs font-mono font-bold tracking-[0.2em] text-steel uppercase">
            Shop Categories
          </h2>
          <div className="mt-3 flex flex-col space-y-1">
            {CATEGORIES.map((cat) => (
              <SheetClose
                key={cat.slug}
                nativeButton={false}
                render={
                  <Link
                    href={`/category/${cat.slug}`}
                    className="flex items-center px-3 py-2 text-sm font-medium text-ink hover:bg-secondary hover:text-steel rounded-md transition-colors"
                  />
                }
              >
                {cat.name}
              </SheetClose>
            ))}
          </div>
        </div>

        <hr className="border-steel/10 mx-3" />

        <div>
          <h2 className="px-3 text-xs font-mono font-bold tracking-[0.2em] text-steel uppercase">
            Quick Links
          </h2>
          <div className="mt-3 flex flex-col space-y-1">
            <SheetClose
              nativeButton={false}
              render={
                <Link
                  href="/shop"
                  className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-ink hover:bg-secondary hover:text-steel rounded-md transition-colors"
                />
              }
            >
              <ShoppingBag className="h-4 w-4 text-steel" />
              All Products
            </SheetClose>
            <SheetClose
              nativeButton={false}
              render={
                <Link
                  href="/deals"
                  className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-ink hover:bg-secondary hover:text-steel rounded-md transition-colors"
                />
              }
            >
              <Percent className="h-4 w-4 text-steel" />
              Deals & Offers
            </SheetClose>
            <SheetClose
              nativeButton={false}
              render={
                <Link
                  href="/wishlist"
                  className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-ink hover:bg-secondary hover:text-steel rounded-md transition-colors"
                />
              }
            >
              <Heart className="h-4 w-4 text-steel" />
              My Wishlist
            </SheetClose>
            <SheetClose
              nativeButton={false}
              render={
                <Link
                  href="/account"
                  className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-ink hover:bg-secondary hover:text-steel rounded-md transition-colors"
                />
              }
            >
              <User className="h-4 w-4 text-steel" />
              My Account
            </SheetClose>
          </div>
        </div>

        <hr className="border-steel/10 mx-3" />

        <div>
          <h2 className="px-3 text-xs font-mono font-bold tracking-[0.2em] text-steel uppercase">
            Information
          </h2>
          <div className="mt-3 flex flex-col space-y-1">
            <SheetClose
              nativeButton={false}
              render={
                <Link
                  href="/about"
                  className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-ink hover:bg-secondary hover:text-steel rounded-md transition-colors"
                />
              }
            >
              <Info className="h-4 w-4 text-steel" />
              About Us
            </SheetClose>
            <SheetClose
              nativeButton={false}
              render={
                <Link
                  href="/faq"
                  className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-ink hover:bg-secondary hover:text-steel rounded-md transition-colors"
                />
              }
            >
              <BookOpen className="h-4 w-4 text-steel" />
              FAQs
            </SheetClose>
            <SheetClose
              nativeButton={false}
              render={
                <Link
                  href="/policies/shipping"
                  className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-ink hover:bg-secondary hover:text-steel rounded-md transition-colors"
                />
              }
            >
              <ShieldAlert className="h-4 w-4 text-steel" />
              Shipping & Returns
            </SheetClose>
          </div>
        </div>
      </div>

      <div className="mt-auto p-3 text-center">
        <p className="macro-strip text-xxs text-steel/60">
          SWISS MOVEMENT &middot; 2-YEAR WARRANTY
        </p>
      </div>
    </div>
  );
}
