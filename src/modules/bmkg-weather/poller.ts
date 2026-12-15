import { useEffect, useState } from "preact/hooks";
import type { ScopedStorage } from "@/sdk/storage/scoped-storage";
import { fetchNowcastForLocation, fetchWeatherForecast } from "./api";
import type {
  BmkgLocationConfig,
  BmkgPollerState,
  ForecastEntry,
  WeatherForecastData,
  WeatherWarning,
} from "./types";

const STORAGE_LOC_KEY = "location";
const STORAGE_WEATHER_KEY = "cache_weather";
const STORAGE_NOWCAST_KEY = "cache_nowcast";

/** Strict 1 request per minute polling interval. */
export const POLL_INTERVAL_MS = 60 * 1000;
/** BMKG caches weather for 15 minutes; refresh weather every 10 minutes on the 1-req/min cadence. */
const WEATHER_REFRESH_MS = 10 * 60 * 1000;

interface CachedWeather {
  adm4Code: string;
  fetchedAt: number;
  data: WeatherForecastData;
}

interface CachedNowcast {
  adm4Code: string;
  fetchedAt: number;
  warnings: WeatherWarning[];
}

type Listener = (state: BmkgPollerState) => void;

class BmkgSharedPoller {
  private storage: ScopedStorage | null = null;
  private listeners = new Set<Listener>();
  private timer: number | null = null;
  private inFlight = false;
  private visibilityBound = false;

  private state: BmkgPollerState = {
    location: null,
    weather: null,
    warnings: [],
    loading: false,
    error: null,
    lastPollAt: null,
    lastWeatherAt: null,
    lastNowcastAt: null,
    lastPollKind: null,
  };

  private hydrateFromStorage(storage: ScopedStorage): void {
    this.storage = storage;
    const loc = storage.get<BmkgLocationConfig | null>(STORAGE_LOC_KEY, null);
    if (!loc) {
      this.state = {
        ...this.state,
        location: null,
        weather: null,
        warnings: [],
        error: null,
      };
      return;
    }

    const cachedW = storage.get<CachedWeather | null>(STORAGE_WEATHER_KEY, null);
    const cachedN = storage.get<CachedNowcast | null>(STORAGE_NOWCAST_KEY, null);
    const weatherValid = cachedW && cachedW.adm4Code === loc.adm4Code ? cachedW : null;
    const nowcastValid = cachedN && cachedN.adm4Code === loc.adm4Code ? cachedN : null;

    this.state = {
      ...this.state,
      location: loc,
      weather: weatherValid ? weatherValid.data : this.state.weather,
      warnings: nowcastValid
        ? filterWarningsForLocation(nowcastValid.warnings, loc)
        : this.state.warnings,
      lastWeatherAt: weatherValid ? weatherValid.fetchedAt : this.state.lastWeatherAt,
      lastNowcastAt: nowcastValid ? nowcastValid.fetchedAt : this.state.lastNowcastAt,
    };
  }

  getState(): BmkgPollerState {
    return this.state;
  }

  private emit(): void {
    const snap = { ...this.state };
    for (const fn of this.listeners) fn(snap);
  }

  subscribe(storage: ScopedStorage, listener: Listener): () => void {
    if (!this.storage) {
      this.hydrateFromStorage(storage);
    } else {
      this.storage = storage;
    }
    this.listeners.add(listener);
    listener({ ...this.state });

    if (this.listeners.size === 1) {
      this.startLoop();
    }

    return () => {
      this.listeners.delete(listener);
      if (this.listeners.size === 0) {
        this.stopLoop();
      }
    };
  }

  saveLocation(storage: ScopedStorage, next: BmkgLocationConfig): void {
    this.storage = storage;
    storage.set(STORAGE_LOC_KEY, next);
    storage.remove(STORAGE_WEATHER_KEY);
    storage.remove(STORAGE_NOWCAST_KEY);

    this.state = {
      location: next,
      weather: null,
      warnings: [],
      loading: true,
      error: null,
      lastPollAt: null,
      lastWeatherAt: null,
      lastNowcastAt: null,
      lastPollKind: null,
    };
    this.emit();

    // Immediately execute 1 weather request for the new location; next 60s tick checks nowcast.
    void this.runSinglePoll("weather");
    this.restartTimer();
  }

