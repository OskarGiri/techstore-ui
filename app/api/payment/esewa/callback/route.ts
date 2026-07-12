import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  appBaseUrl,
  checkStatus,
  decodeCallback,
  parseAmount,
  verifyCallbackSignature,
} from "@/lib/esewa";

/**
 * eSewa success redirect handler. eSewa appends a base64 `data` payload; we
 * verify its signature, confirm the amount, do a server-to-server status check,
 * then mark the order paid. Any failure funnels the shopper to the order page
 * with a ?payment=failed flag rather than trusting the redirect blindly.
 */
export async function GET(request: Request) {
  const base = appBaseUrl();
  const { searchParams } = new URL(request.url);
  const raw = searchParams.get("data");

  const fail = (orderNumber?: string) =>
    NextResponse.redirect(
      orderNumber ? `${base}/order/${orderNumber}?payment=failed` : `${base}/cart?payment=failed`,
    );

  if (!raw) return fail();

  const data = decodeCallback(raw);
  if (!data) return fail();

  const orderNumber = data.transaction_uuid;
  const order = await prisma.order.findUnique({ where: { orderNumber } });
  if (!order) return fail();

  // Already settled — don't double-process; just show the confirmation.
  if (order.status !== "pending") {
    return NextResponse.redirect(`${base}/order/${orderNumber}`);
  }

  // 1) Signature must be authentic. 2) Amount must match. 3) eSewa says COMPLETE.
  const signatureOk = verifyCallbackSignature(data);
  const amountOk = parseAmount(data.total_amount) === order.total;
  if (!signatureOk || !amountOk || data.status !== "COMPLETE") {
    return fail(orderNumber);
  }

  // 4) Independent server-to-server confirmation (defense in depth).
  const status = await checkStatus({ transactionUuid: orderNumber, totalAmount: order.total });
  if (!status || status.status !== "COMPLETE") {
    return fail(orderNumber);
  }

  await prisma.order.update({
    where: { id: order.id },
    data: { status: "paid", transactionId: data.transaction_code || status.ref_id || null },
  });

  return NextResponse.redirect(`${base}/order/${orderNumber}`);
}
