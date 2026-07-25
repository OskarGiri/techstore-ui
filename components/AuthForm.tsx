"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAppState } from "./AppState";
import styles from "./Auth.module.css";
import shared from "./shared.module.css";

export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next");
  const { refreshUser, refreshCart } = useAppState();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [googleNotice, setGoogleNotice] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }
      await Promise.all([refreshUser(), refreshCart()]);
      const isAdmin = data.user.role === "admin";
      let destination = next || (isAdmin ? "/admin" : "/");
      if (destination.startsWith("/admin") && !isAdmin) destination = "/";
      router.push(destination);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className={styles.main}>
      <div className={styles.card}>
        {next && (
          <div className={styles.notice}>Almost there — sign in to place your order. Your cart is saved.</div>
        )}
        {error && <div className={styles.error}>{error}</div>}

        <div className={styles.tabs}>
          <Link
            href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"}
            className={mode === "login" ? `${styles.tab} ${styles.tabActive}` : styles.tab}
          >
            Log in
          </Link>
          <Link
            href={next ? `/signup?next=${encodeURIComponent(next)}` : "/signup"}
            className={mode === "signup" ? `${styles.tab} ${styles.tabActive}` : styles.tab}
          >
            Sign up
          </Link>
        </div>

        <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {mode === "signup" && (
            <input
              className={shared.textInput}
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          )}
          <input
            className={shared.textInput}
            placeholder="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            className={shared.textInput}
            placeholder="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {mode === "login" && (
            <Link href="/forgot-password" className={shared.link} style={{ fontSize: 13.5, alignSelf: "flex-end" }}>
              Forgot password?
            </Link>
          )}
          <button type="submit" className={shared.pillButton} disabled={submitting}>
            {submitting ? "Please wait…" : mode === "signup" ? "Create account" : "Log in"}
          </button>
        </form>

        <div className={styles.divider}>
          <span className={styles.dividerLine} />
          or
          <span className={styles.dividerLine} />
        </div>
        <button type="button" className={styles.googleButton} onClick={() => setGoogleNotice(true)}>
          <span className={styles.googleMark}>[G]</span> Continue with Google
        </button>
        {googleNotice && (
          <div className={styles.error}>Google sign-in isn&apos;t wired up in this demo — use email above.</div>
        )}

        <div className={styles.terms}>By continuing you agree to the Terms &amp; Privacy Policy.</div>
      </div>
    </main>
  );
}
