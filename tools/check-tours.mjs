// Every tour card opens its own page, and no picture is used twice on the tour pages or on the tour cards.
// (2026-12-30: five cards showed Rajasthan because their page did not exist, and 18 pictures were repeated.) Run: node tools/check-tours.mjs
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto'; import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), rd = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
const bad = [], pkg = rd('Package.dc.html'), cut = (a) => { const i = pkg.indexOf(a); if (i < 0) throw new Error('not found: ' + a); return pkg.slice(i, pkg.indexOf('\n    };', i)); };
const pages = new Set([...cut('const packages = {').matchAll(/^      '?([a-z-]+)'?: \{/gm)].map((m) => m[1]));
const photos = Object.fromEntries([...cut('const PKG_PHOTOS = {').matchAll(/^      '?([a-z-]+)'?: \[(.*)\],?$/gm)].map((m) => [m[1], [...m[2].matchAll(/src: '([^']+)'/g)].map((x) => x[1])]));
const seen = {}, note = (group, key, who) => { const k = group + key; if (seen[k]) bad.push(`${group}: the same picture on "${seen[k]}" and "${who}": ${key}`); else seen[k] = who; };
const look = (group, file, who) => { const f = path.join(ROOT, file); if (!fs.existsSync(f)) { bad.push(`missing picture ${file} (${who})`); return; } note(group, createHash('sha256').update(fs.readFileSync(f)).digest('hex').slice(0, 16) + ' ' + file, who); };
for (const k of pages) { if (!(photos[k] || []).length) bad.push(`the page "${k}" has no pictures`); else photos[k].forEach((f) => look('tour pages', f, k)); }
for (const k of Object.keys(photos)) if (!pages.has(k)) bad.push(`pictures for "${k}", which is not a page`);
let cards = 0; const opens = {};
for (const f of ['Domestic.dc.html', 'International.dc.html']) for (const m of rd(f).matchAll(/\{ id: '(t-[a-z]+)', slug: '([a-z-]+)'.*/g)) {
  const g = (k) => (new RegExp('\\b' + k + ": '([^']*)'").exec(m[0]) || [])[1], to = f[0] === 'D' ? m[2] : ((g('href') || '').match(/pkg=([\w-]+)/) || [])[1]; cards++;
  if (to) { if (!pages.has(to)) bad.push(`the card "${g('name')}" opens "${to}", which does not exist`); if (opens[to]) bad.push(`"${opens[to]}" and "${g('name')}" open the same page`); opens[to] = g('name'); }
  look('tour cards', g('img'), g('name'));
}
if (cards < 25 || pages.size < 25) bad.push(`only ${cards} cards and ${pages.size} pages were read: this check no longer understands the files`);
console.log(bad.length ? bad.map((x) => 'PROBLEM ' + x).join('\n') : `tours ok: ${cards} cards, ${pages.size} pages, no repeated picture`); process.exit(bad.length ? 1 : 0);
