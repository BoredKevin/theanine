import { useEffect, useRef } from "preact/hooks";
import { useFocusable } from "@/sdk/tv-nav/hooks";

export function DrawerButton({
  id,
  groupId,
  row,
  col = 0,
  title,
  subtitle,
  badge,
  primary,
  onSelect,
}: {
  id: string;
  groupId: string;
  row: number;
  col?: number;
  title: string;
  subtitle?: string;
  badge?: string;
  primary?: boolean;
  onSelect: () => void;
}) {
  const ref = useRef<HTMLButtonElement | null>(null);
  const { focused, focusSelf } = useFocusable({
    id,
    groupId,
    row,
    col,
    onSelect,
  });

  useEffect(() => {
    if (focused && ref.current) {
      ref.current.scrollIntoView({ block: "nearest" });
    }
  }, [focused]);

  return (
    <button
      ref={ref}
      type="button"
      data-focused={focused}
      onMouseEnter={focusSelf}
      onClick={onSelect}
      className={
        primary
          ? "th-btn-primary flex w-full scroll-mt-4 scroll-mb-4 items-center justify-between px-4 py-3 text-left"
          : "th-tile flex w-full scroll-mt-4 scroll-mb-4 items-center justify-between rounded-2xl px-4 py-3 text-left"
      }
    >
      <div className="min-w-0 pr-2">
        <div className="truncate text-base font-bold">{title}</div>
        {subtitle && <div className="truncate text-xs opacity-75">{subtitle}</div>}
      </div>
      {badge && <span className="shrink-0 text-xs font-semibold opacity-80">{badge}</span>}
    </button>
  );
}
