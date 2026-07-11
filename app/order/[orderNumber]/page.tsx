import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { formatNPR } from "@/lib/currency";
import styles from "@/components/Confirmation.module.css";

const PAYMENT_LABELS: Record<string, string> = {
  esewa: "eSewa",
  fonepay: "Fonepay",
  cod: "cash on delivery",
};

export default async function OrderConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ payment?: string }>;
}) {
  const { orderNumber } = await params;
  const { payment } = await searchParams;
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/order/${orderNumber}`);

  const order = await prisma.order.findUnique({ where: { orderNumber } });
  if (!order || order.userId !== user.id) notFound();

  const paymentLabel = PAYMENT_LABELS[order.paymentMethod] ?? order.paymentMethod;

  // Payment failed / cancelled at the gateway, order still awaiting payment.
  if (payment === "failed" && order.status === "pending" && order.paymentMethod === "esewa") {
    return (
      <main className={styles.main}>
        <div className={styles.card}>
          <div className={styles.checkmark} style={{ background: "var(--pc-danger-bg)", color: "var(--pc-danger)" }}>
            !
          </div>
          <h1 className={styles.title}>Payment not completed</h1>
          <p className={styles.body}>
            We couldn&apos;t confirm payment for order <span className={styles.orderNumber}>#{order.orderNumber}</span>.
            Your order is saved — you can try paying again.
          </p>
          <Link href={`/pay/${order.orderNumber}`} className={styles.backButton}>
            Retry payment with eSewa
          </Link>
        </div>
      </main>
    );
  }

  // Still awaiting eSewa payment (e.g. shopper navigated here directly).
  if (order.status === "pending" && order.paymentMethod === "esewa") {
    return (
      <main className={styles.main}>
        <div className={styles.card}>
          <div className={styles.checkmark} style={{ background: "var(--pc-warning-bg)", color: "var(--pc-warning)" }}>
            ⏳
          </div>
          <h1 className={styles.title}>Awaiting payment</h1>
          <p className={styles.body}>
            Order <span className={styles.orderNumber}>#{order.orderNumber}</span> is reserved but not yet paid.
          </p>
          <Link href={`/pay/${order.orderNumber}`} className={styles.backButton}>
            Pay {formatNPR(order.total)} with eSewa
          </Link>
        </div>
      </main>
    );
  }

  // Confirmed: paid online, or a cash-on-delivery order that's been placed.
  return (
    <main className={styles.main}>
      <div className={styles.card}>
        <div className={styles.checkmark}>✓</div>
        <h1 className={styles.title}>Order confirmed</h1>
        <p className={styles.body}>
          Order <span className={styles.orderNumber}>#{order.orderNumber}</span> ships today. Tracking and install
          guides are on their way to your inbox.
          {order.paymentMethod === "cod" ? (
            <>
              {" "}
              Have <strong>{formatNPR(order.total)}</strong> ready in cash for the courier on delivery.
            </>
          ) : (
            <>
              {" "}
              Paid via {paymentLabel}
              {order.transactionId ? (
                <>
                  {" "}
                  · txn <span className={styles.orderNumber}>{order.transactionId}</span>
                </>
              ) : null}
              .
            </>
          )}
        </p>
        <Link href="/" className={styles.backButton}>
          Back to store
        </Link>
      </div>
    </main>
  );
}
