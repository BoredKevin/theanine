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

  const latestRef = useRef(opts);
  latestRef.current = opts;

  const [focused, setFocused] = useState(() => manager.getActiveId() === opts.id);

  // Register once per stable (manager, id); never unregister on row/col changes
  useEffect(() => {
    const unsub = manager.subscribe(() => {
      setFocused(manager.getActiveId() === opts.id);
    });
    const cur = latestRef.current;
    const unreg = manager.register({
      id: cur.id,
      groupId: cur.groupId,
      row: cur.row,
      col: cur.col,
      disabled: cur.disabled,
      onSelect: () => onSelectRef.current?.(),
    });
    return () => {
      unreg();
      unsub();
    };
  }, [manager, opts.id]);

  // Update row/col/group/disabled in place so moving a widget keeps focus locked on it
  useEffect(() => {
    manager.updateNode({
      id: opts.id,
      groupId: opts.groupId,
      row: opts.row,
      col: opts.col,
      disabled: opts.disabled,
      onSelect: () => onSelectRef.current?.(),
    });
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
