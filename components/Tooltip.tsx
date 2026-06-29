"use client";

import styles from "./Tooltip.module.css";

export default function Tooltip({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <span className={styles.wrap}>
      {children}
      <span className={styles.bubble} role="tooltip">
        {label}
      </span>
    </span>
  );
}
