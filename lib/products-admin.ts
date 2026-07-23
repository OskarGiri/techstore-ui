import { prisma } from "@/lib/db";
import { CONDITIONS, type Condition } from "@/lib/categories";

export type VariantInput = {
  id?: string;
  condition: Condition;
  price: number;
  stockLabel: string;
  warrantyText: string;
  isDefault: boolean;
};

export type ProductInput = {
  name: string;
  slug?: string;
  sku: string;
  category: string;
  imageLabel: string;
  imageUrl?: string | null;
  tagline: string;
  capacity?: string | null;
  voltage?: string | null;
  replaces?: string | null;
  alsoFits?: string | null;
  includes?: string | null;
  isActive?: boolean;
  variants: VariantInput[];
};

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Turn a name into a unique slug, appending -2, -3, … on collision. */
async function uniqueSlug(base: string, ignoreProductId?: string): Promise<string> {
  const root = slugify(base) || "product";
  let candidate = root;
  let n = 2;
  for (;;) {
    const existing = await prisma.product.findUnique({ where: { slug: candidate } });
    if (!existing || existing.id === ignoreProductId) return candidate;
    candidate = `${root}-${n++}`;
  }
}

export function isCondition(value: unknown): value is Condition {
  return (CONDITIONS as readonly string[]).includes(value as string);
}

export function validateVariants(variants: unknown): variants is VariantInput[] {
  if (!Array.isArray(variants) || variants.length === 0) return false;
  const shapeOk = variants.every(
    (v) =>
      v &&
      typeof v === "object" &&
      isCondition((v as VariantInput).condition) &&
      typeof (v as VariantInput).price === "number" &&
      (v as VariantInput).price > 0 &&
      typeof (v as VariantInput).stockLabel === "string" &&
      (v as VariantInput).stockLabel.trim().length > 0 &&
      typeof (v as VariantInput).warrantyText === "string" &&
      (v as VariantInput).warrantyText.trim().length > 0,
  );
  if (!shapeOk) return false;

  // The DB enforces one variant per condition per product — reject duplicates
  // here with a clean 400 rather than letting a unique-constraint error surface.
  const conditions = (variants as VariantInput[]).map((v) => v.condition);
  return new Set(conditions).size === conditions.length;
}

/** All products with variants, newest first — includes an order-item usage flag for safe-delete UX. */
export async function getAllProductsAdmin() {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      variants: { orderBy: { price: "asc" } },
      _count: { select: { cartItems: true } },
    },
  });
  return products;
}

export async function getProductByIdAdmin(id: string) {
  return prisma.product.findUnique({
    where: { id },
    include: { variants: { orderBy: { price: "asc" } } },
  });
}

export async function createProduct(input: ProductInput) {
  const slug = await uniqueSlug(input.slug || input.name);
  const variants = normalizeDefaults(input.variants);

  return prisma.product.create({
    data: {
      slug,
      name: input.name,
      sku: input.sku,
      category: input.category,
      imageLabel: input.imageLabel,
      imageUrl: input.imageUrl || null,
      tagline: input.tagline,
      capacity: input.capacity || null,
      voltage: input.voltage || null,
      replaces: input.replaces || null,
      alsoFits: input.alsoFits || null,
      includes: input.includes || null,
      isActive: input.isActive ?? true,
      variants: {
        create: variants.map((v) => ({
          condition: v.condition,
          price: v.price,
          stockLabel: v.stockLabel,
          warrantyText: v.warrantyText,
          isDefault: v.isDefault,
        })),
      },
    },
    include: { variants: true },
  });
}

/** Exactly one variant must be the default; fall back to the first if none/multiple are marked. */
function normalizeDefaults(variants: VariantInput[]): VariantInput[] {
  const defaults = variants.filter((v) => v.isDefault);
  if (defaults.length === 1) return variants;
  return variants.map((v, i) => ({ ...v, isDefault: i === 0 }));
}