  async manualRefresh(): Promise<void> {
    if (!this.state.location || this.inFlight) return;
    const nextKind: "weather" | "nowcast" =
      !this.state.weather || this.state.lastPollKind === "nowcast" ? "weather" : "nowcast";
    await this.runSinglePoll(nextKind);
    this.restartTimer();
  }

  private startLoop(): void {
    if (!this.visibilityBound && typeof document !== "undefined") {
      this.visibilityBound = true;
      document.addEventListener("visibilitychange", this.handleVisibility);
    }

    if (this.state.location && !this.isHidden()) {
      const now = Date.now();
      const dueForImmediate =
        !this.state.lastPollAt || now - this.state.lastPollAt >= POLL_INTERVAL_MS;
      if (dueForImmediate) {
        void this.pollNext();
      }
    }
    this.restartTimer();
  }

  private stopLoop(): void {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.visibilityBound && typeof document !== "undefined") {
      this.visibilityBound = false;
      document.removeEventListener("visibilitychange", this.handleVisibility);
    }
  }

  private restartTimer(): void {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.listeners.size === 0) return;
    this.timer = window.setInterval(() => {
      if (!this.isHidden()) {
        void this.pollNext();
      }
    }, POLL_INTERVAL_MS);
  }

  private handleVisibility = (): void => {
    if (this.isHidden() || !this.state.location) return;
    const now = Date.now();
    if (!this.state.lastPollAt || now - this.state.lastPollAt >= POLL_INTERVAL_MS) {
      void this.pollNext();
    }
  };

  private isHidden(): boolean {
    return typeof document !== "undefined" && document.hidden;
  }

  /**
   * Executes strictly 1 HTTP request per 60-second tick:
   * - Fetches 3-day weather forecast when missing or older than 10 minutes
   * - Otherwise checks BMKG Peringatan Dini (Nowcast) by kecamatan & filters strictly to the same province
   */
  private async pollNext(): Promise<void> {
    if (!this.state.location || this.inFlight) return;
    const now = Date.now();
    const needsWeather =
      !this.state.weather ||
      !this.state.lastWeatherAt ||
      now - this.state.lastWeatherAt >= WEATHER_REFRESH_MS;

    await this.runSinglePoll(needsWeather ? "weather" : "nowcast");
  }

  private async runSinglePoll(kind: "weather" | "nowcast"): Promise<void> {
    const loc = this.state.location;
    if (!loc || this.inFlight) return;

    this.inFlight = true;
    this.state = { ...this.state, loading: true };
    this.emit();

    const now = Date.now();
    try {
      if (kind === "weather") {
        const data = await fetchWeatherForecast(loc.adm4Code, loc.apiBaseUrl);
        // Sync canonical province / kabupaten / kecamatan / kelurahan from BMKG weather response
        const enrichedLoc: BmkgLocationConfig = {
          adm4Code: data.location.code || loc.adm4Code,
          village: data.location.village || loc.village,
          subdistrict: data.location.subdistrict || loc.subdistrict,
          district: data.location.district || loc.district,
          province: data.location.province || loc.province,
          apiBaseUrl: loc.apiBaseUrl,
        };
        this.storage?.set(STORAGE_LOC_KEY, enrichedLoc);

        this.state = {
          ...this.state,
          location: enrichedLoc,
          weather: data,
          warnings: filterWarningsForLocation(this.state.warnings, enrichedLoc),
          loading: false,
          error: null,
          lastPollAt: now,
          lastWeatherAt: now,
          lastPollKind: "weather",
        };
        this.storage?.set<CachedWeather>(STORAGE_WEATHER_KEY, {
          adm4Code: enrichedLoc.adm4Code,
          fetchedAt: now,
          data,
        });
      } else {
        // Always query /v1/nowcast/check using kecamatan (subdistrict, second-lowest area after kabupaten)
        const kecamatan = loc.subdistrict || loc.district;
        const result = await fetchNowcastForLocation(kecamatan, loc.apiBaseUrl);
        const activeWarnings = filterWarningsForLocation(result.warnings || [], loc);
        this.state = {
          ...this.state,
          warnings: activeWarnings,
          loading: false,
          error: null,
          lastPollAt: now,
          lastNowcastAt: now,
          lastPollKind: "nowcast",
        };
        this.storage?.set<CachedNowcast>(STORAGE_NOWCAST_KEY, {
          adm4Code: loc.adm4Code,
          fetchedAt: now,
          warnings: activeWarnings,
        });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal memuat data BMKG";
      this.state = {
        ...this.state,
        loading: false,
        error: msg,
        lastPollAt: now,
        lastPollKind: kind,
      };
    } finally {
      this.inFlight = false;
      this.emit();
    }
  }
}

