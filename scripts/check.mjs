// Checks the pages before they reach production. Run: node scripts/check.mjs
// 1. Every file in site/ is listed in kustomization.yaml, and every listed file exists.
// 2. Every local link in site/index.html points to a page in site/.
// 3. The inline <script> blocks of every page have no syntax error.
// 4. All pages together fit into one ConfigMap (limit 1 MiB, we stop at 900 KiB).
import { readFileSync, readdirSync, statSync } from "node:fs";
import { Script } from "node:vm";

const errors = [];
const pages = readdirSync("site").filter((f) => !f.startsWith("."));
const kust = readFileSync("kustomization.yaml", "utf8");
const listed = [...kust.matchAll(/^\s*-\s*site\/(\S+)\s*$/gm)].map((m) => m[1]);

for (const p of pages) if (!listed.includes(p)) errors.push(`site/${p} is not listed in kustomization.yaml`);
for (const p of listed) if (!pages.includes(p)) errors.push(`kustomization.yaml lists site/${p}, which does not exist`);
for (const p of pages) if (!/^[A-Za-z0-9._-]+$/.test(p)) errors.push(`site/${p}: use only letters, digits, '.', '_' and '-' in file names`);

const index = readFileSync("site/index.html", "utf8");
for (const [, href] of index.matchAll(/href="([^"#?]+)/g)) {
  if (/^[a-z]+:/i.test(href) || href.startsWith("/")) continue;
  if (!pages.includes(href)) errors.push(`site/index.html links to ${href}, which is not in site/`);
}

for (const p of pages.filter((f) => f.endsWith(".html"))) {
  const html = readFileSync(`site/${p}`, "utf8");
  for (const [, attrs, code] of html.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g)) {
    if (attrs && /\bsrc=|type="(?!text\/javascript)/.test(attrs)) continue;
    try { new Script(code, { filename: `site/${p}` }); } catch (e) { errors.push(`site/${p}: ${e.message}`); }
  }
}

const total = pages.reduce((s, p) => s + statSync(`site/${p}`).size, 0);
if (total > 900 * 1024) errors.push(`site/ has ${total} bytes; a ConfigMap holds at most 1 MiB`);

if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log(`ok: ${pages.length} files, ${total} bytes`);
