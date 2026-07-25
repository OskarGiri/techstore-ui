import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { CART_COOKIE } from "@/lib/auth";
import { getCartItems, computeTotals } from "@/lib/cart";

function serialize(items: Awaited<ReturnType<typeof getCartItems>>) {
  return items.map((it) => ({
    id: it.id,
    productId: it.productId,
    productSlug: it.product.slug,
    name: it.product.name,
    imageLabel: it.product.imageLabel,
    imageUrl: it.product.imageUrl,
    condition: it.variant.condition,
    price: it.variant.price,
  }));
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ itemId: string }> }
) {
  const { itemId } = await params;
  const store = await cookies();
  const token = store.get(CART_COOKIE)?.value;

  const item = await prisma.cartItem.findUnique({ where: { id: itemId } });
  if (item && token && item.sessionToken === token) {
    await prisma.cartItem.delete({ where: { id: itemId } });
  }

  const items = await getCartItems(token ?? null);
  return NextResponse.json({ items: serialize(items), ...computeTotals(items) });
}
