"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  SearchIcon,
  BellIcon,
  ChevronDownIcon,
  AlertTriangleIcon,
  ProductsIcon,
  OrdersIcon,
  UsersIcon,
  SettingsIcon,
  LogOutIcon,
} from "./icons";
import { formatNPR } from "@/lib/currency";
import styles from "./Admin.module.css";

type SearchResults = {
  products: { id: string; slug: string; name: string; sku: string }[];
  orders: { id: string; orderNumber: string; email: string; total: number; status: string }[];
  users: { id: string; name: string; email: string; role: string }[];
};

type Notifications = { pendingOrders: number; lowStockCount: number; lowStockSample: string[] };

function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "A";
}

export default function AdminTopbar({
  admin,
  onLogout,
}: {
  admin: { name: string; email: string };
  onLogout: () => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResults | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notifications | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/admin/notifications")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => data && setNotifications(data));
  }, []);

  useEffect(() => {
    if (query.trim().length < 2) return;
    const t = setTimeout(() => {
      fetch(`/api/admin/search?q=${encodeURIComponent(query.trim())}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => data && setResults(data));
    }, 220);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const hasResults = results && (results.products.length || results.orders.length || results.users.length);
  const alertCount = (notifications?.pendingOrders ?? 0) + (notifications?.lowStockCount ?? 0);

  return (
    <div className={styles.topbar} ref={rootRef}>
      <div className={styles.topbarSearchWrap}>
        <span className={styles.topbarSearchIcon}>
          <SearchIcon size={15} />
        </span>
        <input
          className={styles.topbarSearchInput}
          placeholder="Search products, orders, users…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setSearchOpen(true)}
        />
        {searchOpen && query.trim().length >= 2 && (
          <div className={styles.topbarSearchResults}>
            {!hasResults && <div className={styles.searchEmpty}>No matches for &quot;{query}&quot;</div>}
            {results && results.products.length > 0 && (
              <div className={styles.searchResultGroup}>
                <div className={styles.searchResultGroupLabel}>Products</div>
                {results.products.map((p) => (
                  <Link
                    key={p.id}
                    href={`/admin/products?q=${encodeURIComponent(p.name)}`}
                    className={styles.searchResultItem}
                    onClick={() => setSearchOpen(false)}
                  >
                    <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <ProductsIcon size={14} /> {p.name}
                    </span>
                    <span className={styles.searchResultMeta}>{p.sku}</span>
                  </Link>
                ))}
              </div>
            )}
            {results && results.orders.length > 0 && (
              <div className={styles.searchResultGroup}>
                <div className={styles.searchResultGroupLabel}>Orders</div>
                {results.orders.map((o) => (
                  <Link
                    key={o.id}
                    href={`/admin/orders?q=${encodeURIComponent(o.orderNumber)}`}
                    className={styles.searchResultItem}
                    onClick={() => setSearchOpen(false)}
                  >
                    <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <OrdersIcon size={14} /> #{o.orderNumber}
                    </span>
                    <span className={styles.searchResultMeta}>{formatNPR(o.total)}</span>
                  </Link>
                ))}
              </div>
            )}
            {results && results.users.length > 0 && (
              <div className={styles.searchResultGroup}>
                <div className={styles.searchResultGroupLabel}>Users</div>
                {results.users.map((u) => (
                  <Link
                    key={u.id}
                    href={`/admin/users?q=${encodeURIComponent(u.email)}`}
                    className={styles.searchResultItem}
                    onClick={() => setSearchOpen(false)}
                  >
                    <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <UsersIcon size={14} /> {u.name}
                    </span>
                    <span className={styles.searchResultMeta}>{u.email}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className={styles.topbarActions}>
        <div style={{ position: "relative" }}>
          <button
            className={styles.topbarIconBtn}
            onClick={() => {
              setNotifOpen((v) => !v);
              setProfileOpen(false);
            }}
            aria-label="Notifications"
          >
            <BellIcon size={18} />
            {alertCount > 0 && <span className={styles.badgeDot}>{alertCount > 9 ? "9+" : alertCount}</span>}
          </button>
          {notifOpen && (
            <div className={styles.dropdown}>
              <div className={styles.dropdownHeader}>Notifications</div>
              {!notifications ? (
                <div className={styles.notifItem}>
                  <span className={styles.notifText}>Loading…</span>
                </div>
              ) : alertCount === 0 ? (
                <div className={styles.notifItem}>
                  <span className={styles.notifText}>You&apos;re all caught up.</span>
                </div>
              ) : (
                <>
                  {notifications.pendingOrders > 0 && (
                    <Link href="/admin/orders" className={styles.notifItem} onClick={() => setNotifOpen(false)}>
                      <span className={`${styles.notifIcon} ${styles.statIconWarning}`}>
                        <OrdersIcon size={14} />
                      </span>
                      <span>
                        <div className={styles.notifText}>
                          {notifications.pendingOrders} order{notifications.pendingOrders === 1 ? "" : "s"} awaiting
                          fulfillment
                        </div>
                        <div className={styles.notifSub}>Status: pending</div>
                      </span>
                    </Link>
                  )}
                  {notifications.lowStockCount > 0 && (
                    <Link href="/admin/products" className={styles.notifItem} onClick={() => setNotifOpen(false)}>
                      <span className={`${styles.notifIcon} ${styles.statIconWarning}`}>
                        <AlertTriangleIcon size={14} />
                      </span>
                      <span>
                        <div className={styles.notifText}>
                          {notifications.lowStockCount} variant{notifications.lowStockCount === 1 ? "" : "s"} low on stock
                        </div>
                        <div className={styles.notifSub}>{notifications.lowStockSample.join(", ")}</div>
                      </span>
                    </Link>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        <div className={styles.profileWrap}>
          <button
            className={styles.profileTrigger}
            onClick={() => {
              setProfileOpen((v) => !v);
              setNotifOpen(false);
            }}
          >
            <span className={styles.avatar}>{initials(admin.name)}</span>
            <span className={styles.profileName}>{admin.name}</span>
            <ChevronDownIcon size={14} />
          </button>
          {profileOpen && (
            <div className={styles.dropdown}>
              <div className={styles.profileMenuHeader}>
                <div className={styles.profileMenuName}>{admin.name}</div>
                <div className={styles.profileMenuEmail}>{admin.email}</div>
              </div>
              <Link href="/admin/settings" className={styles.profileMenuItem} onClick={() => setProfileOpen(false)}>
                <SettingsIcon size={15} /> Settings
              </Link>
              <button className={`${styles.profileMenuItem} ${styles.profileMenuItemDanger}`} onClick={onLogout}>
                <LogOutIcon size={15} /> Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
