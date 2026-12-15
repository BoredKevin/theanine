/**
 * Central Lazy Module Catalog.
 * Register modules here using dynamic `import()` so uninstalled modules
 * cost 0 KB of RAM and 0 ms of parse time on any TV.
 *
 * Example:
 *   registerLazyModule({
 *     manifest: {
 *       id: "bkev.mediabox",
 *       name: "MediaBox",
 *       version: "1.0.0",
 *       description: "Now Playing, synced lyrics & Watchparty.",
 *       permissions: ["deviceId", "storage", "network"],
 *     },
 *     loader: () => import("./mediabox"),
 *   });
 */
export function initModuleCatalog(): void {
  // Starts empty in the bare-essentials scaffold so all 3 bottom slots
  // showcase the clean "Install / Add Module" flow.
}
