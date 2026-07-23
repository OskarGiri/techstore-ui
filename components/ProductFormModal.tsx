"use client";

import { useState } from "react";
import { CATEGORIES, CONDITIONS, type Condition } from "@/lib/categories";
import { AlertTriangleIcon, PlusIcon, TrashIcon, SpinnerIcon } from "./icons";
import Modal from "./Modal";
import styles from "./Admin.module.css";
import buttonStyles from "./Buttons.module.css";

export type ProductFormVariant = {
  id?: string;
  condition: Condition;
  price: string;
  stockLabel: string;
  warrantyText: string;
  isDefault: boolean;
};

export type ProductFormValues = {
  id?: string;
  name: string;
  slug: string;
  sku: string;
  category: string;
  imageLabel: string;
  imageUrl: string;
  tagline: string;
  capacity: string;
  voltage: string;
  replaces: string;
  alsoFits: string;
  includes: string;
  isActive: boolean;
  variants: ProductFormVariant[];
};

function emptyVariant(condition: Condition, isDefault: boolean): ProductFormVariant {
  return { condition, price: "", stockLabel: "", warrantyText: "", isDefault };
}

export function blankProductForm(): ProductFormValues {
  return {
    name: "",
    slug: "",
    sku: "",
    category: CATEGORIES[0].slug,
    imageLabel: "",
    imageUrl: "",
    tagline: "",
    capacity: "",
    voltage: "",
    replaces: "",
    alsoFits: "",
    includes: "",
    isActive: true,
    variants: [emptyVariant("New", true)],
  };
}

