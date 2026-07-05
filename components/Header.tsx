"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppState } from "./AppState";
import { SearchIcon, CartIcon, UserIcon } from "./StoreIcons";
import Logo from "./Logo";
import styles from "./Header.module.css";

export default function Header() {
  const router = useRouter();
  const { model, clearModel, user, signOut, cartCount } = useAppState();
  const [query, setQuery] = useState("");

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/products?q=${encodeURIComponent(trimmed)}` : "/products");
  }

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/" className={styles.logo} aria-label="CoreVolt — home">
          <Logo variant="full" size={26} />
        </Link>

        <form className={styles.searchForm} onSubmit={submitSearch}>
          <SearchIcon size={16} className={styles.searchIcon} />
          <input
            className={styles.searchInput}
            placeholder="Search components, models…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </form>

        <div className={styles.actions}>
          {model && (
            <div
              className={styles.modelChip}
              title="Change laptop"
              onClick={() => {
                clearModel();
                router.push("/");
              }}
            >
              <span className={styles.modelDot} />
              {model} <span className={styles.modelClose}>✕</span>
            </div>
          )}

          {user ? (
            <button className={styles.userChip} title={`Sign out (${user.name})`} onClick={() => signOut()}>
              <span className={styles.avatar}>{user.name.charAt(0).toUpperCase()}</span>
            </button>
          ) : (
            <Link href="/login" className={styles.iconButton} title="Account" aria-label="Account">
              <UserIcon size={18} />
            </Link>
          )}

          <Link href="/cart" className={styles.iconButton} title="Cart" aria-label="Cart">
            <CartIcon size={18} />
            {cartCount > 0 && <span className={styles.cartBadge}>{cartCount}</span>}
          </Link>
        </div>
      </div>
    </header>
  );
}
