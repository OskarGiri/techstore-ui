// Pure order-status constants and presentation metadata. No server-only imports
// here so this module is safe to use from client components.

export const ORDER_STATUSES = ["pending", "paid", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === "string" && (ORDER_STATUSES as readonly string[]).includes(value);
}

/** Presentation metadata for a status pill (OKLCH tokens matching the storefront palette). */
export const STATUS_META: Record<OrderStatus, { label: string; bg: string; fg: string }> = {
  pending: { label: "Pending", bg: "oklch(95% 0.03 80)", fg: "oklch(42% 0.09 80)" },
  paid: { label: "Paid", bg: "oklch(94% 0.05 150)", fg: "oklch(38% 0.10 150)" },
  shipped: { label: "Shipped", bg: "oklch(94% 0.04 255)", fg: "oklch(40% 0.12 255)" },
  delivered: { label: "Delivered", bg: "oklch(93% 0.05 145)", fg: "oklch(34% 0.12 145)" },
  cancelled: { label: "Cancelled", bg: "oklch(94% 0.05 25)", fg: "oklch(40% 0.12 25)" },
};
