"use client";

import * as React from "react";

import type { DayPoint } from "@/lib/data/dashboard";

const W = 640;
const H = 240;
const PAD = { top: 12, right: 10, bottom: 26, left: 34 };

/**
 * Hand-drawn SVG instead of a charting library: the whole chart is ~40 lines of
 * path maths, which keeps recharts (about 120 kB of client JavaScript) off the
 * dashboard.
 */
export function ActivityChart({ data }: { data: DayPoint[] }) {
  const [hover, setHover] = React.useState<number | null>(null);

  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const max = Math.max(1, ...data.map((point) => Math.max(point.checks, point.threats)));
  const stepX = data.length > 1 ? innerW / (data.length - 1) : innerW;

  const x = (index: number) => PAD.left + index * stepX;
  const y = (value: number) => PAD.top + innerH - (value / max) * innerH;

  const line = (key: "checks" | "threats") =>
    data.map((point, index) => `${index === 0 ? "M" : "L"}${x(index).toFixed(1)},${y(point[key]).toFixed(1)}`).join(" ");

  const area = (key: "checks" | "threats") =>
    `${line(key)} L${x(data.length - 1).toFixed(1)},${(PAD.top + innerH).toFixed(1)} L${x(0).toFixed(1)},${(PAD.top + innerH).toFixed(1)} Z`;

  const ticks = [0, Math.round(max / 2), max];
  const active = hover !== null ? data[hover] : null;

  return (
    <div className="relative h-[248px] w-full">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-full w-full"
        role="img"
        aria-label="Checks and threats over the last 30 days"
        onMouseLeave={() => setHover(null)}
        onMouseMove={(event) => {
          const box = event.currentTarget.getBoundingClientRect();
          const ratio = (event.clientX - box.left) / box.width;
          const index = Math.round(((ratio * W - PAD.left) / stepX));
          setHover(Math.max(0, Math.min(data.length - 1, index)));
        }}
      >
        <defs>
          <linearGradient id="checksFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7C5CFC" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#7C5CFC" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="threatsFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FF4D6D" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#FF4D6D" stopOpacity="0" />
          </linearGradient>
        </defs>

        {ticks.map((tick) => (
          <g key={tick}>
            <line
              x1={PAD.left}
              x2={W - PAD.right}
              y1={y(tick)}
              y2={y(tick)}
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="1"
            />
            <text x={PAD.left - 8} y={y(tick) + 3.5} textAnchor="end" fontSize="11" fill="#929CB5">
              {tick}
            </text>
          </g>
        ))}

        <path d={area("checks")} fill="url(#checksFill)" />
        <path d={area("threats")} fill="url(#threatsFill)" />
        <path d={line("checks")} fill="none" stroke="#7C5CFC" strokeWidth="2" strokeLinejoin="round" />
        <path d={line("threats")} fill="none" stroke="#FF4D6D" strokeWidth="2" strokeLinejoin="round" />

        {data.map((point, index) =>
          index % 5 === 0 || index === data.length - 1 ? (
            <text key={point.label} x={x(index)} y={H - 8} textAnchor="middle" fontSize="11" fill="#929CB5">
              {point.label}
            </text>
          ) : null,
        )}

        {hover !== null ? (
          <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={PAD.top + innerH} stroke="rgba(124,92,252,0.35)" strokeWidth="1" />
        ) : null}
      </svg>

      {active ? (
        <div
          className="pointer-events-none absolute top-2 rounded-xl border border-line bg-[#101729] px-3 py-2 text-[12px] text-ink shadow-lg"
          style={{ left: `${Math.min(78, Math.max(2, ((x(hover ?? 0) / W) * 100)))}%` }}
        >
          <p className="text-[11px] text-muted">{active.label}</p>
          <p className="mt-1 flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-[#7C5CFC]" aria-hidden="true" /> {active.checks} checks
          </p>
          <p className="mt-0.5 flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-[#FF4D6D]" aria-hidden="true" /> {active.threats} threats
          </p>
        </div>
      ) : null}
    </div>
  );
}