export default function ProductFormModal({
  mode,
  initial,
  onClose,
  onSubmit,
}: {
  mode: "create" | "edit";
  initial: ProductFormValues;
  onClose: () => void;
  onSubmit: (values: ProductFormValues) => Promise<string | null>;
}) {
  const [values, setValues] = useState<ProductFormValues>(initial);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function set<K extends keyof ProductFormValues>(key: K, value: ProductFormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  function setVariant(index: number, patch: Partial<ProductFormVariant>) {
    setValues((v) => ({
      ...v,
      variants: v.variants.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    }));
  }

  function setDefault(index: number) {
    setValues((v) => ({
      ...v,
      variants: v.variants.map((row, i) => ({ ...row, isDefault: i === index })),
    }));
  }

  function addVariant() {
    const used = new Set(values.variants.map((v) => v.condition));
    const next = CONDITIONS.find((c) => !used.has(c));
    if (!next) return;
    setValues((v) => ({ ...v, variants: [...v.variants, emptyVariant(next, false)] }));
  }

  function removeVariant(index: number) {
    if (values.variants.length <= 1) return;
    setValues((v) => {
      const variants = v.variants.filter((_, i) => i !== index);
      if (!variants.some((r) => r.isDefault)) variants[0].isDefault = true;
      return { ...v, variants };
    });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const conditions = values.variants.map((v) => v.condition);
    if (new Set(conditions).size !== conditions.length) {
      setError("Each condition (New / Refurbished / Used) can only appear once.");
      return;
    }
    for (const v of values.variants) {
      if (!v.price || Number(v.price) <= 0) {
        setError("Every price tier needs a price greater than 0.");
        return;
      }
      if (!v.stockLabel.trim() || !v.warrantyText.trim()) {
        setError("Every price tier needs a stock label and warranty text.");
        return;
      }
    }

    setSubmitting(true);
    try {
      const err = await onSubmit(values);
      if (err) setError(err);
    } finally {
      setSubmitting(false);
    }
  }

  const usedConditions = new Set(values.variants.map((v) => v.condition));
  const canAddVariant = usedConditions.size < CONDITIONS.length;

  return (
    <Modal
      title={mode === "create" ? "Add product" : "Edit product"}
      subtitle={mode === "create" ? "Create a new listing with its price tiers." : values.name}
      onClose={onClose}
      size="lg"
      footer={
        <>
          <button type="button" className={buttonStyles.secondary} onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button type="submit" form="product-form" className={buttonStyles.primary} disabled={submitting}>
            {submitting && <SpinnerIcon size={14} />}
            {submitting ? "Saving…" : mode === "create" ? "Create product" : "Save changes"}
          </button>
        </>
      }
    >
      <form id="product-form" onSubmit={submit}>
        {error && (
          <div className={styles.error} style={{ marginBottom: 14 }}>
            <AlertTriangleIcon size={15} />
            {error}
          </div>
        )}

        <div className={styles.formGrid}>
          <div className={styles.formGroup}>
            <label className={styles.label}>Name</label>
            <input className={styles.input} value={values.name} onChange={(e) => set("name", e.target.value)} required />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>SKU</label>
            <input className={styles.input} value={values.sku} onChange={(e) => set("sku", e.target.value)} required />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Category</label>
            <select className={styles.select} value={values.category} onChange={(e) => set("category", e.target.value)}>
              {CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>Image label (alt text)</label>
            <input
              className={styles.input}
              value={values.imageLabel}
              onChange={(e) => set("imageLabel", e.target.value)}
              placeholder="e.g. battery photo"
              required
            />
          </div>

          <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
            <label className={styles.label}>Image URL (optional — falls back to category image)</label>
            <input className={styles.input} value={values.imageUrl} onChange={(e) => set("imageUrl", e.target.value)} />
          </div>

          <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
            <label className={styles.label}>Tagline</label>
            <input
              className={styles.input}
              value={values.tagline}
              onChange={(e) => set("tagline", e.target.value)}
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Capacity</label>
            <input className={styles.input} value={values.capacity} onChange={(e) => set("capacity", e.target.value)} />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>Voltage / spec</label>
            <input className={styles.input} value={values.voltage} onChange={(e) => set("voltage", e.target.value)} />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>Replaces (part numbers)</label>
            <input className={styles.input} value={values.replaces} onChange={(e) => set("replaces", e.target.value)} />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>Also fits</label>
            <input className={styles.input} value={values.alsoFits} onChange={(e) => set("alsoFits", e.target.value)} />
          </div>
          <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
            <label className={styles.label}>Includes</label>
            <input className={styles.input} value={values.includes} onChange={(e) => set("includes", e.target.value)} />
          </div>

          <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
            <label className={styles.checkboxRow}>
              <input type="checkbox" checked={values.isActive} onChange={(e) => set("isActive", e.target.checked)} />
              Active (visible in the storefront)
            </label>
          </div>
        </div>

        <div className={styles.formSectionTitle}>Price tiers</div>
        <div className={styles.variantRowHead}>
          <span>Condition</span>
          <span>Price (Rs)</span>
          <span>Stock label</span>
          <span>Warranty</span>
          <span>Default</span>
          <span></span>
        </div>
        {values.variants.map((row, i) => (
          <div key={i} className={styles.variantRow}>
            <select
              className={styles.select}
              value={row.condition}
              onChange={(e) => setVariant(i, { condition: e.target.value as Condition })}
            >
              {CONDITIONS.map((c) => (
                <option key={c} value={c} disabled={c !== row.condition && usedConditions.has(c)}>
                  {c}
                </option>
              ))}
            </select>
            <input
              className={styles.input}
              type="number"
              min={1}
              value={row.price}
              onChange={(e) => setVariant(i, { price: e.target.value })}
              placeholder="0"
            />
            <input
              className={styles.input}
              value={row.stockLabel}
              onChange={(e) => setVariant(i, { stockLabel: e.target.value })}
              placeholder="In stock"
            />
            <input
              className={styles.input}
              value={row.warrantyText}
              onChange={(e) => setVariant(i, { warrantyText: e.target.value })}
              placeholder="90-day"
            />
            <input type="radio" name="default-variant" checked={row.isDefault} onChange={() => setDefault(i)} />
            <button
              type="button"
              className={buttonStyles.iconButton}
              onClick={() => removeVariant(i)}
              disabled={values.variants.length <= 1}
              aria-label="Remove tier"
            >
              <TrashIcon size={15} />
            </button>
          </div>
        ))}
        {canAddVariant && (
          <button type="button" className={styles.addVariantBtn} onClick={addVariant}>
            <PlusIcon size={14} /> Add price tier
          </button>
        )}
      </form>
    </Modal>
  );
}
