"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Search, Heart, ShoppingBag, User, Menu, ChevronDown } from "lucide-react";
import { useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { cn } from "@/lib/utils";
import { CATEGORIES } from "@/constants/categories";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import MobileNav from "./MobileNav";
import CartDrawer from "@/components/cart/CartDrawer";
import SearchDialog from "./SearchDialog";

export default function Header() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Listen for search trigger from bottom tab bar
  useEffect(() => {
    const handleOpenSearch = () => setIsSearchOpen(true);
    window.addEventListener("trigger-search-dialog", handleOpenSearch);
    return () => window.removeEventListener("trigger-search-dialog", handleOpenSearch);
  }, []);

  // Read Zustand state & actions
  const cartItemsCount = useCartStore((state) => state.getItemCount());
  const openCart = useCartStore((state) => state.openCart);
  const wishlistItemsCount = useWishlistStore((state) => state.getCount());

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full transition-all duration-200 bg-bone/95 backdrop-blur-md",
        isScrolled ? "shadow-sm border-b border-steel/15 py-3" : "py-4 border-b border-steel/10"
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Mobile Hamburger & Desktop Nav */}
        <div className="flex items-center gap-2 md:gap-6">
          {/* Mobile hamburger */}
          <Sheet>
            <SheetTrigger
              className="p-2 -ml-2 text-ink hover:text-steel transition-colors md:hidden cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="h-6 w-6" />
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-80 bg-bone">
              <SheetHeader className="p-4 border-b border-steel/10 bg-white">
                <SheetTitle className="font-display text-lg text-ink font-semibold text-left">
                  Chronos
                </SheetTitle>
              </SheetHeader>
              <MobileNav />
            </SheetContent>
          </Sheet>

          {/* Desktop nav links */}
          <nav className="hidden md:flex items-center gap-6">
            <Link
              href="/shop"
              className={cn(
                "text-sm font-medium tracking-wide transition-colors hover:text-brass",
                pathname === "/shop" ? "text-brass" : "text-ink"
              )}
            >
              Shop All
            </Link>

            {/* Categories Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setIsCategoriesOpen(true)}
              onMouseLeave={() => setIsCategoriesOpen(false)}
            >
              <button
                className={cn(
                  "flex items-center gap-1 text-sm font-medium tracking-wide transition-colors hover:text-brass",
                  pathname.startsWith("/category") ? "text-brass" : "text-ink"
                )}
              >
                Categories
                <ChevronDown className="h-4 w-4 opacity-75" />
              </button>

              {isCategoriesOpen && (
                <div className="absolute left-0 top-full pt-2 w-56 animate-in fade-in slide-in-from-top-1 duration-150">
                  <div className="rounded-lg bg-white p-2 shadow-lg border border-steel/15 flex flex-col">
                    {CATEGORIES.map((cat) => (
                      <Link
                        key={cat.slug}
                        href={`/category/${cat.slug}`}
                        className="rounded-md px-3 py-2 text-sm text-ink hover:bg-secondary hover:text-brass transition-colors"
                        onClick={() => setIsCategoriesOpen(false)}
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/deals"
              className={cn(
                "text-sm font-medium tracking-wide transition-colors hover:text-brass",
                pathname === "/deals" ? "text-brass" : "text-ink"
              )}
            >
              Deals
            </Link>
            <Link
              href="/about"
              className={cn(
                "text-sm font-medium tracking-wide transition-colors hover:text-brass",
                pathname === "/about" ? "text-brass" : "text-ink"
              )}
            >
              About
            </Link>
          </nav>
        </div>

        {/* Center: Brand Logo */}
        <div className="absolute left-1/2 -translate-x-1/2">
          <Link href="/" className="font-display text-xl font-bold tracking-[0.2em] text-ink md:text-2xl hover:opacity-95 transition-opacity uppercase">
            Chronos
          </Link>
        </div>

        {/* Right: Utility icons */}
        <div className="hidden md:flex items-center gap-2">
          <button
            onClick={() => setIsSearchOpen(true)}
            className="p-2 text-ink hover:text-steel transition-colors cursor-pointer"
            aria-label="Search"
          >
            <Search className="h-5 w-5" />
          </button>

          <Link
            href="/account"
            className="p-2 text-ink hover:text-steel transition-colors"
            aria-label="Account"
          >
            <User className="h-5 w-5" />
          </Link>

          <Link
            href="/wishlist"
            className="relative p-2 text-ink hover:text-steel transition-colors"
            aria-label="Wishlist"
          >
            <Heart className="h-5 w-5" />
            {wishlistItemsCount > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-ink text-[9px] font-bold text-white shadow-sm ring-1 ring-white">
                {wishlistItemsCount}
              </span>
            )}
          </Link>

          <button
            onClick={openCart}
            className="relative p-2 text-ink hover:text-steel transition-colors cursor-pointer"
            aria-label="Cart"
          >
            <ShoppingBag className="h-5 w-5" />
            {cartItemsCount > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-ink text-[9px] font-bold text-white shadow-sm ring-1 ring-white">
                {cartItemsCount}
              </span>
            )}
          </button>
        </div>
      </div>
      <CartDrawer />
      <SearchDialog isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </header>
  );
}
