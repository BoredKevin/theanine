import type { ComponentChildren } from "preact";
import { useEffect, useMemo, useState } from "preact/hooks";
import type { DeviceIdentity } from "@/sdk/identity/device-id";
import { WIDGET_SIZE_META, type WidgetInstance } from "@/sdk/layout/grid";
import { ModuleErrorBoundary } from "@/sdk/modules/error-boundary";
import { getCatalogEntry, loadModule } from "@/sdk/modules/registry";
import type { LoadedTheanineModule } from "@/sdk/modules/types";
import { createScopedStorage } from "@/sdk/storage/scoped-storage";
import { useFocusable, useFocusTrap } from "@/sdk/tv-nav/hooks";
import {
  IconClose,
  IconMove,
  IconResize,
  IconSliders,
  IconTrash,
} from "./Icons";

function ActionIconButton({
  id,
  col,
  label,
  badge,
  danger,
  primary,
  onSelect,
  children,
}: {
  id: string;
  col: number;
  label: string;
  badge?: string;
  danger?: boolean;
  primary?: boolean;
  onSelect: () => void;
  children: ComponentChildren;
}) {
  const { focused, focusSelf } = useFocusable({
    id,
    groupId: "widget-actions",
    row: 0,
    col,
    onSelect,
  });

  const colorClass = primary
    ? "th-btn-primary"
    : danger
      ? "th-pill text-red-300"
      : "th-pill text-hearth-text";

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      data-focused={focused}
      onMouseEnter={focusSelf}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      className={`${colorClass} flex h-11 items-center justify-center space-x-1.5 ${
        badge ? "px-3.5" : "w-11 p-0"
      }`}
    >
      {children}
      {badge && <span className="text-xs font-extrabold">{badge}</span>}
    </button>
  );
}

function WidgetActionOverlay({
  sizeShort,
  canResize,
  hasFullView,
  onStartMove,
  onCycleSize,
  onOpenSettings,
  onRemove,
  onClose,
}: {
  sizeShort: string;
  canResize: boolean;
  hasFullView: boolean;
  onStartMove: () => void;
  onCycleSize: () => void;
  onOpenSettings: () => void;
  onRemove: () => void;
  onClose: () => void;
}) {
  useFocusTrap("widget-actions", true);

  let colIdx = 0;

  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
      className="pointer-events-auto absolute top-0 right-0 bottom-0 left-0 z-30 flex items-center justify-center rounded-3xl border-2 border-hearth-focus bg-[#160d12]/88 px-2"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex items-center space-x-2"
      >
        <ActionIconButton
          id="wa-move"
          col={colIdx++}
          label="Move"
          primary
          onSelect={onStartMove}
        >
          <IconMove className="h-5 w-5" />
        </ActionIconButton>

        {canResize && (
          <ActionIconButton
            id="wa-resize"
            col={colIdx++}
            label="Switch Size"
            badge={sizeShort}
            onSelect={onCycleSize}
          >
            <IconResize className="h-4 w-4" />
          </ActionIconButton>
        )}

        {hasFullView && (
          <ActionIconButton
            id="wa-settings"
            col={colIdx++}
            label="Widget Settings"
            onSelect={onOpenSettings}
          >
            <IconSliders className="h-4 w-4" />
          </ActionIconButton>
        )}

        <ActionIconButton
          id="wa-remove"
          col={colIdx++}
          label="Remove Widget"
          danger
          onSelect={onRemove}
        >
          <IconTrash className="h-4 w-4" />
        </ActionIconButton>

        <ActionIconButton
          id="wa-close"
          col={colIdx++}
          label="Cancel"
          onSelect={onClose}
        >
          <IconClose className="h-4 w-4" />
        </ActionIconButton>
      </div>
    </div>
  );
}

