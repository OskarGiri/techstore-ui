"use client";

import { useMemo, useState } from "react";
import { SearchIcon, UsersIcon, BlockIcon, CheckIcon, TrashIcon } from "./icons";
import IconButton from "./IconButton";
import ConfirmDialog from "./ConfirmDialog";
import { useToast } from "./Toast";
import styles from "./Admin.module.css";

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  isBlocked: boolean;
  createdAt: string;
  orderCount: number;
};

const PAGE_SIZE = 8;

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export default function AdminUsers({
  initialUsers,
  currentUserId,
  initialQuery = "",
}: {
  initialUsers: AdminUser[];
  currentUserId: string;
  initialQuery?: string;
}) {
  const toast = useToast();
  const [users, setUsers] = useState<AdminUser[]>(initialUsers);
  const [query, setQuery] = useState(initialQuery);
  const [roleFilter, setRoleFilter] = useState("");
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<AdminUser | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  async function patch(user: AdminUser, body: Record<string, unknown>, successMessage: string) {
    setBusy(user.id);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Update failed.");
        return;
      }
      setUsers((list) => list.map((u) => (u.id === user.id ? { ...u, ...body } : u)));
      toast.success(successMessage);
    } finally {
      setBusy(null);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      const res = await fetch(`/api/admin/users/${deleting.id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error ?? "Delete failed.");
        return;
      }
      setUsers((list) => list.filter((u) => u.id !== deleting.id));
      toast.success(`${deleting.email} deleted.`);
      setDeleting(null);
    } finally {
      setDeleteBusy(false);
    }
  }

  const filtered = useMemo(() => {
    let list = users;
    const q = query.trim().toLowerCase();
    if (q) list = list.filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
    if (roleFilter) list = list.filter((u) => u.role === roleFilter);
    return list;
  }, [users, query, roleFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Users</h1>
          <div className={styles.pageSubtitle}>{users.length} registered accounts</div>
        </div>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.searchBox}>
          <span className={styles.searchBoxIcon}>
            <SearchIcon size={14} />
          </span>
          <input
            className={styles.searchInput}
            placeholder="Search name or email…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <select
          className={styles.select}
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All roles</option>
          <option value="admin">Admin</option>
          <option value="user">User</option>
        </select>
      </div>

      <div className={styles.tableCard}>
        <div className={styles.tableScroll}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Orders</th>
                <th>Joined</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {pageItems.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <div className={styles.empty}>
                      <div className={styles.emptyIcon}>
                        <UsersIcon size={22} />
                      </div>
                      <div className={styles.emptyTitle}>No users match these filters</div>
                      Try clearing search or filters.
                    </div>
                  </td>
                </tr>
              ) : (
                pageItems.map((user) => {
                  const isSelf = user.id === currentUserId;
                  const disabled = busy === user.id;
                  return (
                    <tr key={user.id} style={disabled ? { opacity: 0.6 } : undefined}>
                      <td className={styles.cellPrimaryText}>
                        {user.name}
                        {isSelf && <span className={styles.cellFaint}> (you)</span>}
                      </td>
                      <td className={styles.cellMuted}>{user.email}</td>
                      <td>
                        <select
                          className={styles.statusSelect}
                          value={user.role}
                          disabled={disabled}
                          onChange={(e) =>
                            patch(user, { role: e.target.value }, `${user.email} is now ${e.target.value}.`)
                          }
                          aria-label="User role"
                        >
                          <option value="user">User</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td>{user.orderCount}</td>
                      <td className={styles.cellMuted}>{formatDate(user.createdAt)}</td>
                      <td>
                        <span className={`${styles.pill} ${user.isBlocked ? styles.statusBlocked : styles.statusActive}`}>
                          {user.isBlocked ? "Blocked" : "Active"}
                        </span>
                      </td>
                      <td>
                        <div className={styles.actionsCell}>
                          <IconButton
                            label={user.isBlocked ? "Unblock user" : "Block user"}
                            tone={user.isBlocked ? "default" : "danger"}
                            disabled={disabled || isSelf}
                            onClick={() =>
                              patch(
                                user,
                                { isBlocked: !user.isBlocked },
                                `${user.email} ${!user.isBlocked ? "blocked" : "unblocked"}.`,
                              )
                            }
                          >
                            {user.isBlocked ? <CheckIcon size={15} /> : <BlockIcon size={15} />}
                          </IconButton>
                          <IconButton
                            label="Delete user"
                            tone="danger"
                            disabled={disabled || isSelf}
                            onClick={() => setDeleting(user)}
                          >
                            <TrashIcon size={15} />
                          </IconButton>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className={styles.mobileCards}>
          {pageItems.length === 0 ? (
            <div className={styles.empty}>
              <div className={styles.emptyIcon}>
                <UsersIcon size={22} />
              </div>
              <div className={styles.emptyTitle}>No users match these filters</div>
              Try clearing search or filters.
            </div>
          ) : (
            pageItems.map((user) => {
              const isSelf = user.id === currentUserId;
              const disabled = busy === user.id;
              return (
                <div key={user.id} className={styles.mobileCard} style={disabled ? { opacity: 0.6 } : undefined}>
                  <div className={styles.mobileCardTop}>
                    <div className={styles.cellPrimaryText}>
                      {user.name}
                      {isSelf && <span className={styles.cellFaint}> (you)</span>}
                    </div>
                    <span className={`${styles.pill} ${user.isBlocked ? styles.statusBlocked : styles.statusActive}`}>
                      {user.isBlocked ? "Blocked" : "Active"}
                    </span>
                  </div>
                  <div className={styles.mobileCardRow}>
                    <span className={styles.cellFaint}>{user.email}</span>
                    <span
                      className={`${styles.rolePill} ${user.role === "admin" ? styles.roleAdmin : styles.roleUser}`}
                    >
                      {user.role}
                    </span>
                  </div>
                  <div className={styles.mobileCardRow}>
                    <span>{user.orderCount} orders</span>
                    <span className={styles.cellFaint}>{formatDate(user.createdAt)}</span>
                  </div>
                  <div className={styles.mobileCardActions}>
                    <IconButton
                      label={user.isBlocked ? "Unblock user" : "Block user"}
                      tone={user.isBlocked ? "default" : "danger"}
                      disabled={disabled || isSelf}
                      onClick={() =>
                        patch(
                          user,
                          { isBlocked: !user.isBlocked },
                          `${user.email} ${!user.isBlocked ? "blocked" : "unblocked"}.`,
                        )
                      }
                    >
                      {user.isBlocked ? <CheckIcon size={15} /> : <BlockIcon size={15} />}
                    </IconButton>
                    <IconButton label="Delete user" tone="danger" disabled={disabled || isSelf} onClick={() => setDeleting(user)}>
                      <TrashIcon size={15} />
                    </IconButton>
                  </div>
                </div>
              );
            })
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

      {deleting && (
        <ConfirmDialog
          title={`Delete ${deleting.name}?`}
          message={`This permanently removes ${deleting.email}. Users with order history can't be deleted — block them instead.`}
          confirmLabel="Delete user"
          busy={deleteBusy}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </>
  );
}
