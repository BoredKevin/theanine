# Theanine Widget & Module SDK

Theanine is a pure client-side Smart TV dashboard and lazy ES-module runtime (`Vite 6 + Preact 10 + TypeScript ES2017 + Tailwind CSS v3.4`, targeting **Chromium 68+** on low-end Smart TVs).

Everything on the home screen—including the built-in Clock and BMKG Weather—is a **widget** placed on a unified **3-column × 6-row full-screen snap grid**.

---

## 1. Architecture & Lazy Lifecycle

### Zero-Cost Dynamic Loading
`src/modules/catalog.ts` registers only lightweight metadata (`ModuleManifest`) paired with a dynamic `() => import(...)` loader.
- **Uninstalled modules cost 0 KB RAM and 0 ms parse time**—Vite automatically code-splits each module into its own async chunk.
- **Static imports in `src/modules/catalog.ts` are forbidden** and rejected by `npm run verify:safety`.

### Install & Auto-Uninstall Lifecycle
- Adding a widget from the catalog marks its `moduleId` as installed (`theanine:v1:installedModules`) and loads its chunk on demand via `loadModule(id)`.
- There is no separate Uninstall button: **removing the last remaining instance of a module across all layout presets automatically uninstalls it** (`setModuleInstalled(id, false)`) and evicts its cached reference from memory.
- Every widget and FullView is wrapped in `ModuleErrorBoundary` (`src/sdk/modules/error-boundary.tsx`), so a runtime error inside a module never crashes the TV shell.

---

## 2. Module Manifest & Validation Rules

Register every module in `src/modules/catalog.ts` using `registerLazyModule(entry)`. `validateManifest()` (`src/sdk/modules/validator.ts`) strictly enforces every field at startup:

```ts
export type ModulePermission = "deviceId" | "storage" | "network";

export interface ModuleManifest {
  id: string;                     // ^[a-z0-9][a-z0-9.-]{2,48}[a-z0-9]$ (reverse-DNS, e.g. "id.bmkg.weather")
  name: string;                   // Required, 1–40 chars (shown in catalog & error boundaries)
  version: string;                // Required, 1–20 chars (semver, e.g. "1.0.0")
  description: string;            // Concise 1-line description for the Add Widget drawer
  permissions: ModulePermission[]; // Subset of ["deviceId", "storage", "network"]
  supportedSizes: WidgetSize[];   // Non-empty array of valid WidgetSize values
  defaultSize: WidgetSize;        // Must be a valid WidgetSize (and listed in supportedSizes)
  frameless?: boolean;            // If true, hides tile border/background when unfocused & not in Edit Mode
}
```

### Registration Example (`src/modules/catalog.ts`)
```ts
import { registerLazyModule } from "@/sdk/modules/registry";

export function initModuleCatalog(): void {
  registerLazyModule({
    manifest: {
      id: "com.example.calendar",
      name: "Calendar",
      version: "1.0.0",
      description: "Upcoming agenda synced from a CalDAV JSON bridge",
      permissions: ["network", "storage"],
      supportedSizes: ["compact", "compact-wide", "standard", "wide", "full"],
      defaultSize: "wide",
    },
    loader: () => import("./calendar/index"),
  });
}
```

---

## 3. The 3×6 Full-Screen Snap Grid & 8 Standardized Footprints

The home canvas (`src/sdk/layout/grid.ts`) is a fixed **`GRID_COLS = 3` × `GRID_ROWS = 6`** CSS Grid beneath a fixed-height top bar (`row: 0` in `FocusManager`). Widgets store `{ id, moduleId, col, row, size }` where `col` is `0..2` and `row` is `0..5`.

### Standardized Footprints (`WidgetSize`)

| `WidgetSize` | Footprint (`cols × rows`) | Label | Typical Use Case |
| --- | --- | --- | --- |
| `compact` | `1×1` | Compact (1×1) | Slim 1-row tile that stacks directly above bigger widgets (room code, mini clock, mini status) |
| `compact-wide` | `2×1` | Compact Wide (2×1) | Slim 2-column horizontal strip (mini ticker, compact clock or weather bar) |
| `compact-full` | `3×1` | Compact Full (3×1) | Full-width 1-row banner across the screen |
| `standard` | `1×2` | Standard (1×2) | Standard dashboard card (BMKG weather + alert, Now Playing card) |
| `wide` | `2×2` | Wide (2×2) | Wide 2-column panel (scrolling calendar, wide weather + forecast) |
| `full` | `3×2` | Full (3×2) | Full-width 2-row dock panel |
| `tall` | `1×3` | Tall (1×3) | Vertical sidebar column (multi-stat stack, vertical agenda) |
| `hero` | `2×3` | Hero (2×3) | Large showcase canvas (scrolling lyrics, hero clock, featured media) |

