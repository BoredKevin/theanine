export interface ThemePreset {
  id: string;
  label: string;
  bgStart: string;
  bgMid: string;
  bgEnd: string;
  surfaceTop: string;
  surfaceBot: string;
  accentTop: string;
  accentBot: string;
}

export interface ModuleSlot {
  id: string;
  moduleId: string | null;
  label: string;
}

export interface LayoutPreset {
  schemaVersion: 1;
  id: string;
  name: string;
  isBuiltIn?: boolean;
  themeId: string;
  clockFormat: "12h" | "24h";
  slots: ModuleSlot[];
}

export const THEMES: ThemePreset[] = [
  {
    id: "sunset-classic",
    label: "Sunset Classic",
    bgStart: "#1c1118",
    bgMid: "#3a1d28",
    bgEnd: "#7a3726",
    surfaceTop: "#3a272c",
    surfaceBot: "#291b1f",
    accentTop: "#f6b26b",
    accentBot: "#df8238",
  },
  {
    id: "matcha-dusk",
    label: "Matcha Dusk",
    bgStart: "#121a16",
    bgMid: "#1e2e26",
    bgEnd: "#385140",
    surfaceTop: "#273830",
    surfaceBot: "#1b2822",
    accentTop: "#b8d8a8",
    accentBot: "#8ab878",
  },
  {
    id: "espresso-hearth",
    label: "Espresso Hearth",
    bgStart: "#18120f",
    bgMid: "#2b1f1a",
    bgEnd: "#4c3528",
    surfaceTop: "#342721",
    surfaceBot: "#241b17",
    accentTop: "#e6b88a",
    accentBot: "#c78d56",
  },
  {
    id: "midnight-cinema",
    label: "Midnight Cinema",
    bgStart: "#111218",
    bgMid: "#1a1d2b",
    bgEnd: "#282c42",
    surfaceTop: "#252838",
    surfaceBot: "#1a1c28",
    accentTop: "#9ab4f8",
    accentBot: "#6d8ce0",
  },
];

export const SUNSET_CLASSIC: LayoutPreset = {
  schemaVersion: 1,
  id: "preset-sunset-classic",
  name: "Sunset Classic",
  isBuiltIn: true,
  themeId: "sunset-classic",
  clockFormat: "24h",
  slots: [
    { id: "slot-1", moduleId: null, label: "Slot 1" },
    { id: "slot-2", moduleId: null, label: "Slot 2" },
    { id: "slot-3", moduleId: null, label: "Slot 3" },
  ],
};

const KEY_PRESETS = "theanine:v1:presets";
const KEY_ACTIVE = "theanine:v1:activePresetId";

export function getTheme(id: string): ThemePreset {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

export function loadPresets(): { presets: LayoutPreset[]; active: LayoutPreset } {
  try {
    const raw = window.localStorage.getItem(KEY_PRESETS);
    const activeId = window.localStorage.getItem(KEY_ACTIVE) ?? SUNSET_CLASSIC.id;
    const parsed = raw ? (JSON.parse(raw) as LayoutPreset[]) : [SUNSET_CLASSIC];
    const valid = Array.isArray(parsed) && parsed.length > 0 ? parsed : [SUNSET_CLASSIC];
    const withDefault = valid.some((p) => p.id === SUNSET_CLASSIC.id)
      ? valid
      : [SUNSET_CLASSIC, ...valid];
    const active = withDefault.find((p) => p.id === activeId) ?? SUNSET_CLASSIC;
    return { presets: withDefault, active };
  } catch {
    return { presets: [SUNSET_CLASSIC], active: SUNSET_CLASSIC };
  }
}

export function persistPresets(presets: LayoutPreset[], activeId: string): void {
  try {
    window.localStorage.setItem(KEY_PRESETS, JSON.stringify(presets));
    window.localStorage.setItem(KEY_ACTIVE, activeId);
  } catch {
    // Ignore storage errors
  }
}
