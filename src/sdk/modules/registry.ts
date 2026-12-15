import type { LazyModuleEntry, LoadedTheanineModule } from "./types";
import { validateManifest } from "./validator";

const INSTALLED_KEY = "theanine:v1:installedModules";
const catalog = new Map<string, LazyModuleEntry>();
const loadedCache = new Map<string, LoadedTheanineModule>();

export function registerLazyModule(entry: LazyModuleEntry): void {
  if (!validateManifest(entry.manifest)) {
    throw new Error(`Invalid module manifest: ${entry?.manifest?.id ?? "unknown"}`);
  }
  catalog.set(entry.manifest.id, entry);
}

export function listCatalogModules(): LazyModuleEntry[] {
  return Array.from(catalog.values());
}

export function getCatalogEntry(id: string | null | undefined): LazyModuleEntry | undefined {
  if (!id) return undefined;
  return catalog.get(id);
}

export function getInstalledModuleIds(): string[] {
  try {
    const raw = window.localStorage.getItem(INSTALLED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function setModuleInstalled(id: string, installed: boolean): string[] {
  const set = new Set(getInstalledModuleIds());
  if (installed) set.add(id);
  else {
    set.delete(id);
    loadedCache.delete(id);
  }
  const next = Array.from(set);
  try {
    window.localStorage.setItem(INSTALLED_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

export async function loadModule(id: string): Promise<LoadedTheanineModule | null> {
  if (loadedCache.has(id)) return loadedCache.get(id)!;
  const entry = catalog.get(id);
  if (!entry) return null;
  const mod = await entry.loader();
  loadedCache.set(id, mod);
  return mod;
}
