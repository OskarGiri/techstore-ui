import { STATUS_META, isOrderStatus } from "@/lib/order-status";

/** Small colored pill for an order status. Safe against unknown values. */
export default function StatusBadge({ status }: { status: string }) {
  const meta = isOrderStatus(status) ? STATUS_META[status] : null;
  return (
    <span
      style={{
        display: "inline-block",
        fontSize: 11.5,
        fontWeight: 600,
        padding: "2px 9px",
        borderRadius: 999,
        whiteSpace: "nowrap",
        background: meta?.bg ?? "var(--bg)",
        color: meta?.fg ?? "var(--muted)",
      }}
    >
      {meta?.label ?? status}
    </span>
  );
}
