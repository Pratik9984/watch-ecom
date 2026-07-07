import { getProducts, getCategories } from "@/lib/firebase/products";
import ShopCatalog from "@/components/product/ShopCatalog";
import { serializeProducts } from "@/lib/utils";

interface ShopPageProps {
  searchParams: Promise<{ goal?: string }>;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const [products, categories] = await Promise.all([
    getProducts(),
    getCategories(),
  ]);

  const { goal } = await searchParams;

  return (
    <div className="min-h-screen bg-bone">
      <ShopCatalog
        initialProducts={serializeProducts(products)}
        initialCategories={categories}
        preselectedGoal={goal}
      />
    </div>
  );
}
export const revalidate = 3600; // Cache page for 1 hour, revalidate on-demand (ISR fallback)
