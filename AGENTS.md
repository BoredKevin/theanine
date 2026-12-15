# Theanine — Agentic Coding Guidelines

## Architecture: Ultra-Lean Vite + Preact TV Runtime
- **Stack:** Vite 6 + Preact 10 + TypeScript (strict) + Tailwind CSS v3.4 (`browserslist: ["chrome >= 68"]`). Zero backend, zero Convex, zero auth in the core shell.
- **Lazy Modules:** Every installable feature registers a `LazyModuleEntry` (`loader: () => import(...)`) in `src/modules/catalog.ts`. Never eagerly import optional modules into the root bundle.
- **Home Overlay:** Only one module may own the middle `HomeOverlay` stage at a time (`activeOverlayModuleId` in `LayoutPreset`).
- **No Persistent Background Loops:** The home clock ticks once per minute; modules must clean up timers/sockets on unmount and pause polling/canvas on `document.hidden`.

## Visual Style: Cozy Tactile (Zero-Blur) + Inline Vector Backdrops
- Never use `backdrop-filter: blur()` or large animated blur `box-shadow`s.
- Use `.th-tile`, `.th-pill`, and `.th-btn-primary` in `src/styles/globals.css`.
- Keep vector backgrounds in `src/components/VectorBackdrop.tsx` low-node-count, static SVG (zero idle CPU).

## Smart TV Chromium 68+ & Safety Rules
- Never use `flex gap-*` (use `space-x-*`/`space-y-*`; CSS Grid `gap` is fine).
- Never use `inset-*` shorthand (use explicit `top-0 right-0 bottom-0 left-0`).
- Never use CSS `clamp()` (use responsive font classes).
- Use `0px`-blur rounded `box-shadow` focus rings instead of `outline` on rounded cards.
- Never use `eval`, `new Function`, `innerHTML`, `dangerouslySetInnerHTML`, or `document.write`.
- Always run `npm run verify:safety && npm run typecheck && npm run build` before finishing a task.
