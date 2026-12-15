import {
  DEFAULT_BMKG_API_BASE,
  type LocationCheckResult,
  type WeatherForecastData,
  type WilayahNode,
} from "./types";

const REQUEST_TIMEOUT_MS = 12000;

function normalizeBaseUrl(base?: string): string {
  const cleaned = (base || DEFAULT_BMKG_API_BASE).trim().replace(/\/+$/, "");
  return cleaned || DEFAULT_BMKG_API_BASE;
}

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  const onExternalAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      window.clearTimeout(timeout);
      throw new Error("Aborted");
    }
    signal.addEventListener("abort", onExternalAbort, { once: true });
  }

  try {
    const res = await fetch(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    if (!res.ok) {
      let detail = `HTTP ${res.status}`;
      try {
        const errBody = (await res.json()) as { message?: string; error?: string };
        if (errBody && typeof errBody.message === "string") detail = errBody.message;
      } catch {
        // Ignore parse failure
      }
      throw new Error(detail);
    }
    return (await res.json()) as T;
  } finally {
    window.clearTimeout(timeout);
    if (signal) signal.removeEventListener("abort", onExternalAbort);
  }
}

export async function fetchWeatherForecast(
  adm4Code: string,
  baseUrl?: string,
  signal?: AbortSignal
): Promise<WeatherForecastData> {
  const base = normalizeBaseUrl(baseUrl);
  const url = `${base}/v1/weather/${encodeURIComponent(adm4Code)}`;
  const envelope = await fetchJson<{ data: WeatherForecastData }>(url, signal);
  return envelope.data;
}

export async function fetchNowcastForLocation(
  subdistrictOrDistrict: string,
  baseUrl?: string,
  signal?: AbortSignal
): Promise<LocationCheckResult> {
  const base = normalizeBaseUrl(baseUrl);
  const cleanName = subdistrictOrDistrict
    .replace(/^(Kec\.|Kecamatan|Kab\.|Kabupaten|Kota\s+Adm\.|Kota)\s+/i, "")
    .trim();
  const url = `${base}/v1/nowcast/check?location=${encodeURIComponent(cleanName)}&lang=id`;
  const envelope = await fetchJson<{ data: LocationCheckResult }>(url, signal);
  return envelope.data;
}

function parseWilayahList(raw: unknown): WilayahNode[] {
  const payload =
    raw && typeof raw === "object" && "data" in raw
      ? (raw as { data: unknown }).data
      : raw;
  const list = Array.isArray(payload)
    ? payload
    : payload && typeof payload === "object" && "results" in payload && Array.isArray((payload as { results: unknown }).results)
      ? (payload as { results: unknown[] }).results
      : [];

  const out: WilayahNode[] = [];
  for (let i = 0; i < list.length; i++) {
    const item = list[i] as Record<string, unknown>;
    if (!item || typeof item !== "object") continue;
    const code = String(item.code ?? item.kode ?? item.id ?? "").trim();
    const name = String(item.name ?? item.nama ?? item.village ?? item.label ?? "").trim();
    if (!code || !name) continue;
    out.push({
      code,
      name,
      level: typeof item.level === "string" ? item.level : undefined,
      fullPath:
        typeof item.full_path === "string"
          ? item.full_path
          : typeof item.full_name === "string"
            ? item.full_name
            : typeof item.path === "string"
              ? item.path
              : undefined,
      province: typeof item.province === "string" ? item.province : undefined,
      district: typeof item.district === "string" ? item.district : undefined,
      subdistrict: typeof item.subdistrict === "string" ? item.subdistrict : undefined,
      village: typeof item.village === "string" ? item.village : undefined,
    });
  }
  return out;
}

export async function fetchProvinces(baseUrl?: string): Promise<WilayahNode[]> {
  const base = normalizeBaseUrl(baseUrl);
  const raw = await fetchJson<unknown>(`${base}/v1/wilayah/provinces`);
  return parseWilayahList(raw);
}

export async function fetchDistricts(provinceCode: string, baseUrl?: string): Promise<WilayahNode[]> {
  const base = normalizeBaseUrl(baseUrl);
  const raw = await fetchJson<unknown>(
    `${base}/v1/wilayah/districts?province=${encodeURIComponent(provinceCode)}`
  );
  return parseWilayahList(raw);
}

export async function fetchSubdistricts(districtCode: string, baseUrl?: string): Promise<WilayahNode[]> {
  const base = normalizeBaseUrl(baseUrl);
  const raw = await fetchJson<unknown>(
    `${base}/v1/wilayah/subdistricts?district=${encodeURIComponent(districtCode)}`
  );
  return parseWilayahList(raw);
}

export async function fetchVillages(subdistrictCode: string, baseUrl?: string): Promise<WilayahNode[]> {
  const base = normalizeBaseUrl(baseUrl);
  const raw = await fetchJson<unknown>(
    `${base}/v1/wilayah/villages?subdistrict=${encodeURIComponent(subdistrictCode)}`
  );
  return parseWilayahList(raw);
}

export async function searchWilayah(query: string, baseUrl?: string): Promise<WilayahNode[]> {
  const base = normalizeBaseUrl(baseUrl);
  const raw = await fetchJson<unknown>(
    `${base}/v1/wilayah/search?q=${encodeURIComponent(query.trim())}&limit=30`
  );
  return parseWilayahList(raw);
}
