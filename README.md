# Theanine — The cozy dashboard

Theanine is a lightweight, modular web dashboard. It's designed to run on low-end hardware, such as smart TVs and is completely modular, meaning that you can install, uninstall, or create your own modules! You can choose and pick which modules fit your needs.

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
