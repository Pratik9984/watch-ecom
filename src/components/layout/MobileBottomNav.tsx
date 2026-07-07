"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Search, ShoppingBag, Heart, User } from "lucide-react";
import { useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { cn } from "@/lib/utils";

export default function MobileBottomNav() {
  const pathname = usePathname();
  
  // Read Zustand counts and drawers
  const cartItemsCount = useCartStore((state) => state.getItemCount());
  const openCart = useCartStore((state) => state.openCart);
  const wishlistItemsCount = useWishlistStore((state) => state.getCount());

  const handleSearchTap = (e: React.MouseEvent) => {
    e.preventDefault();
    // Dispatch custom event to trigger search dialog in Header
    window.dispatchEvent(new Event("trigger-search-dialog"));
  };

  const navItems = [
    {
      label: "Home",
      href: "/",
      icon: Home,
      isActive: pathname === "/",
    },
    {
      label: "Search",
      href: "#search",
      icon: Search,
      action: handleSearchTap,
      isActive: false,
    },
    {
      label: "Cart",
      href: "/cart",
      icon: ShoppingBag,
      isActive: pathname === "/cart",
      badge: cartItemsCount,
    },
    {
      label: "Wishlist",
      href: "/wishlist",
      icon: Heart,
      isActive: pathname === "/wishlist",
      badge: wishlistItemsCount,
    },
    {
      label: "Account",
      href: "/account/orders",
      icon: User,
      isActive: pathname.startsWith("/account"),
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 h-16 border-t border-steel/15 bg-white/95 backdrop-blur-md px-4 md:hidden shadow-[0_-4px_12px_rgba(0,0,0,0.03)] select-none">
      <div className="flex h-full items-center justify-between">
        {navItems.map((item) => {
          const Icon = item.icon;
          const buttonClass = cn(
            "relative flex h-full flex-col items-center justify-center flex-1 py-1 transition-all duration-200 cursor-pointer gap-0.5",
            item.isActive ? "text-ink font-semibold scale-105" : "text-steel hover:text-ink"
          );

          const innerContent = (
            <>
              <div className="relative">
                <Icon className={cn("h-5 w-5", item.isActive ? "stroke-[2.5]" : "stroke-[1.8]")} />
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute -right-2.5 -top-2.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-ink text-[9px] font-bold text-white ring-1 ring-white animate-in scale-in">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] tracking-wide leading-none font-bold uppercase font-sans">{item.label}</span>
            </>
          );

          if (item.action) {
            return (
              <button
                key={item.label}
                onClick={item.action}
                className={buttonClass}
                aria-label={item.label}
              >
                {innerContent}
              </button>
            );
          }

          return (
            <Link
              key={item.label}
              href={item.href}
              className={buttonClass}
              aria-label={item.label}
            >
              {innerContent}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
