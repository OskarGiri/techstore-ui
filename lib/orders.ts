import { prisma } from "@/lib/db";
import type { OrderStatus } from "@/lib/order-status";

// Re-export the pure status helpers so server code can import everything from
// one place; client code should import them from "@/lib/order-status" directly.
export { ORDER_STATUSES, STATUS_META, isOrderStatus } from "@/lib/order-status";
export type { OrderStatus } from "@/lib/order-status";

type OrderFilters = { status?: OrderStatus; from?: Date; to?: Date };

/** All orders (admin), newest first, with line items and customer. Optional status/date filters. */
export function getAllOrders(filters: OrderFilters = {}) {
  const where: {
    status?: OrderStatus;
    createdAt?: { gte?: Date; lte?: Date };
  } = {};
  if (filters.status) where.status = filters.status;
  if (filters.from || filters.to) {
    where.createdAt = {};
    if (filters.from) where.createdAt.gte = filters.from;
    if (filters.to) where.createdAt.lte = filters.to;
  }
  return prisma.order.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: { items: true, user: { select: { id: true, name: true, email: true } } },
  });
}

/** Orders belonging to a single customer, newest first. */
export function getUserOrders(userId: string) {
  return prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });
}

export function getOrderById(id: string) {
  return prisma.order.findUnique({
    where: { id },
    include: { items: true, user: { select: { id: true, name: true, email: true } } },
  });
}

export function updateOrderStatus(id: string, status: OrderStatus) {
  return prisma.order.update({ where: { id }, data: { status } });
}

/** Delete an order and its line items (SQLite has no cascade here). */
export async function deleteOrder(id: string) {
  await prisma.orderItem.deleteMany({ where: { orderId: id } });
  await prisma.order.delete({ where: { id } });
}
