"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ConditionBadge from "./ConditionBadge";
import { useAppState } from "./AppState";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "@/lib/shipping";
import { formatNPR } from "@/lib/currency";
import styles from "./Cart.module.css";
import shared from "./shared.module.css";

export type CartLine = {
  id: string;
  name: string;
  imageLabel: string;
  imageUrl?: string | null;
  condition: string;
  price: number;
};

export default function CartView({
  initialItems,
  model,
}: {
  initialItems: CartLine[];
  model: string | null;
}) {
  const [items, setItems] = useState(initialItems);
  const router = useRouter();
  const { refreshCart } = useAppState();

  const subtotal = items.reduce((sum, it) => sum + it.price, 0);
  const shipping = items.length === 0 ? 0 : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;

  async function remove(id: string) {
    const res = await fetch(`/api/cart/${id}`, { method: "DELETE" });
    if (res.ok) {
      const data = await res.json();
      setItems(data.items);
      await refreshCart();
    }
  }

  if (items.length === 0) {
    return (
      <div className={styles.empty}>
        Your cart is empty.{" "}
        <Link href="/products" className={shared.link}>
          Browse parts{model ? ` for your ${model}` : ""}
        </Link>
      </div>
    );
  }

  return (
    <div className={styles.layout}>
      <div className={styles.itemsPanel}>
        {items.map((it) => (
          <div key={it.id} className={styles.item}>
            <div
              className={styles.itemImage}
              style={
                it.imageUrl
                  ? { backgroundImage: `url(${it.imageUrl})`, backgroundSize: "cover", backgroundPosition: "center", color: "transparent" }
                  : undefined
              }
            >
              {it.imageLabel}
            </div>
            <div className={styles.itemBody}>
              <div className={styles.itemName}>{it.name}</div>
              <div className={styles.itemMeta}>
                <ConditionBadge condition={it.condition} />
                <span className={styles.fitsNote}>
                  {model ? `Fits ${model} ✓` : "Fit verified ✓"}
                </span>
              </div>
            </div>
            <div className={styles.itemPrice}>{formatNPR(it.price)}</div>
            <button className={styles.removeBtn} onClick={() => remove(it.id)} aria-label="Remove item">
              ✕
            </button>
          </div>
        ))}
      </div>
      <div className={styles.summaryPanel}>
        <div className={styles.summaryRow}>
          <span>Subtotal</span>
          <span>{formatNPR(subtotal)}</span>
        </div>
        <div className={styles.summaryRow}>
          <span>Shipping</span>
          <span>{items.length === 0 ? "—" : shipping === 0 ? "Free" : formatNPR(shipping)}</span>
        </div>
        <div className={styles.summaryTotal}>
          <span>Total</span>
          <span>{formatNPR(total)}</span>
        </div>
        <button className={shared.pillButton} style={{ marginTop: 8 }} onClick={() => router.push("/checkout")}>
          Checkout
        </button>
        <div className={styles.footnote}>Guest checkout · no account needed</div>
      </div>
    </div>
  );
}
