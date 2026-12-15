export interface BmkgLocationConfig {
  adm4Code: string;
  village: string;
  subdistrict: string;
  district: string;
  province: string;
  apiBaseUrl?: string;
}

export interface ForecastEntry {
  local_datetime: string;
  utc_datetime: string;
  temperature_c: number;
  humidity_pct: number;
  weather: string;
  weather_en: string;
  weather_code: number;
  wind_speed_kmh: number;
  wind_direction: string;
  wind_direction_deg: number;
  cloud_cover_pct: number;
  visibility_m: number | null;
  visibility_text: string | null;
  icon_url: string;
}

export interface ForecastDay {
  date: string;
  entries: ForecastEntry[];
}

export interface BmkgLocationMeta {
  code: string;
  province: string;
  district: string;
  subdistrict: string;
  village: string;
  lat: number;
  lon: number;
  timezone: string;
}

export interface WeatherForecastData {
  location: BmkgLocationMeta;
  forecast: ForecastDay[];
}

export type WarningSeverity = "Extreme" | "Severe" | "Moderate" | "Minor" | "Unknown";

export interface WarningArea {
  name: string;
}

export interface WeatherWarning {
  identifier: string;
  event: string;
  severity: WarningSeverity;
  urgency: string;
  certainty: string;
  effective: string;
  expires: string;
  headline: string;
  description: string;
  sender: string;
  infographic_url?: string | null;
  areas?: WarningArea[];
  is_expired: boolean;
}

export interface LocationCheckResult {
  location: string;
  has_warnings: boolean;
  warnings: WeatherWarning[];
}

export interface WilayahNode {
  code: string;
  name: string;
  level?: string;
  fullPath?: string;
  province?: string;
  district?: string;
  subdistrict?: string;
  village?: string;
}

export interface BmkgPollerState {
  location: BmkgLocationConfig | null;
  weather: WeatherForecastData | null;
  warnings: WeatherWarning[];
  loading: boolean;
  error: string | null;
  lastPollAt: number | null;
  lastWeatherAt: number | null;
  lastNowcastAt: number | null;
  lastPollKind: "weather" | "nowcast" | null;
}

export const DEFAULT_BMKG_API_BASE = "https://bmkg-api.dhanypedia.com";

export const POPULAR_LOCATIONS: BmkgLocationConfig[] = [
  {
    adm4Code: "35.78.04.1001",
    village: "Wonokromo",
    subdistrict: "Wonokromo",
    district: "Kota Surabaya",
    province: "Jawa Timur",
  },
  {
    adm4Code: "31.71.01.1001",
    village: "Gambir",
    subdistrict: "Gambir",
    district: "Kota Adm. Jakarta Pusat",
    province: "DKI Jakarta",
  },
  {
    adm4Code: "32.73.09.1001",
    village: "Braga",
    subdistrict: "Sumur Bandung",
    district: "Kota Bandung",
    province: "Jawa Barat",
  },
  {
    adm4Code: "34.71.13.1001",
    village: "Sosromenduran",
    subdistrict: "Gedongtengen",
    district: "Kota Yogyakarta",
    province: "DI Yogyakarta",
  },
  {
    adm4Code: "33.74.01.1001",
    village: "Miroto",
    subdistrict: "Semarang Tengah",
    district: "Kota Semarang",
    province: "Jawa Tengah",
  },
  {
    adm4Code: "51.71.03.1001",
    village: "Dauh Puri",
    subdistrict: "Denpasar Barat",
    district: "Kota Denpasar",
    province: "Bali",
  },
];
