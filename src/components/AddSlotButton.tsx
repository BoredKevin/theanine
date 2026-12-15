import { useEffect, useRef } from "preact/hooks";
import { useFocusable } from "@/sdk/tv-nav/hooks";

/**
 * Pressing DOWN from the bottom module row focuses this bar so users can
 * add more module slots beyond the initial 3 boxes.
 */
export function AddSlotButton({
  rowIndex,
  onAddSlot,
}: {
  rowIndex: number;
  onAddSlot: () => void;
}) {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const { focused, focusSelf } = useFocusable({
    id: "dock-add-slot",
    groupId: "home",
    row: rowIndex,
    col: 1,
    onSelect: onAddSlot,
  });

  useEffect(() => {
    if (focused && btnRef.current) {
      btnRef.current.scrollIntoView({ block: "nearest" });
    }
  }, [focused]);

  return (
    <div className="mt-4 flex justify-center pb-2">
      <button
        ref={btnRef}
        type="button"
        data-focused={focused}
        onMouseEnter={focusSelf}
        onClick={onAddSlot}
        className="th-pill px-6 py-2.5 text-sm font-bold text-hearth-text"
      >
        + Slot
      </button>
    </div>
  );
}
