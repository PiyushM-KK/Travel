/**
 * reel-banners.js - the banner SHAPES of the Reel looks. Every banner over the footage is one low strip of clear water
 * glass in the look's own outline (luggage tag, signpost arrow, drop, stamp, boarding pass), because the owner wants the
 * place, not the banner, to stand out (2026-12-29). The postcard look also has its paper frame, stamp and postmark.
 * card.js puts the words and the region's object (reel-objects.js) on top.
 */
const { surface } = require("./reel-objects");

const DEFS = `${surface("paper", "0.8", 0.5, 70)}
<filter id="sh" x="-10%" y="-20%" width="120%" height="150%"><feGaussianBlur stdDeviation="7"/></filter>`;
const PAD = 14; // room for the soft shadow around each shape
const doc = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w + 2 * PAD}" height="${h + 2 * PAD}" viewBox="${-PAD} ${-PAD} ${w + 2 * PAD} ${h + 2 * PAD}"><defs>${DEFS}</defs>${body}</svg>`;
const n = (v) => Number(v.toFixed(1));

/** Row of round bites along a straight edge, as even-odd holes. */
const bites = (x1, y1, x2, y2, r, gap) => {
  const len = Math.hypot(x2 - x1, y2 - y1), k = Math.max(1, Math.round(len / gap));
  return Array.from({ length: k }, (_, i) => { const t = (i + 0.5) / k, x = n(x1 + (x2 - x1) * t), y = n(y1 + (y2 - y1) * t); return `M${x - r} ${y} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z`; }).join(" ");
};

const SHAPES = {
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
};
/**
 * The closing banner (owner, 2026-12-29: the last one "covers entire view ... use glass water banner design or any
 * more transparent"): the look's own outline in clear glass, part filled with water. The view shows through it.
 */
const GLASS = {
  tag: (w, h) => { const c = Math.min(58, n(h * 0.28)), r = Math.min(34, n(h * 0.2)); return `M${c} 0 H${w - r} Q${w} 0 ${w} ${r} V${h - r} Q${w} ${h} ${w - r} ${h} H${c} L0 ${h - c} V${c} Z`; },
  sign: (w, h) => `M22 0 H${w - Math.min(66, h * 0.36)} L${w} ${h / 2} L${w - Math.min(66, h * 0.36)} ${h} H22 Q0 ${h} 0 ${h - 22} V22 Q0 0 22 0 Z`,
  drop: (w, h) => `M${h / 4} 0 H${w - h / 4} A${h / 4} ${h / 4} 0 0 1 ${w} ${h / 4} V${h * 0.75} A${h / 4} ${h / 4} 0 0 1 ${w - h / 4} ${h} H${h / 4} A${h / 4} ${h / 4} 0 0 1 0 ${h * 0.75} V${h / 4} A${h / 4} ${h / 4} 0 0 1 ${h / 4} 0 Z`,
  stamp: (w, h) => { // scalloped all round, like a stamp's edge
    const r = Math.min(13, n(h * 0.07)), side = (len) => { const k = Math.round(len / 38); return [k, len / k]; }, [a, p] = side(w), [b, q] = side(h);
    const run = (k, s, dx, dy) => Array.from({ length: k }, () => `l${n(dx * (s / 2 - r))} ${n(dy * (s / 2 - r))} a${r} ${r} 0 0 0 ${2 * r * dx} ${2 * r * dy} l${n(dx * (s / 2 - r))} ${n(dy * (s / 2 - r))}`).join(" ");
    return `M0 0 ${run(a, p, 1, 0)} ${run(b, q, 0, 1)} ${run(a, p, -1, 0)} ${run(b, q, 0, -1)} Z`;
  },
  pass: (w, h) => { const R = Math.min(34, n(h * 0.22)), c = n(h * 0.4), r = Math.min(22, n(h * 0.13)); return `M${R} 0 H${w - R} Q${w} 0 ${w} ${R} V${c - r} a${r} ${r} 0 0 0 0 ${2 * r} V${h - R} Q${w} ${h} ${w - R} ${h} H${R} Q0 ${h} 0 ${h - R} V${c + r} a${r} ${r} 0 0 0 0 ${-2 * r} V${R} Q0 0 ${R} 0 Z`; },
};
SHAPES.glass = (w, h, { form = "drop", water = 0.68, tint = 1 } = {}) => {
  const k = Math.min(1, h / 300), d = GLASS[form](w, h), y = h * water, wave = (dy, a) => `M0 ${n(y + dy * k)} ${Array.from({ length: 6 }, (_, i) => `q${n(w / 24)} ${n((i % 2 ? a : -a) * k)} ${n(w / 12)} 0 t${n(w / 12)} 0`).join(" ")}`;
  const bubbles = [[0.12, 0.93, 6], [0.15, 0.9, 3], [0.33, 0.94, 4], [0.52, 0.93, 6], [0.71, 0.94, 4], [0.88, 0.92, 7], [0.91, 0.945, 3]]
    .map(([a, b, r]) => `<g transform="translate(${n(a * w)} ${n(b * h)})"><circle r="${r}" fill="#fff" fill-opacity=".18" stroke="#fff" stroke-opacity=".75" stroke-width="1.6"/><circle cx="${-r / 3}" cy="${-r / 3}" r="${r / 4}" fill="#fff"/></g>`).join("");
  return doc(w, h, `<clipPath id="g"><path d="${d}"/></clipPath>
<linearGradient id="body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b2d44" stop-opacity="${n4(0.16 * tint)}"/><stop offset="1" stop-color="#06263d" stop-opacity="${n4(0.24 * tint)}"/></linearGradient>
<linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#38c6f4" stop-opacity=".26"/><stop offset="1" stop-color="#0a5fd0" stop-opacity=".42"/></linearGradient>
<linearGradient id="rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".35" stop-color="#d8f3ff" stop-opacity=".45"/><stop offset=".65" stop-color="#8fdcff" stop-opacity=".4"/><stop offset="1" stop-color="#fff" stop-opacity=".9"/></linearGradient>
<linearGradient id="gleam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<g clip-path="url(#g)"><path d="${d}" fill="url(#body)"/>
<path d="${wave(-9, 13)} V${h} H0 Z" fill="#8be4ff" opacity=".22"/><path d="${wave(0, 10)} V${h} H0 Z" fill="url(#water)"/><path d="${wave(0, 10)}" fill="none" stroke="#e6fbff" stroke-width="3" opacity=".85"/>
<rect width="${w}" height="${n(h * 0.17)}" fill="url(#gleam)"/>${bubbles}
<path d="${d}" fill="none" stroke="#03304f" stroke-opacity=".45" stroke-width="${n(26 * k)}"/><path d="${d}" fill="none" stroke="url(#rim)" stroke-width="${n(15 * k)}"/></g>
<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="2.5"/>
<path d="M${n(w * 0.1)} ${n(17 * k)} H${n(w * 0.34)} M${n(w * 0.365)} ${n(17 * k)} H${n(w * 0.39)}" stroke="#fff" stroke-width="${n(6 * k)}" stroke-linecap="round" opacity=".9"/>`);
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
