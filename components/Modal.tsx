"use client";

import { useEffect } from "react";
import { XIcon } from "./icons";
import styles from "./Modal.module.css";

export default function Modal({
  title,
  subtitle,
  onClose,
  size = "md",
  footer,
  children,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  size?: "sm" | "md" | "lg";
  footer?: React.ReactNode;
  children: React.ReactNode;
}) {
  // Escape closes; lock body scroll while a modal is open.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  const panelClass =
    size === "sm" ? `${styles.panel} ${styles.panelSm}` : size === "lg" ? `${styles.panel} ${styles.panelLg}` : styles.panel;

  return (
    <div className={styles.overlay} onMouseDown={onClose}>
      <div className={panelClass} onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className={styles.header}>
          <div>
            <div className={styles.title}>{title}</div>
            {subtitle && <div className={styles.subtitle}>{subtitle}</div>}
          </div>
          <button className={styles.closeButton} onClick={onClose} aria-label="Close">
            <XIcon size={16} />
          </button>
        </div>
        <div className={styles.body}>{children}</div>
        {footer && <div className={styles.footer}>{footer}</div>}
      </div>
    </div>
  );
}
