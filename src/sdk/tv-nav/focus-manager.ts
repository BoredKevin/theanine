import { normalizeKeyEvent } from "./key-normalizer";
import { detectTvPlatform, registerTizenKeys } from "./platform";
import type { Direction, FocusNode, SemanticAction, TvPlatform } from "./types";

type ActionInterceptor = (action: SemanticAction) => boolean | void;
type Listener = () => void;

const REPEAT_THROTTLE_MS = 100;

export class FocusManager {
  readonly platform: TvPlatform;
  private nodes = new Map<string, FocusNode>();
  private rowMemory = new Map<number, string>();
  private trapStack: { groupId: string; returnId: string | null }[] = [];
  private interceptors = new Set<ActionInterceptor>();
  private listeners = new Set<Listener>();

  private activeId: string | null = null;
  private lastDirTime = 0;
  private attached = false;

  constructor() {
    this.platform = detectTvPlatform();
  }

  attach(): void {
    if (this.attached || typeof window === "undefined") return;
    this.attached = true;
    registerTizenKeys(this.platform);
    window.addEventListener("keydown", this.handleKeyDown, { passive: false });
  }

  detach(): void {
    if (!this.attached || typeof window === "undefined") return;
    this.attached = false;
    window.removeEventListener("keydown", this.handleKeyDown);
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit(): void {
    for (const l of this.listeners) l();
  }

  addActionInterceptor(fn: ActionInterceptor): () => void {
    this.interceptors.add(fn);
    return () => this.interceptors.delete(fn);
  }

  getActiveId(): string | null {
    return this.activeId;
  }

  register(node: FocusNode): () => void {
    this.nodes.set(node.id, node);
    if (!this.activeId && !node.disabled && this.isAllowed(node.groupId)) {
      this.focus(node.id);
    }
    return () => {
      const wasActive = this.activeId === node.id;
      this.nodes.delete(node.id);
      if (wasActive) {
        this.activeId = null;
        this.focusFirstEligible();
      }
    };
  }

  /**
   * Updates a node's row/col/group/disabled in place without unregistering it,
   * so moving a grabbed widget between zones never drops or steals focus.
   */
  updateNode(node: FocusNode): void {
    if (!this.nodes.has(node.id)) return;
    this.nodes.set(node.id, node);
    if (this.activeId === node.id) {
      this.rowMemory.set(node.row, node.id);
    }
  }

  focus(id: string): void {
    const target = this.nodes.get(id);
    if (!target || target.disabled || !this.isAllowed(target.groupId)) return;
    this.activeId = id;
    this.rowMemory.set(target.row, id);
    this.emit();
  }

  pushTrap(groupId: string): void {
    this.trapStack.push({ groupId, returnId: this.activeId });
    this.focusFirstEligible();
  }

  popTrap(groupId: string): void {
    const revIdx = [...this.trapStack].reverse().findIndex((t) => t.groupId === groupId);
    if (revIdx === -1) return;
    const realIdx = this.trapStack.length - 1 - revIdx;
    const [removed] = this.trapStack.splice(realIdx, 1);
    if (removed?.returnId && this.nodes.has(removed.returnId)) {
      this.focus(removed.returnId);
    } else {
      this.focusFirstEligible();
    }
  }

  dispatchAction(action: SemanticAction): void {
    for (const fn of this.interceptors) {
      if (fn(action) === true) return;
    }
    if (action === "SELECT") {
      if (this.activeId) this.nodes.get(this.activeId)?.onSelect?.();
      return;
    }
    if (action === "UP" || action === "DOWN" || action === "LEFT" || action === "RIGHT") {
      this.move(action);
    }
  }

  private move(dir: Direction): void {
    const eligible = this.getEligible();
    if (eligible.length === 0) return;

    const current = this.activeId ? this.nodes.get(this.activeId) : null;
    if (!current || !this.isAllowed(current.groupId)) {
      this.focusFirstEligible();
      return;
    }

    if (dir === "LEFT" || dir === "RIGHT") {
      const sameRow = eligible
        .filter((n) => n.row === current.row)
        .sort((a, b) => a.col - b.col);
      const idx = sameRow.findIndex((n) => n.id === current.id);
      const next = sameRow[idx + (dir === "RIGHT" ? 1 : -1)];
      if (next) this.focus(next.id);
      return;
    }

    const rows = Array.from(new Set(eligible.map((n) => n.row))).sort((a, b) => a - b);
    const rIdx = rows.indexOf(current.row);
    const targetRow = rows[rIdx + (dir === "DOWN" ? 1 : -1)];
    if (targetRow === undefined) return;

    const inTargetRow = eligible.filter((n) => n.row === targetRow);
    // Pick nearest column first so UP/DOWN stays vertically aligned (never jumps diagonally)
    inTargetRow.sort((a, b) => Math.abs(a.col - current.col) - Math.abs(b.col - current.col));
    const nearest = inTargetRow[0];

    const memId = this.rowMemory.get(targetRow);
    const memNode = memId ? this.nodes.get(memId) : null;
    if (
      memNode &&
      !memNode.disabled &&
      this.isAllowed(memNode.groupId) &&
      memNode.row === targetRow &&
      nearest &&
      Math.abs(memNode.col - current.col) <= Math.abs(nearest.col - current.col)
    ) {
      this.focus(memNode.id);
      return;
    }

    if (nearest) this.focus(nearest.id);
  }

  private isAllowed(groupId: string): boolean {
    if (this.trapStack.length === 0) return true;
    return this.trapStack[this.trapStack.length - 1].groupId === groupId;
  }

  private getEligible(): FocusNode[] {
    return Array.from(this.nodes.values()).filter(
      (n) => !n.disabled && this.isAllowed(n.groupId)
    );
  }

  private focusFirstEligible(): void {
    const eligible = this.getEligible().sort((a, b) => a.row - b.row || a.col - b.col);
    if (eligible[0]) this.focus(eligible[0].id);
    else this.emit();
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    const action = normalizeKeyEvent(e);
    if (!action) return;
    e.preventDefault();
    if (action === "UP" || action === "DOWN" || action === "LEFT" || action === "RIGHT") {
      const now = performance.now();
      if (e.repeat && now - this.lastDirTime < REPEAT_THROTTLE_MS) return;
      this.lastDirTime = now;
    }
    this.dispatchAction(action);
  };
}