export async function updateProduct(id: string, input: Partial<ProductInput> & { slug?: string }) {
  const existing = await prisma.product.findUnique({ where: { id }, include: { variants: true } });
  if (!existing) return null;

  const data: Record<string, unknown> = {};
  if (input.name !== undefined) data.name = input.name;
  if (input.slug !== undefined) data.slug = await uniqueSlug(input.slug, id);
  if (input.sku !== undefined) data.sku = input.sku;
  if (input.category !== undefined) data.category = input.category;
  if (input.imageLabel !== undefined) data.imageLabel = input.imageLabel;
  if (input.imageUrl !== undefined) data.imageUrl = input.imageUrl || null;
  if (input.tagline !== undefined) data.tagline = input.tagline;
  if (input.capacity !== undefined) data.capacity = input.capacity || null;
  if (input.voltage !== undefined) data.voltage = input.voltage || null;
  if (input.replaces !== undefined) data.replaces = input.replaces || null;
  if (input.alsoFits !== undefined) data.alsoFits = input.alsoFits || null;
  if (input.includes !== undefined) data.includes = input.includes || null;
  if (input.isActive !== undefined) data.isActive = input.isActive;

  await prisma.product.update({ where: { id }, data });

  if (input.variants) {
    const variants = normalizeDefaults(input.variants);
    const keepIds = new Set(variants.filter((v) => v.id).map((v) => v.id));
    const toRemove = existing.variants.filter((v) => !keepIds.has(v.id));

    // Order history keeps a denormalized snapshot, so it's safe to null the
    // soft reference before removing a discontinued variant.
    for (const v of toRemove) {
      await prisma.orderItem.updateMany({ where: { variantId: v.id }, data: { variantId: null } });
      await prisma.cartItem.deleteMany({ where: { variantId: v.id } });
    }
    if (toRemove.length > 0) {
      await prisma.productVariant.deleteMany({ where: { id: { in: toRemove.map((v) => v.id) } } });
    }

    for (const v of variants) {
      if (v.id) {
        await prisma.productVariant.update({
          where: { id: v.id },
          data: {
            condition: v.condition,
            price: v.price,
            stockLabel: v.stockLabel,
            warrantyText: v.warrantyText,
            isDefault: v.isDefault,
          },
        });
      } else {
        await prisma.productVariant.create({
          data: {
            productId: id,
            condition: v.condition,
            price: v.price,
            stockLabel: v.stockLabel,
            warrantyText: v.warrantyText,
            isDefault: v.isDefault,
          },
        });
      }
    }
  }

  return prisma.product.findUnique({ where: { id }, include: { variants: { orderBy: { price: "asc" } } } });
}

export async function setProductActive(id: string, isActive: boolean) {
  return prisma.product.update({ where: { id }, data: { isActive } });
}

/** Whether a product can be safely hard-deleted (no orders reference any of its variants). */
export async function productHasOrders(id: string) {
  const count = await prisma.orderItem.count({ where: { variant: { productId: id } } });
  return count > 0;
}

/** Per-category product counts for the admin Categories view. Real data — no fabricated fields. */
export async function getCategoryAdminStats() {
  const products = await prisma.product.findMany({
    select: { category: true, isActive: true, variants: { select: { stockLabel: true } } },
  });

  const stats = new Map<string, { total: number; active: number; lowStock: number }>();
  for (const p of products) {
    const entry = stats.get(p.category) ?? { total: 0, active: 0, lowStock: 0 };
    entry.total += 1;
    if (p.isActive) entry.active += 1;
    if (p.variants.some((v) => /^(\d+)\s*left$/i.test(v.stockLabel) && Number(v.stockLabel.match(/^(\d+)/)?.[1]) <= 2)) {
      entry.lowStock += 1;
    }
    stats.set(p.category, entry);
  }
  return stats;
}

export async function deleteProduct(id: string) {
  await prisma.cartItem.deleteMany({ where: { productId: id } });
  await prisma.productVariant.deleteMany({ where: { productId: id } });
  await prisma.product.delete({ where: { id } });
}
