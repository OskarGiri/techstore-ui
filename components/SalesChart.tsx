"use client";

import { useMemo, useState } from "react";
import { formatNPR } from "@/lib/currency";
import styles from "./SalesChart.module.css";

export type SalesPoint = { date: string; revenue: number; orders: number };

const VIEW_W = 640;
const VIEW_H = 220;
const PAD = { top: 18, right: 14, bottom: 26, left: 46 };

/** Round a max value up to a clean axis ceiling (1/2/5 * 10^n). */
function niceCeiling(value: number): number {
  if (value <= 0) return 4;
  const exp = Math.floor(Math.log10(value));
  const base = Math.pow(10, exp);
  const fraction = value / base;
  const niceFraction = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
  return niceFraction * base;
}

function shortDate(iso: string) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export default function SalesChart({ data }: { data: SalesPoint[] }) {
  const [metric, setMetric] = useState<"revenue" | "orders">("revenue");
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const values = data.map((d) => (metric === "revenue" ? d.revenue : d.orders));
  const total = values.reduce((a, b) => a + b, 0);
  const max = niceCeiling(Math.max(...values, 0) * 1.1);

  const plotW = VIEW_W - PAD.left - PAD.right;
  const plotH = VIEW_H - PAD.top - PAD.bottom;

  const points = useMemo(
    () =>
      data.map((d, i) => {
        const v = metric === "revenue" ? d.revenue : d.orders;
        const x = PAD.left + (data.length === 1 ? plotW / 2 : (i / (data.length - 1)) * plotW);
        const y = PAD.top + plotH - (v / max) * plotH;
        return { x, y, v, date: d.date };
      }),
    [data, metric, max, plotW, plotH],
  );

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const areaPath = `${linePath} L ${points[points.length - 1]?.x.toFixed(1)} ${PAD.top + plotH} L ${points[0]?.x.toFixed(1)} ${PAD.top + plotH} Z`;

  const gridSteps = 4;
  const gridLines = Array.from({ length: gridSteps + 1 }, (_, i) => {
    const v = (max / gridSteps) * i;
    const y = PAD.top + plotH - (v / max) * plotH;
    return { y, v };
  });

  // Show ~5 evenly spaced x-axis date ticks regardless of series length.
  const tickEvery = Math.max(1, Math.ceil(data.length / 5));
  const hovered = hoverIndex !== null ? points[hoverIndex] : null;
  const last = points[points.length - 1];

  function handleMove(e: React.MouseEvent<SVGRectElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * VIEW_W;
    let nearest = 0;
    let best = Infinity;
    points.forEach((p, i) => {
      const dist = Math.abs(p.x - relX);
      if (dist < best) {
        best = dist;
        nearest = i;
      }
    });
    setHoverIndex(nearest);
  }

  return (
    <div className={styles.vizRoot}>
      <div className={styles.header}>
        <span className={styles.title}>
          {metric === "revenue" ? "Revenue" : "Orders"} — last {data.length} days
        </span>
        <div className={styles.toggle}>
          <button
            className={metric === "revenue" ? `${styles.toggleBtn} ${styles.toggleBtnActive}` : styles.toggleBtn}
            onClick={() => setMetric("revenue")}
          >
            Revenue
          </button>
          <button
            className={metric === "orders" ? `${styles.toggleBtn} ${styles.toggleBtnActive}` : styles.toggleBtn}
            onClick={() => setMetric("orders")}
          >
            Orders
          </button>
        </div>
      </div>

      {total === 0 ? (
        <div className={styles.empty}>No {metric === "revenue" ? "sales" : "orders"} in this period yet.</div>
      ) : (
        <div className={styles.svgWrap} onMouseLeave={() => setHoverIndex(null)}>
          <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} width="100%" height={VIEW_H} role="img" aria-label={`${metric} chart`}>
            {gridLines.map((g, i) => (
              <g key={i}>
                <line
                  x1={PAD.left}
                  x2={VIEW_W - PAD.right}
                  y1={g.y}
                  y2={g.y}
                  className={i === gridSteps ? undefined : styles.gridLine}
                />
                <text x={PAD.left - 10} y={g.y + 3} textAnchor="end" className={styles.axisText}>
                  {metric === "revenue"
                    ? g.v >= 1000
                      ? `${(g.v / 1000).toFixed(g.v % 1000 === 0 ? 0 : 1)}K`
                      : String(Math.round(g.v))
                    : String(Math.round(g.v))}
                </text>
              </g>
            ))}
            <line
              x1={PAD.left}
              x2={VIEW_W - PAD.right}
              y1={PAD.top + plotH}
              y2={PAD.top + plotH}
              className={styles.baseline}
            />

            {points.map(
              (p, i) =>
                i % tickEvery === 0 && (
                  <text key={i} x={p.x} y={VIEW_H - 6} textAnchor="middle" className={styles.axisText}>
                    {shortDate(p.date)}
                  </text>
                ),
            )}

            <path d={areaPath} className={styles.areaFill} />
            <path d={linePath} className={styles.seriesLine} />

            {last && (
              <text x={last.x} y={last.y - 12} textAnchor="end" className={styles.endLabel}>
                {metric === "revenue" ? formatNPR(last.v) : `${last.v}`}
              </text>
            )}

            {points.map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r={i === hoverIndex ? 5 : 3} className={styles.marker} />
            ))}

            {hovered && (
              <line
                x1={hovered.x}
                x2={hovered.x}
                y1={PAD.top}
                y2={PAD.top + plotH}
                className={styles.crosshair}
              />
            )}

            <rect
              x={PAD.left}
              y={PAD.top}
              width={plotW}
              height={plotH}
              className={styles.hitLayer}
              onMouseMove={handleMove}
            />
          </svg>
          {hovered && (
            <div
              className={styles.tooltip}
              style={{ left: `${(hovered.x / VIEW_W) * 100}%`, top: `${(hovered.y / VIEW_H) * 100}%` }}
            >
              {shortDate(hovered.date)} ·{" "}
              <span className={styles.tooltipValue}>
                {metric === "revenue" ? formatNPR(hovered.v) : `${hovered.v} order${hovered.v === 1 ? "" : "s"}`}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
