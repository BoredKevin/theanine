import type { ModuleOverlayProps } from "@/sdk/modules/types";
import {
  formatIsoTime,
  getCurrentForecastEntry,
  useBmkgData,
} from "./poller";
import { AlertIcon, WeatherIcon } from "./WeatherIcon";

/**
 * Optional Home Screen Overlay Widget (middle stage).
 * Displays current weather with any active Peringatan Dini directly underneath (no cycling).
 */
export function BmkgHomeOverlay({ storage }: ModuleOverlayProps) {
  const { location, weather, warnings } = useBmkgData(storage);

  if (!location) {
    return (
      <div className="th-tile flex max-w-xl items-center space-x-4 px-6 py-4">
        <WeatherIcon code={1} size={42} />
        <div>
          <div className="text-base font-bold text-hearth-text">BMKG Weather Overlay</div>
          <div className="text-xs text-hearth-muted">
            Buka tile BMKG Weather di bawah untuk memilih lokasi Anda.
          </div>
        </div>
      </div>
    );
  }

  const current = getCurrentForecastEntry(weather);
  const activeWarnings = warnings.filter((w) => !w.is_expired);
  const topWarning = activeWarnings[0] || null;

  return (
    <div className="th-tile flex max-w-2xl flex-col space-y-3 px-7 py-4">
      <div className="flex items-center space-x-5">
        <WeatherIcon code={current ? current.weather_code : 1} size={50} />
        <div className="text-5xl font-extrabold leading-none tabular-nums text-hearth-text">
          {current ? `${current.temperature_c}°C` : "--°"}
        </div>
        <div className="min-w-0 border-l border-white/10 pl-5">
          <div className="text-base font-bold text-hearth-text">
            {current ? current.weather : "Memuat cuaca..."}
          </div>
          <div className="mt-0.5 text-xs text-hearth-muted">
            {location.village}, {location.subdistrict}
            {current
              ? ` · Kelembapan ${current.humidity_pct}% · Angin ${Math.round(current.wind_speed_kmh)} km/j ${current.wind_direction}`
              : ""}
          </div>
        </div>
      </div>

      {topWarning && (
        <div className="flex items-center space-x-3 rounded-xl border border-amber-400/40 bg-amber-500/20 px-4 py-2">
          <AlertIcon size={24} />
          <div className="min-w-0 flex-1">
            <span className="text-sm font-extrabold text-amber-100">
              {topWarning.event || topWarning.headline}
            </span>
            <span className="ml-2 text-xs font-semibold tabular-nums text-amber-200/85">
              · Peringatan Dini s/d {formatIsoTime(topWarning.expires)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
