import type { ComponentType } from "preact";
import type { DeviceIdentity } from "../identity/device-id";
import type { ScopedStorage } from "../storage/scoped-storage";

export type ModulePermission = "deviceId" | "storage" | "network";

export interface ModuleManifest {
  id: string;
  name: string;
  version: string;
  description: string;
  permissions: ModulePermission[];
  hasHomeOverlay?: boolean;
}

export interface ModuleTileProps {
  slotId: string;
  focused: boolean;
  editMode: boolean;
  device: DeviceIdentity;
  storage: ScopedStorage;
  openFullView: () => void;
}

export interface ModuleOverlayProps {
  device: DeviceIdentity;
  storage: ScopedStorage;
}

export interface ModuleFullViewProps {
  device: DeviceIdentity;
  storage: ScopedStorage;
  goHome: () => void;
}

export interface LoadedTheanineModule {
  HomeTile: ComponentType<ModuleTileProps>;
  /** Optional middle-screen ambient widget (e.g. MediaBox live lyrics or canvas visualizer). */
  HomeOverlay?: ComponentType<ModuleOverlayProps>;
  FullView?: ComponentType<ModuleFullViewProps>;
}

export interface LazyModuleEntry {
  manifest: ModuleManifest;
  loader: () => Promise<LoadedTheanineModule>;
}