### Responsive Design Guidelines for Widgets
- **Always support at least one 1-row `compact` size** if your widget makes sense as a slim bar—this lets users stack small widgets (like a `1×1` room code) directly on top of larger widgets (`1×2` Now Playing) beside a `2×3` Hero.
- **Respect `col` for frameless/ambient alignment**: `core.clock` inspects `col` (`col === 2` right-aligned, `col === 1` centered, `col === 0` left-aligned) so it looks natural wherever the user places it.
- **Keep overflow contained**: `WidgetCard` wraps your widget in `h-full w-full overflow-hidden`. Avoid fixed pixel heights that clip on 720p TVs; use `flex`, `min-h-0`, and `truncate`.
- **Do not add inner `<button>` elements inside `Widget`**: The entire widget tile is already a single focusable `<button>` managed by `WidgetCard`. Interactive controls belong in `FullView`.

### Edit Mode Behavior (Handled Automatically by Core)
Users never need custom edit code inside a module:
1. Entering Edit Mode (`E` or the Pencil icon) overlays a dashed `3×6` cell guide (`C1·R1` – `C3·R6`).
2. Selecting a widget opens an inline icon bar directly on that tile (**Move**, **Switch Size**, **Settings** if `FullView` exists, **Remove**, **Cancel**).
3. In **Move Mode**, D-pad arrows slide the widget (`moveWidgetOnGrid`, cleanly jumping over blocking widgets) and clicking any dashed cell snaps it directly there.
4. **Switch Size** cycles through `manifest.supportedSizes` live in place (`resizeWidgetOnGrid`, clamping inward at edges or relocating to the nearest free spot).

---

## 4. Module Exports & Component Props

Each module entry point must export `Widget` (required) and optionally `FullView`:

```ts
export interface LoadedTheanineModule {
  Widget: ComponentType<ModuleWidgetProps>;
  FullView?: ComponentType<ModuleFullViewProps>;
}
```

### `ModuleWidgetProps`
| Prop | Type | Description |
| --- | --- | --- |
| `instanceId` | `string` | Unique instance ID on the grid (a user may place multiple instances of the same module) |
| `size` | `WidgetSize` | Current footprint on the 3×6 grid |
| `col` | `number` | Zero-based column (`0..2`) |
| `row` | `number` | Zero-based row (`0..5`) |
| `focused` | `boolean` | Whether this widget currently holds TV D-pad focus |
| `editMode` | `boolean` | `true` while the user is customizing the grid (pause heavy animations if desired) |
| `device` | `DeviceIdentity` | Stable hashed TV identity (`deviceId`, `tier`, `deviceName`) |
| `storage` | `ScopedStorage` | Isolated per-module persistence API |
| `openFullView` | `() => void` | Opens this module's `FullView` (called automatically when user presses `OK` in normal mode) |

### `ModuleFullViewProps`
| Prop | Type | Description |
| --- | --- | --- |
| `device` | `DeviceIdentity` | Stable hashed TV identity |
| `storage` | `ScopedStorage` | Same isolated per-module storage as `Widget` |
| `goHome` | `() => void` | Closes `FullView` and returns to the 3×6 home grid (also triggered automatically by `BACK`/`Esc`) |

---

## 5. TV Navigation & Focus Engine (`src/sdk/tv-nav`)

Theanine uses an **O(1), zero-DOM-read spatial focus engine** (`FocusManager`) designed for Smart TV remotes. Every interactive element inside a `FullView` or modal should register via `useFocusable`.

### Hooks API (`@/sdk/tv-nav/hooks`)

#### `useFocusable(opts)`
Registers a focusable node at explicit `(row, col)` coordinates inside a `groupId`:
```tsx
const { focused, focusSelf } = useFocusable({
  id: "cal-refresh-btn",
  groupId: "calendar-fullview",
  row: 0,
  col: 1,
  disabled: isLoading,
  onSelect: () => void refresh(),
});

return (
  <button
    type="button"
    data-focused={focused}
    onMouseEnter={focusSelf}
    onClick={() => void refresh()}
    className="th-pill px-4 py-2"
  >
    Refresh
  </button>
);
```
- **Stable registration**: `useFocusable` registers once per `(manager, id)` and updates `row`/`col`/`disabled` in place via `manager.updateNode()`, so dynamic layouts never drop focus.
- **Vertical navigation**: `UP`/`DOWN` always picks the nearest `col` in the adjacent row (never jumping diagonally).
- **Row/Col convention in `FullView`**:
  - Use a unique `groupId` per screen/modal (e.g. `"my-mod-fullview"`).
  - Place top-bar controls (`← Home`, `Refresh`, `Settings`) on `row: 0`, `col: 0, 1, 2...`.
  - Place tabs/filters on `row: 1`, and scrollable lists/grids on `row: 2+`.

