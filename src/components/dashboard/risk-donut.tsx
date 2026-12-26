"use client";

const COLORS = { safe: "#00D68F", suspicious: "#FFB547", high_risk: "#FF4D6D" } as const;

const RADIUS = 65;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * A donut is four numbers and one circle stroke per segment, so this is drawn
 * with plain SVG rather than a charting library.
 */
export function RiskDonut({
  safe,
  suspicious,
  highRisk,
}: {
  safe: number;
  suspicious: number;
  highRisk: number;
}) {
  const rows = [
    { key: "safe" as const, label: "Safe", value: safe },
    { key: "suspicious" as const, label: "Suspicious", value: suspicious },
    { key: "high_risk" as const, label: "High risk", value: highRisk },
  ];

  const total = safe + suspicious + highRisk;

  if (total === 0) {
    return (
      <div className="grid h-[180px] place-items-center rounded-xl border border-dashed border-line text-[12.5px] text-muted">
        No results to split yet
      </div>
    );
  }

  let offset = 0;

  return (
    <div className="flex items-center gap-5">
      <div className="relative h-[168px] w-[168px] shrink-0">
        <svg viewBox="0 0 168 168" className="h-full w-full -rotate-90" role="img" aria-label={`${total} saved results`}>
          <circle cx="84" cy="84" r={RADIUS} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="22" />
          {rows
            .filter((row) => row.value > 0)
            .map((row) => {
              const length = (row.value / total) * CIRCUMFERENCE;
              const dash = `${Math.max(0, length - 3)} ${CIRCUMFERENCE - Math.max(0, length - 3)}`;
              const element = (
                <circle
                  key={row.key}
                  cx="84"
                  cy="84"
                  r={RADIUS}
                  fill="none"
                  stroke={COLORS[row.key]}
                  strokeWidth="22"
                  strokeDasharray={dash}
                  strokeDashoffset={-offset}
                  strokeLinecap="butt"
                />
              );
              offset += length;
              return element;
            })}
        </svg>
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <div className="text-center">
            <p className="font-display text-[22px] font-semibold leading-none text-ink">{total}</p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-muted">saved</p>
          </div>
        </div>
      </div>

      <ul className="min-w-0 flex-1 space-y-2.5">
        {rows.map((row) => (
          <li key={row.key} className="flex items-center justify-between gap-2 text-[12.5px]">
            <span className="flex items-center gap-2 text-muted">
              <span className="size-2 rounded-full" style={{ background: COLORS[row.key] }} aria-hidden="true" />
              {row.label}
            </span>
            <span className="font-medium text-ink">{row.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
