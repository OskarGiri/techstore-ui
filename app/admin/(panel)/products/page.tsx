import { getAllProductsAdmin } from "@/lib/products-admin";
import AdminProducts, { type AdminProduct } from "@/components/AdminProducts";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const [products, { q, category }] = await Promise.all([getAllProductsAdmin(), searchParams]);

  const initialProducts: AdminProduct[] = products.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    sku: p.sku,
    category: p.category,
    imageLabel: p.imageLabel,
    imageUrl: p.imageUrl,
    tagline: p.tagline,
    capacity: p.capacity,
    voltage: p.voltage,
    replaces: p.replaces,
    alsoFits: p.alsoFits,
    includes: p.includes,
    isActive: p.isActive,
    createdAt: p.createdAt.toISOString(),
    variants: p.variants.map((v) => ({
      id: v.id,
      condition: v.condition,
      price: v.price,
      stockLabel: v.stockLabel,
      warrantyText: v.warrantyText,
      isDefault: v.isDefault,
    })),
  }));

  return <AdminProducts initialProducts={initialProducts} initialQuery={q ?? ""} initialCategory={category ?? ""} />;
}
