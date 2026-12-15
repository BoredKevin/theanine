import { createContext, type ComponentChildren } from "preact";
import { useContext, useEffect, useRef, useState } from "preact/hooks";
import { FocusManager } from "./focus-manager";
import type { SemanticAction } from "./types";

const TvNavContext = createContext<FocusManager | null>(null);

export function TvNavProvider({ children }: { children: ComponentChildren }) {
  const ref = useRef<FocusManager | null>(null);
  if (!ref.current) ref.current = new FocusManager();

  useEffect(() => {
    const mgr = ref.current!;
    mgr.attach();
    return () => mgr.detach();
  }, []);

  return <TvNavContext.Provider value={ref.current}>{children}</TvNavContext.Provider>;
}

export function useFocusManager(): FocusManager {
  const ctx = useContext(TvNavContext);
  if (!ctx) throw new Error("useFocusManager must be used inside TvNavProvider");
  return ctx;
}

export function useFocusable(opts: {
  id: string;
  groupId: string;
  row: number;
  col: number;
  disabled?: boolean;
  onSelect?: () => void;
}) {
  const manager = useFocusManager();
  const onSelectRef = useRef(opts.onSelect);
  onSelectRef.current = opts.onSelect;

  const [focused, setFocused] = useState(() => manager.getActiveId() === opts.id);

  useEffect(() => {
    const unsub = manager.subscribe(() => {
      setFocused(manager.getActiveId() === opts.id);
    });
    const unreg = manager.register({
      id: opts.id,
      groupId: opts.groupId,
      row: opts.row,
      col: opts.col,
      disabled: opts.disabled,
      onSelect: () => onSelectRef.current?.(),
    });
    return () => {
      unreg();
      unsub();
    };
  }, [manager, opts.id, opts.groupId, opts.row, opts.col, opts.disabled]);

  return {
    focused,
    focusSelf: () => manager.focus(opts.id),
  };
}

export function useFocusTrap(groupId: string, active: boolean): void {
  const manager = useFocusManager();
  useEffect(() => {
    if (!active) return;
    manager.pushTrap(groupId);
    return () => manager.popTrap(groupId);
  }, [manager, groupId, active]);
}

export function useTvAction(handler: (action: SemanticAction) => boolean | void): void {
  const manager = useFocusManager();
  const ref = useRef(handler);
  ref.current = handler;

  useEffect(() => {
    return manager.addActionInterceptor((action) => ref.current(action));
  }, [manager]);
}
