import type { ModuleTileProps } from "@/sdk/modules/types";
import {
  formatIsoTime,
  getCurrentForecastEntry,
  useBmkgData,
} from "./poller";
import { AlertIcon, WeatherIcon } from "./WeatherIcon";

/**
 * Compact Home Dock Tile for BMKG Weather.
 * Shows current temperature & condition on top, and shares any active
 * Peringatan Dini directly below in a large, readable alert bar (no cycling).
 */
export function BmkgHomeTile({ storage, editMode }: ModuleTileProps) {
  const { location, weather, warnings, loading, error } = useBmkgData(storage);

  if (!location) {
    return (
      <div className="flex h-full w-full flex-col justify-between">
        <div className="flex items-center justify-between">
          <WeatherIcon code={1} size={38} />
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-bold text-hearth-focus">
            BMKG
          </span>
        </div>
        <div>
          <div className="text-lg font-bold text-hearth-text">BMKG Weather</div>
          <div className="mt-0.5 text-xs text-hearth-muted">
            {editMode ? "Mode Edit aktif" : "Tekan OK untuk atur lokasi"}
          </div>
        </div>
      </div>
    );
  }

  const current = getCurrentForecastEntry(weather);
  const activeWarnings = warnings.filter((w) => !w.is_expired);
  const topWarning = activeWarnings[0] || null;

  return (
    <div className="flex h-full w-full flex-col justify-between">
      {/* Top: Current weather & temperature */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <WeatherIcon code={current ? current.weather_code : 1} size={42} />
          <div>
            <div className="flex items-baseline space-x-2">
              <span className="text-3xl font-extrabold leading-none tabular-nums text-hearth-text">
                {current ? `${current.temperature_c}°` : loading ? "…" : "--°"}
              </span>
              <span className="truncate text-sm font-bold text-hearth-focus">
                {current
                  ? current.weather
                  : error
                    ? "Offline"
                    : "Memuat..."}
              </span>
            </div>
            <div className="mt-1 text-xs text-hearth-muted">
              {location.village}
              {current
                ? ` · ${current.humidity_pct}% · ${Math.round(current.wind_speed_kmh)} km/j`
                : ""}
            </div>
          </div>
        </div>

        {!topWarning && (
          <span className="shrink-0 rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-hearth-focus">
            BMKG
          </span>
        )}
      </div>

      {/* Bottom: Active Peringatan Dini shared directly below weather info */}
      {topWarning ? (
        <div className="flex items-center space-x-2.5 rounded-xl border border-amber-400/40 bg-amber-500/20 px-3 py-2">
          <AlertIcon size={22} />
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-extrabold leading-tight text-amber-100">
              {topWarning.event || topWarning.headline}
            </div>
            <div className="truncate text-xs font-semibold text-amber-200/85">
              Peringatan Dini · s/d {formatIsoTime(topWarning.expires)}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between text-xs text-hearth-muted">
          <span className="truncate">{location.subdistrict}</span>
          <span className="shrink-0 text-hearth-focus">OK → Grafik</span>
        </div>
      )}
    </div>
  );
}
