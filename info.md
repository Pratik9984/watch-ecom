# Protein Plus — E-Commerce Platform Build Specification

> **How to use this doc:** Paste everything below as your first message in a new Antigravity workspace pointed at an empty project folder. Let the agent produce its Task List + Implementation Plan artifact first, review it, then approve execution — ideally phase by phase using the *Suggested Build Sequence* at the end, rather than all at once.

---

## 1. Role

You are a senior full-stack engineer and product-minded UI designer with deep expertise in Next.js, Firebase, and high-conversion D2C e-commerce. You write production-grade code, not prototypes: real error handling, real loading/empty states, no placeholder "TODO" logic. You make deliberate design decisions and justify them — you don't default to generic templates.

Build **Protein Plus** — a complete, production-ready, multi-page e-commerce storefront for a premium protein-supplement brand.

## 2. Non-Negotiable Constraints

- **Mobile-first.** Design and build for a 375–414px viewport first, then scale up. Every flow — browse → cart → checkout → pay — must work one-handed on a phone.
- **Market:** India. Prices in ₹ (INR). Addresses use Indian format (Pincode, State, Landmark). Payments via **Razorpay**.
- **No placeholder content.** Seed real-feeling protein-brand data (§8) — real product names, flavors, nutrition numbers. Not "Product 1 / Lorem Ipsum."
- **TypeScript everywhere, strict mode.** No unresolved `any`.
- **Never trust the client with money.** Every price and total shown to the user is display-only; the server recomputes totals from Firestore at checkout (§10 spells this out — it's the most important rule in this document).
- Ask a clarifying question **only** if something here is genuinely ambiguous and blocks progress. Otherwise make the sensible senior-engineer call, note the assumption in your plan, and keep moving.

## 3. Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 16 (App Router, Turbopack, Server Components + Server Actions) — latest stable | SSR/ISR for SEO + speed, current LTS line |
| Language | TypeScript, strict mode | type safety across the client/server boundary |
| Styling | Tailwind CSS v4 + shadcn/ui (Radix primitives) | fully custom look, accessible by default |
| Backend | Firebase — Firestore, Auth, Storage, Cloud Functions, Admin SDK | one platform for auth + data + files |
| Client state | Zustand (+ persist middleware) | cart/wishlist only — keep everything else server-driven |
| Forms/validation | React Hook Form + Zod | one schema shared by client forms and server validation |
| Payments | Razorpay — Orders API + Checkout.js + Webhooks | required |
| Animation | **Motion** (npm package `motion`, `import ... from "motion/react"` — this is the current name for what used to be "Framer Motion") | micro-interactions, used sparingly |
| Icons | lucide-react | consistent with shadcn |
| Mutations | Server Actions for internal mutations (cart sync, address CRUD, reviews, coupon apply); Route Handlers only where an external caller needs a real URL (Razorpay verify + webhook) | fewer hand-rolled API routes, less code |
| Hosting | Vercel (frontend) + Firebase (backend services) — Firebase App Hosting is a valid one-provider alternative | best-in-class Next.js runtime |
| Node | 20 LTS minimum, 22 LTS recommended | required by Next.js 16 |

## 4. Design System — read before writing any UI

The brief asks for **minimal, premium, modern, luxury**. Treat that as a real design problem, not a vibe. Specifically avoid two default traps: the generic "black background + neon-green accent" supplement-industry cliché, and generic AI-slop patterns (glassmorphism, purple-blue gradients, oversized bubbly rounded corners, stock-photo hero banners, centered-hero-with-gradient-blob). Every choice below should be deliberate and traceable to this brand.

**Color tokens**

| Token | Hex | Use |
|---|---|---|
| `--ink` | `#16140F` | Primary dark background / primary text on light |
| `--bone` | `#F6F2E9` | Primary light background / text on dark |
| `--steel` | `#8B887E` | Secondary text, borders, dividers |
| `--brass` | `#A6812E` | Signature accent — CTAs, price highlights, active states |
| `--sage` | `#6B7156` | Supporting accent — trust badges, in-stock/success states |
| `--rust` | `#B3402E` | Errors, out-of-stock, destructive actions only |

Check contrast before shipping: `--brass` on `--bone`/`--ink` is strong enough for buttons, large headings, and UI accents, but may not clear WCAG AA (4.5:1) for small body text — use `--ink`/`--bone` for small copy and reserve brass for large text and bounded UI elements.

**Typography**

| Role | Typeface | Notes |
|---|---|---|
| Display (H1/H2, hero) | Fraunces (variable, Google Fonts) | serif, used large and sparingly — this is where "luxury" lives |
| Body/UI | Inter or Public Sans | body copy, nav, buttons, forms |
| Data/utility | JetBrains Mono or IBM Plex Mono | prices, SKUs, order IDs, nutrition numbers — a "lab precision" touch |

**Layout**
- Asymmetric hero — large product photography bleeding to one edge, copy + CTA on the other. Not a centered gradient-blob hero.
- 8px spacing scale. Section padding: 96–140px desktop, 48–64px mobile.
- Small, consistent border radius (6–10px) — refined, not bubbly.
- 1px hairline dividers (steel or brass) between sections instead of heavy drop shadows.
- Product grid: 2 columns mobile, 3 tablet, 4 desktop; consistent image aspect ratio.

**Signature element — "the macro strip"**
Every product card and the PDP hero carries a small strip set in the mono face — e.g. `24g PROTEIN · 120 KCAL · 1 SCOOP`. It turns the boring-but-essential supplement-facts data into the brand's recurring visual signature, and reinforces trust at every touchpoint (a subtle echo of it also appears in the footer).

## 5. Information Architecture

| Route | Page | Notes |
|---|---|---|
| `/` | Home | see §6.3 for full section list |
| `/shop` | All products | filters + sort + pagination |
| `/category/[slug]` | Category listing | e.g. `/category/whey-protein` |
| `/product/[slug]` | Product detail | gallery, variants, nutrition, reviews, related |
| `/search?q=` | Search results | same filter/sort UI as `/shop` |
| `/deals` | Deals & offers | coupons, flash sale, bundles |
| `/cart` | Cart | |
| `/checkout` | Checkout | Address → Review → Pay |
| `/checkout/success` | Order confirmation | order ID, summary, tracking link |
| `/wishlist` | Wishlist | |
| `/login`, `/signup` | Auth | email/password, Google, phone OTP |
| `/account` | Account dashboard | overview + quick links |
| `/account/orders` | Order history | |
| `/account/orders/[id]` | Order detail + tracking | status timeline |
| `/account/addresses` | Address book | CRUD |
| `/account/profile` | Profile settings | |
| `/about`, `/contact`, `/faq` | Content pages | |
| `/policies/[slug]` | Shipping / Returns / Privacy / Terms | |

Product categories to model: Whey Protein, Whey Isolate, Mass Gainer, Plant Protein, Creatine, BCAA/EAA, Pre-Workout, Multivitamins & Wellness, Combos, Accessories.

## 6. Core Feature Modules

### 6.1 Authentication
- Firebase Auth: email/password, Google OAuth, phone number + OTP.
- Guest checkout is allowed; prompt account creation *after* the order is placed — don't force login before purchase.
- Guard `/account/*` and `/checkout` **server-side** via Next.js's middleware/proxy layer (Next 16 renamed `middleware.ts` to `proxy.ts`), checking a Firebase session cookie. Don't rely on client-side redirects alone.
- Password reset flow; verified-email badge (non-blocking).

### 6.2 Product Catalog & Variants ("size option")
- Two variant dimensions per product: **flavor** (Rich Chocolate, Vanilla Ice Cream, Cookies & Cream, Unflavored…) and **size/weight** (1kg / 2kg / 5kg or 1lb / 2lb / 5lb, or "X servings"). A flavor+size combination resolves to one SKU with its own price, MRP, and stock.
- Out-of-stock variants are shown disabled, not hidden.
- Filters: category, price range, flavor, size, goal (Muscle Gain / Weight Loss / Wellness / Performance), rating. Sort: popularity, price, newest, rating.

### 6.3 Homepage Sections ("all sections for all product types")
Announcement bar → Header → Hero carousel → Trust strip (FSSAI-certified · lab-tested · free shipping over ₹999 · COD available) → Shop by Category grid → Deal of the Day (countdown) → Bestsellers rail → Shop by Goal → New Arrivals → Why Protein Plus (USPs) → Reviews/testimonials → Newsletter signup → Footer.

### 6.4 Search
- Debounced instant-search dropdown from the header (name/category/flavor match) with thumbnail + price.
- Dedicated `/search` results page, same filter/sort UI as `/shop`.
- Empty-state shows popular searches/categories.

### 6.5 Product Detail Page
- Image gallery: swipeable on mobile, zoom on desktop, thumbnail rail.
- Variant selector (flavor swatches + size buttons) with live price/stock update.
- Sticky bottom bar on mobile (quantity + Add to Cart + Buy Now) once the user scrolls past the fold.
- Tabs: Description · Nutrition Facts (the macro strip expanded into a full table) · How to Use · Reviews.
- Related products + "frequently bought together."
- Pincode delivery-estimate checker.

### 6.6 Cart & Buy Now
- **Add to Cart** — adds the item, opens a slide-over cart drawer, stays on the page.
- **Buy Now** — bypasses the cart entirely: stores a single-item "express checkout" object and routes straight to `/checkout`, without touching the persisted cart.
- Cart page: line items with variant, quantity stepper, remove, price breakdown, coupon field, empty-cart state.
- Persistence: Zustand + localStorage for guests, synced to `carts/{uid}` in Firestore on login (merge, don't overwrite), kept in sync across devices once logged in.

### 6.7 Wishlist
- Heart-toggle on every product card and PDP.
- Dedicated `/wishlist` page with "move to cart" per item.
- Firestore-persisted per user; guest wishlist falls back to localStorage with a merge-on-login prompt.

### 6.8 Checkout
Three steps: **Address → Review → Pay.**
- Address: pick a saved address or add a new one (Zod-validated Indian address form).
- Review: final line items + price breakdown, coupon re-validated.
- Pay: Razorpay Checkout — full flow in §10.
- Offer Cash on Delivery as a secondary method if feasible — a common expectation in this market.

### 6.9 Order Management & Tracking
- `/account/orders` — list with status chips.
- `/account/orders/[id]` — full detail plus a visual status timeline (Placed → Confirmed → Shipped → Out for Delivery → Delivered, with timestamps), courier name/tracking number when available, and a cancel/return action while eligible.
- Order-confirmation email triggered by a Cloud Function on order creation.

### 6.10 Account & Quick Links
- Account dashboard: name/email summary, order count, quick links to Orders / Wishlist / Addresses / Profile / Logout.
- Header utility icons: Search, Account, Wishlist (badge count), Cart (badge count).
- Footer "Quick Links": Track Order, FAQs, Contact, About, Shipping Policy, Returns, Privacy, Terms.

### 6.11 Deals & Offers
- `/deals` page: active coupons, bundle/combo offers, flash-sale countdown.
- Coupon engine: flat or percentage, min order value, max discount cap, expiry, usage limit — **validated server-side at checkout**, same rule as pricing.

### 6.12 Reviews & Ratings
- Star rating + written review, optional photo upload, "verified purchase" badge tied to an actual delivered order.
- Aggregate rating + count shown on product cards, `/shop`, and PDP.

## 7. Data Model (Firestore)

```typescript
// users/{uid}
interface User {
  uid: string;
  email: string;
  displayName: string;
  phone?: string;
  photoURL?: string;
  role: 'customer' | 'admin';
  createdAt: Timestamp;
}

// users/{uid}/addresses/{addressId}
interface Address {
  id: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  type: 'home' | 'work' | 'other';
  isDefault: boolean;
}

// products/{productId}
interface Product {
  id: string;
  name: string;
  slug: string;
  brand: string;
  category: string;              // e.g. 'whey-protein'
  description: string;
  howToUse?: string;
  images: string[];
  tags: ('bestseller' | 'new' | 'deal' | 'combo')[];
  nutrition: {
    servingSize: string;
    servingsPerContainer: number;
    protein: string;
    calories: string;
    carbs: string;
    fat: string;
  };
  variants: ProductVariant[];
  rating: number;
  reviewCount: number;
  isActive: boolean;
  createdAt: Timestamp;
}

interface ProductVariant {
  sku: string;
  flavor: string;                // e.g. 'Rich Chocolate'
  size: string;                  // e.g. '2kg'
  price: number;                 // selling price, INR
  mrp: number;                   // strike-through price
  stock: number;
}

// categories/{categoryId}
interface Category { id: string; name: string; slug: string; image: string; order: number; }

// carts/{uid}
interface Cart { items: { productId: string; sku: string; qty: number }[]; updatedAt: Timestamp; }

// wishlists/{uid}
interface Wishlist { productIds: string[]; }

// orders/{orderId} — written server-side only, see §10
interface Order {
  id: string;
  userId: string;
  items: { productId: string; sku: string; name: string; image: string; flavor: string; size: string; price: number; qty: number }[];
  address: Address;
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  couponCode?: string;
  paymentId: string;             // Razorpay payment id
  razorpayOrderId: string;
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  orderStatus: 'placed' | 'confirmed' | 'shipped' | 'out_for_delivery' | 'delivered' | 'cancelled' | 'returned';
  statusHistory: { status: string; timestamp: Timestamp }[];
  trackingNumber?: string;
  courierName?: string;
  createdAt: Timestamp;
}

// reviews/{reviewId}
interface Review {
  id: string; productId: string; userId: string; userName: string;
  rating: number; title?: string; comment: string; images?: string[];
  verifiedPurchase: boolean; createdAt: Timestamp;
}

// coupons/{couponId}
interface Coupon {
  code: string; type: 'flat' | 'percentage'; value: number;
  minOrderValue: number; maxDiscount?: number; expiresAt: Timestamp;
  usageLimit: number; usedCount: number; isActive: boolean;
}
```

**Seed example** (replicate this pattern for ~20 products spread across every category listed in §5):

```json
{
  "name": "Whey Isolate Gold",
  "slug": "whey-isolate-gold",
  "brand": "Protein Plus",
  "category": "whey-protein",
  "tags": ["bestseller"],
  "nutrition": { "servingSize": "30g (1 scoop)", "servingsPerContainer": 66, "protein": "25g", "calories": "110 kcal", "carbs": "2g", "fat": "0.5g" },
  "variants": [
    { "sku": "WIG-CHOC-1KG", "flavor": "Rich Chocolate", "size": "1kg", "price": 2499, "mrp": 2999, "stock": 42 },
    { "sku": "WIG-CHOC-2KG", "flavor": "Rich Chocolate", "size": "2kg", "price": 4499, "mrp": 5499, "stock": 18 },
    { "sku": "WIG-VAN-1KG",  "flavor": "Vanilla Ice Cream", "size": "1kg", "price": 2499, "mrp": 2999, "stock": 30 }
  ]
}
```

## 8. Project Structure

```
protein-plus/
├── src/
│   ├── app/
│   │   ├── (marketing)/           # page.tsx (home), about, contact, faq, policies/[slug]
│   │   ├── (shop)/                # shop, category/[slug], product/[slug], search, deals
│   │   ├── (cart)/                # cart, checkout, checkout/success
│   │   ├── (account)/             # account, account/orders, account/orders/[id],
│   │   │                          # account/addresses, account/profile, wishlist
│   │   ├── (auth)/                # login, signup
│   │   ├── api/razorpay/          # create-order/route.ts, verify-payment/route.ts, webhook/route.ts
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/                    # shadcn primitives
│   │   ├── layout/                # Header, Footer, MobileBottomNav, AnnouncementBar
│   │   ├── home/                  # HeroCarousel, CategoryGrid, DealCountdown, BestsellerRail
│   │   ├── product/                # ProductCard, VariantSelector, ImageGallery, NutritionTable
│   │   ├── cart/                   # CartDrawer, CartItemRow, CouponInput
│   │   ├── checkout/               # AddressForm, OrderSummary, RazorpayButton
│   │   ├── account/                 # OrderTimeline, AddressCard
│   │   └── shared/                  # PriceTag, RatingStars, EmptyState, SkeletonCard
│   ├── lib/
│   │   ├── firebase/               # client.ts, admin.ts (server-only)
│   │   ├── razorpay/server.ts
│   │   ├── validators/              # zod schemas
│   │   └── utils.ts
│   ├── store/                       # cart-store.ts, wishlist-store.ts (zustand)
│   ├── hooks/                       # use-auth.ts, use-cart.ts, use-products.ts
│   ├── types/
│   └── constants/categories.ts
├── public/
├── .env.local.example
└── next.config.ts
```

## 9. Environment Variables

```
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
FIREBASE_ADMIN_PROJECT_ID=
FIREBASE_ADMIN_CLIENT_EMAIL=
FIREBASE_ADMIN_PRIVATE_KEY=
NEXT_PUBLIC_RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
```

Commit `.env.local.example` with empty values; `.env.local` itself stays gitignored.

## 10. Payment Flow (Razorpay) — the secure pattern, don't deviate

1. Client calls `POST /api/razorpay/create-order` with item IDs + quantities only — **never** a client-computed total.
2. Server recomputes the total from live Firestore product/variant prices, creates a Razorpay Order (Orders API, using `RAZORPAY_KEY_SECRET`), returns `order_id` + `amount` + the public `key_id`.
3. Client opens Razorpay Checkout.js with that `order_id`.
4. On success, Razorpay returns `razorpay_payment_id`, `razorpay_order_id`, `razorpay_signature` to the client.
5. Client posts these to `POST /api/razorpay/verify-payment`; the server recomputes the HMAC-SHA256 signature and compares it. **Only after verification** does the server write the `orders/{id}` document, decrement stock, and clear the cart.
6. `POST /api/razorpay/webhook` independently handles Razorpay's server-to-server `payment.captured` / `payment.failed` events (verified via `RAZORPAY_WEBHOOK_SECRET`) as a reliability net, so a payment that completes after the browser closes still reconciles correctly.

## 11. Security

- **Golden rule:** never trust the client with money. Prices, totals, and coupon discounts are recalculated server-side against Firestore at order-creation time, every time.
- Firestore rules: `users/{uid}`, `carts/{uid}`, `wishlists/{uid}` — read/write only by the owning user. `orders/{id}` — readable by the owning `userId` only, **writable only via the Admin SDK**, never directly from the client. `products` / `categories` / `coupons` — public read, writes gated behind a custom `role: admin` claim. `reviews` — public read, authenticated create, owner-only update/delete.
- All secrets live in server-only env vars, never `NEXT_PUBLIC_*`.
- Zod validation on every form and every API route input, enforced server-side, not just client-side.
- Rate-limit `/api/razorpay/*` and the coupon-apply action.

## 12. Performance & Mobile-First

- SSG/ISR for product and category pages; revalidate on-demand when a product changes (or a sane time-based fallback).
- Server Components by default; `"use client"` only where interactivity is required (variant selector, cart drawer, forms).
- `next/image` everywhere with correct `sizes`; `next/font` for self-hosted, zero-layout-shift fonts.
- `dynamic()` import heavy client-only pieces (checkout modal, image zoom).
- Firestore: composite indexes for filter+sort combos, cursor-based pagination — never fetch a whole collection to filter client-side.
- Target (mobile, Lighthouse): Performance ≥ 90, Accessibility ≥ 95, SEO ≥ 95; Core Web Vitals green (LCP < 2.5s, INP < 200ms, CLS < 0.1).
- Bottom tab bar on mobile (Home, Categories, Search, Cart, Account), 44px+ tap targets, sticky Add-to-Cart/Buy-Now bar on the PDP.

## 13. SEO

- Dynamic metadata per page (`generateMetadata`), OG/Twitter cards.
- JSON-LD `Product` structured data (price, availability, aggregate rating) on every PDP.
- `sitemap.xml` and `robots.txt` generated from the product/category collections.
- Semantic HTML, descriptive `alt` text from product data, canonical URLs.

## 14. Code Quality

- ESLint + Prettier enforced; no unused exports.
- Small, single-responsibility components; shared logic lives in hooks (`useCart`, `useAuth`, `useProducts`), not duplicated per page.
- Centralized error handling + toast notifications for user-facing errors — never a raw stack trace.
- Loading skeletons for every async section; explicit empty states for empty cart/wishlist/search/orders.
- Light unit tests (Vitest) for pure logic — price calculation, coupon validation. Full E2E isn't required for MVP, but smoke-test the checkout flow in the browser before calling Phase 5 (below) done.

## 15. Suggested Build Sequence

Work in phases; verify each one in the browser tool before moving on.

| Phase | Scope | Exit criteria |
|---|---|---|
| 0 | Project init: Next.js 16 + TS, Tailwind + shadcn, Firebase project wiring, `.env.local.example`, folder structure, design tokens in place | `npm run dev` boots a styled, empty shell |
| 1 | Static shell: Header, Footer, mobile bottom nav, full homepage with seeded sections | Home renders correctly at 375px and 1440px |
| 2 | Catalog: Firestore schema + ~20 seeded products across all categories, `/shop`, `/category/[slug]`, `/product/[slug]` with variants | Can browse, filter, and open any product |
| 3 | Auth: email/password + Google + phone OTP, `/login`, `/signup`, `/account` shell, address book CRUD, route protection | Can sign up, log in, add an address, hit a protected route while logged out and get redirected |
| 4 | Cart, Buy Now, Wishlist, Search | Add-to-cart, buy-now, wishlist toggle, and search all work end to end |
| 5 | Checkout + Razorpay (full flow in §10) | A real test-mode payment completes and produces a correct `orders/{id}` document |
| 6 | Order history, tracking timeline, reviews | Placed order is visible with correct status; a review can be submitted and displayed |
| 7 | Deals/coupons, SEO metadata + structured data, performance pass, accessibility pass, final visual polish | Lighthouse mobile scores hit the §12 targets |

*Not in scope for MVP, flagged rather than silently skipped:* an admin dashboard for managing products/orders. For now, manage catalog data via the seed script and Firestore console directly; a dedicated admin panel is a clean fast-follow once the storefront is live.

## 16. Definition of Done

- [ ] Login (email/password, Google, phone OTP) + guest checkout
- [ ] Razorpay payment, fully server-verified, with webhook reconciliation
- [ ] Cart (persisted, cross-device for logged-in users) and a separate Buy Now flow
- [ ] Flavor + size variants per product
- [ ] Order tracking with a visible status timeline
- [ ] Homepage sections covering every product category and merchandising need (bestsellers, new arrivals, deals, shop-by-goal)
- [ ] Wishlist
- [ ] Search (instant dropdown + results page)
- [ ] Account dashboard with quick links; header/footer quick links
- [ ] Deals/offers page with a working coupon engine
- [ ] Fully responsive, mobile-first, fast (§12 targets met)
- [ ] No client-trusted pricing anywhere (§10, §11)