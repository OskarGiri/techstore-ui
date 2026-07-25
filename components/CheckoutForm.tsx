"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppState } from "./AppState";
import { formatNPR } from "@/lib/currency";
import styles from "./Checkout.module.css";
import shared from "./shared.module.css";

type Line = { id: string; name: string; condition: string; price: number };
type PaymentMethod = "esewa" | "fonepay" | "cod";

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  esewa: "eSewa",
  fonepay: "Fonepay",
  cod: "Cash on delivery",
};

export default function CheckoutForm({
  items,
  shipping,
  total,
}: {
  items: Line[];
  shipping: number;
  total: number;
}) {
  const router = useRouter();
  const { user, refreshCart } = useAppState();

  const [email, setEmail] = useState(user?.email ?? "");
  const [fullName, setFullName] = useState(user?.name ?? "");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [zip, setZip] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("esewa");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pay(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      router.push("/login?next=/checkout");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          shippingName: fullName,
          shippingAddress: address,
          shippingCity: city,
          shippingState: state,
          shippingZip: zip,
          paymentMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }
      await refreshCart();
      // eSewa orders continue to the gateway; everything else is confirmed now.
      if (data.paymentMethod === "esewa") {
        router.push(`/pay/${data.orderNumber}`);
      } else {
        router.push(`/order/${data.orderNumber}`);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className={styles.layout} onSubmit={pay}>
      <div className={styles.formCol}>
        {error && <div className={styles.error}>{error}</div>}
        <div className={styles.section}>
          <div className={styles.sectionTitle}>1 · Contact</div>
          <input
            className={shared.textInput}
            placeholder="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className={styles.section}>
          <div className={styles.sectionTitle}>2 · Shipping address</div>
          <input
            className={shared.textInput}
            placeholder="Full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
          <input
            className={shared.textInput}
            placeholder="Address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            required
          />
          <div className={styles.row3}>
            <input
              className={shared.textInput}
              placeholder="City"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              required
            />
            <input
              className={shared.textInput}
              placeholder="State"
              value={state}
              onChange={(e) => setState(e.target.value)}
              required
            />
            <input
              className={shared.textInput}
              placeholder="ZIP"
              value={zip}
              onChange={(e) => setZip(e.target.value)}
              required
            />
          </div>
        </div>
        <div className={styles.section}>
          <div className={styles.sectionTitle}>3 · Payment</div>
          <div className={styles.paymentOptions}>
            {(Object.keys(PAYMENT_LABELS) as PaymentMethod[]).map((method) => (
              <label
                key={method}
                className={
                  paymentMethod === method ? `${styles.paymentOption} ${styles.paymentOptionActive}` : styles.paymentOption
                }
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={method}
                  checked={paymentMethod === method}
                  onChange={() => setPaymentMethod(method)}
                />
                {PAYMENT_LABELS[method]}
              </label>
            ))}
          </div>
          {paymentMethod === "cod" ? (
            <div className={`${styles.footnote} ${styles.codNote}`}>
              Pay in cash when your order arrives. Have the exact amount ready for the courier.
            </div>
          ) : (
            <div className={`${styles.footnote} ${styles.codNote}`}>
              You&apos;ll be redirected to {PAYMENT_LABELS[paymentMethod]} to complete payment after placing the order.
            </div>
          )}
        </div>
      </div>

      <div className={styles.summaryPanel}>
        {items.map((it) => (
          <div key={it.id} className={styles.summaryLine}>
            <span>
              {it.name} · {it.condition}
            </span>
            <span>{formatNPR(it.price)}</span>
          </div>
        ))}
        <div className={styles.summaryRow}>
          <span>Shipping</span>
          <span>{shipping === 0 ? "Free" : formatNPR(shipping)}</span>
        </div>
        <div className={styles.summaryTotal}>
          <span>Total</span>
          <span>{formatNPR(total)}</span>
        </div>
        <button type="submit" className={shared.pillButton} style={{ marginTop: 8 }} disabled={submitting}>
          {submitting
            ? "Processing…"
            : paymentMethod === "cod"
              ? `Place order · Pay ${formatNPR(total)} on delivery`
              : `Pay ${formatNPR(total)} with ${PAYMENT_LABELS[paymentMethod]}`}
        </button>
        <div className={styles.footnote}>
          {paymentMethod === "cod" ? "💵 Pay cash when it arrives" : "🔒 Secure payment via " + PAYMENT_LABELS[paymentMethod]}
        </div>
      </div>
    </form>
  );
}
