import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// In-memory cache for IP rate limiting
const ipCache = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_LIMIT = 150; // max 150 requests per window
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute window

export async function proxy(request: NextRequest) {
  const ip = (request as any).ip || request.headers.get("x-forwarded-for") || "127.0.0.1";
  const now = Date.now();

  let record = ipCache.get(ip);
  if (!record || now > record.resetTime) {
    record = { count: 1, resetTime: now + RATE_LIMIT_WINDOW };
    ipCache.set(ip, record);
  } else {
    record.count++;
  }

  // Rate Limiting (Too Many Requests Protection)
  if (record.count > RATE_LIMIT_LIMIT) {
    return new NextResponse(
      JSON.stringify({
        error: "Too many requests. Please slow down and try again later.",
      }),
      {
        status: 429,
        headers: {
          "Content-Type": "application/json",
          "Retry-After": "60",
        },
      }
    );
  }

  const response = NextResponse.next();

  // Content Security Policy (XSS Protection)
  const cspHeader = `
    default-src 'self';
    script-src 'self' 'unsafe-inline' 'unsafe-eval' https://checkout.razorpay.com;
    style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
    img-src 'self' data: https://images.unsplash.com https://firebasestorage.googleapis.com https://lh3.googleusercontent.com;
    font-src 'self' https://fonts.gstatic.com;
    connect-src 'self' https://api.razorpay.com https://firestore.googleapis.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com;
    frame-src 'self' https://api.razorpay.com https://otg.razorpay.com;
  `.replace(/\s{2,}/g, " ").trim();

  response.headers.set("Content-Security-Policy", cspHeader);

  // Clickjacking Protection
  response.headers.set("X-Frame-Options", "DENY");

  // MIME Sniffing Protection
  response.headers.set("X-Content-Type-Options", "nosniff");

  // Referrer Policy
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  // Strict Transport Security (HSTS - Force HTTPS)
  response.headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");

  // Permissions Policy (Restrict camera/mic/location)
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");

  return response;
}

// Default export compatibility
export default proxy;

// Config to run proxy on all storefront pages and API requests
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
