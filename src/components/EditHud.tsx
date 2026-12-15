import type { ComponentChildren } from "preact";
import { useFocusable } from "@/sdk/tv-nav/hooks";
import {
  IconCheck,
  IconLayers,
  IconMove,
  IconPalette,
  IconPlus,
} from "./Icons";

function HudIconBtn({
  id,
  col,
  label,
  primary,
  onSelect,
  children,
}: {
  id: string;
  col: number;
  label: string;
  primary?: boolean;
  onSelect: () => void;
  children: ComponentChildren;
}) {
  const { focused, focusSelf } = useFocusable({
    id,
    groupId: "home",
    row: 0,
    col,
    onSelect,
  });

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      data-focused={focused}
      onMouseEnter={focusSelf}
      onClick={onSelect}
      className={
        primary
          ? "th-btn-primary flex h-10 w-10 items-center justify-center p-0"
          : "th-pill flex h-10 w-10 items-center justify-center p-0 text-hearth-text"
      }
    >
      {children}
    </button>
  );
}

export function EditHud({
  active,
  moving,
  movingMeta,
  onAddWidget,
  onCycleTheme,
  onOpenPresets,
  onDone,
}: {
  active: boolean;
  moving: boolean;
  movingMeta: string | null;
  onAddWidget: () => void;
  onCycleTheme: () => void;
  onOpenPresets: () => void;
  onDone: () => void;
}) {
  if (!active) return null;

  return (
    <div className="flex shrink-0 items-center space-x-2">
      <div className="flex h-10 items-center space-x-2 rounded-full border border-white/15 bg-[#1c1118]/92 px-3.5 text-xs font-extrabold text-hearth-focus">
        {moving ? (
          <>
            <IconMove className="h-4 w-4 shrink-0" />
            <span>{movingMeta ?? "Move"}</span>
          </>
        ) : (
          <span className="tracking-wider text-hearth-muted">3×6</span>
        )}
      </div>

      <HudIconBtn id="hud-add" col={1} label="Add Widget" onSelect={onAddWidget}>
        <IconPlus className="h-4 w-4" />
      </HudIconBtn>
      <HudIconBtn id="hud-theme" col={2} label="Cycle Theme" onSelect={onCycleTheme}>
        <IconPalette className="h-4 w-4" />
      </HudIconBtn>
      <HudIconBtn id="hud-presets" col={3} label="Layout Presets" onSelect={onOpenPresets}>
        <IconLayers className="h-4 w-4" />
      </HudIconBtn>
      <HudIconBtn id="hud-done" col={4} label="Done" primary onSelect={onDone}>
        <IconCheck className="h-4 w-4" />
      </HudIconBtn>
    </div>
  );
}
