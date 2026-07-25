"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { formatNPR } from "@/lib/currency";
import { ORDER_STATUSES } from "@/lib/order-status";
import { EyeIcon, TrashIcon, SearchIcon, ArrowUpDownIcon, OrdersIcon } from "./icons";
import IconButton from "./IconButton";
import Modal from "./Modal";
import ConfirmDialog from "./ConfirmDialog";
import StatusBadge from "./StatusBadge";
import { useToast } from "./Toast";
import styles from "./Admin.module.css";

export type AdminOrderItem = { id: string; productName: string; condition: string; price: number };
export type AdminOrder = {
  id: string;
  orderNumber: string;
  status: string;
  paymentMethod: string;
  transactionId: string | null;
  subtotal: number;
  shipping: number;
  total: number;
  email: string;
  shippingName: string;
  shippingAddress: string;
  shippingCity: string;
  shippingState: string;
  shippingZip: string;
  createdAt: string;
  user: { id: string; name: string; email: string } | null;
  items: AdminOrderItem[];
};

const PAGE_SIZE = 8;

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

type SortKey = "date" | "total";

export default function AdminOrders({
  initialOrders,
  initialQuery = "",
}: {
  initialOrders: AdminOrder[];
  initialQuery?: string;
}) {
  const toast = useToast();
  const [orders, setOrders] = useState<AdminOrder[]>(initialOrders);
  const [query, setQuery] = useState(initialQuery);
  const [status, setStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [loading, setLoading] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState<AdminOrder | null>(null);
  const [deleting, setDeleting] = useState<AdminOrder | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (status) qs.set("status", status);
      if (from) qs.set("from", from);
      if (to) qs.set("to", to);
      const res = await fetch(`/api/admin/orders?${qs.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to load orders.");
      setOrders(data.orders);
      setPage(1);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load orders.");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, from, to]);

  // Reload whenever a status/date filter changes (server-side filtering).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, from, to]);

  const filtered = useMemo(() => {
    let list = orders;
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (o) => o.orderNumber.toLowerCase().includes(q) || o.email.toLowerCase().includes(q) || o.shippingName.toLowerCase().includes(q),
      );
    }
    const dir = sortDir === "asc" ? 1 : -1;
    return [...list].sort((a, b) => {
      if (sortKey === "total") return (a.total - b.total) * dir;
      return (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * dir;
    });
  }, [orders, query, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
    setPage(1);
  }

  async function changeStatus(order: AdminOrder, next: string) {
    const prev = order.status;
    setOrders((list) => list.map((o) => (o.id === order.id ? { ...o, status: next } : o)));
    const res = await fetch(`/api/admin/orders/${order.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    if (!res.ok) {
      setOrders((list) => list.map((o) => (o.id === order.id ? { ...o, status: prev } : o)));
      toast.error("Could not update status.");
    } else {
      toast.success(`Order #${order.orderNumber} marked ${next}.`);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      const res = await fetch(`/api/admin/orders/${deleting.id}`, { method: "DELETE" });
      if (res.ok) {
        setOrders((list) => list.filter((o) => o.id !== deleting.id));
        if (selected?.id === deleting.id) setSelected(null);
        toast.success(`Order #${deleting.orderNumber} deleted.`);
        setDeleting(null);
      } else {
        toast.error("Could not delete order.");
      }
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Orders</h1>
          <div className={styles.pageSubtitle}>{orders.length} orders total</div>
        </div>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.searchBox}>
          <span className={styles.searchBoxIcon}>
            <SearchIcon size={14} />
          </span>
          <input
            className={styles.searchInput}
            placeholder="Search order #, name, or email…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <select className={styles.select} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s[0].toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>
        <label className={styles.filterLabel}>
          From
          <input type="date" className={styles.select} value={from} onChange={(e) => setFrom(e.target.value)} />
        </label>
        <label className={styles.filterLabel}>
          To
          <input type="date" className={styles.select} value={to} onChange={(e) => setTo(e.target.value)} />
        </label>
        {(status || from || to || query) && (
          <button
            className={styles.textButton}
            onClick={() => {
              setStatus("");
              setFrom("");
              setTo("");
              setQuery("");
            }}
          >
            Clear
          </button>
        )}
        {loading && <span className={styles.filterLabel}>Loading…</span>}
      </div>

      <div className={styles.tableCard}>
        <div className={styles.tableScroll}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Payment</th>
                <th>
                  <span className={styles.sortable} onClick={() => toggleSort("total")}>
                    Total <ArrowUpDownIcon size={12} />
                  </span>
                </th>
                <th>Status</th>
                <th>
                  <span className={styles.sortable} onClick={() => toggleSort("date")}>
                    Date <ArrowUpDownIcon size={12} />
                  </span>
                </th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {pageItems.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <div className={styles.empty}>
                      <div className={styles.emptyIcon}>
                        <OrdersIcon size={22} />
                      </div>
                      <div className={styles.emptyTitle}>No orders match these filters</div>
                      Try clearing search or filters.
                    </div>
                  </td>
                </tr>
              ) : (
                pageItems.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <button className={styles.linkButton} onClick={() => setSelected(order)}>
                        #{order.orderNumber}
                      </button>
                    </td>
                    <td>
                      {order.user?.name ?? order.shippingName}
                      <div className={styles.cellFaint}>{order.email}</div>
                    </td>
                    <td className={styles.cellMuted} style={{ textTransform: "capitalize" }}>
                      {order.paymentMethod}
                    </td>
                    <td>{formatNPR(order.total)}</td>
                    <td>
                      <select
                        className={styles.statusSelect}
                        value={order.status}
                        onChange={(e) => changeStatus(order, e.target.value)}
                        aria-label="Order status"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s[0].toUpperCase() + s.slice(1)}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className={styles.cellMuted}>{formatDate(order.createdAt)}</td>
                    <td>
                      <div className={styles.actionsCell}>
                        <IconButton label="View details" onClick={() => setSelected(order)}>
                          <EyeIcon size={15} />
                        </IconButton>
                        <IconButton label="Delete order" tone="danger" onClick={() => setDeleting(order)}>
                          <TrashIcon size={15} />
                        </IconButton>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className={styles.mobileCards}>
          {pageItems.length === 0 ? (
            <div className={styles.empty}>
              <div className={styles.emptyIcon}>
                <OrdersIcon size={22} />
              </div>
              <div className={styles.emptyTitle}>No orders match these filters</div>
              Try clearing search or filters.
            </div>
          ) : (
            pageItems.map((order) => (
              <div key={order.id} className={styles.mobileCard}>
                <div className={styles.mobileCardTop}>
                  <button className={styles.linkButton} onClick={() => setSelected(order)}>
                    #{order.orderNumber}
                  </button>
                  <StatusBadge status={order.status} />
                </div>
                <div className={styles.mobileCardRow}>
                  <span>{order.user?.name ?? order.shippingName}</span>
                  <span>{formatNPR(order.total)}</span>
                </div>
                <div className={styles.mobileCardRow}>
                  <span className={styles.cellFaint}>{order.email}</span>
                  <span className={styles.cellFaint}>{formatDate(order.createdAt)}</span>
                </div>
                <div className={styles.mobileCardActions}>
                  <IconButton label="View details" onClick={() => setSelected(order)}>
                    <EyeIcon size={15} />
                  </IconButton>
                  <IconButton label="Delete order" tone="danger" onClick={() => setDeleting(order)}>
                    <TrashIcon size={15} />
                  </IconButton>
                </div>
              </div>
            ))
          )}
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

      {selected && (
        <Modal title={`Order #${selected.orderNumber}`} subtitle={formatDate(selected.createdAt)} onClose={() => setSelected(null)}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
            <StatusBadge status={selected.status} />
            <span style={{ textTransform: "capitalize", color: "var(--admin-muted)", fontSize: 13 }}>
              {selected.paymentMethod}
              {selected.transactionId ? ` · txn ${selected.transactionId}` : ""}
            </span>
          </div>

          <div className={styles.formSectionTitle}>Items</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 16, fontSize: 13.5 }}>
            {selected.items.map((it) => (
              <div key={it.id} style={{ display: "flex", justifyContent: "space-between" }}>
                <span>
                  {it.productName} · {it.condition}
                </span>
                <span>{formatNPR(it.price)}</span>
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "space-between", color: "var(--admin-muted)" }}>
              <span>Shipping</span>
              <span>{selected.shipping === 0 ? "Free" : formatNPR(selected.shipping)}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, paddingTop: 6, borderTop: "1px solid var(--admin-border)" }}>
              <span>Total</span>
              <span>{formatNPR(selected.total)}</span>
            </div>
          </div>

          <div className={styles.formSectionTitle}>Ship to</div>
          <div style={{ fontSize: 13.5, lineHeight: 1.6, color: "var(--admin-fg)" }}>
            {selected.shippingName}
            <br />
            {selected.shippingAddress}
            <br />
            {selected.shippingCity}, {selected.shippingState} {selected.shippingZip}
            <br />
            <span style={{ color: "var(--admin-muted)" }}>{selected.email}</span>
          </div>
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog
          title={`Delete order #${deleting.orderNumber}?`}
          message="This permanently removes the order and its line items. This cannot be undone."
          confirmLabel="Delete order"
          busy={deleteBusy}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </>
  );
}
