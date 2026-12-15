import type { ComponentType } from "preact";
import type { DeviceIdentity } from "../identity/device-id";
import type { ScopedStorage } from "../storage/scoped-storage";

export type ModulePermission = "deviceId" | "storage" | "network";

export interface ModuleManifest {
  id: string; // lowercase reverse-dns, e.g. "bkev.mediabox"
  name: string;
  version: string;
  description: string;
  permissions: ModulePermission[];
}

export interface ModuleTileProps {
  slotId: string;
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
  HomeTile: ComponentType<ModuleTileProps>;
  FullView?: ComponentType<ModuleFullViewProps>;
}

/**
 * Lazy entry in the module catalog.
 * `loader` is ONLY called when the user installs & places this module on their TV,
 * so uninstalled modules cost 0 KB of RAM and 0 ms of JS parse time.
 */
export interface LazyModuleEntry {
  manifest: ModuleManifest;
  loader: () => Promise<LoadedTheanineModule>;
}
