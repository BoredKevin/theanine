import type { ComponentType } from "preact";
import type { DeviceIdentity } from "../identity/device-id";
import type { ScopedStorage } from "../storage/scoped-storage";

export type ModulePermission = "deviceId" | "storage" | "network";

/**
 * Standardized widget footprints on Theanine's 3-column × 6-row full-screen snap grid:
 * - compact:      1×1 (slim compact tile, e.g. room code, mini clock, mini alert)
 * - compact-wide: 2×1 (slim 2-col bar, e.g. mini now playing or lyrics strip)
 * - compact-full: 3×1 (slim full-width banner)
 * - standard:     1×2 (standard card height, e.g. weather card, now playing)
 * - wide:         2×2 (wide card, e.g. scrolling calendar next to weather)
 * - full:         3×2 (full-width card)
 * - tall:         1×3 (tall sidebar card)
 * - hero:         2×3 (large showcase, e.g. scrolling lyrics or hero clock)
 */
export type WidgetSize =
  | "compact"
  | "compact-wide"
  | "compact-full"
  | "standard"
  | "wide"
  | "full"
  | "tall"
  | "hero";

export interface ModuleManifest {
  id: string;
  name: string;
  version: string;
  description: string;
  permissions: ModulePermission[];
  /** Grid footprints this module supports cleanly. */
  supportedSizes: WidgetSize[];
  defaultSize: WidgetSize;
  /** If true, renders borderless when unfocused (e.g. ambient Clock). */
  frameless?: boolean;
}

export interface ModuleWidgetProps {
  instanceId: string;
  size: WidgetSize;
  col: number;
  row: number;
  focused: boolean;
  editMode: boolean;
  device: DeviceIdentity;
  storage: ScopedStorage;
  openFullView: () => void;
}

export interface ModuleFullViewProps {
  device: DeviceIdentity;
  storage: ScopedStorage;
  goHome: () => void;
}

export interface LoadedTheanineModule {
  /** Unified responsive widget component adapting to `size` and grid position. */
  Widget: ComponentType<ModuleWidgetProps>;
  /** Optional full-screen view opened when pressing OK on the widget. */
  FullView?: ComponentType<ModuleFullViewProps>;
}

export interface LazyModuleEntry {
  manifest: ModuleManifest;
  loader: () => Promise<LoadedTheanineModule>;
}
