"use client";

import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-white text-ink border-t border-steel/15 mt-auto">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-12">
          {/* Column 1: Brand Info */}
          <div className="flex flex-col space-y-4 text-left">
            <Link href="/" className="font-display text-2xl font-bold tracking-[0.25em] text-ink uppercase">
              Chronos
            </Link>
            <p className="text-xs text-steel leading-relaxed max-w-xs">
              Premium mechanical and quartz timepieces designed to celebrate the purity of design and timeless precision.
            </p>
            <div className="flex space-x-4 pt-2">
              <a href="#" className="text-steel hover:text-ink transition-colors" aria-label="Instagram">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
              <a href="#" className="text-steel hover:text-ink transition-colors" aria-label="Facebook">
                <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24">
                  <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c4.56-.93 8-4.96 8-9.75z" />
                </svg>
              </a>
              <a href="#" className="text-steel hover:text-ink transition-colors" aria-label="YouTube">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 11.54a29 29 0 0 0 .46 5.12 2.78 2.78 0 0 0 1.95 1.96c1.71.46 8.59.46 8.59.46s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96 29 29 0 0 0 .46-5.12 29 29 0 0 0-.46-5.12z" />
                  <polygon points="9.75 15.02 15.5 11.54 9.75 8.06 9.75 15.02" />
                </svg>
              </a>
            </div>
          </div>

          {/* Column 2: Shop Links */}
          <div className="text-left">
            <h3 className="text-xs font-mono font-bold tracking-[0.2em] text-steel uppercase">
              Collections
            </h3>
            <ul className="mt-4 space-y-2">
              <li>
                <Link href="/category/classic" className="text-xs text-steel hover:text-ink transition-colors">
                  Classic
                </Link>
              </li>
              <li>
                <Link href="/category/chronograph" className="text-xs text-steel hover:text-ink transition-colors">
                  Chronograph
                </Link>
              </li>
              <li>
                <Link href="/category/automatic" className="text-xs text-steel hover:text-ink transition-colors">
                  Automatic
                </Link>
              </li>
              <li>
                <Link href="/category/minimalist" className="text-xs text-steel hover:text-ink transition-colors">
                  Minimalist
                </Link>
              </li>
              <li>
                <Link href="/category/diver" className="text-xs text-steel hover:text-ink transition-colors">
                  Diver
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Quick Links & Support */}
          <div className="text-left">
            <h3 className="text-xs font-mono font-bold tracking-[0.2em] text-steel uppercase">
              Services & Info
            </h3>
            <ul className="mt-4 space-y-2">
              <li>
                <Link href="/account/orders" className="text-xs text-steel hover:text-ink transition-colors">
                  Track Shipment
                </Link>
              </li>
              <li>
                <Link href="/faq" className="text-xs text-steel hover:text-ink transition-colors">
                  Size Guide
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-xs text-steel hover:text-ink transition-colors">
                  Watch Servicing
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-xs text-steel hover:text-ink transition-colors">
                  Our Heritage
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Newsletter */}
          <div className="flex flex-col space-y-4 text-left">
            <h3 className="text-xs font-mono font-bold tracking-[0.2em] text-steel uppercase">
              Newsletter
            </h3>
            <p className="text-xs text-steel leading-relaxed">
              Sign up for private sales, new collections announcements, and get <span className="text-ink font-semibold">10% OFF</span> your first order.
            </p>
            <form onSubmit={(e) => e.preventDefault()} className="flex gap-2">
              <input
                type="email"
                placeholder="Enter email address"
                required
                className="w-full bg-bone border border-steel/20 rounded-md px-3.5 py-2 text-xs text-ink placeholder:text-steel/50 focus:outline-none focus:border-ink transition-colors font-mono"
              />
              <button
                type="submit"
                className="bg-ink text-white px-4 rounded-md text-xs font-bold hover:bg-black transition-colors cursor-pointer"
              >
                Join
              </button>
            </form>
          </div>
        </div>

        {/* Dividers and bottom rows */}
        <hr className="border-steel/15 my-8" />

        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-left">
          <p className="text-xxs text-steel/60 tracking-wider">
            &copy; {new Date().getFullYear()} Chronos Horology. All rights reserved. Made in India.
          </p>
          <div className="flex flex-wrap gap-4 text-xxs font-semibold">
            <Link href="/policies/shipping" className="text-steel hover:text-ink transition-colors">
              Shipping & Delivery
            </Link>
            <Link href="/policies/returns" className="text-steel hover:text-ink transition-colors">
              Warranty & Service
            </Link>
            <Link href="/policies/privacy" className="text-steel hover:text-ink transition-colors">
              Privacy Policy
            </Link>
            <Link href="/policies/terms" className="text-steel hover:text-ink transition-colors">
              Terms of Service
            </Link>
          </div>
        </div>

        {/* Signature Macro Strip Echo */}
        <div className="mt-8 text-center border-t border-steel/10 pt-6 hidden md:block select-none">
          <p className="font-mono text-[9px] text-steel/40 tracking-[0.2em] uppercase">
            SWISS MOVEMENT &middot; 316L SURGICAL STEEL &middot; SAPPHIRE GLASS CRACK RESISTANCE &middot; 2-YEAR WARRANTY
          </p>
        </div>
      </div>
    </footer>
  );
}
