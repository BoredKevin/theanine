import { useEffect, useState } from "preact/hooks";
import type {
  LoadedTheanineModule,
  ModuleFullViewProps,
  ModuleWidgetProps,
} from "@/sdk/modules/types";
import { useFocusTrap, useFocusable, useTvAction } from "@/sdk/tv-nav/hooks";

interface ClockSettings {
  format: "24h" | "12h";
  showDate: boolean;
}

const DEFAULT_SETTINGS: ClockSettings = {
  format: "24h",
  showDate: true,
};

function useMinuteClock(): Date {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let intervalId: number | null = null;
    const msUntilNextMinute = (60 - new Date().getSeconds()) * 1000 + 50;
    const timeoutId = window.setTimeout(() => {
      setNow(new Date());
      intervalId = window.setInterval(() => {
        if (typeof document !== "undefined" && document.hidden) return;
        setNow(new Date());
      }, 60 * 1000);
    }, msUntilNextMinute);

    return () => {
      window.clearTimeout(timeoutId);
      if (intervalId !== null) window.clearInterval(intervalId);
    };
  }, []);

  return now;
}

function formatClockParts(now: Date, format: "24h" | "12h") {
  const rawH = now.getHours();
  const mm = String(now.getMinutes()).padStart(2, "0");
  const meridiem = rawH >= 12 ? "PM" : "AM";
  const displayH =
    format === "12h" ? String(rawH % 12 || 12) : String(rawH).padStart(2, "0");

  const fullDate = now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  const shortDate = now.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  return { displayH, mm, meridiem, fullDate, shortDate };
}

export function ClockWidget({ size, col, storage }: ModuleWidgetProps) {
  const now = useMinuteClock();
  const settings = storage.get<ClockSettings>("settings", DEFAULT_SETTINGS);
  const { displayH, mm, meridiem, fullDate, shortDate } = formatClockParts(
    now,
    settings.format
  );

  // Naturally align right when snapped to the right column, center in middle, left on left
  const alignClass =
    col === 2
      ? "items-end text-right"
      : col === 1
        ? "items-center text-center"
        : "items-start text-left";

  if (size === "tall") {
    return (
      <div className={`flex h-full w-full flex-col justify-center ${alignClass}`}>
        <div className="text-7xl font-extrabold leading-none tracking-tight tabular-nums text-hearth-text">
          {displayH}
        </div>
        <div className="text-7xl font-extrabold leading-none tracking-tight tabular-nums text-hearth-focus">
          {mm}
        </div>
        {settings.format === "12h" && (
          <div className="mt-1 text-xs font-bold uppercase tracking-widest text-hearth-muted">
            {meridiem}
          </div>
        )}
        {settings.showDate && (
          <div className="mt-3 text-sm font-semibold text-hearth-muted">{shortDate}</div>
        )}
      </div>
    );
  }

  if (size === "hero") {
    return (
      <div className={`flex h-full w-full flex-col justify-center ${alignClass}`}>
        <div className="flex items-baseline space-x-2">
          <span className="text-7xl font-extrabold leading-none tracking-tight tabular-nums text-hearth-text lg:text-8xl">
            {displayH}:{mm}
          </span>
          {settings.format === "12h" && (
            <span className="text-2xl font-bold text-hearth-focus">{meridiem}</span>
          )}
        </div>
        {settings.showDate && (
          <div className="mt-3 text-lg font-medium text-hearth-muted">{fullDate}</div>
        )}
      </div>
    );
  }

  if (size === "compact") {
    return (
      <div className={`flex h-full w-full flex-col justify-center ${alignClass}`}>
        <div className="flex items-baseline space-x-1.5">
          <span className="text-5xl font-extrabold leading-none tracking-tight tabular-nums text-hearth-text lg:text-6xl">
            {displayH}:{mm}
          </span>
          {settings.format === "12h" && (
            <span className="text-base font-bold text-hearth-focus">{meridiem}</span>
          )}
        </div>
        {settings.showDate && (
          <div className="mt-1 text-xs font-medium text-hearth-muted lg:text-sm">
            {fullDate}
          </div>
        )}
      </div>
    );
  }

  // compact-wide or standard
  return (
    <div className={`flex h-full w-full flex-col justify-center ${alignClass}`}>
      <div className="flex items-baseline space-x-2">
        <span className="text-6xl font-extrabold leading-none tracking-tight tabular-nums text-hearth-text lg:text-7xl">
          {displayH}:{mm}
        </span>
        {settings.format === "12h" && (
          <span className="text-xl font-bold text-hearth-focus">{meridiem}</span>
        )}
      </div>
      {settings.showDate && (
        <div className="mt-2 text-base font-medium text-hearth-muted">{fullDate}</div>
      )}
    </div>
  );
}

