import { SUNSET_CLASSIC, type LayoutPreset } from "@/sdk/layout/presets";
import { useFocusTrap } from "@/sdk/tv-nav/hooks";
import { DrawerButton } from "./DrawerButton";

export function PresetDrawer({
  open,
  presets,
  activePreset,
  onSwitch,
  onEnterEdit,
  onSaveNew,
  onDeleteActive,
  onResetDefault,
  onClose,
}: {
  open: boolean;
  presets: LayoutPreset[];
  activePreset: LayoutPreset;
  onSwitch: (id: string) => void;
  onEnterEdit: () => void;
  onSaveNew: () => void;
  onDeleteActive: () => void;
  onResetDefault: () => void;
  onClose: () => void;
}) {
  useFocusTrap("preset-drawer", open);
  if (!open) return null;

  return (
    <div className="fixed top-0 right-0 bottom-0 left-0 z-50 flex items-center justify-end bg-black/65 p-10">
      <div className="th-tile flex h-full w-full max-w-md flex-col space-y-4 overflow-y-auto p-6">
        <div>
          <h2 className="text-2xl font-extrabold text-hearth-text">Layout Presets</h2>
          <p className="text-sm text-hearth-muted">
            Switch or customize presets for this TV. Press Back to close.
          </p>
        </div>

        <div className="space-y-2.5">
          {presets.map((p, idx) => (
            <DrawerButton
              key={p.id}
              id={`preset-${p.id}`}
              groupId="preset-drawer"
              row={idx}
              title={p.name}
              subtitle={p.id === activePreset.id ? "Active" : "Press OK to load"}
              badge={p.id === activePreset.id ? "Active" : "Load"}
              onSelect={() => {
                onSwitch(p.id);
                onClose();
              }}
            />
          ))}
        </div>

        <div className="mt-auto space-y-2.5 pt-4">
          <DrawerButton
            id="preset-edit"
            groupId="preset-drawer"
            row={100}
            title="Edit Layout Mode"
            primary
            onSelect={() => {
              onClose();
              onEnterEdit();
            }}
          />
          <DrawerButton
            id="preset-save-new"
            groupId="preset-drawer"
            row={101}
            title="Save as New Preset"
            onSelect={onSaveNew}
          />
          {activePreset.id !== SUNSET_CLASSIC.id && (
            <DrawerButton
              id="preset-delete"
              groupId="preset-drawer"
              row={102}
              title={`Delete "${activePreset.name}"`}
              onSelect={onDeleteActive}
            />
          )}
          <DrawerButton
            id="preset-reset"
            groupId="preset-drawer"
            row={103}
            title="Reset Sunset Classic"
            onSelect={onResetDefault}
          />
        </div>
      </div>
    </div>
  );
}
