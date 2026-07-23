import { getAllOrders } from "@/lib/orders";
import AdminOrders, { type AdminOrder } from "@/components/AdminOrders";

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const [orders, { q }] = await Promise.all([getAllOrders(), searchParams]);

  // Normalize to a plain, serializable shape for the client component.
  const initialOrders: AdminOrder[] = orders.map((o) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    status: o.status,
    paymentMethod: o.paymentMethod,
    transactionId: o.transactionId,
    subtotal: o.subtotal,
    shipping: o.shipping,
    total: o.total,
    email: o.email,
    shippingName: o.shippingName,
    shippingAddress: o.shippingAddress,
    shippingCity: o.shippingCity,
    shippingState: o.shippingState,
    shippingZip: o.shippingZip,
    createdAt: o.createdAt.toISOString(),
    user: o.user,
    items: o.items.map((it) => ({
      id: it.id,
      productName: it.productName,
      condition: it.condition,
      price: it.price,
    })),
  }));

  return <AdminOrders initialOrders={initialOrders} initialQuery={q ?? ""} />;
}
