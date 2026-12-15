import { useFocusable } from "@/sdk/tv-nav/hooks";

export function DrawerButton({
  id,
  groupId,
  row,
  title,
  subtitle,
  badge,
  primary,
  onSelect,
}: {
  id: string;
  groupId: string;
  row: number;
  title: string;
  subtitle?: string;
  badge?: string;
  primary?: boolean;
  onSelect: () => void;
}) {
  const { focused, focusSelf } = useFocusable({
    id,
    groupId,
    row,
    col: 0,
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
          ? "th-btn-primary flex w-full items-center justify-between px-4 py-3 text-left"
          : "th-tile flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left"
      }
    >
      <div>
        <div className="text-base font-bold">{title}</div>
        {subtitle && <div className="text-xs opacity-75">{subtitle}</div>}
      </div>
      {badge && <span className="text-xs font-semibold opacity-80">{badge}</span>}
    </button>
  );
}
