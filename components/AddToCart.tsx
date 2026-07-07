"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppState } from "./AppState";
import { CONDITION_WARRANTY, type Condition } from "@/lib/categories";
import { formatNPR } from "@/lib/currency";
import styles from "./Product.module.css";

type Variant = { id: string; condition: string; price: number };

export default function AddToCart({ productId, variants }: { productId: string; variants: Variant[] }) {
  const [selectedId, setSelectedId] = useState(variants[0].id);
  const [adding, setAdding] = useState(false);
  const router = useRouter();
  const { refreshCart } = useAppState();

  const selected = variants.find((v) => v.id === selectedId) ?? variants[0];

  async function addToCart(destination: "/cart" | "/checkout") {
    setAdding(true);
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, variantId: selected.id }),
      });
      if (res.ok) {
        await refreshCart();
        router.push(destination);
      }
    } finally {
      setAdding(false);
    }
  }

  return (
    <>
      <div className={styles.priceLine}>{formatNPR(selected.price)}</div>

      <div>
        <div className={styles.conditionSectionLabel}>Condition</div>
        <div className={styles.conditionGrid}>
          {variants.map((v) => {
            const active = v.id === selectedId;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => setSelectedId(v.id)}
                className={active ? `${styles.conditionCard} ${styles.conditionCardActive}` : styles.conditionCard}
              >
                <div className={styles.conditionName}>{v.condition}</div>
                <div className={styles.conditionDesc}>{CONDITION_WARRANTY[v.condition as Condition]}</div>
                <div className={styles.conditionPrice}>{formatNPR(v.price)}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className={styles.ctaRow}>
        <button className={styles.primaryButton} onClick={() => addToCart("/cart")} disabled={adding}>
          {adding ? "Adding…" : "Add to Cart"}
        </button>
        <button className={styles.secondaryButton} onClick={() => addToCart("/checkout")} disabled={adding}>
          Buy Now
        </button>
      </div>
    </>
  );
}
