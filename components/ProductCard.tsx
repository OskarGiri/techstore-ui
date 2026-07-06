import Link from "next/link";
import ProductImage from "./ProductImage";
import type { Condition } from "@/lib/categories";
import { formatNPR } from "@/lib/currency";
import styles from "./ProductCard.module.css";

const CONDITION_CLASS: Record<string, string> = {
  New: styles.conditionNew,
  Refurbished: styles.conditionRefurbished,
  Used: styles.conditionUsed,
};

export default function ProductCard({
  href,
  imageLabel,
  imageUrl,
  name,
  condition,
  sku,
  price,
  stock,
  fits,
  imageHeight = 150,
}: {
  href: string;
  imageLabel: string;
  imageUrl?: string | null;
  name: string;
  condition: Condition | string;
  sku: string;
  price: number;
  stock?: string;
  fits?: boolean;
  imageHeight?: number;
}) {
  return (
    <Link href={href} className={styles.card}>
      <ProductImage label={imageLabel} imageUrl={imageUrl} height={imageHeight} radius={0}>
        {fits && <span className={styles.fitsRibbon}>✓ Compatible</span>}
      </ProductImage>
      <div className={styles.body}>
        <div className={styles.name}>{name}</div>
        <div className={styles.metaRow}>
          <span className={`${styles.conditionTag} ${CONDITION_CLASS[condition] ?? styles.conditionNew}`}>{condition}</span>
          <span className={styles.sku}>{sku}</span>
        </div>
        <div className={styles.priceRow}>
          <span className={styles.price}>{formatNPR(price)}</span>
          {stock && <span className={styles.stock}>{stock}</span>}
        </div>
      </div>
    </Link>
  );
}
