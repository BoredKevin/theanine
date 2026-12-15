import { useEffect, useState } from "preact/hooks";
import { ClockModule } from "@/components/ClockModule";
import { DevicePill } from "@/components/DevicePill";
import { EditHud } from "@/components/EditHud";
import { ModuleManagerDrawer } from "@/components/ModuleManagerDrawer";
import { ModuleSlotCard } from "@/components/ModuleSlotCard";
import { PresetDrawer } from "@/components/PresetDrawer";
import { RemoteOverlay } from "@/components/RemoteOverlay";
import { initModuleCatalog } from "@/modules/catalog";
import { useTheanineDevice } from "@/sdk/identity/use-device";
import {
  getTheme,
  loadPresets,
  persistPresets,
  SUNSET_CLASSIC,
  THEMES,
  type LayoutPreset,
} from "@/sdk/layout/presets";
import { ModuleErrorBoundary } from "@/sdk/modules/error-boundary";
import {
  getCatalogEntry,
  getInstalledModuleIds,
  loadModule,
  setModuleInstalled,
} from "@/sdk/modules/registry";
import type { LoadedTheanineModule } from "@/sdk/modules/types";
import { createScopedStorage } from "@/sdk/storage/scoped-storage";
import { TvNavProvider, useTvAction } from "@/sdk/tv-nav/hooks";

initModuleCatalog();

