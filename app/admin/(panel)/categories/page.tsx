import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";
import { getCategoryAdminStats } from "@/lib/products-admin";
import { AlertTriangleIcon } from "@/components/icons";
import styles from "@/components/Admin.module.css";

export default async function AdminCategoriesPage() {
  const stats = await getCategoryAdminStats();

  return (
    <>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Categories</h1>
          <div className={styles.pageSubtitle}>
            Live product distribution across your {CATEGORIES.length} categories.
          </div>
        </div>
      </div>

      <div className={styles.error} style={{ marginBottom: 20, background: "var(--admin-info-bg)", color: "var(--admin-info-fg)" }}>
        Categories are part of the storefront&apos;s product taxonomy (defined alongside their imagery), not a
        separate editable table — so this page is a live read-out rather than add/rename/delete. To change the
        category set itself, edit <code>lib/categories.ts</code>.
      </div>

      <div className={styles.statGrid} style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
        {CATEGORIES.map((c) => {
          const s = stats.get(c.slug) ?? { total: 0, active: 0, lowStock: 0 };
          return (
            <div key={c.slug} className={styles.panelCard} style={{ marginBottom: 0 }}>
              <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 14 }}>
                {c.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element -- external category imagery, not a local asset
                  <img
                    src={c.imageUrl}
                    alt={c.imageLabel}
                    width={44}
                    height={44}
                    className={styles.thumb}
                    style={{ width: 44, height: 44 }}
                  />
                )}
                <div>
                  <div className={styles.cellPrimaryText} style={{ fontSize: 15 }}>
                    {c.name}
                  </div>
                  <div className={styles.cellFaint}>{c.slug}</div>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 13.5 }}>
                <span className={styles.cellMuted}>Products</span>
                <span className={styles.cellPrimaryText}>{s.total}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 13.5 }}>
                <span className={styles.cellMuted}>Active</span>
                <span>{s.active}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14, fontSize: 13.5 }}>
                <span className={styles.cellMuted}>Low stock</span>
                <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  {s.lowStock > 0 && <AlertTriangleIcon size={13} color="var(--admin-warning-fg)" />}
                  {s.lowStock}
                </span>
              </div>

              <Link href={`/admin/products?category=${c.slug}`} className={styles.linkButton}>
                View products →
              </Link>
            </div>
          );
        })}
      </div>
    </>
  );
}
