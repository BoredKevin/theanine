import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(process.cwd(), "src");
const INDEX_HTML = path.resolve(process.cwd(), "index.html");
const CATALOG_TS = path.resolve(process.cwd(), "src/modules/catalog.ts");

const UNSAFE_PATTERNS = [
  { name: "eval()", regex: /\beval\s*\(/ },
  { name: "new Function()", regex: /\bnew\s+Function\s*\(/ },
  { name: "dangerouslySetInnerHTML", regex: /dangerouslySetInnerHTML/ },
  { name: "innerHTML assignment", regex: /\.innerHTML\s*=/ },
  { name: "document.write()", regex: /document\.write\s*\(/ },
  { name: "backdrop-filter (TV GPU trap)", regex: /backdrop-filter|backdrop-blur/ },
  { name: "flex gap-* (broken < Chrome 84)", regex: /\bflex\b[^"'`]*\bgap-/ },
  { name: "inset-* shorthand (broken < Chrome 87)", regex: /\binset-(?:0|\[)/ },
  { name: "CSS clamp() (broken < Chrome 79)", regex: /clamp\s*\(/ },
  { name: "Convex import in core shell", regex: /from\s+["']convex/ },
];

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (/\.(ts|tsx|css|js|mjs)$/.test(entry.name)) out.push(full);
  }
  return out;
}

const files = walk(ROOT);
const failures = [];

for (const file of files) {
  const content = fs.readFileSync(file, "utf8");
  for (const rule of UNSAFE_PATTERNS) {
    if (rule.regex.test(content)) {
      failures.push(`${path.relative(process.cwd(), file)} -> ${rule.name}`);
    }
  }
}

const html = fs.readFileSync(INDEX_HTML, "utf8");
if (!html.includes("Content-Security-Policy") || !html.includes("script-src 'self'")) {
  failures.push("index.html -> Missing strict Content-Security-Policy (script-src 'self')");
}

if (fs.existsSync(CATALOG_TS)) {
  const catalogSrc = fs.readFileSync(CATALOG_TS, "utf8");
  if (/^\s*import\s+.+\s+from\s+["']\.\//m.test(catalogSrc)) {
    failures.push("src/modules/catalog.ts -> Eager static import of a module detected (must use dynamic import())");
  }
}

if (failures.length > 0) {
  console.error("SAFETY AUDIT FAILED:\n" + failures.map((f) => "  - " + f).join("\n"));
  process.exit(1);
}

console.log(`SAFETY AUDIT PASSED: Scanned ${files.length} source files + CSP header + lazy catalog — 0 vulnerabilities or TV traps found.`);
