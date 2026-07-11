"use client";

import { useId } from "react";

/**
 * CoreVolt combination mark.
 *
 * The icon is inline SVG (so it can pick up gradients and `currentColor`), but the
 * wordmark stays live DOM text rather than SVG <text> or an outlined path — that
 * way it renders in the app's already-loaded display face, stays selectable, and
 * is readable by screen readers and search crawlers without an aria-label crutch.
 *
 * Variants:
 *   full  — icon + wordmark (navbar, footer, auth screens)
 *   icon  — mark alone, gradient (app icon, collapsed sidebar, avatars)
 *   mono  — mark alone in currentColor (one-colour contexts, disabled states)
 */
export default function Logo({
  variant = "full",
  size = 28,
  className,
}: {
  variant?: "full" | "icon" | "mono";
  size?: number;
  className?: string;
}) {
  // Gradient ids must be unique per instance — two logos on one page with the
  // same id would both resolve to whichever paint server rendered first.
  const uid = useId();
  const gradId = `cv-grad-${uid}`;
  const mono = variant === "mono";

  const mark = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      focusable="false"
      style={{ display: "block", flex: "none" }}
    >
      {!mono && (
        <defs>
          <linearGradient id={gradId} x1="5" y1="5" x2="43" y2="43" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#4b8eff" />
            <stop offset="1" stopColor="#a855f7" />
          </linearGradient>
        </defs>
      )}

      <g fill={mono ? "currentColor" : `url(#${gradId})`}>
        <rect x="19" y="5" width="4" height="8" />
        <rect x="27" y="5" width="4" height="8" />
        <rect x="19" y="35" width="4" height="8" />
        <rect x="27" y="35" width="4" height="8" />
        <rect x="5" y="19" width="8" height="4" />
        <rect x="5" y="27" width="8" height="4" />
        <rect x="35" y="19" width="8" height="4" />
        <rect x="35" y="27" width="8" height="4" />
      </g>

      {/* die, with an orientation notch cut from the top-left corner */}
      <path
        d="M18.5 13.5 H34.5 V34.5 H13.5 V18.5 Z"
        stroke={mono ? "currentColor" : `url(#${gradId})`}
        strokeWidth="3"
        strokeLinejoin="miter"
      />

      {/* voltage trace converging on the core */}
      <path
        d="M18.5 18 L24 29 L29.5 18"
        stroke={mono ? "currentColor" : "#adc6ff"}
        strokeOpacity={mono ? 0.65 : 1}
        strokeWidth="3"
        strokeLinejoin="miter"
      />
    </svg>
  );

  if (variant !== "full") {
    return (
      <span className={className} style={{ display: "inline-flex" }}>
        {mark}
        <span
          style={{
            position: "absolute",
            width: 1,
            height: 1,
            overflow: "hidden",
            clip: "rect(0 0 0 0)",
            clipPath: "inset(50%)",
            whiteSpace: "nowrap",
          }}
        >
          CoreVolt
        </span>
      </span>
    );
  }

  return (
    <span
      className={className}
      style={{ display: "inline-flex", alignItems: "center", gap: size * 0.3 }}
    >
      {mark}
      <span
        style={{
          fontFamily: "var(--pc-font-display)",
          fontSize: size * 0.62,
          fontWeight: 700,
          letterSpacing: "-0.025em",
          lineHeight: 1,
          whiteSpace: "nowrap",
        }}
      >
        Core
        <span
          style={{
            background: "linear-gradient(135deg, #4b8eff, #a855f7)",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
          }}
        >
          Volt
        </span>
      </span>
    </span>
  );
}
