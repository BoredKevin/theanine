# Theanine Security & Safety Model

## 1. Built-In Defenses
1. **Strict CSP (`index.html`):** Blocks `eval()`, `new Function()`, inline `<script>`, and unauthorized remote scripts (`script-src 'self'`).
2. **Error Boundary Isolation (`ModuleErrorBoundary`):** Wraps every `HomeTile`, `HomeOverlay`, and `FullView` so a crashed module never white-screens the TV.
3. **Scoped Storage (`createScopedStorage`):** Namespaces under `theanine:mod:<id>:`, caps at 256 KB, and blocks `__proto__` / `constructor` / `prototype`.
4. **Manifest Validation (`validateManifest`):** Enforces reverse-DNS ID format and explicit permission allowlists (`deviceId`, `storage`, `network`).
5. **Hashed `deviceId`:** Raw Tizen DUID / webOS LGUDID values are always SHA-256 hashed before exposure.
6. **Automated Audit (`npm run verify:safety`):** `scripts/verify-safety.mjs` checks all source files for XSS sinks, Chromium < 87 CSS traps, and stray core backend imports.

## 2. Closed-Source Modules
- In-process lazy modules are ideal for first-party and audited closed-source modules (zero iframe RAM overhead).
- Untrusted third-party closed-source modules should be isolated in a separate-origin `<iframe sandbox="allow-scripts">` communicating via `postMessage`.