#### `useFocusTrap(groupId, active)`
Restricts D-pad navigation to `groupId` while a modal/drawer/FullView is open, and automatically restores focus to the previous element when `active` becomes `false`:
```tsx
useFocusTrap("my-mod-settings", isSettingsOpen);
```

#### `useTvAction(handler)`
Intercepts normalized TV remote actions before `FocusManager` handles them. Return `true` to consume the action:
```tsx
useTvAction((action) => {
  if (action === "BACK" && isSubScreenOpen) {
    setSubScreenOpen(false);
    return true;
  }
  return false;
});
```

### Normalized `SemanticAction` & Remote Key Map (`key-normalizer.ts`)

| `SemanticAction` | Keyboard / Desktop | Smart TV KeyCodes (Tizen / webOS / Android TV) |
| --- | --- | --- |
| `UP` / `DOWN` | `ArrowUp` / `ArrowDown` | `38` / `40` |
| `LEFT` / `RIGHT` | `ArrowLeft` / `ArrowRight` *(ignored while typing in `<input>`)* | `37` / `39` |
| `SELECT` | `Enter`, `Space` *(ignored while typing)* | `13`, `23` (Android DPAD_CENTER) |
| `BACK` | `Escape`, `GoBack`, `BrowserBack`, `Backspace` *(when not typing)* | `461` (webOS), `10009` (Tizen), `4` (Android), `166` |
| `EDIT_MODE` | `E`, `F2` | `404` (Green), `457` (Info), `82`, `93` |
| `HOME` | `H` | `403` (Red) |
| `MENU` | `M` | `406` (Blue), `10182` |
| `MEDIA_PLAY_PAUSE` | `MediaPlayPause` | `415`, `19`, `10252`, `179` |

### Text Input Tip on Smart TVs
When building a search `<input>` inside a `FullView`, `key-normalizer.ts` automatically lets `ArrowLeft`, `ArrowRight`, `Space`, and `Backspace` edit text normally while focused. If you want `ArrowRight` at the end of the text to jump to a `Search` button beside the input, handle `onKeyDown` on the `<input>` and call `focusManager.focus("search-btn")` when `selectionStart === value.length` (see `src/modules/bmkg-weather/LocationSettings.tsx` for a working reference).

---

## 6. Scoped Persistence (`ScopedStorage`)

Each module receives a `storage` instance (`src/sdk/storage/scoped-storage.ts`) automatically namespaced under `theanine:mod:<moduleId>:`.

```ts
export interface ScopedStorage {
  get<T>(key: string, fallback: T): T;
  set<T>(key: string, value: T): boolean;
  remove(key: string): void;
  clearAll(): void;
}
```

### Constraints & Best Practices
- **256 KB per-key limit**: `set()` returns `false` if `JSON.stringify(value).length > 262144` or if `localStorage` throws (quota/private mode).
- **Prototype-pollution guard**: Keys named `__proto__`, `constructor`, `prototype`, or containing `..` throw an error.
- **Never store raw high-privilege secrets** (like full CalDAV or OAuth passwords) in `localStorage` on a shared living-room TV. Store short-lived or read-only room/device tokens instead.
- **Per-instance vs. shared settings**: Use a static key (e.g. `"location"`) for settings shared across all instances of a module, or `` `cfg:${instanceId}` `` when each widget instance on the grid should hold independent config.

---

## 7. Device Identity (`DeviceIdentity`)

Every widget and FullView receives `device` (`src/sdk/identity/device-id.ts`):

```ts
export type DeviceIdTier = "hardware-tizen" | "hardware-webos" | "fingerprint";

export interface DeviceIdentity {
  deviceId: string;   // e.g. "thn_tz_...", "thn_wo_...", or "thn_fp_..."
  tier: DeviceIdTier;
  deviceName: string; // e.g. "Samsung TV", "LG webOS TV", "Living Room TV"
}
```

