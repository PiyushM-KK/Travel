/**
 * reel-banners.js - the banner SHAPES of the five Reel looks (owner, 2026-12-29: "different styles of banner ... in
 * various forms"). One look, one physical thing: a leather luggage tag, a wooden signpost, a cloth ribbon under a
 * round medallion, a postage stamp, a boarding pass. Drawn here with real texture and light; card.js puts the
 * words and the region's object (reel-objects.js) on top.
 */
const { surface } = require("./reel-objects");

const DEFS = `${surface("wood", "0.006 0.16", 2.6, 60, 4)}${surface("leather", "0.35", 1.3, 64)}${surface("paper", "0.8", 0.5, 70)}${surface("cloth", "0.9 0.5", 0.9, 66)}
<filter id="sh" x="-10%" y="-20%" width="120%" height="150%"><feGaussianBlur stdDeviation="7"/></filter>`;
const PAD = 14; // room for the soft shadow around each shape
const doc = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w + 2 * PAD}" height="${h + 2 * PAD}" viewBox="${-PAD} ${-PAD} ${w + 2 * PAD} ${h + 2 * PAD}"><defs>${DEFS}</defs>${body}</svg>`;
const shadow = (d) => `<path d="${d}" fill="#000" opacity=".5" transform="translate(3 7)" filter="url(#sh)"/>`;
const n = (v) => Number(v.toFixed(1));

/** Row of round bites along a straight edge, as even-odd holes. */
const bites = (x1, y1, x2, y2, r, gap) => {
  const len = Math.hypot(x2 - x1, y2 - y1), k = Math.max(1, Math.round(len / gap));
  return Array.from({ length: k }, (_, i) => { const t = (i + 0.5) / k, x = n(x1 + (x2 - x1) * t), y = n(y1 + (y2 - y1) * t); return `M${x - r} ${y} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z`; }).join(" ");
};

