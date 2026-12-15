import type { WidgetSize } from "../modules/types";

export const GRID_COLS = 3;
export const GRID_ROWS = 6;

export interface WidgetInstance {
  id: string;
  moduleId: string;
  col: number;
  row: number;
  size: WidgetSize;
}

export interface WidgetSizeSpec {
  colSpan: number;
  rowSpan: number;
  label: string;
  short: string;
}

export const WIDGET_SIZE_META: Record<WidgetSize, WidgetSizeSpec> = {
  compact: { colSpan: 1, rowSpan: 1, label: "Compact (1×1)", short: "1×1" },
  "compact-wide": { colSpan: 2, rowSpan: 1, label: "Compact Wide (2×1)", short: "2×1" },
  "compact-full": { colSpan: 3, rowSpan: 1, label: "Compact Full (3×1)", short: "3×1" },
  standard: { colSpan: 1, rowSpan: 2, label: "Standard (1×2)", short: "1×2" },
  wide: { colSpan: 2, rowSpan: 2, label: "Wide (2×2)", short: "2×2" },
  full: { colSpan: 3, rowSpan: 2, label: "Full (3×2)", short: "3×2" },
  tall: { colSpan: 1, rowSpan: 3, label: "Tall (1×3)", short: "1×3" },
  hero: { colSpan: 2, rowSpan: 3, label: "Hero (2×3)", short: "2×3" },
};

export function getRect(w: { col: number; row: number; size: WidgetSize }) {
  const spec = WIDGET_SIZE_META[w.size];
  return {
    c1: w.col,
    r1: w.row,
    c2: w.col + spec.colSpan,
    r2: w.row + spec.rowSpan,
  };
}

export function rectsOverlap(
  a: { col: number; row: number; size: WidgetSize },
  b: { col: number; row: number; size: WidgetSize }
): boolean {
  const ra = getRect(a);
  const rb = getRect(b);
  return ra.c1 < rb.c2 && ra.c2 > rb.c1 && ra.r1 < rb.r2 && ra.r2 > rb.r1;
}

export function inBounds(col: number, row: number, size: WidgetSize): boolean {
  const spec = WIDGET_SIZE_META[size];
  return (
    col >= 0 &&
    row >= 0 &&
    col + spec.colSpan <= GRID_COLS &&
    row + spec.rowSpan <= GRID_ROWS
  );
}

export function canPlaceAt(
  widgets: WidgetInstance[],
  col: number,
  row: number,
  size: WidgetSize,
  ignoreId?: string
): boolean {
  if (!inBounds(col, row, size)) return false;
  const candidate = { col, row, size };
  for (let i = 0; i < widgets.length; i++) {
    if (widgets[i].id === ignoreId) continue;
    if (rectsOverlap(candidate, widgets[i])) return false;
  }
  return true;
}

export function findFreeSpot(
  widgets: WidgetInstance[],
  size: WidgetSize,
  ignoreId?: string,
  preferBottom = false
): { col: number; row: number } | null {
  const spec = WIDGET_SIZE_META[size];
  const maxRow = GRID_ROWS - spec.rowSpan;
  const maxCol = GRID_COLS - spec.colSpan;

  if (preferBottom) {
    for (let r = maxRow; r >= 0; r--) {
      for (let c = 0; c <= maxCol; c++) {
        if (canPlaceAt(widgets, c, r, size, ignoreId)) return { col: c, row: r };
      }
    }
    return null;
  }

  for (let r = 0; r <= maxRow; r++) {
    for (let c = 0; c <= maxCol; c++) {
      if (canPlaceAt(widgets, c, r, size, ignoreId)) return { col: c, row: r };
    }
  }
  return null;
}

/**
 * Slides a grabbed widget across the 3×6 grid in the pressed direction.
 * If the immediate next cell is occupied, keeps stepping in that direction
 * to jump cleanly over blocking widgets so you never get trapped.
 */
export function moveWidgetOnGrid(
  widgets: WidgetInstance[],
  widgetId: string,
  dir: "LEFT" | "RIGHT" | "UP" | "DOWN"
): WidgetInstance[] {
  const target = widgets.find((w) => w.id === widgetId);
  if (!target) return widgets;

  const dc = dir === "RIGHT" ? 1 : dir === "LEFT" ? -1 : 0;
  const dr = dir === "DOWN" ? 1 : dir === "UP" ? -1 : 0;

  let nextCol = target.col + dc;
  let nextRow = target.row + dr;

  while (inBounds(nextCol, nextRow, target.size)) {
    if (canPlaceAt(widgets, nextCol, nextRow, target.size, widgetId)) {
      return widgets.map((w) =>
        w.id === widgetId ? { ...w, col: nextCol, row: nextRow } : w
      );
    }
    nextCol += dc;
    nextRow += dr;
  }

  return widgets;
}

/**
 * Resizes a widget in-place (clamping inward if it would extend past grid edges)
 * or falls back to the nearest free spot if another widget blocks the expansion.
 */
export function resizeWidgetOnGrid(
  widgets: WidgetInstance[],
  widgetId: string,
  nextSize: WidgetSize
): WidgetInstance[] | null {
  const target = widgets.find((w) => w.id === widgetId);
  if (!target) return null;

  const spec = WIDGET_SIZE_META[nextSize];
  const clampedCol = Math.min(target.col, GRID_COLS - spec.colSpan);
  const clampedRow = Math.min(target.row, GRID_ROWS - spec.rowSpan);

  if (canPlaceAt(widgets, clampedCol, clampedRow, nextSize, widgetId)) {
    return widgets.map((w) =>
      w.id === widgetId
        ? { ...w, col: clampedCol, row: clampedRow, size: nextSize }
        : w
    );
  }

  const free = findFreeSpot(widgets, nextSize, widgetId, target.row >= 3);
  if (!free) return null;

  return widgets.map((w) =>
    w.id === widgetId ? { ...w, col: free.col, row: free.row, size: nextSize } : w
  );
}
