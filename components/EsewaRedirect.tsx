"use client";

import { useEffect, useRef } from "react";
import type { EsewaFormParams } from "@/lib/esewa";
import styles from "./Confirmation.module.css";

/**
 * Renders a hidden form pre-filled with signed eSewa fields and auto-submits it,
 * handing the browser off to the eSewa hosted payment page. A manual button is
 * shown as a fallback in case the auto-submit is blocked.
 */
export default function EsewaRedirect({
  gatewayUrl,
  params,
  orderNumber,
}: {
  gatewayUrl: string;
  params: EsewaFormParams;
  orderNumber: string;
}) {
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const t = setTimeout(() => formRef.current?.submit(), 600);
    return () => clearTimeout(t);
  }, []);

  return (
    <main className={styles.main}>
      <div className={styles.card}>
        <div className={styles.checkmark} style={{ background: "var(--pc-accent-bg)", color: "var(--pc-accent)" }}>
          ↗
        </div>
        <h1 className={styles.title}>Redirecting to eSewa…</h1>
        <p className={styles.body}>
          Taking you to eSewa to pay for order <span className={styles.orderNumber}>#{orderNumber}</span>. If nothing
          happens, use the button below.
        </p>
        <form ref={formRef} action={gatewayUrl} method="POST">
          {Object.entries(params).map(([name, value]) => (
            <input key={name} type="hidden" name={name} value={value} />
          ))}
          <button type="submit" className={styles.backButton}>
            Continue to eSewa
          </button>
        </form>
      </div>
    </main>
  );
}
