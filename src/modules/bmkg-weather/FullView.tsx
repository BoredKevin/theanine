import { useEffect, useRef, useState } from "preact/hooks";
import type { ModuleFullViewProps } from "@/sdk/modules/types";
import { useFocusTrap, useFocusable, useTvAction } from "@/sdk/tv-nav/hooks";
import { HumidityChart } from "./HumidityChart";
import { LocationSettings } from "./LocationSettings";
import {
  bmkgPoller,
  formatDayLabel,
  formatIsoTime,
  formatShortTime,
  getCurrentForecastEntry,
  useBmkgData,
} from "./poller";
import { TemperatureChart } from "./TemperatureChart";
import { AlertIcon, WeatherIcon } from "./WeatherIcon";

function FullViewButton({
  id,
  row,
  col,
  label,
  primary,
  active,
  onSelect,
}: {
  id: string;
  row: number;
  col: number;
  label: string;
  primary?: boolean;
  active?: boolean;
  onSelect: () => void;
}) {
  const ref = useRef<HTMLButtonElement | null>(null);
  const { focused, focusSelf } = useFocusable({
    id,
    groupId: "bmkg-fullview",
    row,
    col,
    onSelect,
  });

  useEffect(() => {
    if (focused && ref.current) {
      ref.current.scrollIntoView({ block: "nearest" });
    }
  }, [focused]);

  return (
    <button
      ref={ref}
      type="button"
      data-focused={focused}
      onMouseEnter={focusSelf}
      onClick={onSelect}
      className={
        primary
          ? "th-btn-primary scroll-mt-6 scroll-mb-6 px-5 py-2.5 text-sm font-bold"
          : `th-pill scroll-mt-6 scroll-mb-6 px-4 py-2 text-sm font-semibold ${
              active ? "text-hearth-focus" : "text-hearth-text"
            }`
      }
    >
      {label}
    </button>
  );
}

