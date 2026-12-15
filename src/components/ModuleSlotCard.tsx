import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import type { DeviceIdentity } from "@/sdk/identity/device-id";
import type { ModuleSlot } from "@/sdk/layout/presets";
import { ModuleErrorBoundary } from "@/sdk/modules/error-boundary";
import { getCatalogEntry, loadModule } from "@/sdk/modules/registry";
import type { LoadedTheanineModule } from "@/sdk/modules/types";
import { createScopedStorage } from "@/sdk/storage/scoped-storage";
import { useFocusable } from "@/sdk/tv-nav/hooks";

export function ModuleSlotCard({
  slot,
  rowIndex,
  colIndex,
  device,
  editMode,
  grabbed,
  onSelectEmpty,
  onOpenFullView,
  onToggleGrab,
}: {
  slot: ModuleSlot;
  rowIndex: number;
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
  const btnRef = useRef<HTMLButtonElement | null>(null);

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
    row: rowIndex,
    col: colIndex,
    onSelect: handleActivate,
  });

  useEffect(() => {
    if (focused && btnRef.current) {
      btnRef.current.scrollIntoView({ block: "nearest" });
    }
  }, [focused]);

  return (
    <button
      ref={btnRef}
      type="button"
      data-focused={focused}
      data-grabbed={grabbed}
      onMouseEnter={focusSelf}
      onClick={handleActivate}
      className="th-tile relative flex h-40 scroll-mt-6 scroll-mb-6 flex-col items-start justify-between p-5 text-left lg:h-44"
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
            className="flex h-11 w-11 items-center justify-center rounded-2xl text-2xl font-bold text-[#24130d]"
            style={{
              background:
                "linear-gradient(180deg, var(--th-accent-top) 0%, var(--th-accent-bot) 100%)",
            }}
          >
            +
          </span>
          <div>
            <div className="text-lg font-bold text-hearth-text">
              {entry ? entry.manifest.name : slot.label}
            </div>
            <div className="mt-0.5 text-xs text-hearth-muted">
              {grabbed
                ? "Arrows to swap · OK to drop"
                : editMode
                  ? "Press OK to grab"
                  : "Press OK to add module"}
            </div>
          </div>
        </>
      )}
    </button>
  );
}
