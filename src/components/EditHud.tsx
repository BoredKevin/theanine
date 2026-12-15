import { useFocusable } from "@/sdk/tv-nav/hooks";

function HudBtn({
  id,
  col,
  label,
  primary,
  onSelect,
}: {
  id: string;
  col: number;
  label: string;
  primary?: boolean;
  onSelect: () => void;
}) {
  const { focused, focusSelf } = useFocusable({
    id,
    groupId: "home",
    row: 1,
    col,
    onSelect,
  });

  return (
    <button
      type="button"
      data-focused={focused}
      onMouseEnter={focusSelf}
      onClick={onSelect}
      className={
        primary
          ? "th-btn-primary px-4 py-2 text-sm"
          : "th-pill px-4 py-2 text-sm font-semibold text-hearth-text"
      }
    >
      {label}
    </button>
  );
}

export function EditHud({
  active,
  grabbed,
  onCycleTheme,
  onOpenPresets,
  onDone,
}: {
  active: boolean;
  grabbed: boolean;
  onCycleTheme: () => void;
  onOpenPresets: () => void;
  onDone: () => void;
}) {
  if (!active) return null;

  return (
    <div className="mb-4 flex items-center justify-between space-x-4 rounded-2xl border border-white/15 bg-[#1c1118]/90 px-5 py-3">
      <div>
        <div className="text-sm font-bold text-hearth-focus">Edit Layout Mode</div>
        <div className="text-xs text-hearth-muted">
          {grabbed
            ? "Slot grabbed — Left/Right to swap, OK to drop, Back to cancel"
            : "Press OK on any bottom slot to grab it, or Back to exit"}
        </div>
      </div>
      <div className="flex items-center space-x-2.5">
        <HudBtn id="hud-theme" col={0} label="Theme" onSelect={onCycleTheme} />
        <HudBtn id="hud-presets" col={1} label="Presets" onSelect={onOpenPresets} />
        <HudBtn id="hud-done" col={2} label="Done" primary onSelect={onDone} />
      </div>
    </div>
  );
}
