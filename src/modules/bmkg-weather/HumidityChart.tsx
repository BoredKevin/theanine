import { formatShortTime } from "./poller";
import type { ForecastEntry } from "./types";

/**
 * Pure inline SVG Humidity (%) bars + Cloud Cover (%) line chart.
 * Chromium 68+ safe, zero blur filters, zero external dependencies.
 */
export function HumidityChart({
  entries,
  highlightDatetime,
}: {
  entries: ForecastEntry[];
  highlightDatetime?: string | null;
}) {
  if (!entries || entries.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-hearth-muted">
        Data kelembapan tidak tersedia.
      </div>
    );
  }

  const width = 560;
  const height = 204;
  const padL = 50;
  const padR = 30;
  const padT = 28;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const slotW = plotW / entries.length;
  const barW = Math.min(28, Math.max(12, slotW * 0.44));

  const cloudPoints = entries.map((entry, idx) => {
    const cx = padL + slotW * idx + slotW / 2;
    const cy = padT + (1 - Math.max(0, Math.min(100, entry.cloud_cover_pct)) / 100) * plotH;
    return { cx, cy, entry };
  });

  const cloudPath = cloudPoints
    .map((p, idx) => `${idx === 0 ? "M" : "L"}${p.cx.toFixed(1)},${p.cy.toFixed(1)}`)
    .join(" ");

  return (
    <div className="w-full">
      <div className="mb-2 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-hearth-focus">
            Kelembapan &amp; Tutupan Awan (%)
          </h3>
          <p className="text-xs text-hearth-muted">
            Batang = Kelembapan · Garis = Tutupan Awan
          </p>
        </div>
        <div className="flex items-center space-x-3 text-xs font-semibold text-hearth-muted">
          <span className="flex items-center space-x-1">
            <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#8fd3fe]" />
            <span>RH%</span>
          </span>
          <span className="flex items-center space-x-1">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-hearth-focus" />
            <span>Awan%</span>
          </span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-52 w-full"
        role="img"
        aria-label="Grafik kelembapan dan tutupan awan"
      >
        {[100, 50, 0].map((tick) => {
          const y = padT + (1 - tick / 100) * plotH;
          return (
            <g key={tick}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke="rgba(255,236,214,0.14)"
                strokeDasharray="4 4"
              />
              <text
                x={padL - 12}
                y={y + 4}
                textAnchor="end"
                fill="var(--th-text-muted)"
                fontSize="11"
                fontWeight="600"
              >
                {tick}%
              </text>
            </g>
          );
        })}

        {entries.map((entry, idx) => {
          const cx = padL + slotW * idx + slotW / 2;
          const pct = Math.max(0, Math.min(100, entry.humidity_pct));
          const bh = (pct / 100) * plotH;
          const by = padT + plotH - bh;
          const isActive = highlightDatetime === entry.local_datetime;

          return (
            <g key={entry.local_datetime}>
              <rect
                x={cx - barW / 2}
                y={by}
                width={barW}
                height={Math.max(2, bh)}
                rx="6"
                fill={isActive ? "#8fd3fe" : "rgba(143,211,254,0.45)"}
              />
              <text
                x={cx}
                y={by - 6}
                textAnchor="middle"
                fill={isActive ? "#fdf4e7" : "var(--th-text-muted)"}
                fontSize="10"
                fontWeight="700"
              >
                {entry.humidity_pct}%
              </text>
              <text
                x={cx}
                y={height - 10}
                textAnchor="middle"
                fill={isActive ? "var(--th-focus-ring)" : "var(--th-text-muted)"}
                fontSize="11"
                fontWeight={isActive ? "700" : "500"}
              >
                {formatShortTime(entry.local_datetime)}
              </text>
            </g>
          );
        })}

        <path
          d={cloudPath}
          fill="none"
          stroke="var(--th-focus-ring)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {cloudPoints.map((p) => (
          <circle
            key={`cloud-${p.entry.local_datetime}`}
            cx={p.cx}
            cy={p.cy}
            r="3.2"
            fill="var(--th-focus-ring)"
          />
        ))}
      </svg>
    </div>
  );
}
