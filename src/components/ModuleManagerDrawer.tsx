import { listCatalogModules } from "@/sdk/modules/registry";
import { useFocusTrap } from "@/sdk/tv-nav/hooks";
import { DrawerButton } from "./DrawerButton";

export function ModuleManagerDrawer({
  slotId,
  installedIds,
  onToggleInstall,
  onAssignToSlot,
  onClose,
}: {
  slotId: string | null;
  installedIds: string[];
  onToggleInstall: (moduleId: string, nextInstalled: boolean) => void;
  onAssignToSlot: (slotId: string, moduleId: string | null) => void;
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
          <h2 className="text-2xl font-extrabold text-hearth-text">TV Modules</h2>
          <p className="text-sm text-hearth-muted">
            Install only what this TV needs. Uninstalled modules use 0 KB RAM.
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
          <div className="space-y-2.5">
            {catalog.map((entry, idx) => {
              const isInstalled = installedIds.includes(entry.manifest.id);
              return (
                <DrawerButton
                  key={entry.manifest.id}
                  id={`mod-opt-${entry.manifest.id}`}
                  groupId="module-drawer"
                  row={idx}
                  title={entry.manifest.name}
                  subtitle={`${entry.manifest.description} · perms: ${entry.manifest.permissions.join(", ") || "none"}`}
                  badge={isInstalled ? "Assign / Uninstall" : "Install"}
                  onSelect={() => {
                    if (!isInstalled) onToggleInstall(entry.manifest.id, true);
                    onAssignToSlot(slotId, entry.manifest.id);
                    onClose();
                  }}
                />
              );
            })}
          </div>
        )}

        <div className="mt-auto space-y-2.5 pt-4">
          <DrawerButton
            id="mod-clear-slot"
            groupId="module-drawer"
            row={100}
            title="Leave Slot Empty"
            subtitle="Reset this box back to a placeholder"
            onSelect={() => {
              onAssignToSlot(slotId, null);
              onClose();
            }}
          />
          <DrawerButton
            id="mod-close"
            groupId="module-drawer"
            row={101}
            title="Close"
            primary
            onSelect={onClose}
          />
        </div>
      </div>
    </div>
  );
}