export function WidgetCard({
  instance,
  device,
  editMode,
  selected,
  moving,
  onOpenFullView,
  onSelectForEdit,
  onStartMove,
  onDropMove,
  onCycleSize,
  onRemove,
  onCancelSelect,
  onFocusWidget,
}: {
  instance: WidgetInstance;
  device: DeviceIdentity;
  editMode: boolean;
  selected: boolean;
  moving: boolean;
  onOpenFullView: (moduleId: string) => void;
  onSelectForEdit: () => void;
  onStartMove: () => void;
  onDropMove: () => void;
  onCycleSize: () => void;
  onRemove: () => void;
  onCancelSelect: () => void;
  onFocusWidget: (instanceId: string) => void;
}) {
  const entry = getCatalogEntry(instance.moduleId);
  const [loaded, setLoaded] = useState<LoadedTheanineModule | null>(null);

  useEffect(() => {
    let active = true;
    void loadModule(instance.moduleId).then((mod) => {
      if (active) setLoaded(mod);
    });
    return () => {
      active = false;
    };
  }, [instance.moduleId]);

  const storage = useMemo(
    () => createScopedStorage(instance.moduleId),
    [instance.moduleId]
  );

  const handleActivate = () => {
    if (editMode) {
      if (moving) {
        onDropMove();
      } else {
        onSelectForEdit();
      }
      return;
    }
    if (loaded?.FullView) {
      onOpenFullView(instance.moduleId);
    }
  };

  // Direct 1-to-1 mapping of grid coordinates to FocusManager (row 0 = top bar)
  const { focused, focusSelf } = useFocusable({
    id: instance.id,
    groupId: "home",
    row: instance.row + 1,
    col: instance.col,
    onSelect: handleActivate,
  });

  useEffect(() => {
    if (focused) {
      onFocusWidget(instance.id);
    }
  }, [focused, instance.id, onFocusWidget]);

  const spec = WIDGET_SIZE_META[instance.size];
  const isFrameless = Boolean(entry?.manifest.frameless) && !editMode && !focused;
  const paddingClass = spec.rowSpan === 1 ? "px-4 py-2.5" : "p-5";
  const chromeClass = isFrameless
    ? "rounded-3xl border border-transparent bg-transparent p-2 transition-transform"
    : `th-tile ${paddingClass}`;

  const canResize = (entry?.manifest.supportedSizes.length ?? 1) > 1;
  const hasFullView = Boolean(loaded?.FullView);

  return (
    <div
      style={{
        gridColumn: `${instance.col + 1} / span ${spec.colSpan}`,
        gridRow: `${instance.row + 1} / span ${spec.rowSpan}`,
      }}
      className="pointer-events-auto relative h-full w-full"
    >
      <button
        type="button"
        data-focused={focused}
        data-grabbed={moving}
        onMouseEnter={() => {
          if (!selected) focusSelf();
        }}
        onClick={handleActivate}
        className={`${chromeClass} relative flex h-full w-full flex-col items-stretch justify-between overflow-hidden text-left`}
      >
        {editMode && !selected && (
          <div className="pointer-events-none absolute top-2 right-2 z-20 flex items-center space-x-1 rounded-full bg-black/75 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-hearth-focus">
            {moving && <IconMove className="h-3 w-3" />}
            <span>{spec.short}</span>
          </div>
        )}

        {loaded && entry ? (
          <ModuleErrorBoundary moduleName={entry.manifest.name}>
            <loaded.Widget
              instanceId={instance.id}
              size={instance.size}
              col={instance.col}
              row={instance.row}
              focused={focused}
              editMode={editMode}
              device={device}
              storage={storage}
              openFullView={() => onOpenFullView(entry.manifest.id)}
            />
          </ModuleErrorBoundary>
        ) : (
          <div className="flex h-full items-center justify-center text-xs font-semibold text-hearth-muted">
            Loading {entry?.manifest.name ?? "widget"}…
          </div>
        )}
      </button>

      {editMode && selected && (
        <WidgetActionOverlay
          sizeShort={spec.short}
          canResize={canResize}
          hasFullView={hasFullView}
          onStartMove={onStartMove}
          onCycleSize={onCycleSize}
          onOpenSettings={() => {
            onCancelSelect();
            onOpenFullView(instance.moduleId);
          }}
          onRemove={onRemove}
          onClose={onCancelSelect}
        />
      )}
    </div>
  );
}
