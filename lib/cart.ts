import { prisma } from "@/lib/db";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "@/lib/shipping";

export async function getCartItems(token: string | null) {
  if (!token) return [];
  return prisma.cartItem.findMany({
    where: { sessionToken: token },
    orderBy: { createdAt: "asc" },
    include: { product: true, variant: true },
  });
}

export function computeTotals(items: { variant: { price: number } }[]) {
  const subtotal = items.reduce((sum, it) => sum + it.variant.price, 0);
  const shipping = items.length === 0 ? 0 : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  return { subtotal, shipping, total: subtotal + shipping };
}
