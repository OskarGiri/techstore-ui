import { prisma } from "@/lib/db";

export async function getDashboardStats() {
  const [orderAgg, orderCount, productCount, userCount, recentOrders] = await Promise.all([
    prisma.order.aggregate({ _sum: { total: true } }),
    prisma.order.count(),
    prisma.product.count(),
    prisma.user.count(),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { user: true },
    }),
  ]);

  return {
    revenue: orderAgg._sum.total ?? 0,
    orderCount,
    productCount,
    userCount,
    recentOrders,
  };
}

/** Revenue + order count per day for the last `days` days (oldest first). Real data, no projections. */
export async function getSalesSeries(days = 14) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (days - 1));

  const orders = await prisma.order.findMany({
    where: { createdAt: { gte: start } },
    select: { createdAt: true, total: true },
  });

  const buckets = new Map<string, { revenue: number; orders: number }>();
  for (let i = 0; i < days; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    buckets.set(d.toISOString().slice(0, 10), { revenue: 0, orders: 0 });
  }

  for (const order of orders) {
    const key = order.createdAt.toISOString().slice(0, 10);
    const bucket = buckets.get(key);
    if (bucket) {
      bucket.revenue += order.total;
      bucket.orders += 1;
    }
  }

  return Array.from(buckets.entries()).map(([date, v]) => ({ date, ...v }));
}

const LOW_STOCK_RE = /^(\d+)\s*left$/i;

/**
 * Real, derived admin notifications — no placeholder/fabricated content.
 * - pendingOrders: orders awaiting fulfillment/payment confirmation.
 * - lowStockVariants: variants whose stockLabel text ("2 left") is at or below the threshold.
 */
export async function getAdminNotifications() {
  const [pendingOrders, variants] = await Promise.all([
    prisma.order.count({ where: { status: "pending" } }),
    prisma.productVariant.findMany({
      select: { stockLabel: true, condition: true, product: { select: { name: true } } },
    }),
  ]);

  const lowStock = variants.filter((v) => {
    const match = v.stockLabel.match(LOW_STOCK_RE);
    return match && Number(match[1]) <= 2;
  });

  return {
    pendingOrders,
    lowStockCount: lowStock.length,
    lowStockSample: lowStock.slice(0, 3).map((v) => `${v.product.name} (${v.condition})`),
  };
}
