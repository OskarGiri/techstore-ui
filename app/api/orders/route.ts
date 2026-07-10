import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { getUserOrders } from "@/lib/orders";

/** GET /api/orders — the signed-in customer's own orders. */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });

  const orders = await getUserOrders(user.id);
  return NextResponse.json({ orders });
}
