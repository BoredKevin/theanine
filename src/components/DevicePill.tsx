import type { DeviceIdentity } from "@/sdk/identity/device-id";
import { useFocusable } from "@/sdk/tv-nav/hooks";

export function DevicePill({
  device,
  presetName,
  onOpenPresets,
}: {
  device: DeviceIdentity;
  presetName: string;
  onOpenPresets: () => void;
}) {
  const { focused, focusSelf } = useFocusable({
    id: "top-device-pill",
    groupId: "home",
    row: 0,
    col: 0,
    onSelect: onOpenPresets,
  });

  return (
    <button
      type="button"
      data-focused={focused}
      onMouseEnter={focusSelf}
      onClick={onOpenPresets}
      className="th-pill flex items-center space-x-3.5 px-4 py-2.5 text-left"
    >
      <span
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-[#24130d]"
        style={{
          background:
            "linear-gradient(180deg, var(--th-accent-top) 0%, var(--th-accent-bot) 100%)",
        }}
      >
        TV
      </span>
      <span className="min-w-0">
        <span className="block truncate text-base font-bold leading-tight text-hearth-text">
          {device.deviceName}
        </span>
        <span className="block truncate text-xs text-hearth-muted">
          {presetName} · {device.deviceId.slice(0, 14)}
        </span>
      </span>
    </button>
  );
}
