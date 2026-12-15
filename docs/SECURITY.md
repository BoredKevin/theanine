# Theanine Security & Safety Model

## 1. Built-In Defenses (Enforced in Core)
1. **Strict Content Security Policy (`index.html`):** Blocks `eval()`, `new Function()`, inline `<script>` injection, `<object>`, and arbitrary remote script loads (`script-src 'self'`).
2. **Error Boundary Isolation (`ModuleErrorBoundary`):** Every module tile and full-screen view is wrapped in an Error Boundary so a runtime exception inside one module never white-screens the TV.
3. **Scoped Storage & Quota (`createScopedStorage`):** Namespaces every module under `theanine:mod:<id>:`, caps payload size at 256 KB, and blocks `__proto__` / `constructor` / `prototype` keys.
4. **Manifest Validation (`validateManifest`):** Enforces strict reverse-DNS ID format, length bounds, and an explicit permission allowlist (`deviceId`, `storage`, `network`) before registration.
5. **Hashed `deviceId`:** Raw TV firmware IDs (Tizen DUID / webOS LGUDID) are never passed directly to modules—only salted SHA-256 hashes.
6. **Automated Audit (`npm run verify:safety`):** `scripts/verify-safety.mjs` scans every file in `src/` and fails CI if unsafe DOM sinks (`eval`, `innerHTML`, `dangerouslySetInnerHTML`, `document.write`) or Chromium < 87 CSS traps (`backdrop-filter`, `flex gap-`, `inset-0`, `clamp(`) are introduced.

## 2. Honest Security Boundary for Closed-Source Modules
- **In-Process Lazy Modules (Current Default):** Because in-process ES modules share the browser `window` for maximum 60fps performance on low-RAM TVs, they are safe for **first-party and vetted/audited closed-source modules** (like your own MediaBox or curated store releases).
- **Untrusted Third-Party Closed-Source Modules (Future Option):** If you ever allow unvetted strangers to distribute obfuscated closed-source modules, isolate those specific modules inside a separate-origin `<iframe sandbox="allow-scripts">` communicating via `postMessage`—trading a small amount of RAM for hard browser-enforced process isolation.
