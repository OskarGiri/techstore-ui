import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { appBaseUrl, buildFormParams, ESEWA } from "@/lib/esewa";
import EsewaRedirect from "@/components/EsewaRedirect";

/**
 * Payment step for an eSewa order. Validates ownership, then hands off to the
 * eSewa gateway via a signed auto-submitting form.
 */
export default async function PayPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/pay/${orderNumber}`);

  const order = await prisma.order.findUnique({ where: { orderNumber } });
  if (!order || order.userId !== user.id) notFound();

  // Already handled? Send to the confirmation page instead of paying twice.
  if (order.status !== "pending") redirect(`/order/${order.orderNumber}`);
  if (order.paymentMethod !== "esewa") redirect(`/order/${order.orderNumber}`);

  const base = appBaseUrl();
  const formParams = buildFormParams({
    transactionUuid: order.orderNumber,
    totalAmount: order.total,
    successUrl: `${base}/api/payment/esewa/callback`,
    failureUrl: `${base}/order/${order.orderNumber}?payment=failed`,
  });

  return <EsewaRedirect gatewayUrl={ESEWA.gatewayUrl} params={formParams} orderNumber={order.orderNumber} />;
}