function DashboardShell() {
  const device = useTheanineDevice();
  const initial = loadPresets();

  const [presets, setPresets] = useState<LayoutPreset[]>(initial.presets);
  const [activePreset, setActivePreset] = useState<LayoutPreset>(initial.active);
  const [installedIds, setInstalledIds] = useState<string[]>(() => getInstalledModuleIds());

  const [editMode, setEditMode] = useState(false);
  const [grabbedSlotId, setGrabbedSlotId] = useState<string | null>(null);
  const [presetDrawerOpen, setPresetDrawerOpen] = useState(false);
  const [pickerSlotId, setPickerSlotId] = useState<string | null>(null);

  const [fullViewId, setFullViewId] = useState<string | null>(null);
  const [fullViewMod, setFullViewMod] = useState<LoadedTheanineModule | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2200);
  };

  useEffect(() => {
    let active = true;
    if (!fullViewId) {
      setFullViewMod(null);
      return;
    }
    void loadModule(fullViewId).then((mod) => {
      if (active) setFullViewMod(mod);
    });
    return () => {
      active = false;
    };
  }, [fullViewId]);

  const commitPreset = (nextActive: LayoutPreset, nextPresets?: LayoutPreset[]) => {
    const list = (nextPresets ?? presets).map((p) => (p.id === nextActive.id ? nextActive : p));
    setPresets(list);
    setActivePreset(nextActive);
    persistPresets(list, nextActive.id);
  };

  const swapGrabbed = (dir: "LEFT" | "RIGHT") => {
    if (!grabbedSlotId) return;
    const idx = activePreset.slots.findIndex((s) => s.id === grabbedSlotId);
    const targetIdx = idx + (dir === "RIGHT" ? 1 : -1);
    if (idx < 0 || targetIdx < 0 || targetIdx >= activePreset.slots.length) return;
    const nextSlots = [...activePreset.slots];
    const tmp = nextSlots[idx];
    nextSlots[idx] = nextSlots[targetIdx];
    nextSlots[targetIdx] = tmp;
    commitPreset({ ...activePreset, slots: nextSlots });
  };

  useTvAction((action) => {
    if (action === "EDIT_MODE" && !presetDrawerOpen && !pickerSlotId && !fullViewId) {
      setEditMode((v) => !v);
      setGrabbedSlotId(null);
      return true;
    }
    if (action === "BACK") {
      if (pickerSlotId) {
        setPickerSlotId(null);
        return true;
      }
      if (presetDrawerOpen) {
        setPresetDrawerOpen(false);
        return true;
      }
      if (fullViewId) {
        setFullViewId(null);
        return true;
      }
      if (grabbedSlotId) {
        setGrabbedSlotId(null);
        return true;
      }
      if (editMode) {
        setEditMode(false);
        return true;
      }
      return false;
    }
    if (editMode && grabbedSlotId && (action === "LEFT" || action === "RIGHT")) {
      swapGrabbed(action);
      return true;
    }
    return false;
  });

  const theme = getTheme(activePreset.themeId);
  const fullEntry = getCatalogEntry(fullViewId);

  return (
    <main
      style={{
        "--th-bg-start": theme.bgStart,
        "--th-bg-mid": theme.bgMid,
        "--th-bg-end": theme.bgEnd,
        "--th-surface-top": theme.surfaceTop,
        "--th-surface-bot": theme.surfaceBot,
        "--th-accent-top": theme.accentTop,
        "--th-accent-bot": theme.accentBot,
        background: `linear-gradient(145deg, ${theme.bgStart} 0%, ${theme.bgMid} 52%, ${theme.bgEnd} 100%)`,
        padding: "4%",
      }}
      className="relative flex h-screen w-screen flex-col justify-between overflow-hidden"
    >
      {fullViewId && fullViewMod?.FullView && fullEntry ? (
        <ModuleErrorBoundary moduleName={fullEntry.manifest.name}>
          <fullViewMod.FullView
            device={device}
            storage={createScopedStorage(fullEntry.manifest.id)}
            goHome={() => setFullViewId(null)}
          />
        </ModuleErrorBoundary>
      ) : (
        <>
          <div>
            <EditHud
              active={editMode}
              grabbed={grabbedSlotId !== null}
              onCycleTheme={() => {
                const idx = THEMES.findIndex((t) => t.id === activePreset.themeId);
                const next = THEMES[(idx + 1) % THEMES.length];
                commitPreset({ ...activePreset, themeId: next.id });
                showToast(`Theme: ${next.label}`);
              }}
              onOpenPresets={() => setPresetDrawerOpen(true)}
              onDone={() => {
                setEditMode(false);
                setGrabbedSlotId(null);
              }}
            />

            <div className="flex items-start justify-between">
              <DevicePill
                device={device}
                presetName={activePreset.name}
                onOpenPresets={() => setPresetDrawerOpen(true)}
              />
              <ClockModule format={activePreset.clockFormat} />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-6">
            {activePreset.slots.map((slot, idx) => (
              <ModuleSlotCard
                key={slot.id}
                slot={slot}
                colIndex={idx}
                device={device}
                editMode={editMode}
                grabbed={editMode && grabbedSlotId === slot.id}
                onSelectEmpty={() => setPickerSlotId(slot.id)}
                onOpenFullView={(id) => setFullViewId(id)}
                onToggleGrab={() =>
                  setGrabbedSlotId((cur) => (cur === slot.id ? null : slot.id))
                }
              />
            ))}
          </div>
        </>
      )}

      <PresetDrawer
        open={presetDrawerOpen}
        presets={presets}
        activePreset={activePreset}
        onSwitch={(id) => {
          const found = presets.find((p) => p.id === id);
          if (!found) return;
          setActivePreset(found);
          persistPresets(presets, found.id);
          showToast(`Loaded "${found.name}"`);
        }}
        onEnterEdit={() => setEditMode(true)}
        onSaveNew={() => {
          const created: LayoutPreset = {
            ...activePreset,
            id: `preset-${Date.now()}`,
            name: `Lounge ${presets.length + 1}`,
            isBuiltIn: false,
          };
          const next = [...presets, created];
          setPresets(next);
          setActivePreset(created);
          persistPresets(next, created.id);
          showToast(`Saved "${created.name}"`);
        }}
        onDeleteActive={() => {
          if (activePreset.id === SUNSET_CLASSIC.id) return;
          const next = presets.filter((p) => p.id !== activePreset.id);
          setPresets(next);
          setActivePreset(SUNSET_CLASSIC);
          persistPresets(next, SUNSET_CLASSIC.id);
          showToast("Preset deleted");
        }}
        onResetDefault={() => {
          const next = presets.map((p) =>
            p.id === SUNSET_CLASSIC.id ? SUNSET_CLASSIC : p
          );
          setPresets(next);
          setActivePreset(SUNSET_CLASSIC);
          persistPresets(next, SUNSET_CLASSIC.id);
          showToast("Reset to Sunset Classic");
        }}
        onClose={() => setPresetDrawerOpen(false)}
      />

      <ModuleManagerDrawer
        slotId={pickerSlotId}
        installedIds={installedIds}
        onToggleInstall={(id, on) => setInstalledIds(setModuleInstalled(id, on))}
        onAssignToSlot={(slotId, moduleId) => {
          const nextSlots = activePreset.slots.map((s) =>
            s.id === slotId ? { ...s, moduleId } : s
          );
          commitPreset({ ...activePreset, slots: nextSlots });
        }}
        onClose={() => setPickerSlotId(null)}
      />

      <RemoteOverlay />

      {toast && (
        <div className="pointer-events-none fixed bottom-8 left-1/2 z-50 -translate-x-1/2 rounded-full border border-white/15 bg-[#1c1118]/95 px-5 py-2.5 text-sm font-semibold text-hearth-focus">
          {toast}
        </div>
      )}
    </main>
  );
}

export function App() {
  return (
    <TvNavProvider>
      <DashboardShell />
    </TvNavProvider>
  );
}
