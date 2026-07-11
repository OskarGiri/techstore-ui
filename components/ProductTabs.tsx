"use client";

import { Fragment, useState } from "react";
import styles from "./Product.module.css";

const SPECS: { key: "capacity" | "voltage" | "replaces" | "alsoFits" | "includes"; label: string }[] = [
  { key: "capacity", label: "Capacity" },
  { key: "voltage", label: "Voltage" },
  { key: "replaces", label: "Replaces" },
  { key: "alsoFits", label: "Also fits" },
  { key: "includes", label: "Includes" },
];

type Product = {
  tagline: string;
  capacity?: string | null;
  voltage?: string | null;
  replaces?: string | null;
  alsoFits?: string | null;
  includes?: string | null;
};

const TABS = ["Specifications", "Description", "Reviews"] as const;

export default function ProductTabs({ product }: { product: Product }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Specifications");

  return (
    <div className={styles.tabsSection}>
      <div className={styles.tabBar}>
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            className={tab === t ? `${styles.tab} ${styles.tabActive}` : styles.tab}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      <div className={styles.tabPanel}>
        {tab === "Specifications" && (
          <div className={styles.specTable}>
            {SPECS.map((spec, i) => (
              <Fragment key={spec.key}>
                <div className={i % 2 === 1 ? `${styles.specRow} ${styles.specRowAlt}` : styles.specRow}>
                  <span className={styles.specKey}>{spec.label}</span>
                  <span className={styles.specVal}>{product[spec.key] ?? "—"}</span>
                </div>
              </Fragment>
            ))}
          </div>
        )}

        {tab === "Description" && (
          <p className={styles.descriptionText}>
            {product.tagline}
            {product.includes ? ` Includes: ${product.includes}.` : ""}
            {product.alsoFits ? ` Also fits: ${product.alsoFits}.` : ""}
          </p>
        )}

        {tab === "Reviews" && <p className={styles.reviewsEmpty}>No reviews yet.</p>}
      </div>
    </div>
  );
}