- **3-tier resolution**:
  1. Samsung Tizen `webapis.productinfo.getDuid()` → SHA-256 prefixed with `thn_tz_`.
  2. LG webOS `luna://com.webos.service.sm` (`LGUDID`) → SHA-256 prefixed with `thn_wo_`.
  3. Fallback deterministic hardware fingerprint (UA, platform, CPU cores, memory, screen geometry, timezone, WebGL renderer) → SHA-256 prefixed with `thn_fp_`.
- Persisted to both `localStorage` and IndexedDB (`theanine-id`) so the ID survives cache clears. Use `device.deviceId` when registering a TV with a pairing service or backend bridge.

---

## 8. Networking, Polling & External Backends

Theanine's core shell intentionally ships **zero backend SDKs** (no Convex, Firebase, or auth libraries in core).

### Shared Singleton Poller Pattern
If a user places multiple instances of your widget (or switches between `Widget` and `FullView`), **never** start independent `setInterval` loops per component. Create a module-scoped singleton store/poller (see `src/modules/bmkg-weather/poller.ts`):
- Reference-count subscribers (`subscribe(listener)` returns an unsubscribe function).
- Start polling when the first subscriber mounts; stop and `clearInterval` when the subscriber count hits `0`.
- **Pause polling when `document.hidden === true`** and trigger a single fresh fetch when `visibilitychange` returns to visible.
- Respect upstream rate limits (e.g. `id.bmkg.weather` polls at 1 request/minute and deduplicates in-flight fetches).

### Handling CORS, CalDAV, or Authenticated APIs
Low-end TV browsers enforce strict CORS and make typing passwords on a remote painful. For protocols like CalDAV, Spotify, or private APIs, put a **thin HTTP bridge** (e.g. a Cloudflare Worker or Convex HTTP Action) between the upstream service and your Theanine module so the TV only fetches a small, pre-normalized JSON payload.

---

## 9. Cozy Tactile Design System & Theming

Theanine uses a **zero-blur, GPU-cheap Cozy Tactile** design system (`src/styles/globals.css`) that runs smoothly at 60 fps on low-end TV SoCs.

### Theme CSS Variables (Live-Updated per Preset)
| CSS Variable | Role |
| --- | --- |
| `--th-bg-start`, `--th-bg-mid`, `--th-bg-end` | Backdrop palette |
| `--th-surface-top`, `--th-surface-bot` | Tactile tile vertical gradient |
| `--th-surface-border` | Subtle warm hairline border |
| `--th-accent-top`, `--th-accent-bot` | Primary accent / chart stroke / highlight gradient |
| `--th-text-primary`, `--th-text-muted` | Primary and secondary typography (`text-hearth-text`, `text-hearth-muted`) |
| `--th-focus-ring` | High-contrast focus halo (`text-hearth-focus`, `border-hearth-focus`) |

### Built-In Utility Classes
- `.th-tile` — Tactile card surface with inset top highlight, bottom bevel, and automatic `[data-focused="true"]` lift + focus ring.
- `.th-pill` — Rounded pill button for secondary actions and icon buttons.
- `.th-btn-primary` — Accent-gradient primary CTA button.
- **Icon buttons for i18n readiness**: Prefer inline SVG icons (`src/components/Icons.tsx`) with `aria-label` and `title` for universal actions (Add, Edit, Move, Resize, Refresh, Settings, Remove, Close) to minimize translatable UI strings.

---

## 10. Smart TV Chromium 68+ Rules & Automated Safety Audit

Run `npm run verify:safety` (`node scripts/verify-safety.mjs`) before every commit. It scans every `.ts`/`.tsx`/`.css`/`.js`/`.mjs` file in `src/`, `index.html`, and `src/modules/catalog.ts`.

### Rules Enforced by `verify-safety.mjs`

| Blocked Pattern | Why It Fails | Safe Replacement |
| --- | --- | --- |
| `eval()`, `new Function()`, `document.write()` | XSS & blocked by strict CSP (`script-src 'self'`) | Standard JS / JSON parsing |
| `dangerouslySetInnerHTML`, `.innerHTML =` | XSS vector | Preact JSX elements |
| `backdrop-filter`, `backdrop-blur` | Causes severe frame drops on low-end TV GPUs | Solid/translucent surfaces (`.th-tile`, `bg-[#160d12]/88`) |
| `flex` combined with `gap-*` | Unsupported below Chromium 84 | `space-x-*` / `space-y-*` (note: CSS `grid` + `gap-*` IS Chrome 66+ safe) |
| `inset-0` / `inset-[...]` | Unsupported below Chromium 87 | `top-0 right-0 bottom-0 left-0` |
| CSS `clamp()` | Unsupported below Chromium 79 | Responsive Tailwind breakpoints or explicit `min-*`/`max-*` |
| `from "convex..."` in core | Keeps core bundle lean & backend-free | Plain `fetch()` to an HTTP endpoint |
| Static `./` imports in `src/modules/catalog.ts` | Breaks 0 KB lazy loading | `loader: () => import("./my-mod/index")` |

