"use client";

import { useMemo, useState } from "react";
import { CATEGORIES, type Condition } from "@/lib/categories";
import { formatNPR } from "@/lib/currency";
import {
  PlusIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  SearchIcon,
  ArrowUpDownIcon,
  ImagePlaceholderIcon,
  AlertTriangleIcon,
  PackageOffIcon,
} from "./icons";
import IconButton from "./IconButton";
import Modal from "./Modal";
import ConfirmDialog from "./ConfirmDialog";
import ProductFormModal, { blankProductForm, type ProductFormValues } from "./ProductFormModal";
import { useToast } from "./Toast";
import styles from "./Admin.module.css";
import buttonStyles from "./Buttons.module.css";

export type AdminVariant = {
  id: string;
  condition: string;
  price: number;
  stockLabel: string;
  warrantyText: string;
  isDefault: boolean;
};

export type AdminProduct = {
  id: string;
  slug: string;
  name: string;
  sku: string;
  category: string;
  imageLabel: string;
  imageUrl: string | null;
  tagline: string;
  capacity: string | null;
  voltage: string | null;
  replaces: string | null;
  alsoFits: string | null;
  includes: string | null;
  isActive: boolean;
  createdAt: string;
  variants: AdminVariant[];
};

const CATEGORY_NAME: Record<string, string> = Object.fromEntries(CATEGORIES.map((c) => [c.slug, c.name]));
const PAGE_SIZE = 8;
const LOW_STOCK_RE = /^(\d+)\s*left$/i;

function defaultVariant(variants: AdminVariant[]) {
  return variants.find((v) => v.isDefault) ?? variants[0];
}

