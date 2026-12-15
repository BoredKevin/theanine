# Theanine Core SDK Reference

Theanine is an ultra-lean Smart TV shell (~15–20 KB initial JS) that exposes five small, zero-overhead SDK modules under `src/sdk/`.

## 1. Authoring a Lazy Module
Create a folder under `src/modules/<your-module>/index.tsx` exporting `HomeTile` and an optional `FullView`:

```tsx
import type { LoadedTheanineModule } from "@/sdk/modules/types";

export const HomeTile: LoadedTheanineModule["HomeTile"] = ({
  device,
  storage,
  openFullView,
}) => {
  const city = storage.get("city", "Surabaya");
  return (
    <div className="flex h-full w-full flex-col justify-between">
      <div className="text-xs text-hearth-muted">{device.deviceId}</div>
      <div className="text-xl font-bold text-hearth-text">{city}</div>
    </div>
  );
};

export const FullView: LoadedTheanineModule["FullView"] = ({ goHome }) => {
  return (
    <div className="th-tile flex flex-1 flex-col justify-between p-8">
      <h1 className="text-3xl font-extrabold">Full Screen View</h1>
      <p className="text-hearth-muted">Press Back on your TV remote to return Home.</p>
    </div>
  );
};
```

Register it lazily in `src/modules/catalog.ts`:

```ts
import { registerLazyModule } from "@/sdk/modules/registry";

registerLazyModule({
  manifest: {
    id: "id.bmkg.weather",
    name: "BMKG Weather",
    version: "1.0.0",
    description: "Local forecast & earthquake alerts.",
    permissions: ["storage", "network"],
  },
  loader: () => import("./bmkg-weather"),
});
```

Because `loader` uses dynamic `import()`, Vite emits a separate chunk. TVs that do not install `id.bmkg.weather` never download or parse its JavaScript.

## 2. TV Remote & D-Pad Navigation (`src/sdk/tv-nav/hooks.tsx`)
- **`useFocusable({ id, groupId, row, col, disabled?, onSelect? })`**
  Registers any interactive element into Theanine's O(1) zero-DOM-read focus engine. Returns `{ focused, focusSelf }`. Bind `data-focused={focused}` to get the Cozy Tactile focus ring automatically.
- **`useFocusTrap(groupId, active)`**
  Constrains D-pad focus inside a modal/drawer while `active` is `true` and restores the previous focused element when closed.
- **`useTvAction(handler)`**
  Intercepts normalized TV remote actions (`UP`, `DOWN`, `LEFT`, `RIGHT`, `SELECT`, `BACK`, `EDIT_MODE`, `HOME`, `MENU`, `MEDIA_PLAY_PAUSE`). Return `true` to consume the event.

## 3. Persistent Hardware `deviceId` (`src/sdk/identity/use-device.ts`)
- **`useTheanineDevice()`** returns `{ deviceId, tier, deviceName }`.
- Resolution order:
  1. Samsung Tizen `getDuid()` -> SHA-256 (`thn_tz_<16-hex>`)
  2. LG webOS `LGUDID` -> SHA-256 (`thn_wo_<16-hex>`)
  3. Deterministic hardware/WebGL/UA/screen SHA-256 fingerprint (`thn_fp_<16-hex>`) pinned in `localStorage` + `IndexedDB`.
- Works on plain HTTP LAN origins (uses pure-JS SHA-256 instead of `crypto.subtle`).

## 4. Scoped Module Storage (`src/sdk/storage/scoped-storage.ts`)
Every mounted module receives a pre-scoped `storage` prop:
- `storage.get(key, fallback)`
- `storage.set(key, value)` (enforces 256 KB per-key limit & rejects prototype-pollution keys)
- `storage.remove(key)` / `storage.clearAll()`

## 5. Cozy Tactile Theme Tokens (`src/styles/globals.css`)
Use these CSS variables so your module adapts automatically to *Sunset Classic*, *Matcha Dusk*, *Espresso Hearth*, and *Midnight Cinema*:
- `--th-surface-top`, `--th-surface-bot`, `--th-surface-border`
- `--th-accent-top`, `--th-accent-bot`
- `--th-text-primary`, `--th-text-muted`, `--th-focus-ring`
- Utility classes: `.th-tile`, `.th-pill`, `.th-btn-primary`
