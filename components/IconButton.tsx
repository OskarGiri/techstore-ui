"use client";

import Tooltip from "./Tooltip";
import buttonStyles from "./Buttons.module.css";

/** Icon-only row-action button with an accessible tooltip label. */
export default function IconButton({
  label,
  tone = "default",
  onClick,
  disabled,
  children,
}: {
  label: string;
  tone?: "default" | "danger" | "primary";
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  const toneClass =
    tone === "danger"
      ? buttonStyles.iconButtonDanger
      : tone === "primary"
        ? buttonStyles.iconButtonPrimary
        : "";
  return (
    <Tooltip label={label}>
      <button
        type="button"
        className={`${buttonStyles.iconButton} ${toneClass}`}
        onClick={onClick}
        disabled={disabled}
        aria-label={label}
      >
        {children}
      </button>
    </Tooltip>
  );
}
