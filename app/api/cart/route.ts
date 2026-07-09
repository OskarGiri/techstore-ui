import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/db";
import { authCookieOptions, CART_COOKIE } from "@/lib/auth";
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

export async function GET() {
  const store = await cookies();
  const token = store.get(CART_COOKIE)?.value ?? null;
  const items = await getCartItems(token);
  return NextResponse.json({ items: serialize(items), ...computeTotals(items) });
}

export async function POST(request: Request) {
  const body = await request.json();
  const productId = typeof body.productId === "string" ? body.productId : "";
  const variantId = typeof body.variantId === "string" ? body.variantId : "";
  if (!productId || !variantId) {
    return NextResponse.json({ error: "productId and variantId are required." }, { status: 400 });
  }

  const variant = await prisma.productVariant.findUnique({ where: { id: variantId } });
  if (!variant || variant.productId !== productId) {
    return NextResponse.json({ error: "Unknown product variant." }, { status: 404 });
  }

  const store = await cookies();
  let token = store.get(CART_COOKIE)?.value;
  if (!token) {
    token = randomUUID();
    store.set(CART_COOKIE, token, authCookieOptions(60 * 60 * 24 * 30));
  }

  await prisma.cartItem.create({
    data: { sessionToken: token, productId, variantId },
  });

  const items = await getCartItems(token);
  return NextResponse.json({ items: serialize(items), ...computeTotals(items) });
}
