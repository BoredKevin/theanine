export type TvPlatform = "webos" | "tizen" | "android-tv" | "fire-tv" | "desktop";

export type SemanticAction =
  | "UP"
  | "DOWN"
  | "LEFT"
  | "RIGHT"
  | "SELECT"
  | "BACK"
  | "EDIT_MODE"
  | "HOME"
  | "MENU"
  | "MEDIA_PLAY_PAUSE";

export type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT";

export interface FocusNode {
  id: string;
  groupId: string;
  row: number;
  col: number;
  disabled?: boolean;
  onSelect?: () => void;
}
