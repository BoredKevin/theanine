import type { ModuleWidgetProps } from "@/sdk/modules/types";
import {
  formatIsoTime,
  formatShortTime,
  getCurrentForecastEntry,
  useBmkgData,
} from "./poller";
import { AlertIcon, WeatherIcon } from "./WeatherIcon";

/**
 * Unified Responsive BMKG Weather Widget for the 3×6 full-screen snap grid.
 * Supports all 8 footprints: compact (1×1), compact-wide (2×1), compact-full (3×1),
 * standard (1×2), wide (2×2), full (3×2), tall (1×3), and hero (2×3).
 */
export function BmkgWeatherWidget({ size, storage, editMode }: ModuleWidgetProps) {
  const { location, weather, warnings, loading, error } = useBmkgData(storage);

  if (!location) {
    return (
      <div className="flex h-full w-full items-center justify-between">
        <div className="flex items-center space-x-3">
          <WeatherIcon code={1} size={34} />
          <div>
            <div className="text-base font-bold text-hearth-text">BMKG Weather</div>
            <div className="text-xs text-hearth-muted">
              {editMode ? "Mode Edit" : "Tekan OK untuk atur lokasi"}
            </div>
          </div>
        </div>
        <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-hearth-focus">
          BMKG
        </span>
      </div>
    );
  }

  const current = getCurrentForecastEntry(weather);
  const activeWarnings = warnings.filter((w) => !w.is_expired);
  const topWarning = activeWarnings[0] || null;
  const upcomingEntries = (weather?.forecast?.[0]?.entries || []).slice(0, 4);

  const alertStrip = topWarning ? (
    <div className="flex items-center space-x-2.5 rounded-xl border border-amber-400/40 bg-amber-500/20 px-3 py-1.5">
      <AlertIcon size={20} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-extrabold leading-tight text-amber-100">
          {topWarning.event || topWarning.headline}
        </div>
        <div className="truncate text-[11px] font-semibold tabular-nums text-amber-200/85">
          Peringatan Dini · s/d {formatIsoTime(topWarning.expires)}
        </div>
      </div>
    </div>
  ) : null;

  // COMPACT (1×1) — Ultra-slim single-row tile (stacks cleanly on top of bigger widgets)
  if (size === "compact") {
    return (
      <div className="flex h-full w-full items-center justify-between">
        <div className="flex min-w-0 items-center space-x-3">
          <WeatherIcon code={current ? current.weather_code : 1} size={34} />
          <div className="min-w-0">
            <div className="flex items-baseline space-x-2">
              <span className="text-2xl font-extrabold leading-none tabular-nums text-hearth-text">
                {current ? `${current.temperature_c}°` : loading ? "…" : "--°"}
              </span>
              <span className="truncate text-xs font-bold text-hearth-focus">
                {topWarning
                  ? topWarning.event
                  : current
                    ? current.weather
                    : error
                      ? "Offline"
                      : "Memuat..."}
              </span>
            </div>
            <div className="mt-0.5 truncate text-[11px] text-hearth-muted">
              {location.village} · {location.subdistrict}
            </div>
          </div>
        </div>
        {topWarning && <AlertIcon size={20} />}
      </div>
    );
  }

  // COMPACT-WIDE (2×1) or COMPACT-FULL (3×1) — Slim horizontal bar
  if (size === "compact-wide" || size === "compact-full") {
    return (
      <div className="flex h-full w-full items-center justify-between space-x-4">
        <div className="flex min-w-0 items-center space-x-3.5">
          <WeatherIcon code={current ? current.weather_code : 1} size={38} />
          <div className="text-3xl font-extrabold leading-none tabular-nums text-hearth-text">
            {current ? `${current.temperature_c}°C` : loading ? "…" : "--°"}
          </div>
          <div className="min-w-0 border-l border-white/10 pl-3.5">
            <div className="truncate text-sm font-bold text-hearth-focus">
              {current ? current.weather : error ? "Offline" : "Memuat..."}
            </div>
            <div className="truncate text-xs text-hearth-muted">
              {location.village}, {location.subdistrict}
              {current ? ` · ${current.humidity_pct}% · ${Math.round(current.wind_speed_kmh)} km/j` : ""}
            </div>
          </div>
        </div>

        {topWarning ? (
          <div className="flex max-w-xs items-center space-x-2 rounded-xl border border-amber-400/40 bg-amber-500/20 px-3 py-1.5">
            <AlertIcon size={18} />
            <span className="truncate text-xs font-extrabold text-amber-100">
              {topWarning.event}
            </span>
          </div>
        ) : size === "compact-full" && upcomingEntries.length > 0 ? (
          <div className="hidden items-center space-x-4 lg:flex">
            {upcomingEntries.map((e) => (
              <div key={e.local_datetime} className="flex items-center space-x-1.5 text-xs">
                <span className="tabular-nums text-hearth-muted">{formatShortTime(e.local_datetime)}</span>
                <span className="font-extrabold tabular-nums text-hearth-text">{e.temperature_c}°</span>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    );
  }

  // FULL (3×2) — Full-width 2-row weather strip
  if (size === "full") {
    return (
      <div className="flex h-full w-full flex-col justify-between space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <WeatherIcon code={current ? current.weather_code : 1} size={48} />
            <div>
              <div className="flex items-baseline space-x-2.5">
                <span className="text-4xl font-extrabold leading-none tabular-nums text-hearth-text">
                  {current ? `${current.temperature_c}°C` : loading ? "…" : "--°"}
                </span>
                <span className="text-base font-bold text-hearth-focus">
                  {current ? current.weather : error ? "Offline" : "Memuat..."}
                </span>
              </div>
              <div className="mt-1 text-xs text-hearth-muted">
                {location.village}, {location.subdistrict}
                {current
                  ? ` · Kelembapan ${current.humidity_pct}% · Angin ${Math.round(current.wind_speed_kmh)} km/j ${current.wind_direction}`
                  : ""}
              </div>
            </div>
          </div>

          {upcomingEntries.length > 0 && (
            <div className="hidden items-center space-x-5 lg:flex">
              {upcomingEntries.map((e) => (
                <div key={e.local_datetime} className="text-center">
                  <div className="text-[11px] font-semibold tabular-nums text-hearth-muted">
                    {formatShortTime(e.local_datetime)}
                  </div>
                  <div className="my-0.5 flex justify-center">
                    <WeatherIcon code={e.weather_code} size={24} />
                  </div>
                  <div className="text-sm font-extrabold tabular-nums text-hearth-text">
                    {e.temperature_c}°
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        {alertStrip}
      </div>
    );
  }

  // TALL (1×3) or HERO (2×3) — Large multi-row showcase
  if (size === "tall" || size === "hero") {
    return (
      <div className="flex h-full w-full flex-col justify-between space-y-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-4">
            <WeatherIcon code={current ? current.weather_code : 1} size={size === "hero" ? 60 : 48} />
            <div>
              <div
                className={`${
                  size === "hero" ? "text-6xl" : "text-5xl"
                } font-extrabold leading-none tabular-nums text-hearth-text`}
              >
                {current ? `${current.temperature_c}°C` : loading ? "…" : "--°"}
              </div>
              <div className="mt-1.5 text-base font-bold text-hearth-focus">
                {current ? current.weather : error ? "Offline" : "Memuat..."}
              </div>
              <div className="text-xs text-hearth-muted">
                {location.village}, {location.subdistrict}
              </div>
            </div>
          </div>
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-hearth-focus">
            BMKG
          </span>
        </div>

        {current && (
          <div
            className={`grid ${
              size === "hero" ? "grid-cols-3" : "grid-cols-2"
            } gap-2.5 rounded-2xl bg-black/20 p-3 text-xs`}
          >
            <div>
              <div className="text-[10px] uppercase text-hearth-muted">Kelembapan</div>
              <div className="mt-0.5 text-base font-extrabold tabular-nums text-hearth-text">
                {current.humidity_pct}%
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase text-hearth-muted">Angin</div>
              <div className="mt-0.5 text-base font-extrabold tabular-nums text-hearth-text">
                {Math.round(current.wind_speed_kmh)} km/j
              </div>
            </div>
            {size === "hero" && (
              <div>
                <div className="text-[10px] uppercase text-hearth-muted">Awan</div>
                <div className="mt-0.5 text-base font-extrabold tabular-nums text-hearth-text">
                  {current.cloud_cover_pct}%
                </div>
              </div>
            )}
          </div>
        )}

        {alertStrip || (
          <div className="flex items-center justify-between text-xs text-hearth-muted">
            <span>Polling 1 req/mnt</span>
            <span className="font-semibold text-hearth-focus">OK → Grafik</span>
          </div>
        )}
      </div>
    );
  }

  // STANDARD (1×2) or WIDE (2×2) — Classic balanced card with shared Peringatan Dini bar below
  return (
    <div className="flex h-full w-full flex-col justify-between">
      <div className="flex items-center justify-between">
        <div className="flex min-w-0 items-center space-x-3">
          <WeatherIcon code={current ? current.weather_code : 1} size={42} />
          <div className="min-w-0">
            <div className="flex items-baseline space-x-2">
              <span className="text-3xl font-extrabold leading-none tabular-nums text-hearth-text">
                {current ? `${current.temperature_c}°` : loading ? "…" : "--°"}
              </span>
              <span className="truncate text-sm font-bold text-hearth-focus">
                {current ? current.weather : error ? "Offline" : "Memuat..."}
              </span>
            </div>
            <div className="mt-1 truncate text-xs text-hearth-muted">
              {location.village}
              {current
                ? ` · ${current.humidity_pct}% · ${Math.round(current.wind_speed_kmh)} km/j`
                : ""}
            </div>
          </div>
        </div>
        {!topWarning && (
          <span className="shrink-0 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-hearth-focus">
            BMKG
          </span>
        )}
      </div>

      {alertStrip || (
        <div className="flex items-center justify-between text-xs text-hearth-muted">
          <span className="truncate">{location.subdistrict}</span>
          <span className="shrink-0 text-hearth-focus">OK → Grafik</span>
        </div>
      )}
    </div>
  );
}
