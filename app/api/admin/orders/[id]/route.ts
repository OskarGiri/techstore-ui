import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/session";
import { deleteOrder, getOrderById, isOrderStatus, updateOrderStatus } from "@/lib/orders";

/** PATCH /api/admin/orders/[id] — update order status. Body: { status }. */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminApi();
  if (admin instanceof NextResponse) return admin;

  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  if (!isOrderStatus(body.status)) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  const existing = await getOrderById(id);
  if (!existing) return NextResponse.json({ error: "Order not found." }, { status: 404 });

  const order = await updateOrderStatus(id, body.status);
  return NextResponse.json({ order });
}

/** DELETE /api/admin/orders/[id] — remove an order and its line items. */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminApi();
  if (admin instanceof NextResponse) return admin;

  const { id } = await params;
  const existing = await getOrderById(id);
  if (!existing) return NextResponse.json({ error: "Order not found." }, { status: 404 });

  await deleteOrder(id);
  return NextResponse.json({ ok: true });
}
