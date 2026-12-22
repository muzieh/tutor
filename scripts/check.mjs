// Checks the pages before they reach production. Run: node scripts/check.mjs
// 1. Every file in site/ is listed in kustomization.yaml, and every listed file exists.
// 2. Every local link in site/index.html points to a page in site/.
// 3. The inline <script> blocks of every page have no syntax error.
// 4. The same for site/afryka/, a course with many files: all of them are listed,
//    and its scripts have no syntax error.
// 5. All pages together fit into one ConfigMap each (limit 1 MiB, we stop at 900 KiB).
import { readFileSync, readdirSync, statSync } from "node:fs";
import { Script } from "node:vm";

const errors = [];
const pages = readdirSync("site").filter((f) => !f.startsWith(".") && f !== "afryka");
const afryka = readdirSync("site/afryka").map((f) => `afryka/${f}`);
const kust = readFileSync("kustomization.yaml", "utf8");
const listed = [...kust.matchAll(/^\s*-\s*site\/(\S+)\s*$/gm)].map((m) => m[1]);

for (const p of [...pages, ...afryka]) if (!listed.includes(p)) errors.push(`site/${p} is not listed in kustomization.yaml`);
for (const p of listed) if (![...pages, ...afryka].includes(p)) errors.push(`kustomization.yaml lists site/${p}, which does not exist`);
for (const p of [...pages, ...afryka]) if (!/^(afryka\/)?[A-Za-z0-9._-]+$/.test(p)) errors.push(`site/${p}: use only letters, digits, '.', '_' and '-' in file names`);

const index = readFileSync("site/index.html", "utf8");
for (const [, href] of index.matchAll(/href="([^"#?]+)/g)) {
  if (/^[a-z]+:/i.test(href) || href.startsWith("/")) continue;
  if (![...pages, ...afryka].includes(href)) errors.push(`site/index.html links to ${href}, which is not in site/`);
}

for (const p of pages.filter((f) => f.endsWith(".html"))) {
  const html = readFileSync(`site/${p}`, "utf8");
  for (const [, attrs, code] of html.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g)) {
    if (attrs && /\bsrc=|type="(?!text\/javascript)/.test(attrs)) continue;
    try { new Script(code, { filename: `site/${p}` }); } catch (e) { errors.push(`site/${p}: ${e.message}`); }
  }
}

for (const p of afryka.filter((f) => f.endsWith(".js"))) {
  try { new Script(readFileSync(`site/${p}`, "utf8"), { filename: `site/${p}` }); } catch (e) { errors.push(`site/${p}: ${e.message}`); }
}

// Files other than text are stored as base64 in a ConfigMap, a third larger.
const size = (list) => list.reduce((s, p) => s + Math.ceil(statSync(`site/${p}`).size * (p.endsWith(".woff2") ? 4 / 3 : 1)), 0);
const total = size(pages), totalAfryka = size(afryka);
if (total > 900 * 1024) errors.push(`site/ has ${total} bytes; a ConfigMap holds at most 1 MiB`);
if (totalAfryka > 900 * 1024) errors.push(`site/afryka/ has ${totalAfryka} bytes; a ConfigMap holds at most 1 MiB`);

if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log(`ok: ${pages.length} pages, ${total} bytes; afryka: ${afryka.length} files, ${totalAfryka} bytes`);
