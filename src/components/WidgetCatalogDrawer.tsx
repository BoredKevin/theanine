import { WIDGET_SIZE_META, type WidgetInstance } from "@/sdk/layout/grid";
import { getCatalogEntry, listCatalogModules } from "@/sdk/modules/registry";
import type { WidgetSize } from "@/sdk/modules/types";
import { useFocusTrap } from "@/sdk/tv-nav/hooks";
import { DrawerButton } from "./DrawerButton";

export function WidgetCatalogDrawer({
  open,
  inspectWidget,
  installedIds,
  onAddWidget,
  onResizeWidget,
  onRemoveWidget,
  onOpenFullView,
  onClose,
}: {
  open: boolean;
  inspectWidget: WidgetInstance | null;
  installedIds: string[];
  onAddWidget: (moduleId: string, size?: WidgetSize) => void;
  onResizeWidget: (widgetId: string, size: WidgetSize) => void;
  onRemoveWidget: (widgetId: string) => void;
  onOpenFullView: (moduleId: string) => void;
  onClose: () => void;
}) {
  useFocusTrap("widget-drawer", open);
  if (!open) return null;

  // MODE 1: Inspect / Customize an existing widget on the 3×6 grid
  if (inspectWidget) {
    const entry = getCatalogEntry(inspectWidget.moduleId);
    const sizes = entry?.manifest.supportedSizes || ["standard"];
    const spec = WIDGET_SIZE_META[inspectWidget.size];

    return (
      <div className="fixed top-0 right-0 bottom-0 left-0 z-50 flex items-center justify-end bg-black/65 p-10">
        <div className="th-tile flex h-full w-full max-w-md flex-col space-y-5 overflow-y-auto p-6">
          <div>
            <h2 className="text-2xl font-extrabold text-hearth-text">
              {entry?.manifest.name ?? "Widget"}
            </h2>
            <p className="text-sm text-hearth-muted">
              {spec.label} · Col {inspectWidget.col + 1}, Row {inspectWidget.row + 1}
            </p>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-hearth-muted">
              Grid Footprint (3×6)
            </div>
            {sizes.map((sz, idx) => (
              <DrawerButton
                key={sz}
                id={`wd-sz-${sz}`}
                groupId="widget-drawer"
                row={idx}
                title={WIDGET_SIZE_META[sz].label}
                badge={inspectWidget.size === sz ? "Active" : undefined}
                onSelect={() => onResizeWidget(inspectWidget.id, sz)}
              />
            ))}
          </div>

          <div className="mt-auto space-y-2.5 pt-3">
            <DrawerButton
              id="wd-open-fv"
              groupId="widget-drawer"
              row={40}
              title="Open Widget Settings / Full View"
              onSelect={() => {
                onClose();
                onOpenFullView(inspectWidget.moduleId);
              }}
            />
            <DrawerButton
              id="wd-remove"
              groupId="widget-drawer"
              row={41}
              title="Remove Widget from Grid"
              subtitle="Auto-uninstalls module if this is the last instance"
              badge="Remove"
              onSelect={() => {
                onRemoveWidget(inspectWidget.id);
                onClose();
              }}
            />
            <DrawerButton
              id="wd-close"
              groupId="widget-drawer"
              row={42}
              title="Done"
              primary
              onSelect={onClose}
            />
          </div>
        </div>
      </div>
    );
  }

  // MODE 2: Add Widget from Lazy Catalog (auto-uninstalls when all instances are removed)
  const catalog = listCatalogModules();

  return (
    <div className="fixed top-0 right-0 bottom-0 left-0 z-50 flex items-center justify-end bg-black/65 p-10">
      <div className="th-tile flex h-full w-full max-w-md flex-col space-y-4 overflow-y-auto p-6">
        <div>
          <h2 className="text-2xl font-extrabold text-hearth-text">Add Widget</h2>
          <p className="text-sm text-hearth-muted">
            Modules load dynamically only when placed on the 3×6 grid. Removing all
            instances of a widget automatically uninstalls it.
          </p>
        </div>

        <div className="space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-hearth-muted">
            Available Widgets
          </div>
          {catalog.map((entry, idx) => {
            const isInstalled = installedIds.includes(entry.manifest.id);
            const sizeList = entry.manifest.supportedSizes
              .map((s) => WIDGET_SIZE_META[s].short)
              .join(" · ");

            return (
              <DrawerButton
                key={entry.manifest.id}
                id={`wd-cat-${entry.manifest.id}`}
                groupId="widget-drawer"
                row={idx}
                title={entry.manifest.name}
                subtitle={`${entry.manifest.description} · Sizes: ${sizeList}`}
                badge={isInstalled ? "Add" : "Install"}
                onSelect={() => {
                  onAddWidget(entry.manifest.id, entry.manifest.defaultSize);
                  onClose();
                }}
              />
            );
          })}
        </div>

        <div className="mt-auto pt-3">
          <DrawerButton
            id="wd-add-close"
            groupId="widget-drawer"
            row={100}
            title="Close"
            primary
            onSelect={onClose}
          />
        </div>
      </div>
    </div>
  );
}
