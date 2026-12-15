export interface ThemePreset {
  id: "sunset-classic" | "matcha-dusk" | "espresso-hearth" | "midnight-cinema";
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
  themeId: ThemePreset["id"];
  clockFormat: "12h" | "24h";
  /** Optional single active module owning the middle Home Overlay stage (e.g. MediaBox Lyrics). */
  activeOverlayModuleId: string | null;
  slots: ModuleSlot[];
}

export const THEMES: ThemePreset[] = [
  {
    id: "sunset-classic",
    label: "Sunset Lake",
    bgStart: "#1c1118",
    bgMid: "#47212d",
    bgEnd: "#99452c",
    surfaceTop: "#3a272c",
    surfaceBot: "#291b1f",
    accentTop: "#f6b26b",
    accentBot: "#df8238",
  },
  {
    id: "matcha-dusk",
    label: "Matcha Cup",
    bgStart: "#101914",
    bgMid: "#1d2f25",
    bgEnd: "#3b5945",
    surfaceTop: "#273830",
    surfaceBot: "#1b2822",
    accentTop: "#b8d8a8",
    accentBot: "#8ab878",
  },
  {
    id: "espresso-hearth",
    label: "Espresso Cup",
    bgStart: "#16100d",
    bgMid: "#2c1e18",
    bgEnd: "#543829",
    surfaceTop: "#342721",
    surfaceBot: "#241b17",
    accentTop: "#e6b88a",
    accentBot: "#c78d56",
  },
  {
    id: "midnight-cinema",
    label: "Midnight Sky",
    bgStart: "#0f1119",
    bgMid: "#191d2e",
    bgEnd: "#2a304a",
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
  activeOverlayModuleId: null,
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
    const normalized = valid.map((p) => ({
      ...SUNSET_CLASSIC,
      ...p,
      activeOverlayModuleId: p.activeOverlayModuleId ?? null,
    }));
    const withDefault = normalized.some((p) => p.id === SUNSET_CLASSIC.id)
      ? normalized
      : [SUNSET_CLASSIC, ...normalized];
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
