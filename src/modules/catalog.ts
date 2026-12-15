import { registerLazyModule } from "@/sdk/modules/registry";

/**
 * Central Lazy Module Catalog.
 * Register modules here using dynamic `import()` ONLY so uninstalled modules
 * cost 0 KB of RAM and 0 ms of parse time on any TV.
 */
export function initModuleCatalog(): void {
  registerLazyModule({
    manifest: {
      id: "core.clock",
      name: "Clock",
      version: "1.1.0",
      description: "Digital ambient clock with 12h/24h format & date",
      permissions: ["storage"],
      supportedSizes: ["compact", "compact-wide", "standard", "tall", "hero"],
      defaultSize: "compact",
      frameless: true,
    },
    loader: () => import("./clock/index"),
  });

  registerLazyModule({
    manifest: {
      id: "id.bmkg.weather",
      name: "BMKG Weather",
      version: "1.2.0",
      description: "Prakiraan cuaca 3 hari, grafik suhu & peringatan dini BMKG",
      permissions: ["network", "storage"],
      supportedSizes: [
        "compact",
        "compact-wide",
        "compact-full",
        "standard",
        "wide",
        "full",
        "tall",
        "hero",
      ],
      defaultSize: "standard",
    },
    loader: () => import("./bmkg-weather/index"),
  });
}