function ClockSettingBtn({
  id,
  row,
  col,
  label,
  primary,
  onSelect,
}: {
  id: string;
  row: number;
  col: number;
  label: string;
  primary?: boolean;
  onSelect: () => void;
}) {
  const { focused, focusSelf } = useFocusable({
    id,
    groupId: "clock-settings",
    row,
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
          ? "th-btn-primary px-6 py-3 text-sm font-bold"
          : "th-pill px-5 py-3 text-sm font-semibold text-hearth-text"
      }
    >
      {label}
    </button>
  );
}

export function ClockFullView({ storage, goHome }: ModuleFullViewProps) {
  useFocusTrap("clock-settings", true);
  const now = useMinuteClock();
  const [settings, setSettings] = useState<ClockSettings>(() =>
    storage.get<ClockSettings>("settings", DEFAULT_SETTINGS)
  );

  useTvAction((action) => {
    if (action === "BACK") {
      goHome();
      return true;
    }
    return false;
  });

  const update = (next: ClockSettings) => {
    setSettings(next);
    storage.set("settings", next);
  };

  const { displayH, mm, meridiem, fullDate } = formatClockParts(now, settings.format);

  return (
    <div className="flex h-full w-full flex-col justify-between">
      <div className="flex items-center justify-between">
        <ClockSettingBtn id="clk-home" row={0} col={0} label="← Home" onSelect={goHome} />
        <span className="text-sm font-bold uppercase tracking-wider text-hearth-muted">
          Clock Widget Settings
        </span>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center space-y-6">
        <div className="text-center">
          <div className="flex items-baseline justify-center space-x-3">
            <span className="text-8xl font-extrabold leading-none tracking-tight tabular-nums text-hearth-text">
              {displayH}:{mm}
            </span>
            {settings.format === "12h" && (
              <span className="text-3xl font-bold text-hearth-focus">{meridiem}</span>
            )}
          </div>
          {settings.showDate && (
            <div className="mt-3 text-xl font-medium text-hearth-muted">{fullDate}</div>
          )}
        </div>

        <div className="flex items-center space-x-4">
          <ClockSettingBtn
            id="clk-fmt"
            row={1}
            col={0}
            label={`Format: ${settings.format === "24h" ? "24-Hour" : "12-Hour"}`}
            onSelect={() =>
              update({
                ...settings,
                format: settings.format === "24h" ? "12h" : "24h",
              })
            }
          />
          <ClockSettingBtn
            id="clk-date"
            row={1}
            col={1}
            label={`Show Date: ${settings.showDate ? "On" : "Off"}`}
            onSelect={() => update({ ...settings, showDate: !settings.showDate })}
          />
          <ClockSettingBtn
            id="clk-done"
            row={1}
            col={2}
            label="Done"
            primary
            onSelect={goHome}
          />
        </div>
      </div>

      <div className="text-center text-xs text-hearth-muted">
        Enter Edit Mode (E) to move the Clock anywhere on the 3×6 grid or press S to resize.
      </div>
    </div>
  );
}

export const Widget = ClockWidget;
export const FullView = ClockFullView;

const clockModule: LoadedTheanineModule = {
  Widget: ClockWidget,
  FullView: ClockFullView,
};

export default clockModule;
