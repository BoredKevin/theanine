import type { TvPlatform } from "./types";

declare global {
  interface Window {
    tizen?: {
      tvinputdevice?: { registerKeyBatch?: (keys: string[]) => void };
    };
    webapis?: {
      productinfo?: { getDuid?: () => string };
    };
    webOS?: {
      service?: {
        request?: (
          uri: string,
          params: {
            method: string;
            parameters?: Record<string, unknown>;
            onSuccess?: (res: Record<string, unknown>) => void;
            onFailure?: (err: unknown) => void;
          }
        ) => void;
      };
    };
  }
}

export function detectTvPlatform(): TvPlatform {
  if (typeof navigator === "undefined") return "desktop";
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes("web0s") || ua.includes("webos") || typeof window.webOS !== "undefined") {
    return "webos";
  }
  if (ua.includes("tizen") || typeof window.tizen !== "undefined") return "tizen";
  if (ua.includes("aft") || ua.includes("silk")) return "fire-tv";
  if (ua.includes("android tv") || ua.includes("googletv") || ua.includes("bravia")) {
    return "android-tv";
  }
  return "desktop";
}

export function registerTizenKeys(platform: TvPlatform): void {
  if (platform !== "tizen" || typeof window === "undefined") return;
  try {
    window.tizen?.tvinputdevice?.registerKeyBatch?.([
      "ColorF0Red",
      "ColorF1Green",
      "ColorF2Yellow",
      "ColorF3Blue",
      "Info",
      "MediaPlayPause",
    ]);
  } catch {
    // Safe no-op on restricted webviews
  }
}
