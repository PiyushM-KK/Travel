// Collects the files the public website is made of into one folder; .github/workflows/pages.yml publishes that folder and
// nothing else. A safe list, not a block list: a new note, script or folder stays off the website until it is named here.
//   node tools/build-site.mjs <new folder>
// It stops (and the live site stays as it is) when a page asks for one of our own files that is not in the folder.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = path.resolve(process.argv[2] || '_site');
const ROOT_FILES = /^[^.][^/]*\.(?:html|js|css|ico|png|jpe?g|webp|avif|svg|webmanifest|xml|txt)$/i; // pages, scripts, styles, icons, robots/sitemap
const EXTRA = ['CNAME', '.image-slots.state.json']; // the domain; the picture slots two pages read
const FOLDERS = ['images', 'uploads'];
const NOT_PUBLIC = ['live.html']; // a preview tool for our own computers
if (fs.existsSync(OUT)) { console.error('the folder already exists: ' + OUT); process.exit(1); }
fs.mkdirSync(OUT, { recursive: true });
const files = fs.readdirSync(ROOT, { withFileTypes: true }).filter((e) => e.isFile() && !NOT_PUBLIC.includes(e.name) && (ROOT_FILES.test(e.name) || EXTRA.includes(e.name))).map((e) => e.name);
for (const f of files) fs.copyFileSync(path.join(ROOT, f), path.join(OUT, f));
for (const d of FOLDERS) fs.cpSync(path.join(ROOT, d), path.join(OUT, d), { recursive: true, filter: (p) => !/\.md$/i.test(p) });
for (const f of ['index.html', 'offers.html', 'CNAME', 'support.js', 'AssistantWidget.dc.html']) if (!fs.existsSync(path.join(OUT, f))) { console.error('missing: ' + f); process.exit(1); }
const missing = new Set();
for (const f of files.filter((x) => /\.(?:html|js|css)$/i.test(x))) {
  const src = fs.readFileSync(path.join(OUT, f), 'utf8');
  for (const m of src.matchAll(/(?:(?:src|href|from)\s*=\s*|url\(\s*|["'`(])["']?((?:\.\/)?[A-Za-z0-9_][A-Za-z0-9_ %./-]*\.(?:html|js|css|webp|jpe?g|png|avif|svg|ico))(?=[?#"'`)])/g)) {
    const p = decodeURIComponent(m[1].replace(/^\.\//, ''));
    if (fs.existsSync(path.join(ROOT, p)) && !fs.existsSync(path.join(OUT, p))) missing.add(`${f} -> ${p}`);
  }
}
if (missing.size) { console.error('a page asks for a file that would not be published:\n' + [...missing].join('\n')); process.exit(1); }
console.log(`${files.length} root files and ${FOLDERS.join(', ')} ready in ${OUT}`);
