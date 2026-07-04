import { prisma } from "@/lib/db";
import type { Condition } from "@/lib/categories";

export async function getCategoryCounts() {
  const groups = await prisma.product.groupBy({
    by: ["category"],
    where: { isActive: true },
    _count: { _all: true },
  });
  const counts: Record<string, number> = {};
  for (const g of groups) counts[g.category] = g._count._all;
  return counts;
}

function defaultVariant<T extends { isDefault: boolean }>(variants: T[]): T {
  return variants.find((v) => v.isDefault) ?? variants[0];
}

export async function getBestSellers(limit = 4) {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "asc" },
    take: limit,
    include: { variants: true },
  });
  return products.map((p) => ({ ...p, variant: defaultVariant(p.variants) }));
}

export async function getListing(options: {
  category?: string;
  condition?: Condition;
  q?: string;
  minPrice?: number;
  maxPrice?: number;
}) {
  const products = await prisma.product.findMany({
    where: {
      isActive: true,
      ...(options.category && options.category !== "all" ? { category: options.category } : {}),
    },
    orderBy: { createdAt: "asc" },
    include: { variants: true },
  });

  let decorated = products.map((p) => ({ ...p, variant: defaultVariant(p.variants) }));

  if (options.q) {
    const needle = options.q.trim().toLowerCase();
    decorated = decorated.filter((p) =>
      [p.name, p.sku, p.tagline, p.alsoFits ?? ""].some((field) => field.toLowerCase().includes(needle))
    );
  }

  if (options.condition) {
    decorated = decorated.filter((p) => p.variant.condition === options.condition);
  }

  if (options.minPrice != null) {
    decorated = decorated.filter((p) => p.variant.price >= options.minPrice!);
  }
  if (options.maxPrice != null) {
    decorated = decorated.filter((p) => p.variant.price <= options.maxPrice!);
  }

  return decorated;
}

/** Inactive products behave as if they don't exist on the storefront (404 on their detail page too). */
export async function getProductBySlug(slug: string) {
  const product = await prisma.product.findUnique({
    where: { slug },
    include: { variants: true },
  });
  if (!product || !product.isActive) return null;
  const order: Record<Condition, number> = { New: 0, Refurbished: 1, Used: 2 };
  const variants = [...product.variants].sort((a, b) => order[a.condition as Condition] - order[b.condition as Condition]);
  return { ...product, variants };
}