export const bmkgPoller = new BmkgSharedPoller();

export function useBmkgData(storage: ScopedStorage): BmkgPollerState {
  const [state, setState] = useState<BmkgPollerState>(() => bmkgPoller.getState());

  useEffect(() => {
    return bmkgPoller.subscribe(storage, setState);
  }, [storage]);

  return state;
}

/**
 * Returns the forecast entry closest to the current local wall clock time.
 * Avoids Array.prototype.flatMap for Chromium 68 compatibility.
 */
export function getCurrentForecastEntry(
  weather: WeatherForecastData | null
): ForecastEntry | null {
  if (!weather || !weather.forecast || weather.forecast.length === 0) return null;
  const all: ForecastEntry[] = [];
  for (let i = 0; i < weather.forecast.length; i++) {
    const entries = weather.forecast[i].entries || [];
    for (let j = 0; j < entries.length; j++) {
      all.push(entries[j]);
    }
  }
  if (all.length === 0) return null;

  const now = Date.now();
  let best = all[0];
  let bestDiff = Infinity;
  for (let i = 0; i < all.length; i++) {
    const ts = parseLocalDateTime(all[i].local_datetime);
    const diff = Math.abs(ts - now);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = all[i];
    }
  }
  return best;
}

export function parseLocalDateTime(dt: string): number {
  const parsed = Date.parse(dt.replace(" ", "T"));
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function formatShortTime(dt: string): string {
  const parts = dt.split(/[T ]/);
  if (parts.length < 2) return dt;
  return parts[1].slice(0, 5);
}

export function formatIsoTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function formatDayLabel(dateStr: string, idx: number): string {
  if (idx === 0) return "Hari Ini";
  if (idx === 1) return "Besok";
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short" });
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeProvinceCandidates(province: string): string[] {
  const raw = province.trim().toLowerCase();
  if (!raw) return [];
  const list = [raw];
  const stripped = raw
    .replace(/^(provinsi|prov\.|dki|di|daerah istimewa|daerah khusus ibukota|kepulauan|kep\.)\s+/i, "")
    .trim();
  if (stripped && stripped !== raw) list.push(stripped);
  return list;
}

/**
 * Strictly requires:
 * 1. Warning is not expired
 * 2. Warning belongs to the SAME province as `loc.province` (checked in headline/description)
 * 3. Warning explicitly mentions `loc.subdistrict` (kecamatan) as a whole word in areas or description
 */
function filterWarningsForLocation(
  warnings: WeatherWarning[],
  loc: BmkgLocationConfig
): WeatherWarning[] {
  const kecamatan = (loc.subdistrict || "")
    .replace(/^(Kec\.|Kecamatan)\s+/i, "")
    .trim();
  const provinceCandidates = normalizeProvinceCandidates(loc.province || "");
  const kecRe = kecamatan
    ? new RegExp(`(^|[^a-zA-Z0-9])${escapeRegex(kecamatan)}([^a-zA-Z0-9]|$)`, "i")
    : null;

  return warnings.filter((w) => {
    if (w.is_expired) return false;

    const fullText = `${w.headline || ""} ${w.description || ""}`.toLowerCase();

    // 1. Must explicitly match the user's province
    if (provinceCandidates.length > 0) {
      let sameProvince = false;
      for (let i = 0; i < provinceCandidates.length; i++) {
        if (fullText.includes(provinceCandidates[i])) {
          sameProvince = true;
          break;
        }
      }
      if (!sameProvince) return false;
    }

    // 2. Must match the exact kecamatan (whole-word boundary, no substring false positives)
    if (kecRe) {
      const areasText = (w.areas || []).map((a) => a.name).join(" ");
      if (!kecRe.test(areasText) && !kecRe.test(w.description || "")) {
        return false;
      }
    }

    return true;
  });
}