function priceLabel(variants: AdminVariant[]) {
  const prices = variants.map((v) => v.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return min === max ? formatNPR(min) : `${formatNPR(min)} – ${formatNPR(max)}`;
}

function isLowStock(stockLabel: string) {
  const m = stockLabel.match(LOW_STOCK_RE);
  return m ? Number(m[1]) <= 2 : false;
}

type SortKey = "name" | "price" | "createdAt";

export default function AdminProducts({
  initialProducts,
  initialQuery = "",
  initialCategory = "",
}: {
  initialProducts: AdminProduct[];
  initialQuery?: string;
  initialCategory?: string;
}) {
  const toast = useToast();
  const [products, setProducts] = useState<AdminProduct[]>(initialProducts);
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [status, setStatus] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("createdAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);

  const [formModal, setFormModal] = useState<{ mode: "create" | "edit"; product?: AdminProduct } | null>(null);
  const [viewing, setViewing] = useState<AdminProduct | null>(null);
  const [deleting, setDeleting] = useState<AdminProduct | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const filtered = useMemo(() => {
    let list = products;
    const q = query.trim().toLowerCase();
    if (q) list = list.filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q));
    if (category) list = list.filter((p) => p.category === category);
    if (status) list = list.filter((p) => (status === "active" ? p.isActive : !p.isActive));

    const dir = sortDir === "asc" ? 1 : -1;
    return [...list].sort((a, b) => {
      if (sortKey === "name") return a.name.localeCompare(b.name) * dir;
      if (sortKey === "price") return (defaultVariant(a.variants).price - defaultVariant(b.variants).price) * dir;
      return (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * dir;
    });
  }, [products, query, category, status, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
    setPage(1);
  }

  function toFormValues(p?: AdminProduct): ProductFormValues {
    if (!p) return blankProductForm();
    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      sku: p.sku,
      category: p.category,
      imageLabel: p.imageLabel,
      imageUrl: p.imageUrl ?? "",
      tagline: p.tagline,
      capacity: p.capacity ?? "",
      voltage: p.voltage ?? "",
      replaces: p.replaces ?? "",
      alsoFits: p.alsoFits ?? "",
      includes: p.includes ?? "",
      isActive: p.isActive,
      variants: p.variants.map((v) => ({
        id: v.id,
        condition: v.condition as Condition,
        price: String(v.price),
        stockLabel: v.stockLabel,
        warrantyText: v.warrantyText,
        isDefault: v.isDefault,
      })),
    };
  }

  async function handleSubmit(values: ProductFormValues): Promise<string | null> {
    const payload = {
      name: values.name,
      slug: values.slug || undefined,
      sku: values.sku,
      category: values.category,
      imageLabel: values.imageLabel,
      imageUrl: values.imageUrl,
      tagline: values.tagline,
      capacity: values.capacity,
      voltage: values.voltage,
      replaces: values.replaces,
      alsoFits: values.alsoFits,
      includes: values.includes,
      isActive: values.isActive,
      variants: values.variants.map((v) => ({
        id: v.id,
        condition: v.condition,
        price: Number(v.price),
        stockLabel: v.stockLabel,
        warrantyText: v.warrantyText,
        isDefault: v.isDefault,
      })),
    };

    const isEdit = Boolean(values.id);
    const res = await fetch(isEdit ? `/api/admin/products/${values.id}` : "/api/admin/products", {
      method: isEdit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) return data.error ?? "Something went wrong.";

    if (isEdit) {
      setProducts((list) => list.map((p) => (p.id === data.product.id ? data.product : p)));
      toast.success(`${data.product.name} updated.`);
    } else {
      setProducts((list) => [data.product, ...list]);
      toast.success(`${data.product.name} created.`);
    }
    setFormModal(null);
    return null;
  }

  async function toggleActive(product: AdminProduct) {
    setBusyId(product.id);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !product.isActive }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Could not update status.");
        return;
      }
      setProducts((list) => list.map((p) => (p.id === product.id ? { ...p, isActive: !p.isActive } : p)));
      toast.success(`${product.name} is now ${!product.isActive ? "active" : "inactive"}.`);
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      const res = await fetch(`/api/admin/products/${deleting.id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error ?? "Could not delete product.");
        return;
      }
      setProducts((list) => list.filter((p) => p.id !== deleting.id));
      toast.success(`${deleting.name} deleted.`);
      setDeleting(null);
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Products</h1>
          <div className={styles.pageSubtitle}>{products.length} products in your catalog</div>
        </div>
        <button className={buttonStyles.primary} onClick={() => setFormModal({ mode: "create" })}>
          <PlusIcon size={15} /> Add product
        </button>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.searchBox}>
          <span className={styles.searchBoxIcon}>
            <SearchIcon size={14} />
          </span>
          <input
            className={styles.searchInput}
            placeholder="Search name or SKU…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <select
          className={styles.select}
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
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
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <div className={styles.tableCard}>
        <div className={styles.tableScroll}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>
                  <span className={styles.sortable} onClick={() => toggleSort("name")}>
                    Product <ArrowUpDownIcon size={12} />
                  </span>
                </th>
                <th>Category</th>
                <th>
                  <span className={styles.sortable} onClick={() => toggleSort("price")}>
                    Price <ArrowUpDownIcon size={12} />
                  </span>
                </th>
                <th>Stock</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {pageItems.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <div className={styles.empty}>
                      <div className={styles.emptyIcon}>
                        <PackageOffIcon size={22} />
                      </div>
                      <div className={styles.emptyTitle}>No products match these filters</div>
                      Try clearing search or filters.
                    </div>
                  </td>
                </tr>
              ) : (
                pageItems.map((p) => {
                  const dv = defaultVariant(p.variants);
                  const low = isLowStock(dv.stockLabel);
                  return (
                    <tr key={p.id}>
                      <td>
                        <div className={styles.imageCell}>
                          {p.imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element -- arbitrary admin-entered external URLs, not a local asset set
                            <img src={p.imageUrl} alt={p.imageLabel} width={40} height={40} className={styles.thumb} />
                          ) : (
                            <span className={styles.thumbPlaceholder}>
                              <ImagePlaceholderIcon size={16} />
                            </span>
                          )}
                          <div>
                            <div className={styles.cellPrimaryText}>{p.name}</div>
                            <div className={styles.cellFaint}>{p.sku}</div>
                          </div>
                        </div>
                      </td>
                      <td className={styles.cellMuted}>{CATEGORY_NAME[p.category] ?? p.category}</td>
                      <td>{priceLabel(p.variants)}</td>
                      <td>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                          {low && <AlertTriangleIcon size={13} color="var(--admin-warning-fg)" />}
                          {dv.stockLabel}
                        </span>
                      </td>
                      <td>
                        <label className={styles.toggle} title={p.isActive ? "Active" : "Inactive"}>
                          <input
                            type="checkbox"
                            checked={p.isActive}
                            disabled={busyId === p.id}
                            onChange={() => toggleActive(p)}
                          />
                          <span className={styles.toggleTrack} />
                        </label>
                      </td>
                      <td>
                        <div className={styles.actionsCell}>
                          <IconButton label="View" onClick={() => setViewing(p)}>
                            <EyeIcon size={15} />
                          </IconButton>
                          <IconButton label="Edit" tone="primary" onClick={() => setFormModal({ mode: "edit", product: p })}>
                            <PencilIcon size={15} />
                          </IconButton>
                          <IconButton label="Delete" tone="danger" onClick={() => setDeleting(p)}>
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
                <PackageOffIcon size={22} />
              </div>
              <div className={styles.emptyTitle}>No products match these filters</div>
              Try clearing search or filters.
            </div>
          ) : (
            pageItems.map((p) => {
              const dv = defaultVariant(p.variants);
              return (
                <div key={p.id} className={styles.mobileCard}>
                  <div className={styles.mobileCardTop}>
                    <div className={styles.imageCell}>
                      {p.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element -- arbitrary admin-entered external URLs
                        <img src={p.imageUrl} alt={p.imageLabel} width={40} height={40} className={styles.thumb} />
                      ) : (
                        <span className={styles.thumbPlaceholder}>
                          <ImagePlaceholderIcon size={16} />
                        </span>
                      )}
                      <div>
                        <div className={styles.cellPrimaryText}>{p.name}</div>
                        <div className={styles.cellFaint}>{p.sku}</div>
                      </div>
                    </div>
                    <label className={styles.toggle} title={p.isActive ? "Active" : "Inactive"}>
                      <input
                        type="checkbox"
                        checked={p.isActive}
                        disabled={busyId === p.id}
                        onChange={() => toggleActive(p)}
                      />
                      <span className={styles.toggleTrack} />
                    </label>
                  </div>
                  <div className={styles.mobileCardRow}>
                    <span>{CATEGORY_NAME[p.category] ?? p.category}</span>
                    <span>{priceLabel(p.variants)}</span>
                  </div>
                  <div className={styles.mobileCardRow}>
                    <span>Stock</span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                      {isLowStock(dv.stockLabel) && <AlertTriangleIcon size={13} color="var(--admin-warning-fg)" />}
                      {dv.stockLabel}
                    </span>
                  </div>
                  <div className={styles.mobileCardActions}>
                    <IconButton label="View" onClick={() => setViewing(p)}>
                      <EyeIcon size={15} />
                    </IconButton>
                    <IconButton label="Edit" tone="primary" onClick={() => setFormModal({ mode: "edit", product: p })}>
                      <PencilIcon size={15} />
                    </IconButton>
                    <IconButton label="Delete" tone="danger" onClick={() => setDeleting(p)}>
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

      {formModal && (
        <ProductFormModal
          mode={formModal.mode}
          initial={toFormValues(formModal.product)}
          onClose={() => setFormModal(null)}
          onSubmit={handleSubmit}
        />
      )}

      {viewing && (
        <Modal title={viewing.name} subtitle={viewing.sku} onClose={() => setViewing(null)} size="lg">
          <div style={{ display: "flex", gap: 16, marginBottom: 16 }}>
            {viewing.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- arbitrary admin-entered external URLs, not a local asset set
              <img
                src={viewing.imageUrl}
                alt={viewing.imageLabel}
                width={96}
                height={96}
                className={styles.thumb}
                style={{ width: 96, height: 96, borderRadius: 12 }}
              />
            ) : (
              <span className={styles.thumbPlaceholder} style={{ width: 96, height: 96, borderRadius: 12 }}>
                <ImagePlaceholderIcon size={28} />
              </span>
            )}
            <div>
              <div style={{ fontSize: 13.5, color: "var(--admin-muted)", marginBottom: 6 }}>{viewing.tagline}</div>
              <span className={`${styles.pill} ${viewing.isActive ? styles.statusActive : styles.statusInactive}`}>
                {viewing.isActive ? "Active" : "Inactive"}
              </span>
              <span style={{ marginLeft: 8, fontSize: 12.5, color: "var(--admin-faint)" }}>
                {CATEGORY_NAME[viewing.category] ?? viewing.category}
              </span>
            </div>
          </div>

          <div className={styles.formSectionTitle}>Price tiers</div>
          <div className={styles.tableCard} style={{ boxShadow: "none", marginBottom: 16 }}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Condition</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Warranty</th>
                </tr>
              </thead>
              <tbody>
                {viewing.variants.map((v) => (
                  <tr key={v.id}>
                    <td>
                      {v.condition} {v.isDefault && <span className={styles.cellFaint}>(default)</span>}
                    </td>
                    <td>{formatNPR(v.price)}</td>
                    <td>{v.stockLabel}</td>
                    <td className={styles.cellMuted}>{v.warrantyText}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ fontSize: 13, color: "var(--admin-muted)", lineHeight: 1.7 }}>
            {viewing.capacity && (
              <div>
                <strong style={{ color: "var(--admin-fg)" }}>Capacity:</strong> {viewing.capacity}
              </div>
            )}
            {viewing.voltage && (
              <div>
                <strong style={{ color: "var(--admin-fg)" }}>Spec:</strong> {viewing.voltage}
              </div>
            )}
            {viewing.replaces && (
              <div>
                <strong style={{ color: "var(--admin-fg)" }}>Replaces:</strong> {viewing.replaces}
              </div>
            )}
            {viewing.alsoFits && (
              <div>
                <strong style={{ color: "var(--admin-fg)" }}>Also fits:</strong> {viewing.alsoFits}
              </div>
            )}
            {viewing.includes && (
              <div>
                <strong style={{ color: "var(--admin-fg)" }}>Includes:</strong> {viewing.includes}
              </div>
            )}
          </div>
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog
          title={`Delete ${deleting.name}?`}
          message="This permanently removes the product and its price tiers. Products with order history can't be deleted — deactivate them instead."
          confirmLabel="Delete product"
          busy={deleteBusy}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </>
  );
}
