import type { SemanticAction } from "./types";

export function normalizeKeyEvent(e: KeyboardEvent): SemanticAction | null {
  const target = e.target as HTMLElement | null;
  const isTyping =
    target?.tagName === "INPUT" ||
    target?.tagName === "TEXTAREA" ||
    target?.isContentEditable;

  const code = e.keyCode || e.which;
  const key = e.key;

  if (key === "ArrowUp" || code === 38) return "UP";
  if (key === "ArrowDown" || code === 40) return "DOWN";
  if (!isTyping && (key === "ArrowLeft" || code === 37)) return "LEFT";
  if (!isTyping && (key === "ArrowRight" || code === 39)) return "RIGHT";

  if (key === "Enter" || code === 13 || code === 23) return "SELECT";
  if (!isTyping && key === " ") return "SELECT";

  if (
    code === 461 ||
    code === 10009 ||
    code === 4 ||
    code === 166 ||
    key === "Escape" ||
    key === "GoBack" ||
    key === "BrowserBack" ||
    (!isTyping && key === "Backspace")
  ) {
    return "BACK";
  }

  if (
    code === 404 ||
    code === 457 ||
    code === 82 ||
    code === 93 ||
    key === "F2" ||
    (!isTyping && (key === "e" || key === "E"))
  ) {
    return "EDIT_MODE";
  }

  if (code === 403 || (!isTyping && (key === "h" || key === "H"))) return "HOME";
  if (code === 406 || code === 10182 || (!isTyping && (key === "m" || key === "M"))) {
    return "MENU";
  }
  if (code === 415 || code === 19 || code === 10252 || code === 179 || key === "MediaPlayPause") {
    return "MEDIA_PLAY_PAUSE";
  }

  return null;
}
