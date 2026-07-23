"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { formatNPR } from "@/lib/currency";
import { PaymentsIcon, SearchIcon, ArrowUpDownIcon, CheckIcon, AlertTriangleIcon } from "./icons";
import StatusBadge from "./StatusBadge";
import styles from "./Admin.module.css";

export type AdminPayment = {
  id: string;
  orderNumber: string;
  status: string;
  paymentMethod: string;
  transactionId: string | null;
  total: number;
  email: string;
  shippingName: string;
  createdAt: string;
  user: { name: string } | null;
};

const PAGE_SIZE = 8;
const PAYMENT_LABELS: Record<string, string> = { esewa: "eSewa", fonepay: "Fonepay", cod: "Cash on delivery" };

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export default function AdminPayments({ payments }: { payments: AdminPayment[] }) {
  const [query, setQuery] = useState("");
  const [method, setMethod] = useState("");
  const [status, setStatus] = useState("");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);

  const summary = useMemo(() => {
    const total = payments.reduce((sum, p) => sum + p.total, 0);
    const paid = payments.filter((p) => p.status === "paid" || p.status === "shipped" || p.status === "delivered");
    const pending = payments.filter((p) => p.status === "pending");
    return {
      total,
      paidCount: paid.length,
      paidSum: paid.reduce((s, p) => s + p.total, 0),
      pendingCount: pending.length,
      pendingSum: pending.reduce((s, p) => s + p.total, 0),
    };
  }, [payments]);

  const filtered = useMemo(() => {
    let list = payments;
    const q = query.trim().toLowerCase();
    if (q) list = list.filter((p) => p.orderNumber.toLowerCase().includes(q) || p.email.toLowerCase().includes(q));
    if (method) list = list.filter((p) => p.paymentMethod === method);
    if (status) list = list.filter((p) => p.status === status);
    const dir = sortDir === "asc" ? 1 : -1;
    return [...list].sort((a, b) => (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * dir);
  }, [payments, query, method, status, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Payments</h1>
          <div className={styles.pageSubtitle}>Derived from order records — update status from the Orders page.</div>
        </div>
      </div>

      <div className={styles.statGrid}>
        <div className={styles.statCard}>
          <div>
            <span className={styles.statLabel}>Total revenue</span>
            <div className={styles.statValue}>{formatNPR(summary.total)}</div>
          </div>
          <span className={`${styles.statIcon} ${styles.statIconPrimary}`}>
            <PaymentsIcon size={20} />
          </span>
        </div>
        <div className={styles.statCard}>
          <div>
            <span className={styles.statLabel}>Collected · {summary.paidCount} orders</span>
            <div className={styles.statValue}>{formatNPR(summary.paidSum)}</div>
          </div>
          <span className={`${styles.statIcon} ${styles.statIconSuccess}`}>
            <CheckIcon size={20} />
          </span>
        </div>
        <div className={styles.statCard}>
          <div>
            <span className={styles.statLabel}>Awaiting · {summary.pendingCount} orders</span>
            <div className={styles.statValue}>{formatNPR(summary.pendingSum)}</div>
          </div>
          <span className={`${styles.statIcon} ${styles.statIconWarning}`}>
            <AlertTriangleIcon size={20} />
          </span>
        </div>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.searchBox}>
          <span className={styles.searchBoxIcon}>
            <SearchIcon size={14} />
          </span>
          <input
            className={styles.searchInput}
            placeholder="Search order # or email…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <select
          className={styles.select}
          value={method}
          onChange={(e) => {
            setMethod(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All methods</option>
          <option value="esewa">eSewa</option>
          <option value="fonepay">Fonepay</option>
          <option value="cod">Cash on delivery</option>
        </select>
        <select
          className={styles.select}
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className={styles.tableCard}>
        <div className={styles.tableScroll}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Method</th>
                <th>Transaction</th>
                <th>Amount</th>
                <th>Status</th>
                <th>
                  <span className={styles.sortable} onClick={() => setSortDir((d) => (d === "asc" ? "desc" : "asc"))}>
                    Date <ArrowUpDownIcon size={12} />
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {pageItems.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <div className={styles.empty}>
                      <div className={styles.emptyIcon}>
                        <PaymentsIcon size={22} />
                      </div>
                      <div className={styles.emptyTitle}>No payments match these filters</div>
                      Try clearing search or filters.
                    </div>
                  </td>
                </tr>
              ) : (
                pageItems.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <Link href={`/admin/orders?q=${encodeURIComponent(p.orderNumber)}`} className={styles.linkButton}>
                        #{p.orderNumber}
                      </Link>
                    </td>
                    <td>
                      {p.user?.name ?? p.shippingName}
                      <div className={styles.cellFaint}>{p.email}</div>
                    </td>
                    <td>{PAYMENT_LABELS[p.paymentMethod] ?? p.paymentMethod}</td>
                    <td className={styles.cellMuted}>{p.transactionId ?? "—"}</td>
                    <td className={styles.cellPrimaryText}>{formatNPR(p.total)}</td>
                    <td>
                      <StatusBadge status={p.status} />
                    </td>
                    <td className={styles.cellMuted}>{formatDate(p.createdAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {filtered.length > 0 && (
          <div className={styles.pagination}>
            <span>
              {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}
            </span>
            <div className={styles.pageControls}>
              <button className={styles.pageBtn} disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                ‹
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  className={n === page ? `${styles.pageBtn} ${styles.pageBtnActive}` : styles.pageBtn}
                  onClick={() => setPage(n)}
                >
                  {n}
                </button>
              ))}
              <button className={styles.pageBtn} disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                ›
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
