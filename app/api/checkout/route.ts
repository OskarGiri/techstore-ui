import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { CART_COOKIE } from "@/lib/auth";
import { getCurrentUser } from "@/lib/session";
import { getCartItems, computeTotals } from "@/lib/cart";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const store = await cookies();
  const token = store.get(CART_COOKIE)?.value ?? null;
  const items = await getCartItems(token);
  if (items.length === 0) {
    return NextResponse.json({ error: "Cart is empty." }, { status: 400 });
  }

  const body = await request.json().catch(() => ({}));
  const email = typeof body.email === "string" && body.email ? body.email : user.email;
  const shippingName = typeof body.shippingName === "string" ? body.shippingName.trim() : "";
  const shippingAddress = typeof body.shippingAddress === "string" ? body.shippingAddress.trim() : "";
  const shippingCity = typeof body.shippingCity === "string" ? body.shippingCity.trim() : "";
  const shippingState = typeof body.shippingState === "string" ? body.shippingState.trim() : "";
  const shippingZip = typeof body.shippingZip === "string" ? body.shippingZip.trim() : "";
  const paymentMethod = ["esewa", "fonepay", "cod"].includes(body.paymentMethod) ? body.paymentMethod : "esewa";

  if (!shippingName || !shippingAddress || !shippingCity || !shippingState || !shippingZip) {
    return NextResponse.json({ error: "Shipping address is required." }, { status: 400 });
  }

  const { subtotal, shipping, total } = computeTotals(items);
  const orderNumber = `TQ-${Math.floor(10000 + Math.random() * 89999)}`;

  const order = await prisma.order.create({
    data: {
      orderNumber,
      userId: user.id,
      subtotal,
      shipping,
      total,
      email,
      shippingName,
      shippingAddress,
      shippingCity,
      shippingState,
      shippingZip,
      paymentMethod,
      items: {
        create: items.map((it) => ({
          productName: it.product.name,
          condition: it.variant.condition,
          price: it.variant.price,
          variantId: it.variantId,
        })),
      },
    },
  });

  await prisma.cartItem.deleteMany({ where: { sessionToken: token ?? "" } });

  // Order starts as "pending". eSewa orders are taken to the gateway next; other
  // methods (cash on delivery, etc.) go straight to the confirmation page.
  return NextResponse.json({ orderNumber: order.orderNumber, paymentMethod: order.paymentMethod });
}