export function BmkgFullView({ storage, goHome }: ModuleFullViewProps) {
  const { location, weather, warnings, loading, error, lastPollAt } = useBmkgData(storage);
  const [settingsOpen, setSettingsOpen] = useState(() => location === null);
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  const [expandedWarningIdx, setExpandedWarningIdx] = useState(0);

  useFocusTrap("bmkg-fullview", !settingsOpen);

  useTvAction((action) => {
    if (settingsOpen) return false;
    if (action === "BACK") {
      goHome();
      return true;
    }
    return false;
  });

  if (settingsOpen) {
    return (
      <LocationSettings
        currentLocation={location}
        onSave={(nextLoc) => {
          bmkgPoller.saveLocation(storage, nextLoc);
          setSelectedDayIdx(0);
          setSettingsOpen(false);
        }}
        onCancel={() => {
          if (!location) goHome();
          else setSettingsOpen(false);
        }}
      />
    );
  }

  const days = weather?.forecast || [];
  const safeDayIdx = Math.min(selectedDayIdx, Math.max(0, days.length - 1));
  const selectedDay = days[safeDayIdx] || null;
  const dayEntries = selectedDay?.entries || [];
  const current = getCurrentForecastEntry(weather);
  const activeWarnings = warnings.filter((w) => !w.is_expired);
  const activeWarning = activeWarnings[expandedWarningIdx] || activeWarnings[0] || null;

  const updatedLabel = lastPollAt
    ? `Diperbarui ${formatIsoTime(new Date(lastPollAt).toISOString())}`
    : "Menunggu polling...";

  return (
    <div className="flex h-full w-full flex-col space-y-4">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between">
        <div className="flex items-center space-x-4">
          <FullViewButton
            id="bmkg-fv-home"
            row={0}
            col={0}
            label="← Home"
            onSelect={goHome}
          />
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl font-extrabold text-hearth-text">
                {location ? `${location.village}, ${location.subdistrict}` : "BMKG Weather"}
              </h1>
              {location && (
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-hearth-focus">
                  {location.adm4Code}
                </span>
              )}
            </div>
            <p className="text-xs text-hearth-muted">
              {location ? `${location.district} · ${location.province} · ` : ""}
              {updatedLabel} · Polling 1 req/mnt
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <FullViewButton
            id="bmkg-fv-refresh"
            row={0}
            col={1}
            label={loading ? "Memuat..." : "↻ Refresh"}
            onSelect={() => {
              void bmkgPoller.manualRefresh();
            }}
          />
          <FullViewButton
            id="bmkg-fv-settings"
            row={0}
            col={2}
            label="⚙ Atur Lokasi"
            primary
            onSelect={() => setSettingsOpen(true)}
          />
        </div>
      </div>

      {/* Main Scrollable Content */}
      <div className="-mx-5 flex-1 space-y-5 overflow-y-auto px-5 py-5">
        {error && (
          <div className="rounded-2xl border border-amber-400/35 bg-amber-950/50 px-5 py-3 text-sm font-semibold text-amber-200">
            Gagal mengambil data BMKG: {error}
          </div>
        )}

        {/* Active Peringatan Dini Panel */}
        {activeWarning && (
          <section className="th-tile border-amber-400/45 p-5">
            <div className="flex flex-wrap items-start justify-between">
              <div className="flex items-center space-x-3">
                <AlertIcon size={30} />
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="rounded-full bg-amber-500/25 px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider text-amber-200">
                      Peringatan Dini Cuaca
                    </span>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-bold text-hearth-focus">
                      {activeWarning.severity} · {activeWarning.urgency}
                    </span>
                  </div>
                  <h2 className="mt-1 text-lg font-extrabold text-hearth-text">
                    {activeWarning.event || activeWarning.headline}
                  </h2>
                </div>
              </div>

              <div className="text-right text-xs font-semibold tabular-nums text-amber-100/90">
                <div>Berlaku: {formatIsoTime(activeWarning.effective)} – {formatIsoTime(activeWarning.expires)}</div>
                <div className="text-hearth-muted">{activeWarning.sender}</div>
              </div>
            </div>

            {activeWarnings.length > 1 && (
              <div className="mt-3 flex items-center space-x-2">
                {activeWarnings.map((w, idx) => (
                  <FullViewButton
                    key={w.identifier}
                    id={`bmkg-warn-tab-${idx}`}
                    row={1}
                    col={idx}
                    label={`Peringatan #${idx + 1}`}
                    active={idx === expandedWarningIdx}
                    onSelect={() => setExpandedWarningIdx(idx)}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {/* Hero Current Weather + 4 Metric Cards */}
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="th-tile flex items-center justify-between p-6 lg:col-span-5">
            <div className="flex items-center space-x-5">
              <WeatherIcon code={current ? current.weather_code : 1} size={74} />
              <div>
                <div className="text-6xl font-extrabold leading-none tabular-nums text-hearth-text">
                  {current ? `${current.temperature_c}°C` : "--°"}
                </div>
                <div className="mt-2 text-lg font-bold text-hearth-focus">
                  {current ? current.weather : loading ? "Memuat cuaca..." : "Belum ada data"}
                </div>
                {current && (
                  <div className="text-xs text-hearth-muted">
                    {current.weather_en} · Slot {formatShortTime(current.local_datetime)}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:col-span-7 lg:grid-cols-4">
            <div className="th-tile flex flex-col justify-between p-4">
              <div className="text-xs font-bold uppercase tracking-wider text-hearth-muted">
                Kelembapan
              </div>
              <div className="mt-2 text-3xl font-extrabold tabular-nums text-hearth-text">
                {current ? `${current.humidity_pct}%` : "--"}
              </div>
              <div className="text-xs text-hearth-muted">Relatif udara</div>
            </div>

            <div className="th-tile flex flex-col justify-between p-4">
              <div className="text-xs font-bold uppercase tracking-wider text-hearth-muted">
                Angin
              </div>
              <div className="mt-2 text-3xl font-extrabold tabular-nums text-hearth-text">
                {current ? `${Math.round(current.wind_speed_kmh)}` : "--"}
                <span className="ml-1 text-sm font-semibold text-hearth-muted">km/j</span>
              </div>
              <div className="text-xs text-hearth-muted">
                Arah {current ? `${current.wind_direction} (${current.wind_direction_deg}°)` : "--"}
              </div>
            </div>

            <div className="th-tile flex flex-col justify-between p-4">
              <div className="text-xs font-bold uppercase tracking-wider text-hearth-muted">
                Tutupan Awan
              </div>
              <div className="mt-2 text-3xl font-extrabold tabular-nums text-hearth-text">
                {current ? `${current.cloud_cover_pct}%` : "--"}
              </div>
              <div className="text-xs text-hearth-muted">Cakupan langit</div>
            </div>

            <div className="th-tile flex flex-col justify-between p-4">
              <div className="text-xs font-bold uppercase tracking-wider text-hearth-muted">
                Jarak Pandang
              </div>
              <div className="mt-2 text-2xl font-extrabold tabular-nums text-hearth-text">
                {current?.visibility_text ||
                  (current?.visibility_m ? `${(current.visibility_m / 1000).toFixed(1)} km` : "--")}
              </div>
              <div className="text-xs text-hearth-muted">Visibilitas</div>
            </div>
          </div>
        </section>

        {/* Day Selector Tabs */}
        {days.length > 0 && (
          <div className="flex items-center space-x-3">
            {days.map((day, idx) => (
              <FullViewButton
                key={day.date}
                id={`bmkg-day-tab-${idx}`}
                row={2}
                col={idx}
                label={formatDayLabel(day.date, idx)}
                active={idx === safeDayIdx}
                onSelect={() => setSelectedDayIdx(idx)}
              />
            ))}
          </div>
        )}

        {/* Temperature & Humidity/Cloud Graphs */}
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="th-tile p-5">
            <TemperatureChart
              entries={dayEntries}
              highlightDatetime={current?.local_datetime}
            />
          </div>
          <div className="th-tile p-5">
            <HumidityChart
              entries={dayEntries}
              highlightDatetime={current?.local_datetime}
            />
          </div>
        </section>

        {/* 3-Hour Forecast Timeline */}
        {dayEntries.length > 0 && (
          <section className="space-y-2.5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-hearth-muted">
              Prakiraan Per 3 Jam ({selectedDay?.date})
            </h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
              {dayEntries.map((entry) => {
                const isNow = current?.local_datetime === entry.local_datetime;
                return (
                  <div
                    key={entry.local_datetime}
                    className={`th-tile flex flex-col items-center justify-between p-3 text-center ${
                      isNow ? "border-hearth-focus" : ""
                    }`}
                  >
                    <div
                      className={`text-xs font-bold tabular-nums ${
                        isNow ? "text-hearth-focus" : "text-hearth-muted"
                      }`}
                    >
                      {formatShortTime(entry.local_datetime)}
                    </div>
                    <div className="my-1.5">
                      <WeatherIcon code={entry.weather_code} size={32} />
                    </div>
                    <div className="text-lg font-extrabold tabular-nums text-hearth-text">
                      {entry.temperature_c}°C
                    </div>
                    <div className="mt-0.5 w-full truncate text-[11px] text-hearth-muted">
                      {entry.weather}
                    </div>
                    <div className="mt-1 text-[10px] font-semibold tabular-nums text-hearth-muted">
                      {entry.humidity_pct}% · {Math.round(entry.wind_speed_kmh)} km/j
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Official BMKG Attribution */}
        <div className="pb-2 text-center text-xs text-hearth-muted">
          Sumber data: BMKG (Badan Meteorologi, Klimatologi, dan Geofisika) via bmkg-api.dhanypedia.com
        </div>
      </div>
    </div>
  );
}
