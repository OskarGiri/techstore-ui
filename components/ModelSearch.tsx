"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppState } from "./AppState";
import { ScanIcon } from "./StoreIcons";
import styles from "./ModelSearch.module.css";

const BRANDS = ["Lenovo", "Dell", "HP", "Apple", "Asus", "Acer", "MSI", "Other"];

export default function ModelSearch() {
  const [brand, setBrand] = useState("");
  const [series, setSeries] = useState("");
  const router = useRouter();
  const { setModel } = useAppState();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const combined = [brand, series.trim()].filter(Boolean).join(" ");
    if (combined) setModel(combined);
    router.push("/products");
  }

  return (
    <form className={styles.card} onSubmit={submit}>
      <div className={styles.cardHeader}>
        <span className={styles.cardHeaderLeft}>
          <ScanIcon size={15} />
          Check Compatibility
        </span>
        <span className={styles.dbVer}>DB_VER: 4.2.1</span>
      </div>

      <div className={styles.selectRow}>
        <select
          className={styles.select}
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          aria-label="Select brand"
        >
          <option value="">Select Brand</option>
          {BRANDS.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
        <input
          className={styles.select}
          placeholder="Select Series (e.g. T480, XPS 13)"
          value={series}
          onChange={(e) => setSeries(e.target.value)}
          aria-label="Series or model"
        />
      </div>

      <button type="submit" className={styles.button}>
        <ScanIcon size={15} />
        Analyze System
      </button>
    </form>
  );
}
