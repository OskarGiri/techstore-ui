"use client";

import { AlertTriangleIcon } from "./icons";
import Modal from "./Modal";
import styles from "./Modal.module.css";
import buttonStyles from "./Buttons.module.css";

/**
 * Confirmation dialog for destructive/important actions (delete, block, etc).
 * `busy` disables both buttons while the action is in flight.
 */
export default function ConfirmDialog({
  title,
  message,
  confirmLabel = "Confirm",
  tone = "danger",
  busy = false,
  onConfirm,
  onCancel,
}: {
  title: string;
  message: string;
  confirmLabel?: string;
  tone?: "danger" | "warning";
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal
      title=""
      onClose={onCancel}
      size="sm"
      footer={
        <>
          <button className={buttonStyles.secondary} onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button
            className={tone === "danger" ? buttonStyles.danger : buttonStyles.warning}
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? "Working…" : confirmLabel}
          </button>
        </>
      }
    >
      <div className={styles.confirmIcon + " " + (tone === "danger" ? styles.confirmIconDanger : styles.confirmIconWarning)}>
        <AlertTriangleIcon size={22} />
      </div>
      <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>{title}</div>
      <p className={styles.confirmBody} style={{ padding: 0 }}>
        {message}
      </p>
    </Modal>
  );
}
