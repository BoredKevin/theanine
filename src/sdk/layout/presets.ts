import {
  findFreeSpot,
  inBounds,
  type WidgetInstance,
} from "./grid";

export type { WidgetInstance };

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

export interface LayoutPreset {
  schemaVersion: 3;
  id: string;
  name: string;
  isBuiltIn?: boolean;
  themeId: ThemePreset["id"];
  widgets: WidgetInstance[];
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
  schemaVersion: 3,
  id: "preset-sunset-classic",
  name: "Sunset Classic",
  isBuiltIn: true,
  themeId: "sunset-classic",
  widgets: [
    {
      id: "w-clock-default",
      moduleId: "core.clock",
      col: 2,
      row: 0,
      size: "compact",
    },
  ],
};

const KEY_PRESETS_V3 = "theanine:v3:presets";
const KEY_ACTIVE_V3 = "theanine:v3:activePresetId";
const KEY_PRESETS_V2 = "theanine:v2:presets";
const KEY_ACTIVE_V2 = "theanine:v2:activePresetId";

export function getTheme(id: string): ThemePreset {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

interface LegacyV2Preset {
  id: string;
  name: string;
  isBuiltIn?: boolean;
  themeId: ThemePreset["id"];
  widgets?: Array<{ id: string; moduleId: string; zone?: string; size?: string }>;
}

function migrateV2Preset(legacy: LegacyV2Preset): LayoutPreset {
  const placed: WidgetInstance[] = [];
  const old = legacy.widgets || [];
  for (let i = 0; i < old.length; i++) {
    const item = old[i];
    const isClock = item.moduleId === "core.clock";
    const size = isClock ? "compact" : "standard";
    const spot = isClock
      ? { col: 2, row: 0 }
      : findFreeSpot(placed, size, undefined, true);
    if (spot) {
      placed.push({
        id: item.id,
        moduleId: item.moduleId,
        col: spot.col,
        row: spot.row,
        size,
      });
    }
  }
  return {
    schemaVersion: 3,
    id: legacy.id,
    name: legacy.name,
    isBuiltIn: legacy.isBuiltIn,
    themeId: legacy.themeId || "sunset-classic",
    widgets: placed.length > 0 ? placed : SUNSET_CLASSIC.widgets,
  };
}

export function loadPresets(): { presets: LayoutPreset[]; active: LayoutPreset } {
  try {
    const rawV3 = window.localStorage.getItem(KEY_PRESETS_V3);
    if (rawV3) {
      const activeId = window.localStorage.getItem(KEY_ACTIVE_V3) ?? SUNSET_CLASSIC.id;
      const parsed = JSON.parse(rawV3) as LayoutPreset[];
      const valid = Array.isArray(parsed) && parsed.length > 0 ? parsed : [SUNSET_CLASSIC];
      const normalized = valid.map((p) => ({
        ...SUNSET_CLASSIC,
        ...p,
        schemaVersion: 3 as const,
        widgets: Array.isArray(p.widgets)
          ? p.widgets.filter((w) => inBounds(w.col, w.row, w.size))
          : SUNSET_CLASSIC.widgets,
      }));
      const withDefault = normalized.some((p) => p.id === SUNSET_CLASSIC.id)
        ? normalized
        : [SUNSET_CLASSIC, ...normalized];
      const active = withDefault.find((p) => p.id === activeId) ?? SUNSET_CLASSIC;
      return { presets: withDefault, active };
    }

    const rawV2 = window.localStorage.getItem(KEY_PRESETS_V2);
    if (rawV2) {
      const activeId = window.localStorage.getItem(KEY_ACTIVE_V2) ?? SUNSET_CLASSIC.id;
      const parsed = JSON.parse(rawV2) as LegacyV2Preset[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        const migrated = parsed.map(migrateV2Preset);
        const active = migrated.find((p) => p.id === activeId) ?? migrated[0];
        persistPresets(migrated, active.id);
        return { presets: migrated, active };
      }
    }

    return { presets: [SUNSET_CLASSIC], active: SUNSET_CLASSIC };
  } catch {
    return { presets: [SUNSET_CLASSIC], active: SUNSET_CLASSIC };
  }
}

export function persistPresets(presets: LayoutPreset[], activeId: string): void {
  try {
    window.localStorage.setItem(KEY_PRESETS_V3, JSON.stringify(presets));
    window.localStorage.setItem(KEY_ACTIVE_V3, activeId);
  } catch {
    // Ignore storage errors
  }
}
