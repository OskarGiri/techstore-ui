import crypto from "node:crypto";

/**
 * eSewa ePay v2 integration (test mode).
 *
 * Flow: we POST a signed form to the eSewa gateway; the shopper pays; eSewa
 * redirects back to `success_url` with a base64 `data` payload that we verify
 * (HMAC signature + server-to-server status check) before marking an order paid.
 *
 * All values default to eSewa's public sandbox credentials so the flow works
 * out of the box; override via env for a real merchant account.
 * Docs: https://developer.esewa.com.np/pages/Epay#integration
 */
export const ESEWA = {
  gatewayUrl: process.env.ESEWA_GATEWAY_URL ?? "https://rc-epay.esewa.com.np/api/epay/main/v2/form",
  statusUrl:
    process.env.ESEWA_STATUS_URL ?? "https://rc-epay.esewa.com.np/api/epay/transaction/status/",
  productCode: process.env.ESEWA_PRODUCT_CODE ?? "EPAYTEST",
  secret: process.env.ESEWA_SECRET ?? "8gBm/:&EnhH.1/q",
};

/** Base URL of this app, used to build absolute success/failure callback URLs. */
export function appBaseUrl() {
  return process.env.APP_BASE_URL ?? "http://localhost:3000";
}

/**
 * Compute the eSewa signature: base64( HMAC-SHA256( secret, "k1=v1,k2=v2,..." ) )
 * over the fields named in `signedFieldNames`, in that exact order.
 */
export function sign(fields: Record<string, string>, signedFieldNames: string): string {
  const message = signedFieldNames
    .split(",")
    .map((name) => `${name.trim()}=${fields[name.trim()]}`)
    .join(",");
  return crypto.createHmac("sha256", ESEWA.secret).update(message).digest("base64");
}

export type EsewaFormParams = {
  amount: string;
  tax_amount: string;
  total_amount: string;
  transaction_uuid: string;
  product_code: string;
  product_service_charge: string;
  product_delivery_charge: string;
  success_url: string;
  failure_url: string;
  signed_field_names: string;
  signature: string;
};

/**
 * Build the full set of hidden form fields to POST to the eSewa gateway for an
 * order. `transactionUuid` must be unique per attempt (we use the order number).
 */
export function buildFormParams(params: {
  transactionUuid: string;
  totalAmount: number;
  successUrl: string;
  failureUrl: string;
}): EsewaFormParams {
  const signedFieldNames = "total_amount,transaction_uuid,product_code";
  const base = {
    total_amount: String(params.totalAmount),
    transaction_uuid: params.transactionUuid,
    product_code: ESEWA.productCode,
  };
  return {
    amount: String(params.totalAmount),
    tax_amount: "0",
    total_amount: base.total_amount,
    transaction_uuid: base.transaction_uuid,
    product_code: base.product_code,
    product_service_charge: "0",
    product_delivery_charge: "0",
    success_url: params.successUrl,
    failure_url: params.failureUrl,
    signed_field_names: signedFieldNames,
    signature: sign(base, signedFieldNames),
  };
}

/** Shape of the base64 `data` payload eSewa appends to the success redirect. */
export type EsewaCallbackData = {
  transaction_code: string;
  status: string;
  total_amount: string;
  transaction_uuid: string;
  product_code: string;
  signed_field_names: string;
  signature: string;
};

/** Decode the base64 `data` query param into an object (or null if malformed). */
export function decodeCallback(data: string): EsewaCallbackData | null {
  try {
    return JSON.parse(Buffer.from(data, "base64").toString("utf-8"));
  } catch {
    return null;
  }
}

/** Verify the HMAC signature on a decoded callback payload. */
export function verifyCallbackSignature(data: EsewaCallbackData): boolean {
  const expected = sign(data as unknown as Record<string, string>, data.signed_field_names);
  return expected === data.signature;
}

/** Normalize eSewa amount strings like "1,000.0" for numeric comparison. */
export function parseAmount(value: string): number {
  return Math.round(parseFloat(value.replace(/,/g, "")));
}

/**
 * Server-to-server status check (defense in depth beyond the redirect payload).
 * Returns the raw JSON; `status` is "COMPLETE" on success.
 */
export async function checkStatus(params: { transactionUuid: string; totalAmount: number }): Promise<{
  status: string;
  ref_id?: string;
} | null> {
  const url = new URL(ESEWA.statusUrl);
  url.searchParams.set("product_code", ESEWA.productCode);
  url.searchParams.set("total_amount", String(params.totalAmount));
  url.searchParams.set("transaction_uuid", params.transactionUuid);
  try {
    const res = await fetch(url.toString(), { cache: "no-store" });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
