import { useCallback, useEffect, useState } from "preact/hooks";
import { DevicePill } from "@/components/DevicePill";
import { EditHud } from "@/components/EditHud";
import { IconPencil, IconPlus } from "@/components/Icons";
import { PresetDrawer } from "@/components/PresetDrawer";
import { RemoteOverlay } from "@/components/RemoteOverlay";
import { VectorBackdrop } from "@/components/VectorBackdrop";
import { WidgetCard } from "@/components/WidgetCard";
import { WidgetCatalogDrawer } from "@/components/WidgetCatalogDrawer";
import { initModuleCatalog } from "@/modules/catalog";
import { useTheanineDevice } from "@/sdk/identity/use-device";
import {
  canPlaceAt,
  findFreeSpot,
  GRID_COLS,
  GRID_ROWS,
  moveWidgetOnGrid,
  resizeWidgetOnGrid,
  WIDGET_SIZE_META,
} from "@/sdk/layout/grid";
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
import type { LoadedTheanineModule, WidgetSize } from "@/sdk/modules/types";
import { createScopedStorage } from "@/sdk/storage/scoped-storage";
import {
  TvNavProvider,
  useFocusable,
  useFocusManager,
  useTvAction,
} from "@/sdk/tv-nav/hooks";

initModuleCatalog();

function TopBarControls({
  onAdd,
  onEdit,
}: {
  onAdd: () => void;
  onEdit: () => void;
}) {
  const addFocus = useFocusable({
    id: "home-quick-add",
    groupId: "home",
    row: 0,
    col: 1,
    onSelect: onAdd,
  });
  const editFocus = useFocusable({
    id: "home-quick-edit",
    groupId: "home",
    row: 0,
    col: 2,
    onSelect: onEdit,
  });

  return (
    <div className="flex shrink-0 items-center space-x-2">
      <button
        type="button"
        aria-label="Add Widget"
        title="Add Widget"
        data-focused={addFocus.focused}
        onMouseEnter={addFocus.focusSelf}
        onClick={onAdd}
        className="th-pill flex h-10 w-10 items-center justify-center p-0 text-hearth-text"
      >
        <IconPlus className="h-4 w-4" />
      </button>
      <button
        type="button"
        aria-label="Customize Grid"
        title="Customize Grid"
        data-focused={editFocus.focused}
        onMouseEnter={editFocus.focusSelf}
        onClick={onEdit}
        className="th-pill flex h-10 w-10 items-center justify-center p-0 text-hearth-muted"
      >
        <IconPencil className="h-4 w-4" />
      </button>
    </div>
  );
}

const GRID_CELLS: Array<{ col: number; row: number }> = [];
for (let r = 0; r < GRID_ROWS; r++) {
  for (let c = 0; c < GRID_COLS; c++) {
    GRID_CELLS.push({ col: c, row: r });
  }
}

