import { registerLazyModule } from "@/sdk/modules/registry";

/**
 * Central Lazy Module Catalog.
 * Register modules here using dynamic `import()` ONLY so uninstalled modules
 * cost 0 KB of RAM and 0 ms of parse time on any TV.
 */
export function initModuleCatalog(): void {
  registerLazyModule({
    manifest: {
      id: "id.bmkg.weather",
      name: "BMKG Weather",
      version: "1.0.0",
      description: "Prakiraan cuaca 3 hari & peringatan dini cuaca BMKG",
      permissions: ["network", "storage"],
      hasHomeOverlay: true,
    },
    loader: () => import("./bmkg-weather/index"),
  });
}
