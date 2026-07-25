import Link from "next/link";
import { notFound } from "next/navigation";
import ProductImage from "@/components/ProductImage";
import AddToCart from "@/components/AddToCart";
import CompatibilityChecker from "@/components/CompatibilityChecker";
import ProductTabs from "@/components/ProductTabs";
import { CATEGORIES } from "@/lib/categories";
import { getProductBySlug } from "@/lib/products";
import styles from "@/components/Product.module.css";

function defaultVariant<T extends { isDefault: boolean }>(variants: T[]): T {
  return variants.find((v) => v.isDefault) ?? variants[0];
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const categoryLabel = CATEGORIES.find((c) => c.slug === product.category)?.name ?? product.category;
  const stockLabel = defaultVariant(product.variants).stockLabel;
  const isLowStock = /left$/i.test(stockLabel);

  return (
    <main className={styles.main}>
      <div className={styles.breadcrumb}>
        <Link href="/">Home</Link> / <Link href="/products">{categoryLabel}</Link> / <span>{product.name}</span>
      </div>

      <div className={styles.layout}>
        <div className={styles.gallery}>
          <ProductImage label={`${product.imageLabel} — main product photo`} imageUrl={product.imageUrl} height={420} radius={0} />
          <div className={styles.thumbRow}>
            <div className={`${styles.thumb} ${styles.thumbActive}`} />
            <div className={styles.thumb} />
            <div className={styles.thumb} />
          </div>
        </div>

        <div className={styles.info}>
          <div className={styles.badgeRow}>
            <span className={isLowStock ? `${styles.stockBadge} ${styles.stockBadgeLow}` : `${styles.stockBadge} ${styles.stockBadgeOk}`}>
              {stockLabel}
            </span>
          </div>

          <div>
            <h1 className={styles.productName}>{product.name}</h1>
            <div className={styles.skuLine}>
              SKU {product.sku} · {product.tagline}
            </div>
          </div>

          <CompatibilityChecker />

          <AddToCart productId={product.id} variants={product.variants} />

          <div className={styles.trustRow}>
            <span>✓ Ships today</span>
            <span>✓ Free returns</span>
            <span>✓ Fit guarantee</span>
          </div>
        </div>
      </div>

      <ProductTabs product={product} />
    </main>
  );
}