function DashboardShell() {
  const device = useTheanineDevice();
  const focusManager = useFocusManager();
  const initial = loadPresets();

  const [presets, setPresets] = useState<LayoutPreset[]>(initial.presets);
  const [activePreset, setActivePreset] = useState<LayoutPreset>(initial.active);
  const [installedIds, setInstalledIds] = useState<string[]>(() =>
    getInstalledModuleIds()
  );

  const [editMode, setEditMode] = useState(false);
  const [selectedWidgetId, setSelectedWidgetId] = useState<string | null>(null);
  const [movingWidgetId, setMovingWidgetId] = useState<string | null>(null);
  const [lastFocusedWidgetId, setLastFocusedWidgetId] = useState<string | null>(
    null
  );
  const [presetDrawerOpen, setPresetDrawerOpen] = useState(false);
  const [widgetDrawerOpen, setWidgetDrawerOpen] = useState(false);
  const [inspectWidgetId, setInspectWidgetId] = useState<string | null>(null);

  const [fullViewId, setFullViewId] = useState<string | null>(null);
  const [fullViewMod, setFullViewMod] = useState<LoadedTheanineModule | null>(
    null
  );
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(
      () => setToast((cur) => (cur === msg ? null : cur)),
      2200
    );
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

  const commitPreset = useCallback(
    (nextActive: LayoutPreset, nextPresets?: LayoutPreset[]) => {
      const list = (nextPresets ?? presets).map((p) =>
        p.id === nextActive.id ? nextActive : p
      );
      setPresets(list);
      setActivePreset(nextActive);
      persistPresets(list, nextActive.id);
    },
    [presets]
  );

  const resizeWidget = useCallback(
    (widgetId: string, nextSize: WidgetSize) => {
      const nextWidgets = resizeWidgetOnGrid(
        activePreset.widgets,
        widgetId,
        nextSize
      );
      if (!nextWidgets) {
        showToast(
          `Not enough space for ${WIDGET_SIZE_META[nextSize].short}`
        );
        return;
      }
      commitPreset({ ...activePreset, widgets: nextWidgets });
      showToast(WIDGET_SIZE_META[nextSize].label);
    },
    [activePreset, commitPreset]
  );

  const cycleWidgetSize = useCallback(
    (widgetId: string) => {
      const target = activePreset.widgets.find((w) => w.id === widgetId);
      if (!target) return;
      const entry = getCatalogEntry(target.moduleId);
      const sizes = entry?.manifest.supportedSizes || ["standard"];
      const startIdx = sizes.indexOf(target.size);

      for (let offset = 1; offset <= sizes.length; offset++) {
        const candidate = sizes[(startIdx + offset) % sizes.length];
        if (candidate === target.size) break;
        const nextWidgets = resizeWidgetOnGrid(
          activePreset.widgets,
          widgetId,
          candidate
        );
        if (nextWidgets) {
          commitPreset({ ...activePreset, widgets: nextWidgets });
          showToast(WIDGET_SIZE_META[candidate].label);
          return;
        }
      }
      showToast("No open space for another size");
    },
    [activePreset, commitPreset]
  );

  // Removing the last remaining instance of a module across all presets auto-uninstalls it
  const removeWidget = useCallback(
    (widgetId: string) => {
      const target = activePreset.widgets.find((w) => w.id === widgetId);
      if (!target) return;

      const nextActive: LayoutPreset = {
        ...activePreset,
        widgets: activePreset.widgets.filter((w) => w.id !== widgetId),
      };
      const nextPresets = presets.map((p) =>
        p.id === nextActive.id ? nextActive : p
      );

      setPresets(nextPresets);
      setActivePreset(nextActive);
      persistPresets(nextPresets, nextActive.id);

      if (selectedWidgetId === widgetId) setSelectedWidgetId(null);
      if (movingWidgetId === widgetId) setMovingWidgetId(null);
      if (lastFocusedWidgetId === widgetId) setLastFocusedWidgetId(null);

      const stillUsed = nextPresets.some((p) =>
        p.widgets.some((w) => w.moduleId === target.moduleId)
      );

      if (!stillUsed) {
        setInstalledIds(setModuleInstalled(target.moduleId, false));
        if (fullViewId === target.moduleId) setFullViewId(null);
        const modName =
          getCatalogEntry(target.moduleId)?.manifest.name ?? "Module";
        showToast(`Removed & uninstalled ${modName}`);
      } else {
        showToast("Widget removed");
      }
    },
    [
      activePreset,
      presets,
      selectedWidgetId,
      movingWidgetId,
      lastFocusedWidgetId,
      fullViewId,
    ]
  );

  const snapMovingToCell = useCallback(
    (col: number, row: number) => {
      if (!editMode || !movingWidgetId) return;
      const target = activePreset.widgets.find((w) => w.id === movingWidgetId);
      if (!target) return;

      const spec = WIDGET_SIZE_META[target.size];
      const clampedCol = Math.min(col, GRID_COLS - spec.colSpan);
      const clampedRow = Math.min(row, GRID_ROWS - spec.rowSpan);

      if (
        canPlaceAt(
          activePreset.widgets,
          clampedCol,
          clampedRow,
          target.size,
          target.id
        )
      ) {
        const nextWidgets = activePreset.widgets.map((w) =>
          w.id === target.id ? { ...w, col: clampedCol, row: clampedRow } : w
        );
        commitPreset({ ...activePreset, widgets: nextWidgets });
        setMovingWidgetId(null);
        focusManager.focus(target.id);
        showToast(`C${clampedCol + 1} · R${clampedRow + 1}`);
      } else {
        showToast("Cell overlaps another widget");
      }
    },
    [editMode, movingWidgetId, activePreset, commitPreset, focusManager]
  );

  // Keyboard power shortcuts in Edit Mode: S to resize, Delete to remove
  useEffect(() => {
    if (!editMode || widgetDrawerOpen || presetDrawerOpen || fullViewId) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      const targetId = selectedWidgetId || movingWidgetId || lastFocusedWidgetId;
      if (!targetId) return;
      if (e.key === "s" || e.key === "S") {
        e.preventDefault();
        cycleWidgetSize(targetId);
      } else if (e.key === "Delete") {
        e.preventDefault();
        removeWidget(targetId);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    editMode,
    widgetDrawerOpen,
    presetDrawerOpen,
    fullViewId,
    selectedWidgetId,
    movingWidgetId,
    lastFocusedWidgetId,
    cycleWidgetSize,
    removeWidget,
  ]);

  useTvAction((action) => {
    if (
      action === "EDIT_MODE" &&
      !presetDrawerOpen &&
      !widgetDrawerOpen &&
      !fullViewId
    ) {
      setEditMode((v) => !v);
      setSelectedWidgetId(null);
      setMovingWidgetId(null);
      return true;
    }

    // Move Mode: SELECT/BACK drops cleanly, D-pad slides across the 3×6 grid
    if (
      editMode &&
      movingWidgetId &&
      !presetDrawerOpen &&
      !widgetDrawerOpen &&
      !fullViewId
    ) {
      if (action === "SELECT" || action === "BACK") {
        const droppedId = movingWidgetId;
        setMovingWidgetId(null);
        focusManager.focus(droppedId);
        return true;
      }
      if (
        action === "LEFT" ||
        action === "RIGHT" ||
        action === "UP" ||
        action === "DOWN"
      ) {
        const nextWidgets = moveWidgetOnGrid(
          activePreset.widgets,
          movingWidgetId,
          action
        );
        if (nextWidgets !== activePreset.widgets) {
          commitPreset({ ...activePreset, widgets: nextWidgets });
          focusManager.focus(movingWidgetId);
        }
        return true;
      }
    }

    if (
      action === "MENU" &&
      !presetDrawerOpen &&
      !widgetDrawerOpen &&
      !fullViewId
    ) {
      const activeFocus = focusManager.getActiveId();
      const matched = activePreset.widgets.find((w) => w.id === activeFocus);
      if (matched) {
        setInspectWidgetId(matched.id);
        setWidgetDrawerOpen(true);
        return true;
      }
      setInspectWidgetId(null);
      setWidgetDrawerOpen(true);
      return true;
    }

    if (action === "BACK") {
      if (widgetDrawerOpen) {
        setWidgetDrawerOpen(false);
        setInspectWidgetId(null);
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
      if (selectedWidgetId) {
        setSelectedWidgetId(null);
        return true;
      }
      if (editMode) {
        setEditMode(false);
        setMovingWidgetId(null);
        return true;
      }
      return false;
    }

    return false;
  });

  const theme = getTheme(activePreset.themeId);
  const fullEntry = getCatalogEntry(fullViewId);

  const movingWidget = movingWidgetId
    ? activePreset.widgets.find((w) => w.id === movingWidgetId) || null
    : null;
  const movingMeta = movingWidget
    ? `${WIDGET_SIZE_META[movingWidget.size].short} · C${movingWidget.col + 1} R${movingWidget.row + 1}`
    : null;

  const inspectWidget = inspectWidgetId
    ? activePreset.widgets.find((w) => w.id === inspectWidgetId) || null
    : null;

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
        padding: "2.5% 3.5%",
      }}
      className="relative flex h-screen w-screen flex-col overflow-hidden"
    >
      <VectorBackdrop themeId={theme.id} />

      <div className="relative z-10 flex h-full w-full flex-col">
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
            {/* Fixed-height Top Bar (row 0) — compact icon buttons, zero vertical grid jump */}
            <div className="mb-3 flex h-14 shrink-0 items-center justify-between space-x-4">
              <DevicePill
                device={device}
                presetName={activePreset.name}
                onOpenPresets={() => {
                  if (!movingWidgetId && !selectedWidgetId) {
                    setPresetDrawerOpen(true);
                  }
                }}
              />

              {editMode ? (
                <EditHud
                  active={editMode}
                  moving={movingWidgetId !== null}
                  movingMeta={movingMeta}
                  onAddWidget={() => {
                    setSelectedWidgetId(null);
                    setMovingWidgetId(null);
                    setInspectWidgetId(null);
                    setWidgetDrawerOpen(true);
                  }}
                  onCycleTheme={() => {
                    const idx = THEMES.findIndex(
                      (t) => t.id === activePreset.themeId
                    );
                    const next = THEMES[(idx + 1) % THEMES.length];
                    commitPreset({ ...activePreset, themeId: next.id });
                    showToast(next.label);
                  }}
                  onOpenPresets={() => {
                    setSelectedWidgetId(null);
                    setMovingWidgetId(null);
                    setPresetDrawerOpen(true);
                  }}
                  onDone={() => {
                    setEditMode(false);
                    setSelectedWidgetId(null);
                    setMovingWidgetId(null);
                  }}
                />
              ) : (
                <TopBarControls
                  onAdd={() => {
                    setInspectWidgetId(null);
                    setWidgetDrawerOpen(true);
                  }}
                  onEdit={() => setEditMode(true)}
                />
              )}
            </div>

            {/* Full-Screen 3×6 Snap Grid Canvas (rows 1..6 in FocusManager) */}
            <div className="relative min-h-0 flex-1">
              {editMode && (
                <div className="absolute top-0 right-0 bottom-0 left-0 grid grid-cols-3 grid-rows-6 gap-3.5">
                  {GRID_CELLS.map((cell) => (
                    <button
                      key={`cell-${cell.col}-${cell.row}`}
                      type="button"
                      tabIndex={-1}
                      onClick={() => snapMovingToCell(cell.col, cell.row)}
                      className={`flex items-center justify-center rounded-2xl border border-dashed text-[10px] font-bold uppercase tracking-widest transition-colors ${
                        movingWidgetId
                          ? "cursor-pointer border-hearth-focus/40 bg-black/20 text-hearth-focus/75 hover:border-hearth-focus hover:bg-hearth-focus/10"
                          : "pointer-events-none border-white/15 bg-black/10 text-hearth-muted/50"
                      }`}
                    >
                      C{cell.col + 1} · R{cell.row + 1}
                    </button>
                  ))}
                </div>
              )}

              <div className="pointer-events-none relative z-10 grid h-full w-full grid-cols-3 grid-rows-6 gap-3.5">
                {activePreset.widgets.map((w) => (
                  <WidgetCard
                    key={w.id}
                    instance={w}
                    device={device}
                    editMode={editMode}
                    selected={editMode && selectedWidgetId === w.id}
                    moving={editMode && movingWidgetId === w.id}
                    onOpenFullView={(id) => {
                      setEditMode(false);
                      setSelectedWidgetId(null);
                      setMovingWidgetId(null);
                      setFullViewId(id);
                    }}
                    onSelectForEdit={() => {
                      focusManager.focus(w.id);
                      setMovingWidgetId(null);
                      setSelectedWidgetId(w.id);
                    }}
                    onStartMove={() => {
                      setSelectedWidgetId(null);
                      setMovingWidgetId(w.id);
                      focusManager.focus(w.id);
                    }}
                    onDropMove={() => {
                      setMovingWidgetId(null);
                      focusManager.focus(w.id);
                    }}
                    onCycleSize={() => cycleWidgetSize(w.id)}
                    onRemove={() => removeWidget(w.id)}
                    onCancelSelect={() => setSelectedWidgetId(null)}
                    onFocusWidget={setLastFocusedWidgetId}
                  />
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      <PresetDrawer
        open={presetDrawerOpen}
        presets={presets}
        activePreset={activePreset}
        onSwitch={(id) => {
          const found = presets.find((p) => p.id === id);
          if (!found) return;
          setActivePreset(found);
          persistPresets(presets, found.id);
          showToast(found.name);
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
          showToast(created.name);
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
          showToast("Sunset Classic");
        }}
        onClose={() => setPresetDrawerOpen(false)}
      />

      <WidgetCatalogDrawer
        open={widgetDrawerOpen}
        inspectWidget={inspectWidget}
        installedIds={installedIds}
        onAddWidget={(moduleId, preferredSize) => {
          const entry = getCatalogEntry(moduleId);
          const supported = entry?.manifest.supportedSizes || ["standard"];
          const candidates: WidgetSize[] = preferredSize
            ? [
                preferredSize,
                ...supported.filter((s) => s !== preferredSize),
              ]
            : supported;

          let chosenSize: WidgetSize | null = null;
          let spot: { col: number; row: number } | null = null;
          const preferBottom = moduleId !== "core.clock";

          for (let i = 0; i < candidates.length; i++) {
            const candidate = candidates[i];
            const found = findFreeSpot(
              activePreset.widgets,
              candidate,
              undefined,
              preferBottom
            );
            if (found) {
              chosenSize = candidate;
              spot = found;
              break;
            }
          }

          if (!chosenSize || !spot) {
            showToast("Grid is full");
            return;
          }

          if (!installedIds.includes(moduleId)) {
            setInstalledIds(setModuleInstalled(moduleId, true));
          }

          const newId = `w-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
          const newWidget = {
            id: newId,
            moduleId,
            col: spot.col,
            row: spot.row,
            size: chosenSize,
          };

          commitPreset({
            ...activePreset,
            widgets: [...activePreset.widgets, newWidget],
          });
          showToast(
            `C${spot.col + 1} · R${spot.row + 1} (${WIDGET_SIZE_META[chosenSize].short})`
          );
        }}
        onResizeWidget={resizeWidget}
        onRemoveWidget={removeWidget}
        onOpenFullView={(moduleId) => setFullViewId(moduleId)}
        onClose={() => {
          setWidgetDrawerOpen(false);
          setInspectWidgetId(null);
        }}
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
