import { getProductBySlug, getRelatedProducts } from "@/lib/firebase/products";
import ProductDetail from "@/components/product/ProductDetail";
import { notFound } from "next/navigation";
import { serializeProduct, serializeProducts } from "@/lib/utils";
import { Metadata } from "next";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

// Dynamic SEO Metadata Generator (SSR/ISR)
export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: "Product Not Found | Chronos",
      description: "Explore our catalog of premium horology and automatic timepieces.",
    };
  }

  const defaultVariant = product.variants?.[0];
  const priceString = defaultVariant ? ` - ₹${defaultVariant.price}` : "";

  return {
    title: `${product.name}${priceString} | Chronos`,
    description: product.description.substring(0, 155) + "...",
    openGraph: {
      title: `${product.name} | Luxury watchmaking`,
      description: product.description,
      images: product.images && product.images.length > 0 ? [{ url: product.images[0] }] : [],
      type: "video.other", // or website
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      description: product.description.substring(0, 155),
      images: product.images && product.images.length > 0 ? [product.images[0]] : [],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;

  const product = await getProductBySlug(slug);
  if (!product) {
    notFound();
  }

  const relatedProducts = await getRelatedProducts(product);

  const defaultVariant = product.variants?.[0];
  
  // JSON-LD Structured Data Schema for SEO
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": product.name,
    "image": product.images || [],
    "description": product.description,
    "sku": defaultVariant?.sku || product.id,
    "brand": {
      "@type": "Brand",
      "name": product.brand,
    },
    "offers": {
      "@type": "Offer",
      "url": `https://proteinplus.in/product/${product.slug}`,
      "priceCurrency": "INR",
      "price": defaultVariant?.price || 0,
      "priceValidUntil": "2026-12-31",
      "itemCondition": "https://schema.org/NewCondition",
      "availability": defaultVariant && defaultVariant.stock > 0 
        ? "https://schema.org/InStock" 
        : "https://schema.org/OutOfStock",
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": product.rating || 5,
      "reviewCount": product.reviewCount || 1,
    }
  };

  return (
    <div className="min-h-screen bg-bone">
      {/* Insert JSON-LD into head for crawlers */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetail
        product={serializeProduct(product)}
        relatedProducts={serializeProducts(relatedProducts)}
      />
    </div>
  );
}

export const revalidate = 3600; // Cache page for 1 hour, revalidate on-demand (ISR fallback)