### Additional Chromium 68+ Gotchas
- **JS target is ES2017**: Avoid ES2019+ runtime methods (`Array.prototype.flat`, `flatMap`, `at`, `String.prototype.replaceAll`, `Object.fromEntries`, `Promise.allSettled`).
- **SVG `<linearGradient>` with CSS variables**: Older Chromium builds render `stopColor="var(--th-accent-top)"` inside `<linearGradient>` as solid black. Use flat `fill="var(--th-accent-top)" fillOpacity="0.16"` instead.

---

## 11. Complete Module Walkthrough & Checklist

### Minimal Multi-Size Module (`src/modules/hello-feed/index.tsx`)
```tsx
import { useEffect, useState } from "preact/hooks";
import type {
  LoadedTheanineModule,
  ModuleFullViewProps,
  ModuleWidgetProps,
} from "@/sdk/modules/types";
import { useFocusable, useFocusTrap } from "@/sdk/tv-nav/hooks";

function HelloWidget({ size, storage }: ModuleWidgetProps) {
  const [label] = useState(() => storage.get("label", "Living Room"));

  if (size === "compact" || size === "compact-wide" || size === "compact-full") {
    return (
      <div className="flex h-full items-center justify-between space-x-3">
        <span className="truncate text-sm font-extrabold text-hearth-text">{label}</span>
        <span className="shrink-0 text-xs font-semibold text-hearth-focus">LIVE</span>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col justify-between">
      <div className="text-xs font-bold uppercase tracking-wider text-hearth-muted">
        Status
      </div>
      <div className="text-2xl font-extrabold text-hearth-text">{label}</div>
    </div>
  );
}

function HelloFullView({ storage, goHome }: ModuleFullViewProps) {
  useFocusTrap("hello-fullview", true);
  const [label, setLabel] = useState(() => storage.get("label", "Living Room"));

  const backBtn = useFocusable({
    id: "hello-back",
    groupId: "hello-fullview",
    row: 0,
    col: 0,
    onSelect: goHome,
  });

  const toggleBtn = useFocusable({
    id: "hello-toggle",
    groupId: "hello-fullview",
    row: 1,
    col: 0,
    onSelect: () => {
      const next = label === "Living Room" ? "Studio" : "Living Room";
      setLabel(next);
      storage.set("label", next);
    },
  });

  return (
    <div className="flex h-full flex-col space-y-6">
      <div className="flex items-center space-x-4">
        <button
          type="button"
          data-focused={backBtn.focused}
          onMouseEnter={backBtn.focusSelf}
          onClick={goHome}
          className="th-pill px-4 py-2 text-sm font-bold text-hearth-text"
        >
          ← Home
        </button>
        <h1 className="text-2xl font-extrabold text-hearth-text">Hello Module</h1>
      </div>

      <button
        type="button"
        data-focused={toggleBtn.focused}
        onMouseEnter={toggleBtn.focusSelf}
        onClick={() => toggleBtn.focusSelf()}
        className="th-tile max-w-sm p-5 text-left"
      >
        <div className="text-xs text-hearth-muted">Active Label</div>
        <div className="text-lg font-bold text-hearth-text">{label}</div>
      </button>
    </div>
  );
}

export const Widget = HelloWidget;
export const FullView = HelloFullView;

const mod: LoadedTheanineModule = { Widget, FullView };
export default mod;
```

### Pre-Release Module Checklist
- [ ] Registered lazily in `src/modules/catalog.ts` via `() => import(...)` (zero static imports).
- [ ] Manifest passes `validateManifest()` (`id` regex, `supportedSizes`, `defaultSize`, `permissions`).
- [ ] Widget adapts cleanly to every footprint declared in `supportedSizes` (including `1×1` `compact` if listed) without inner `<button>` tags or overflow clipping.
- [ ] `FullView` uses `useFocusTrap` and registers all interactive controls via `useFocusable` with clean `(row, col)` coordinates.
- [ ] Timers, listeners, and pollers pause when `document.hidden === true` and clean up on unmount.
- [ ] `npm run verify:safety` passes with **0 errors**.
