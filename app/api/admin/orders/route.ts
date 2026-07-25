import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/session";
import { getAllOrders, isOrderStatus } from "@/lib/orders";

/** GET /api/admin/orders?status=&from=&to= — all orders with optional filters. */
export async function GET(request: Request) {
  const admin = await requireAdminApi();
  if (admin instanceof NextResponse) return admin;

  const { searchParams } = new URL(request.url);
  const statusParam = searchParams.get("status");
  const fromParam = searchParams.get("from");
  const toParam = searchParams.get("to");

  const status = statusParam && isOrderStatus(statusParam) ? statusParam : undefined;
  const from = fromParam ? new Date(fromParam) : undefined;
  // Include the whole "to" day by pushing to end-of-day.
  const to = toParam ? new Date(`${toParam}T23:59:59.999`) : undefined;

  const orders = await getAllOrders({
    status,
    from: from && !isNaN(from.getTime()) ? from : undefined,
    to: to && !isNaN(to.getTime()) ? to : undefined,
  });

  return NextResponse.json({ orders });
}
