"use client";

import { useState } from "react";
import { useAppState } from "./AppState";
import styles from "./Product.module.css";

export default function CompatibilityChecker() {
  const { model, setModel } = useAppState();
  const [value, setValue] = useState(model ?? "");

  function verify(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = value.trim();
    if (trimmed) setModel(trimmed);
  }

  return (
    <div className={styles.compatCard}>
      <div className={styles.compatTitle}>System Compatibility</div>
      <p className={styles.compatHint}>Verify fitment before purchase by entering your laptop model number.</p>
      <form className={styles.compatRow} onSubmit={verify}>
        <input
          className={styles.compatInput}
          placeholder="e.g. ThinkPad T480"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <button type="submit" className={styles.compatButton}>
          Verify
        </button>
      </form>
      {model && <span className={styles.compatMatch}>✓ Compatible match</span>}
    </div>
  );
}