const SHAPES = {
  /** Leather luggage tag with an eyelet and a cord. `up`: the eyelet is at the top (closing card). */
  tag(w, h, { up } = {}) {
    const c = 58, d = up ? `M${c} 0 H${w - c} L${w} ${c} V${h - 22} Q${w} ${h} ${w - 22} ${h} H22 Q0 ${h} 0 ${h - 22} V${c} Z`
      : `M${c} 0 H${w - 22} Q${w} 0 ${w} 22 V${h - 22} Q${w} ${h} ${w - 22} ${h} H${c} L0 ${h - c} V${c} Z`;
    const ex = up ? w / 2 : 44, ey = up ? 42 : h / 2;
    const inset = `<g transform="translate(13 13) scale(${n4((w - 26) / w)} ${n4((h - 26) / h)})"><path d="${d}" fill="none" stroke="#f3d9a8" stroke-width="3.5" stroke-dasharray="15 9" opacity=".9"/></g>`;
    return doc(w, h, `${shadow(d)}<path d="${d}" fill="#8a4b22" filter="url(#leather)"/><path d="${d}" fill="none" stroke="#4d260d" stroke-width="5"/>${inset}
<circle cx="${ex}" cy="${ey}" r="22" fill="#d9a441"/><circle cx="${ex}" cy="${ey}" r="22" fill="none" stroke="#7a5510" stroke-width="3"/><circle cx="${ex}" cy="${ey}" r="11" fill="#24120a"/>
<path d="${up ? `M${ex} ${ey} C${ex - 40} 6 ${ex + 60} 0 ${ex + 14} ${ey - 4}` : `M${ex} ${ey} C6 ${ey - 34} 4 ${ey + 40} ${ex - 2} ${ey + 12}`}" fill="none" stroke="#efe3c8" stroke-width="7" stroke-linecap="round"/>`);
  },
  /** One plank cut to an arrow. dir "right" | "left" | "none" (a plain board with bolts). */
  plank(w, h, { dir = "right", tone = "#a8703a" } = {}) {
    const t = Math.min(h / 2, 62);
    const d = dir === "right" ? `M0 6 L${w - t} 0 L${w} ${h / 2} L${w - t} ${h} L4 ${h - 5} L10 ${h / 2} Z`
      : dir === "left" ? `M${w} 6 L${t} 0 L0 ${h / 2} L${t} ${h} L${w - 4} ${h - 5} L${w - 10} ${h / 2} Z` : `M0 5 L${w} 0 L${w - 5} ${h} L6 ${h - 4} Z`;
    return doc(w, h, `${shadow(d)}<path d="${d}" fill="${tone}" filter="url(#wood)"/><path d="${d}" fill="none" stroke="#43240d" stroke-width="5" stroke-linejoin="round"/><path d="M${dir === "left" ? t : 6} 7 H${dir === "right" ? w - t : w - 6}" stroke="#ffe2b0" stroke-width="3" opacity=".6"/>`);
  },
  /** The signpost's pole. */
  pole(w, h) {
    return doc(w, h, `<rect x="4" y="6" width="${w}" height="${h}" fill="#000" opacity=".45" filter="url(#sh)"/><rect width="${w}" height="${h}" rx="6" fill="#7c4d25" filter="url(#wood)"/><rect width="${n(w * 0.3)}" height="${h}" fill="#fff" opacity=".12"/><rect x="${n(w * 0.68)}" width="${n(w * 0.32)}" height="${h}" fill="#000" opacity=".32"/>`);
  },
  /** Round medallion with a rope rim. */
  medallion(w, h, { accent = "#F4A21E" } = {}) {
    const r = w / 2, ticks = Array.from({ length: 60 }, (_, i) => { const a = (i * 6 * Math.PI) / 180; return `<path d="M${n(r + (r - 6) * Math.cos(a))} ${n(r + (r - 6) * Math.sin(a))} L${n(r + (r - 24) * Math.cos(a + 0.07))} ${n(r + (r - 24) * Math.sin(a + 0.07))}" stroke="#7a5510" stroke-width="4"/>`; }).join("");
    return doc(w, h, `<circle cx="${r + 3}" cy="${r + 8}" r="${r}" fill="#000" opacity=".5" filter="url(#sh)"/><circle cx="${r}" cy="${r}" r="${r}" fill="#d9a441" filter="url(#cloth)"/>${ticks}<circle cx="${r}" cy="${r}" r="${r - 2}" fill="none" stroke="#7a5510" stroke-width="4"/>
<circle cx="${r}" cy="${r}" r="${r - 28}" fill="#FFF7EC" filter="url(#paper)"/><circle cx="${r}" cy="${r}" r="${r - 28}" fill="none" stroke="#7a5510" stroke-width="4"/><circle cx="${r}" cy="${r}" r="${r - 42}" fill="none" stroke="${accent === "#FFFFFF" ? "#E0451F" : accent}" stroke-width="4" stroke-dasharray="2 12" stroke-linecap="round"/>`);
  },
  /** Cloth ribbon with folded swallow tails. The words go on the middle part, 92 px in from each end. */
  ribbon(w, h, { color = "#b3201f" } = {}) {
    const f = 92, dy = 26, mid = `M${f - 26} 0 H${w - f + 26} V${h - dy} H${f - 26} Z`;
    const tail = (m) => `<g ${m ? `transform="translate(${w} 0) scale(-1 1)"` : ""}><path d="M0 ${dy} H${f + 20} V${h} H0 L34 ${(h + dy) / 2} Z" fill="${color}" filter="url(#cloth)"/><path d="M0 ${dy} H${f + 20} V${h} H0 L34 ${(h + dy) / 2} Z" fill="#000" opacity=".3"/><path d="M${f - 26} ${h - dy} H${f + 20} V${h} Z" fill="#3a0808"/></g>`;
    return doc(w, h, `${shadow(mid)}${tail(0)}${tail(1)}<path d="${mid}" fill="${color}" filter="url(#cloth)"/><path d="M${f - 26} 11 H${w - f + 26} M${f - 26} ${h - dy - 11} H${w - f + 26}" stroke="#ffd98a" stroke-width="3.5" stroke-dasharray="14 8"/>`);
  },
  /** Perforated postage stamp. */
  stamp(w, h, { accent = "#E0451F" } = {}) {
    const r = 7, g = 21, d = `M0 0 H${w} V${h} H0 Z ${bites(0, 0, w, 0, r, g)} ${bites(0, h, w, h, r, g)} ${bites(0, 0, 0, h, r, g)} ${bites(w, 0, w, h, r, g)}`;
    return doc(w, h, `<rect x="4" y="7" width="${w - 6}" height="${h - 8}" fill="#000" opacity=".45" filter="url(#sh)"/><mask id="m"><rect width="${w}" height="${h}" fill="#fff"/><path d="${d.replace(/^[^Z]*Z /, "")}" fill="#000"/></mask>
<g mask="url(#m)"><rect width="${w}" height="${h}" fill="#fffdf8"/><rect x="16" y="16" width="${w - 32}" height="${h - 32}" fill="${accent}" filter="url(#paper)"/><rect x="16" y="16" width="${w - 32}" height="${h - 32}" fill="#fff" opacity=".74"/><rect x="16" y="16" width="${w - 32}" height="${h - 32}" fill="none" stroke="${accent}" stroke-width="4"/></g>`);
  },
  /** The big stamp around the footage: cream paper with a see-through window and perforated outer edges. */
  stampFrame(w, h, { win } = {}) {
    const r = 9, g = 27;
    return doc(w, h, `<mask id="m"><rect width="${w}" height="${h}" fill="#fff"/><rect x="${win.x}" y="${win.y}" width="${win.w}" height="${win.h}" fill="#000"/><path d="${bites(0, 0, w, 0, r, g)} ${bites(0, h, w, h, r, g)} ${bites(0, 0, 0, h, r, g)} ${bites(w, 0, w, h, r, g)}" fill="#000"/></mask><g mask="url(#m)"><rect width="${w}" height="${h}" fill="#FFF7EC" filter="url(#paper)"/></g>`);
  },
  /** Wavy cancellation mark, as if the post office had stamped it. */
  postmark(w, h) {
    const waves = [0, 1, 2, 3].map((i) => `<path d="M${h} ${n(h * 0.28 + i * h * 0.15)} q20 -13 40 0 t40 0 t40 0 t40 0" fill="none"/>`).join("");
    return doc(w, h, `<g stroke="#2a1510" stroke-width="3.5" opacity=".55" fill="none"><circle cx="${h / 2}" cy="${h / 2}" r="${h / 2 - 3}"/><circle cx="${h / 2}" cy="${h / 2}" r="${h / 2 - 15}"/>${waves}</g>`);
  },
  /** Boarding pass: round notches where the stub tears off, and a coloured strip on top. `cut` = x (or y) of the tear line. */
  pass(w, h, { accent = "#F7C645", cut, down } = {}) {
    const r = 22, R = 26, holes = down ? `M${-r} ${cut} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z M${w - r} ${cut} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z`
      : `M${cut - r} 0 a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z M${cut - r} ${h} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z`;
    return doc(w, h, `<mask id="m"><rect width="${w}" height="${h}" rx="${R}" fill="#fff"/><path d="${holes}" fill="#000"/></mask><rect x="3" y="7" width="${w - 6}" height="${h}" rx="${R}" fill="#000" opacity=".5" filter="url(#sh)"/>
<g mask="url(#m)"><rect width="${w}" height="${h}" fill="#FFF7EC" filter="url(#paper)"/><rect width="${w}" height="58" fill="${accent}"/><path d="${down ? `M34 ${cut} H${w - 34}` : `M${cut} 34 V${h - 34}`}" stroke="#2a1510" stroke-width="4" stroke-dasharray="4 13" stroke-linecap="round"/></g>`);
  },
};
function n4(v) { return Number(v.toFixed(4)); }

const cache = new Map();
/** A shape as { src, pad }: draw it at (x - pad, y - pad), sized w + 2 pad by h + 2 pad. */
function shapeUri(kind, w, h, opts = {}) {
  if (!SHAPES[kind]) throw new Error(`unknown banner shape "${kind}"`);
  const key = JSON.stringify([kind, w, h, opts]);
  if (!cache.has(key)) {
    const { Resvg } = require("@resvg/resvg-js");
    cache.set(key, "data:image/png;base64," + Buffer.from(new Resvg(SHAPES[kind](w, h, opts), { background: "rgba(0,0,0,0)" }).render().asPng()).toString("base64"));
  }
  return cache.get(key);
}

module.exports = { SHAPES: Object.keys(SHAPES), shapeUri, PAD };
