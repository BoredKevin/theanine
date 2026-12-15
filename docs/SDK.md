# Theanine Core SDK Reference

Theanine is an ultra-lean Smart TV shell (~15–20 KB initial JS) exposing five small, zero-overhead SDK modules under `src/sdk/`.

## 1. Authoring a Lazy Module (`HomeTile`, `HomeOverlay`, `FullView`)
Create `src/modules/<your-module>/index.tsx` exporting `HomeTile`, plus optional `HomeOverlay` (for synced lyrics or lightweight canvas in the open middle stage) and optional `FullView`:

```tsx
import type { LoadedTheanineModule } from "@/sdk/modules/types";

export const HomeTile: LoadedTheanineModule["HomeTile"] = ({ device, storage }) => {
  const status = storage.get("status", "Ready");
  return (
    <div className="flex h-full w-full flex-col justify-between">
      <div className="text-xs text-hearth-muted">{device.deviceId}</div>
      <div className="text-xl font-bold text-hearth-text">{status}</div>
    </div>
  );
};

export const HomeOverlay: LoadedTheanineModule["HomeOverlay"] = () => (
  <div className="max-w-2xl text-center">
    <p className="text-sm text-hearth-muted">Previous lyric line...</p>
    <p className="mt-1 text-2xl font-extrabold text-hearth-text">Current active lyric line</p>
    <p className="mt-1 text-sm text-hearth-muted">Next lyric line...</p>
  </div>
);

export const FullView: LoadedTheanineModule["FullView"] = () => (
  <div className="th-tile flex flex-1 flex-col justify-between p-8">
    <h1 className="text-3xl font-extrabold">Full Screen View</h1>
    <p className="text-hearth-muted">Press Back on your TV remote to return Home.</p>
  </div>
);
```

Register it lazily in `src/modules/catalog.ts`:

```ts
import { registerLazyModule } from "@/sdk/modules/registry";

registerLazyModule({
  manifest: {
    id: "bkev.mediabox",
    name: "MediaBox",
    version: "1.0.0",
    description: "Synced lyrics & Watchparty.",
    permissions: ["deviceId", "storage", "network"],
    hasHomeOverlay: true,
  },
  loader: () => import("./mediabox"),
});
```

## 2. Home Overlay Performance Rules
- Only **one** module owns the `HomeOverlay` stage at a time (`activeOverlayModuleId`).
- For lyrics, use plain DOM text transitioning on line change (near-zero CPU).
- For `<canvas>` drawing, render at half resolution (`640x360` CSS-scaled), cap to 20–30 FPS, and pause on `document.hidden`.

## 3. TV Remote & D-Pad Navigation (`src/sdk/tv-nav/hooks.tsx`)
- **`useFocusable({ id, groupId, row, col, disabled?, onSelect? })`** — O(1) zero-DOM-read focus registration. Bind `data-focused={focused}` for automatic Cozy Tactile focus rings.
- **`useFocusTrap(groupId, active)`** — Traps D-pad focus inside drawers/modals and restores focus on close.
- **`useTvAction(handler)`** — Intercepts normalized TV actions (`UP`, `DOWN`, `LEFT`, `RIGHT`, `SELECT`, `BACK`, `EDIT_MODE`, `HOME`, `MENU`, `MEDIA_PLAY_PAUSE`).

## 4. Persistent Hardware `deviceId` (`src/sdk/identity/use-device.ts`)
- **`useTheanineDevice()`** returns `{ deviceId, tier, deviceName }`.
- 3-tier resolution: Samsung Tizen `getDuid()` -> LG webOS `LGUDID` -> deterministic pure-JS SHA-256 hardware/WebGL/UA/screen fingerprint pinned in `localStorage` + `IndexedDB`.

## 5. Scoped Module Storage (`src/sdk/storage/scoped-storage.ts`)
Each mounted module receives `storage`: `get(key, fallback)`, `set(key, value)` (256 KB cap + prototype-pollution guard), `remove(key)`, and `clearAll()`.

## 6. Cozy Tactile Theme Tokens (`src/styles/globals.css`)
- `--th-surface-top`, `--th-surface-bot`, `--th-surface-border`, `--th-accent-top`, `--th-accent-bot`, `--th-text-primary`, `--th-text-muted`, `--th-focus-ring`
- Utility classes: `.th-tile`, `.th-pill`, `.th-btn-primary`
