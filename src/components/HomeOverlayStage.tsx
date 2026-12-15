import { useEffect, useMemo, useState } from "preact/hooks";
import type { DeviceIdentity } from "@/sdk/identity/device-id";
import { ModuleErrorBoundary } from "@/sdk/modules/error-boundary";
import { getCatalogEntry, loadModule } from "@/sdk/modules/registry";
import type { LoadedTheanineModule } from "@/sdk/modules/types";
import { createScopedStorage } from "@/sdk/storage/scoped-storage";

/**
 * Renders the single active Home Overlay module (e.g. MediaBox synced lyrics
 * or lightweight ambient canvas) in the open middle area of the home screen.
 */
export function HomeOverlayStage({
  moduleId,
  device,
}: {
  moduleId: string | null;
  device: DeviceIdentity;
}) {
  const entry = getCatalogEntry(moduleId);
  const [loaded, setLoaded] = useState<LoadedTheanineModule | null>(null);

  useEffect(() => {
    let active = true;
    if (!moduleId) {
      setLoaded(null);
      return;
    }
    void loadModule(moduleId).then((mod) => {
      if (active) setLoaded(mod);
    });
    return () => {
      active = false;
    };
  }, [moduleId]);

  const storage = useMemo(
    () => (moduleId ? createScopedStorage(moduleId) : null),
    [moduleId]
  );

  if (!moduleId || !entry || !loaded?.HomeOverlay || !storage) {
    return <div className="flex-1" />;
  }

  const Overlay = loaded.HomeOverlay;
  return (
    <div className="flex flex-1 items-center justify-center py-4">
      <ModuleErrorBoundary moduleName={entry.manifest.name}>
        <Overlay device={device} storage={storage} />
      </ModuleErrorBoundary>
    </div>
  );
}
