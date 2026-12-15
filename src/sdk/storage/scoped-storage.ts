const MAX_MODULE_BYTES = 256 * 1024; // 256 KB cap per module
const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

export interface ScopedStorage {
  get<T>(key: string, fallback: T): T;
  set<T>(key: string, value: T): boolean;
  remove(key: string): void;
  clearAll(): void;
}

/**
 * Gives each module an isolated, quota-enforced localStorage namespace
 * (`theanine:mod:<moduleId>:<key>`) so modules cannot overwrite core presets
 * or another module's data through the SDK.
 */
export function createScopedStorage(moduleId: string): ScopedStorage {
  const prefix = `theanine:mod:${moduleId}:`;

  const safeKey = (key: string): string => {
    if (!key || FORBIDDEN_KEYS.has(key) || key.includes("..")) {
      throw new Error(`Invalid storage key: ${key}`);
    }
    return prefix + key;
  };

  return {
    get<T>(key: string, fallback: T): T {
      try {
        const raw = window.localStorage.getItem(safeKey(key));
        return raw ? (JSON.parse(raw) as T) : fallback;
      } catch {
        return fallback;
      }
    },

    set<T>(key: string, value: T): boolean {
      try {
        const encoded = JSON.stringify(value);
        if (encoded.length > MAX_MODULE_BYTES) return false;
        window.localStorage.setItem(safeKey(key), encoded);
        return true;
      } catch {
        return false;
      }
    },

    remove(key: string): void {
      try {
        window.localStorage.removeItem(safeKey(key));
      } catch {
        // Ignore
      }
    },

    clearAll(): void {
      try {
        const toRemove: string[] = [];
        for (let i = 0; i < window.localStorage.length; i++) {
          const k = window.localStorage.key(i);
          if (k && k.startsWith(prefix)) toRemove.push(k);
        }
        for (const k of toRemove) window.localStorage.removeItem(k);
      } catch {
        // Ignore
      }
    },
  };
}
