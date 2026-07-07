"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { User, ShoppingBag, MapPin, Settings, LogOut, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [user, loading, pathname, router]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center bg-white">
        <Loader2 className="h-8 w-8 animate-spin text-ink" />
        <p className="mt-4 font-mono text-xs uppercase tracking-widest text-steel">
          Authenticating...
        </p>
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect via useEffect
  }

  const menuItems = [
    {
      name: "Dashboard",
      shortName: "Home",
      href: "/account",
      icon: User,
    },
    {
      name: "Orders",
      shortName: "Orders",
      href: "/account/orders",
      icon: ShoppingBag,
    },
    {
      name: "Addresses",
      shortName: "Book",
      href: "/account/addresses",
      icon: MapPin,
    },
    {
      name: "Profile Settings",
      shortName: "Profile",
      href: "/account/profile",
      icon: Settings,
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        
        {/* Mobile Top Navigation Segmented Tab Bar (Visible on mobile, hidden on desktop) */}
        <div className="md:hidden w-full mb-8">
          <div className="bg-bone border border-steel/15 rounded-xl p-1 flex items-center justify-between gap-0.5 shadow-xxs">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex flex-col items-center justify-center flex-1 py-2 px-0.5 rounded-lg transition-all text-center gap-1 cursor-pointer",
                    isActive
                      ? "bg-ink text-white shadow-xxs font-bold"
                      : "text-steel hover:text-ink bg-transparent"
                  )}
                >
                  <Icon className="h-4.5 w-4.5 stroke-[1.8] shrink-0" />
                  <span className="text-[9px] font-mono font-bold uppercase tracking-wider leading-none">
                    {item.shortName}
                  </span>
                </Link>
              );
            })}
            <button
              onClick={async () => {
                await logout();
                router.push("/");
              }}
              className="flex flex-col items-center justify-center flex-1 py-2 px-0.5 rounded-lg text-rust hover:bg-red-50/50 gap-1 cursor-pointer"
            >
              <LogOut className="h-4.5 w-4.5 stroke-[1.8] shrink-0" />
              <span className="text-[9px] font-mono font-bold uppercase tracking-wider leading-none">
                Exit
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {/* Desktop Sidebar Navigation (Hidden on mobile) */}
          <div className="hidden md:block md:col-span-1">
            <div className="sticky top-24 space-y-1">
              <div className="px-3 py-4 mb-4 border-b border-steel/10">
                <p className="font-mono text-[10px] uppercase tracking-widest text-steel">
                  Logged In As
                </p>
                <p className="font-display text-lg font-bold text-ink truncate mt-1">
                  {user.displayName || "User"}
                </p>
                <p className="text-xs text-steel truncate">{user.email}</p>
              </div>

              <nav className="flex flex-col gap-1.5">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 px-4 py-2.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap",
                        isActive
                          ? "bg-ink text-white"
                          : "text-steel hover:bg-secondary hover:text-ink"
                      )}
                    >
                      <Icon className="h-4.5 w-4.5 shrink-0" />
                      {item.name}
                    </Link>
                  );
                })}

                <button
                  onClick={async () => {
                    await logout();
                    router.push("/");
                  }}
                  className="flex w-full items-center gap-3 px-4 py-2.5 rounded-md text-sm font-medium text-rust hover:bg-red-50 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <LogOut className="h-4.5 w-4.5 shrink-0" />
                  Logout
                </button>
              </nav>
            </div>
          </div>

          {/* Page Content */}
          <div className="md:col-span-3 min-h-[50vh] border-0 md:border border-steel/10 rounded-lg p-0 md:p-8 bg-white">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
