import { listCatalogModules } from "@/sdk/modules/registry";
import { useFocusTrap } from "@/sdk/tv-nav/hooks";
import { DrawerButton } from "./DrawerButton";

export function ModuleManagerDrawer({
  slotId,
  canRemoveSlot,
  installedIds,
  activeOverlayModuleId,
  onToggleInstall,
  onAssignToSlot,
  onSetHomeOverlay,
  onRemoveSlot,
  onClose,
}: {
  slotId: string | null;
  canRemoveSlot: boolean;
  installedIds: string[];
  activeOverlayModuleId: string | null;
  onToggleInstall: (moduleId: string, nextInstalled: boolean) => void;
  onAssignToSlot: (slotId: string, moduleId: string | null) => void;
  onSetHomeOverlay: (moduleId: string | null) => void;
  onRemoveSlot: (slotId: string) => void;
  onClose: () => void;
}) {
  const open = slotId !== null;
  useFocusTrap("module-drawer", open);
  if (!open || !slotId) return null;

  const catalog = listCatalogModules();

  return (
    <div className="fixed top-0 right-0 bottom-0 left-0 z-50 flex items-center justify-end bg-black/65 p-10">
      <div className="th-tile flex h-full w-full max-w-md flex-col space-y-4 overflow-y-auto p-6">
        <div>
          <h2 className="text-2xl font-extrabold text-hearth-text">Modules</h2>
          <p className="text-sm text-hearth-muted">
            Install only the modules you need. Modules load dynamically on demand.
          </p>
        </div>

        {catalog.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-black/20 p-5 text-sm text-hearth-muted">
            <p className="font-semibold text-hearth-text">No modules in catalog yet</p>
            <p className="mt-1.5">
              Register lazy modules in{" "}
              <code className="text-hearth-focus">src/modules/catalog.ts</code>{" "}
              using dynamic <code className="text-hearth-focus">import()</code>.
              See <code className="text-hearth-focus">docs/SDK.md</code>.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {catalog.map((entry, idx) => {
              const isInstalled = installedIds.includes(entry.manifest.id);
              const isOverlay = activeOverlayModuleId === entry.manifest.id;
              const baseRow = idx * 3;
              return (
                <div key={entry.manifest.id} className="space-y-1.5">
                  <DrawerButton
                    id={`mod-opt-${entry.manifest.id}`}
                    groupId="module-drawer"
                    row={baseRow}
                    title={entry.manifest.name}
                    subtitle={`${entry.manifest.description} · perms: ${entry.manifest.permissions.join(", ") || "none"}`}
                    badge={isInstalled ? "Assign" : "Install"}
                    onSelect={() => {
                      if (!isInstalled) onToggleInstall(entry.manifest.id, true);
                      onAssignToSlot(slotId, entry.manifest.id);
                      onClose();
                    }}
                  />
                  {entry.manifest.hasHomeOverlay && (
                    <DrawerButton
                      id={`mod-ovl-${entry.manifest.id}`}
                      groupId="module-drawer"
                      row={baseRow + 1}
                      title={
                        isOverlay
                          ? `Disable ${entry.manifest.name} Home Overlay`
                          : `Show ${entry.manifest.name} on Home Screen`
                      }
                      badge={isOverlay ? "Active" : "Overlay"}
                      onSelect={() => {
                        if (!isInstalled) onToggleInstall(entry.manifest.id, true);
                        onSetHomeOverlay(isOverlay ? null : entry.manifest.id);
                        onClose();
                      }}
                    />
                  )}
                  {isInstalled && (
                    <DrawerButton
                      id={`mod-uninst-${entry.manifest.id}`}
                      groupId="module-drawer"
                      row={baseRow + 2}
                      title={`Uninstall ${entry.manifest.name}`}
                      subtitle="Removes from slots & overlay"
                      badge="Remove"
                      onSelect={() => {
                        onToggleInstall(entry.manifest.id, false);
                        onClose();
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-auto space-y-2.5 pt-4">
          <DrawerButton
            id="mod-clear-slot"
            groupId="module-drawer"
            row={100}
            title="Clear Slot"
            subtitle=""
            onSelect={() => {
              onAssignToSlot(slotId, null);
              onClose();
            }}
          />
          {canRemoveSlot && (
            <DrawerButton
              id="mod-remove-slot"
              groupId="module-drawer"
              row={101}
              title="Remove Slot"
              onSelect={() => {
                onRemoveSlot(slotId);
                onClose();
              }}
            />
          )}
          <DrawerButton
            id="mod-close"
            groupId="module-drawer"
            row={102}
            title="Close"
            primary
            onSelect={onClose}
          />
        </div>
      </div>
    </div>
  );
}
