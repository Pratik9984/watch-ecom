import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Fraunces } from "next/font/google";
import AnnouncementBar from "@/components/layout/AnnouncementBar";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProductsProvider } from "@/contexts/ProductsContext";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Chronos — Luxury Watch Manufacture",
    template: "%s | Chronos",
  },
  description:
    "Premium mechanical and quartz timepieces designed to celebrate the purity of design and timeless precision. 2-Year International Warranty. Free insured shipping.",
  keywords: [
    "watches",
    "luxury watches",
    "automatic watches",
    "chronograph",
    "mechanical watches",
    "Chronos",
    "horology",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Chronos",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${fraunces.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-bone text-ink pb-16 md:pb-0">
        <AuthProvider>
          <ProductsProvider>
            <AnnouncementBar />
            <Header />
            <main className="flex-1 flex flex-col">{children}</main>
            <Footer />
            <MobileBottomNav />
            <Toaster position="top-right" richColors />
          </ProductsProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
