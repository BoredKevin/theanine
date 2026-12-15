import { useEffect, useState } from "preact/hooks";
import { useFocusManager } from "@/sdk/tv-nav/hooks";
import type { SemanticAction } from "@/sdk/tv-nav/types";

export function RemoteOverlay() {
  const [visible, setVisible] = useState(false);
  const manager = useFocusManager();

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const onKey = (e: KeyboardEvent) => {
      // Dev-only shortcut: Alt+Shift+R so normal typing (e.g. "r") is never hijacked.
      if (e.altKey && e.shiftKey && (e.key === "r" || e.key === "R")) {
        e.preventDefault();
        setVisible((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!import.meta.env.DEV || !visible) return null;
  const fire = (a: SemanticAction) => manager.dispatchAction(a);

  return (
    <>
      <div className="pointer-events-none fixed top-[4%] right-[4%] bottom-[4%] left-[4%] z-40 rounded-xl border-2 border-dashed border-amber-300/40" />
      <div className="fixed bottom-6 right-6 z-50 w-48 rounded-2xl border border-white/15 bg-[#1a1116]/95 p-3 text-xs text-hearth-text">
        <div className="mb-2 flex items-center justify-between font-bold text-hearth-focus">
          <span>TV Remote</span>
          <span className="text-[10px] opacity-60">Alt+Shift+R</span>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          <div />
          <button type="button" onClick={() => fire("UP")} className="rounded bg-white/10 py-1.5">▲</button>
          <div />
          <button type="button" onClick={() => fire("LEFT")} className="rounded bg-white/10 py-1.5">◀</button>
          <button type="button" onClick={() => fire("SELECT")} className="rounded bg-amber-500/80 py-1.5 font-bold text-black">OK</button>
          <button type="button" onClick={() => fire("RIGHT")} className="rounded bg-white/10 py-1.5">▶</button>
          <div />
          <button type="button" onClick={() => fire("DOWN")} className="rounded bg-white/10 py-1.5">▼</button>
          <div />
        </div>
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          <button type="button" onClick={() => fire("BACK")} className="rounded bg-white/10 py-1">BACK</button>
          <button type="button" onClick={() => fire("EDIT_MODE")} className="rounded bg-emerald-600/70 py-1">EDIT</button>
        </div>
      </div>
    </>
  );
}
