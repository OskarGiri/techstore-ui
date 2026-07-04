"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "./Auth.module.css";
import shared from "./shared.module.css";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }
      setSent(true);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className={styles.main}>
      <div className={styles.card}>
        <h1 style={{ fontSize: 20, fontWeight: 600 }}>Reset your password</h1>
        {error && <div className={styles.error}>{error}</div>}

        {sent ? (
          <div className={styles.notice}>
            If an account exists for that email, we&apos;ve sent a link to reset your password.
          </div>
        ) : (
          <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <input
              className={shared.textInput}
              placeholder="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <button type="submit" className={shared.pillButton} disabled={submitting}>
              {submitting ? "Sending…" : "Send reset link"}
            </button>
          </form>
        )}

        <div className={styles.terms}>
          <Link href="/login" className={shared.link}>
            Back to log in
          </Link>
        </div>
      </div>
    </main>
  );
}
