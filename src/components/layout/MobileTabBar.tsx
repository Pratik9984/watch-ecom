"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Search, ShoppingBag, Heart, User } from "lucide-react";
import { useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { cn } from "@/lib/utils";

export default function MobileTabBar() {
  const pathname = usePathname();
  
  // Read Zustand counts
  const cartItemsCount = useCartStore((state) => state.getItemCount());
  const openCart = useCartStore((state) => state.openCart);
  const wishlistItemsCount = useWishlistStore((state) => state.getCount());

  const handleSearchTap = () => {
    // Dispatch custom event to trigger search dialog in Header
    window.dispatchEvent(new Event("trigger-search-dialog"));
  };

  const tabs = [
    {
      label: "Home",
      icon: Home,
      href: "/",
      active: pathname === "/",
    },
    {
      label: "Search",
      icon: Search,
      action: handleSearchTap,
      active: false,
    },
    {
      label: "Cart",
      icon: ShoppingBag,
      action: openCart,
      active: false,
      badge: cartItemsCount,
    },
    {
      label: "Wishlist",
      icon: Heart,
      href: "/wishlist",
      active: pathname === "/wishlist",
      badge: wishlistItemsCount,
    },
    {
      label: "Account",
      icon: User,
      href: "/account/orders",
      active: pathname.startsWith("/account"),
    },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-steel/15 flex justify-around items-center py-2 px-2 md:hidden shadow-[0_-4px_12px_rgba(0,0,0,0.03)] select-none">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const buttonClass = cn(
          "relative flex flex-col items-center justify-center py-1 px-3.5 rounded-lg text-[10px] font-bold tracking-wide transition-all uppercase font-sans cursor-pointer gap-0.5",
          tab.active ? "text-ink" : "text-steel/70 hover:text-ink"
        );

        const innerContent = (
          <>
            <Icon className="h-5.5 w-5.5 stroke-[1.8]" />
            <span>{tab.label}</span>
            {tab.badge !== undefined && tab.badge > 0 && (
              <span className="absolute top-0 right-3.5 flex h-4 w-4 items-center justify-center rounded-full bg-ink text-[9px] font-bold text-white shadow-sm ring-1 ring-white">
                {tab.badge}
              </span>
            )}
          </>
        );

        if (tab.action) {
          return (
            <button
              key={tab.label}
              onClick={tab.action}
              className={buttonClass}
              aria-label={tab.label}
            >
              {innerContent}
            </button>
          );
        }

        return (
          <Link
            key={tab.label}
            href={tab.href!}
            className={buttonClass}
            aria-label={tab.label}
          >
            {innerContent}
          </Link>
        );
      })}
    </div>
  );
}
