"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppState } from "./AppState";
import { CartAddIcon } from "./StoreIcons";
import ProductImage from "./ProductImage";
import { CATEGORY_TITLES } from "@/lib/categories";
import { formatNPR } from "@/lib/currency";
import styles from "./FeaturedCard.module.css";

export default function FeaturedCard({
  productId,
  variantId,
  slug,
  category,
  name,
  imageLabel,
  imageUrl,
  capacity,
  voltage,
  alsoFits,
  price,
}: {
  productId: string;
  variantId: string;
  slug: string;
  category: string;
  name: string;
  imageLabel: string;
  imageUrl?: string | null;
  capacity?: string | null;
  voltage?: string | null;
  alsoFits?: string | null;
  price: number;
}) {
  const [adding, setAdding] = useState(false);
  const router = useRouter();
  const { refreshCart } = useAppState();

  const universal = (alsoFits ?? "").toLowerCase().includes("any");

  async function quickAdd(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setAdding(true);
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, variantId }),
      });
      if (res.ok) {
        await refreshCart();
        router.push("/cart");
      }
    } finally {
      setAdding(false);
    }
  }

  return (
    <Link href={`/products/${slug}`} className={styles.card}>
      <ProductImage label={imageLabel} imageUrl={imageUrl} height={140} radius={0}>
        <span className={styles.tagPill}>{universal ? "Universal" : "Check compatibility"}</span>
      </ProductImage>
      <div className={styles.body}>
        <div className={styles.categoryLabel}>{CATEGORY_TITLES[category] ?? category}</div>
        <div className={styles.name}>{name}</div>
        {(capacity || voltage) && (
          <div className={styles.specRow}>
            {capacity && (
              <div className={styles.spec}>
                <span className={styles.specLabel}>Capacity</span>
                <span className={styles.specValue}>{capacity}</span>
              </div>
            )}
            {voltage && (
              <div className={styles.spec}>
                <span className={styles.specLabel}>Spec</span>
                <span className={styles.specValue}>{voltage}</span>
              </div>
            )}
          </div>
        )}
        <div className={styles.priceRow}>
          <span className={styles.price}>{formatNPR(price)}</span>
          <button
            type="button"
            className={styles.addButton}
            onClick={quickAdd}
            disabled={adding}
            aria-label="Add to cart"
            title="Add to cart"
          >
            <CartAddIcon size={15} />
          </button>
        </div>
      </div>
    </Link>
  );
}
