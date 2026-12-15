import type { ModuleManifest, ModulePermission } from "./types";

const ID_REGEX = /^[a-z0-9][a-z0-9.-]{2,48}[a-z0-9]$/;
const ALLOWED_PERMS = new Set<ModulePermission>(["deviceId", "storage", "network"]);

export function validateManifest(manifest: ModuleManifest): boolean {
  if (!manifest || typeof manifest !== "object") return false;
  if (!ID_REGEX.test(manifest.id)) return false;
  if (!manifest.name || manifest.name.length > 40) return false;
  if (!manifest.version || manifest.version.length > 20) return false;
  if (!Array.isArray(manifest.permissions)) return false;
  return manifest.permissions.every((p) => ALLOWED_PERMS.has(p));
}
