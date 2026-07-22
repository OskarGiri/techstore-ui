import { getAllOrders } from "@/lib/orders";
import AdminPayments, { type AdminPayment } from "@/components/AdminPayments";

export default async function AdminPaymentsPage() {
  const orders = await getAllOrders();

  const payments: AdminPayment[] = orders.map((o) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    status: o.status,
    paymentMethod: o.paymentMethod,
    transactionId: o.transactionId,
    total: o.total,
    email: o.email,
    shippingName: o.shippingName,
    createdAt: o.createdAt.toISOString(),
    user: o.user ? { name: o.user.name } : null,
  }));

  return <AdminPayments payments={payments} />;
}
