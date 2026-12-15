import { sha256Hex } from "./sha256";

export type DeviceIdTier = "hardware-tizen" | "hardware-webos" | "fingerprint";

export interface DeviceIdentity {
  deviceId: string;
  tier: DeviceIdTier;
  deviceName: string;
}

const LS_KEY = "theanine:v1:device";
const IDB_NAME = "theanine-id";
const IDB_STORE = "kv";

function getGpuSignature(): string {
  try {
    const canvas = document.createElement("canvas");
    const gl =
      (canvas.getContext("webgl") as WebGLRenderingContext | null) ??
      (canvas.getContext("experimental-webgl") as WebGLRenderingContext | null);
    if (!gl) return "no-webgl";
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const vendor = ext ? String(gl.getParameter(ext.UNMASKED_VENDOR_WEBGL)) : "";
    const renderer = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : "";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return `${vendor}|${renderer}`;
  } catch {
    return "webgl-err";
  }
}

function tryTizenDuid(): string | null {
  try {
    const duid = window.webapis?.productinfo?.getDuid?.();
    return duid && duid.length > 3 ? duid : null;
  } catch {
    return null;
  }
}

function tryWebOsUdid(): Promise<string | null> {
  return new Promise((resolve) => {
    const req = window.webOS?.service?.request;
    if (!req) return resolve(null);
    const timer = window.setTimeout(() => resolve(null), 500);
    try {
      req("luna://com.webos.service.sm", {
        method: "deviceid/getIDs",
        parameters: { idType: ["LGUDID"] },
        onSuccess: (res) => {
          window.clearTimeout(timer);
          const list = res.idList as Array<{ idValue?: string }> | undefined;
          resolve(list?.[0]?.idValue ?? null);
        },
        onFailure: () => {
          window.clearTimeout(timer);
          resolve(null);
        },
      });
    } catch {
      window.clearTimeout(timer);
      resolve(null);
    }
  });
}

function computeHardwareFingerprint(): string {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const signals = [
    nav.userAgent,
    nav.platform,
    String(nav.hardwareConcurrency ?? ""),
    String(nav.deviceMemory ?? ""),
    `${screen.width}x${screen.height}x${screen.colorDepth}@${window.devicePixelRatio ?? 1}`,
    Intl.DateTimeFormat().resolvedOptions().timeZone ?? "",
    getGpuSignature(),
  ].join("||");

  return `thn_fp_${sha256Hex("theanine:v1:" + signals).slice(0, 16)}`;
}

function readIdb(): Promise<DeviceIdentity | null> {
  return new Promise((resolve) => {
    if (typeof indexedDB === "undefined") return resolve(null);
    try {
      const open = indexedDB.open(IDB_NAME, 1);
      open.onupgradeneeded = () => {
        if (!open.result.objectStoreNames.contains(IDB_STORE)) {
          open.result.createObjectStore(IDB_STORE);
        }
      };
      open.onsuccess = () => {
        const tx = open.result.transaction(IDB_STORE, "readonly");
        const req = tx.objectStore(IDB_STORE).get("device");
        req.onsuccess = () => resolve((req.result as DeviceIdentity) ?? null);
        req.onerror = () => resolve(null);
      };
      open.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function writeIdb(value: DeviceIdentity): void {
  if (typeof indexedDB === "undefined") return;
  try {
    const open = indexedDB.open(IDB_NAME, 1);
    open.onupgradeneeded = () => {
      if (!open.result.objectStoreNames.contains(IDB_STORE)) {
        open.result.createObjectStore(IDB_STORE);
      }
    };
    open.onsuccess = () => {
      const tx = open.result.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).put(value, "device");
    };
  } catch {
    // Safe ignore
  }
}

export function persistDeviceIdentity(id: DeviceIdentity): void {
  try {
    window.localStorage.setItem(LS_KEY, JSON.stringify(id));
  } catch {
    // Ignore storage errors
  }
  writeIdb(id);
}

/**
 * 3-Tier Deterministic deviceId Resolver (privacy-safe: raw hardware IDs are always SHA-256 hashed).
 */
export async function resolveDeviceIdentity(): Promise<DeviceIdentity> {
  const tizenDuid = tryTizenDuid();
  if (tizenDuid) {
    const res: DeviceIdentity = {
      deviceId: `thn_tz_${sha256Hex("tizen:" + tizenDuid).slice(0, 16)}`,
      tier: "hardware-tizen",
      deviceName: "Samsung TV",
    };
    persistDeviceIdentity(res);
    return res;
  }

  const webOsUdid = await tryWebOsUdid();
  if (webOsUdid) {
    const res: DeviceIdentity = {
      deviceId: `thn_wo_${sha256Hex("webos:" + webOsUdid).slice(0, 16)}`,
      tier: "hardware-webos",
      deviceName: "LG webOS TV",
    };
    persistDeviceIdentity(res);
    return res;
  }

  try {
    const raw = window.localStorage.getItem(LS_KEY);
    if (raw) return JSON.parse(raw) as DeviceIdentity;
  } catch {
    // Fall through
  }

  const fromIdb = await readIdb();
  if (fromIdb?.deviceId) {
    persistDeviceIdentity(fromIdb);
    return fromIdb;
  }

  const computed: DeviceIdentity = {
    deviceId: computeHardwareFingerprint(),
    tier: "fingerprint",
    deviceName: "Living Room TV",
  };
  persistDeviceIdentity(computed);
  return computed;
}
