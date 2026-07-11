import Link from "next/link";
import { cookies } from "next/headers";
import ProductCard from "@/components/ProductCard";
import { CATEGORIES, CATEGORY_TITLES, CONDITIONS, type Condition } from "@/lib/categories";
import { getListing, getCategoryCounts } from "@/lib/products";
import styles from "@/components/Listing.module.css";

const CONDITION_OPTIONS: { label: string; value?: Condition }[] = [
  { label: "Any" },
  { label: "New", value: "New" },
  { label: "Refurbished", value: "Refurbished" },
  { label: "Used", value: "Used" },
];

export default async function ListingPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; condition?: string; q?: string; minPrice?: string; maxPrice?: string }>;
}) {
  const params = await searchParams;
  const category = params.category ?? "all";
  const condition = CONDITIONS.includes(params.condition as Condition) ? (params.condition as Condition) : undefined;
  const q = params.q?.trim() || undefined;
  const minPrice = params.minPrice ? Number(params.minPrice) : undefined;
  const maxPrice = params.maxPrice ? Number(params.maxPrice) : undefined;

  const store = await cookies();
  const model = store.get("model")?.value || null;

  const [products, categoryCounts] = await Promise.all([
    getListing({ category, condition, q, minPrice, maxPrice }),
    getCategoryCounts(),
  ]);
  const title = q ? `Results for "${q}"` : CATEGORY_TITLES[category] ?? "All parts";

  function withParams(overrides: Record<string, string | undefined>) {
    const qs = new URLSearchParams();
    const merged = { category, condition, q, minPrice: params.minPrice, maxPrice: params.maxPrice, ...overrides };
    if (merged.category && merged.category !== "all") qs.set("category", merged.category);
    if (merged.condition) qs.set("condition", merged.condition);
    if (merged.q) qs.set("q", merged.q);
    if (merged.minPrice) qs.set("minPrice", merged.minPrice);
    if (merged.maxPrice) qs.set("maxPrice", merged.maxPrice);
    const query = qs.toString();
    return query ? `/products?${query}` : "/products";
  }

  function categoryHref(slug: string) {
    return withParams({ category: category === slug ? "all" : slug });
  }

  function conditionHref(value?: Condition) {
    return withParams({ condition: value });
  }

  return (
    <main className={styles.page}>
      <div className={styles.layout}>
        <aside className={styles.sidebar}>
          <div className={styles.filterGroup}>
            <span className={styles.filterTitle}>Category</span>
            {CATEGORIES.map((cat) => {
              const active = category === cat.slug;
              return (
                <Link key={cat.slug} href={categoryHref(cat.slug)} className={active ? `${styles.checkboxRow} ${styles.checkboxRowActive}` : styles.checkboxRow}>
                  <input type="checkbox" className={styles.checkboxInput} checked={active} readOnly />
                  {cat.name}
                  <span className={styles.countBadge}>{categoryCounts[cat.slug] ?? 0}</span>
                </Link>
              );
            })}
          </div>

          <div className={styles.filterGroup}>
            <span className={styles.filterTitle}>Price (NPR)</span>
            <form action="/products" method="GET" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {category !== "all" && <input type="hidden" name="category" value={category} />}
              {condition && <input type="hidden" name="condition" value={condition} />}
              {q && <input type="hidden" name="q" value={q} />}
              <div className={styles.priceRow}>
                <input
                  type="number"
                  name="minPrice"
                  placeholder="Min"
                  defaultValue={params.minPrice ?? ""}
                  className={styles.priceInput}
                  min={0}
                />
                <span className={styles.priceDash}>–</span>
                <input
                  type="number"
                  name="maxPrice"
                  placeholder="Max"
                  defaultValue={params.maxPrice ?? ""}
                  className={styles.priceInput}
                  min={0}
                />
              </div>
              <button type="submit" className={styles.applyButton}>
                Apply
              </button>
            </form>
          </div>

          <div className={styles.filterGroup}>
            <span className={styles.filterTitle}>Condition</span>
            {CONDITION_OPTIONS.map((opt) => {
              const active = opt.value === condition || (!opt.value && !condition);
              return (
                <Link
                  key={opt.label}
                  href={conditionHref(opt.value)}
                  className={active ? `${styles.checkboxRow} ${styles.checkboxRowActive}` : styles.checkboxRow}
                >
                  <input type="radio" className={styles.checkboxInput} checked={active} readOnly />
                  {opt.label}
                </Link>
              );
            })}
          </div>
        </aside>

        <div className={styles.content}>
          <div className={styles.titleRow}>
            <h1 className={styles.title}>
              {title}
              {model ? ` · ${model}` : ""}
            </h1>
            <span className={styles.resultCount}>{products.length} results</span>
          </div>
          <p className={styles.subtitle}>Every part below is verified compatible with your machine.</p>

          <div className={styles.sortRow}>
            <span className={styles.sortLabel}>Sort by:</span>
            <span className={styles.sortValue}>Popularity</span>
          </div>

          {products.length === 0 ? (
            <div className={styles.empty}>No parts match these filters yet.</div>
          ) : (
            <div className={styles.grid}>
              {products.map((p) => (
                <ProductCard
                  key={p.id}
                  href={`/products/${p.slug}`}
                  imageLabel={p.imageLabel}
                  imageUrl={p.imageUrl}
                  name={p.name}
                  condition={p.variant.condition}
                  sku={p.sku}
                  price={p.variant.price}
                  stock={p.variant.stockLabel}
                  fits
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

