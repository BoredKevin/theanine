import { useEffect, useMemo, useState } from "preact/hooks";
import type { DeviceIdentity } from "@/sdk/identity/device-id";
import type { ModuleSlot } from "@/sdk/layout/presets";
import { ModuleErrorBoundary } from "@/sdk/modules/error-boundary";
import { getCatalogEntry, loadModule } from "@/sdk/modules/registry";
import type { LoadedTheanineModule } from "@/sdk/modules/types";
import { createScopedStorage } from "@/sdk/storage/scoped-storage";
import { useFocusable } from "@/sdk/tv-nav/hooks";

export function ModuleSlotCard({
  slot,
  colIndex,
  device,
  editMode,
  grabbed,
  onSelectEmpty,
  onOpenFullView,
  onToggleGrab,
}: {
  slot: ModuleSlot;
  colIndex: number;
  device: DeviceIdentity;
  editMode: boolean;
  grabbed: boolean;
  onSelectEmpty: () => void;
  onOpenFullView: (moduleId: string) => void;
  onToggleGrab: () => void;
}) {
  const entry = getCatalogEntry(slot.moduleId);
  const [loaded, setLoaded] = useState<LoadedTheanineModule | null>(null);

  useEffect(() => {
    let active = true;
    if (!slot.moduleId) {
      setLoaded(null);
      return;
    }
    void loadModule(slot.moduleId).then((mod) => {
      if (active) setLoaded(mod);
    });
    return () => {
      active = false;
    };
  }, [slot.moduleId]);

  const storage = useMemo(
    () => (slot.moduleId ? createScopedStorage(slot.moduleId) : null),
    [slot.moduleId]
  );

  const handleActivate = () => {
    if (editMode) {
      onToggleGrab();
      return;
    }
    if (!slot.moduleId || !entry) {
      onSelectEmpty();
      return;
    }
    if (loaded?.FullView) onOpenFullView(slot.moduleId);
    else onSelectEmpty();
  };

  const { focused, focusSelf } = useFocusable({
    id: slot.id,
    groupId: "home",
    row: 2,
    col: colIndex,
    onSelect: handleActivate,
  });

  return (
    <button
      type="button"
      data-focused={focused}
      data-grabbed={grabbed}
      onMouseEnter={focusSelf}
      onClick={handleActivate}
      className="th-tile relative flex h-44 flex-col items-start justify-between p-6 text-left lg:h-52"
    >
      {loaded && entry && storage ? (
        <ModuleErrorBoundary moduleName={entry.manifest.name}>
          <loaded.HomeTile
            slotId={slot.id}
            focused={focused}
            editMode={editMode}
            device={device}
            storage={storage}
            openFullView={() => onOpenFullView(entry.manifest.id)}
          />
        </ModuleErrorBoundary>
      ) : (
        <>
          <span
            className="flex h-12 w-12 items-center justify-center rounded-2xl text-2xl font-bold text-[#24130d]"
            style={{
              background:
                "linear-gradient(180deg, var(--th-accent-top) 0%, var(--th-accent-bot) 100%)",
            }}
          >
            +
          </span>
          <div>
            <div className="text-xl font-bold text-hearth-text">
              {entry ? entry.manifest.name : slot.label}
            </div>
            <div className="mt-1 text-sm text-hearth-muted">
              {grabbed
                ? "Left/Right to swap · OK to drop"
                : editMode
                  ? "Press OK to grab"
                  : "Press OK to install or add module"}
            </div>
          </div>
        </>
      )}
    </button>
  );
}
