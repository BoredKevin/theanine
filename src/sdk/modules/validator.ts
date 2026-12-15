import type { ModuleManifest, ModulePermission, WidgetSize } from "./types";

const ID_REGEX = /^[a-z0-9][a-z0-9.-]{2,48}[a-z0-9]$/;
const ALLOWED_PERMS = new Set<ModulePermission>(["deviceId", "storage", "network"]);
const ALLOWED_SIZES = new Set<WidgetSize>([
  "compact",
  "compact-wide",
  "compact-full",
  "standard",
  "wide",
  "full",
  "tall",
  "hero",
]);

export function validateManifest(manifest: ModuleManifest): boolean {
  if (!manifest || typeof manifest !== "object") return false;
  if (!ID_REGEX.test(manifest.id)) return false;
  if (!manifest.name || manifest.name.length > 40) return false;
  if (!manifest.version || manifest.version.length > 20) return false;
  if (!Array.isArray(manifest.permissions)) return false;
  if (!manifest.permissions.every((p) => ALLOWED_PERMS.has(p))) return false;
  if (!Array.isArray(manifest.supportedSizes) || manifest.supportedSizes.length === 0) {
    return false;
  }
  if (!manifest.supportedSizes.every((s) => ALLOWED_SIZES.has(s))) return false;
  if (!ALLOWED_SIZES.has(manifest.defaultSize)) return false;
  return true;
}
