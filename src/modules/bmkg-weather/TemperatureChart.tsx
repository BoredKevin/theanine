import { formatShortTime } from "./poller";
import type { ForecastEntry } from "./types";

/**
 * Pure inline SVG temperature curve & area chart for Smart TVs.
 * Uses direct fillOpacity instead of CSS-var linearGradient stops so Chromium 68+
 * never falls back to a solid black area fill.
 */
export function TemperatureChart({
  entries,
  highlightDatetime,
}: {
  entries: ForecastEntry[];
  highlightDatetime?: string | null;
}) {
  if (!entries || entries.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-hearth-muted">
        Data grafik suhu tidak tersedia.
      </div>
    );
  }

  const width = 560;
  const height = 204;
  const padL = 50;
  const padR = 46;
  const padT = 32;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  let minT = entries[0].temperature_c;
  let maxT = entries[0].temperature_c;
  for (let i = 1; i < entries.length; i++) {
    const t = entries[i].temperature_c;
    if (t < minT) minT = t;
    if (t > maxT) maxT = t;
  }

  const yMin = Math.floor(minT - 2);
  const yMax = Math.ceil(maxT + 2);
  const ySpan = Math.max(4, yMax - yMin);

  const points = entries.map((entry, idx) => {
    const x =
      entries.length === 1
        ? padL + plotW / 2
        : padL + (idx / (entries.length - 1)) * plotW;
    const y = padT + (1 - (entry.temperature_c - yMin) / ySpan) * plotH;
    return { x, y, entry };
  });

  const linePath = points
    .map((p, idx) => `${idx === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");

  const first = points[0];
  const last = points[points.length - 1];
  const baseY = padT + plotH;
  const areaPath = `${linePath} L${last.x.toFixed(1)},${baseY.toFixed(1)} L${first.x.toFixed(1)},${baseY.toFixed(1)} Z`;

  const midT = Math.round((yMin + yMax) / 2);
  const gridTicks = [yMax, midT, yMin];

  return (
    <div className="w-full">
      <div className="mb-2 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-hearth-focus">
            Grafik Suhu (°C)
          </h3>
          <p className="text-xs text-hearth-muted">
            Rentang {minT}°C – {maxT}°C · Interval 3 jam
          </p>
        </div>
        <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-bold tabular-nums text-hearth-text">
          Min {minT}° · Max {maxT}°
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-52 w-full"
        role="img"
        aria-label="Grafik prakiraan suhu 3 jam"
      >
        {/* Translucent area fill rendered behind gridlines & labels */}
        <path
          d={areaPath}
          fill="var(--th-accent-top)"
          fillOpacity="0.16"
        />

        {gridTicks.map((tick) => {
          const y = padT + (1 - (tick - yMin) / ySpan) * plotH;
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
                {tick}°
              </text>
            </g>
          );
        })}

        <path
          d={linePath}
          fill="none"
          stroke="var(--th-accent-top)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {points.map((p) => {
          const isActive = highlightDatetime === p.entry.local_datetime;
          return (
            <g key={p.entry.local_datetime}>
              {isActive && (
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="9"
                  fill="none"
                  stroke="var(--th-focus-ring)"
                  strokeWidth="2.5"
                />
              )}
              <circle
                cx={p.x}
                cy={p.y}
                r={isActive ? "5" : "4"}
                fill={isActive ? "var(--th-focus-ring)" : "var(--th-accent-top)"}
                stroke="var(--th-bg-start)"
                strokeWidth="2"
              />
              <text
                x={p.x}
                y={p.y - 12}
                textAnchor="middle"
                fill={isActive ? "var(--th-focus-ring)" : "var(--th-text-primary)"}
                fontSize="12"
                fontWeight="700"
              >
                {p.entry.temperature_c}°
              </text>
              <text
                x={p.x}
                y={height - 10}
                textAnchor="middle"
                fill={isActive ? "var(--th-focus-ring)" : "var(--th-text-muted)"}
                fontSize="11"
                fontWeight={isActive ? "700" : "500"}
              >
                {formatShortTime(p.entry.local_datetime)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
