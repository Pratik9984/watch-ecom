import { getProducts, getCategories } from "@/lib/firebase/products";
import ShopCatalog from "@/components/product/ShopCatalog";
import { notFound } from "next/navigation";
import { serializeProducts } from "@/lib/utils";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;

  const [products, categories] = await Promise.all([
    getProducts({ categorySlug: slug }),
    getCategories(),
  ]);

  // Check if category slug is valid
  const categoryExists = categories.some((c) => c.slug === slug);
  if (!categoryExists) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-bone">
      <ShopCatalog
        initialProducts={serializeProducts(products)}
        initialCategories={categories}
        preselectedCategorySlug={slug}
      />
    </div>
  );
}

export const revalidate = 3600; // Cache page for 1 hour, revalidate on-demand (ISR fallback)
