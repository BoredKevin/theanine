# Theanine — Ultra-Lean Smart TV Dashboard & Lazy Module Runtime

A bare-essentials, pure client-side Smart TV web frontend built with **Vite + Preact + TypeScript + Tailwind CSS v3.4** (~15–20 KB initial JS) so it boots fast and runs at 60fps on any low-end Smart TV browser (LG webOS 5+, Samsung Tizen 5.5+, Android TV, Fire TV, and desktop).

- **Zero Core Backend:** No Convex, no database, and no auth inside the core shell. Individual modules (such as MediaBox) bring their own backend or account linking only when installed.
- **Zero-Overhead Lazy Modules:** Modules are code-split ES modules (`() => import(...)`). Uninstalled modules cost **0 KB of RAM** and **0 ms of JS parse time** on that TV.
- **Cozy Tactile UI (Zero Blur):** Warm top-lit gradients, `1px` warm bevels, and `0px`-blur grounded keycap lips—no `backdrop-filter: blur()`, no `flex gap-*`, no `inset-*`, no `clamp()`.

## Quick Start

```bash
npm install
npm run dev
```

Run the built-in security & Chromium 68+ compatibility verifier at any time:

```bash
npm run verify:safety
```

## Controls (TV Remote & Desktop)
- **Arrow Keys** — O(1) D-pad navigation across the top pill, 3 bottom module slots, Edit HUD, and drawers
- **Enter / Space** — `SELECT` (open Module Manager on an empty slot, launch a module's Full View, or grab/drop in Edit Mode)
- **Escape / Backspace** (TV: webOS `461`, Tizen `10009`) — `BACK` (return Home, close drawer, cancel grab, exit Edit Mode)
- **E / F2** (TV: Green / Info / Menu) — Toggle **Edit Layout Mode**
- **R** (Dev only) — Toggle Virtual TV Remote & 4% Overscan Safe-Zone guide

## Documentation
- **[SDK Reference (`docs/SDK.md`)](docs/SDK.md)** — Complete API docs for `tv-nav`, `identity` (`deviceId`), `modules`, `storage`, `stage`, and Cozy Tactile theme tokens.
- **[Security & Safety Model (`docs/SECURITY.md`)](docs/SECURITY.md)** — CSP, error boundaries, scoped storage, manifest validation, and guidance for closed-source modules.
- **[Agent Guidelines (`AGENTS.md`)](AGENTS.md)** — Rules and verification gates for AI coding agents.
