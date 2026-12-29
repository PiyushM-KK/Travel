/**
 * reel-styles.js - what makes one Reel look and sound different from the next one.
 *
 * Until 2026-12-29 every Reel used the same shot recipe (a slow golden-hour aerial), the same overlay and
 * the same 30 s music file, so they all looked and sounded alike (owner's feedback). This file holds:
 *   STYLES  - five complete looks: camera + light, opening line, overlay layout, accent colour
 *   VIEWS   - per destination: a wide view, an eye-level view and a close detail, TRUE to that place and with
 *             no light or camera words in them (the style adds those)
 *   MOODS   - the kind of music that suits each place (tracks live in assets/music/tracks.json)
 *   weeklyPlan / pickStyle / pickTrack - the rotation: neighbouring Reels never share a style or a track
 *
 * A Reel is TWO 4 s shots of the SAME place (the same credits as one 8 s shot). One place per Reel stays the
 * rule: the label on screen must be true for every second of the footage.
 *
 * CLI for the Reel Producer routine (prints JSON, generates nothing, spends nothing):
 *   node automation/reel-styles.js [--date 2027-01-04] [--place Goa] [--style postcard]
 */
const fs = require("fs");
const path = require("path");

const MUSIC_DIR = path.join(__dirname, "..", "assets", "music");
const DEFAULT_TRACK = "hindi-travel"; // the original bed, still the fallback when no other track is installed

const MOODS = {
  mountain: "airy and hopeful: soft bamboo flute over warm pads and light frame drum, about 80 BPM",
  water: "calm and flowing: santoor-like plucked strings, soft shaker, gentle bass, about 88 BPM",
  beach: "sunny and relaxed: nylon guitar, light hand percussion, warm bass, about 104 BPM",
  desert: "earthy and rhythmic: folk plucked strings, hand claps and dholak-style drums, about 108 BPM",
  heritage: "graceful and warm: sitar-like melody, soft tabla-style percussion, light strings, about 92 BPM",
};

const VIEWS = {
  agra: { mood: "heritage",
    wide: "the Taj Mahal seen across the still Yamuna river, its reflection in the water",
    ground: "the long reflecting pool and cypress-lined path leading to the Taj Mahal, a few distant visitors",
    detail: "white marble inlaid with small coloured-stone flowers, the kind of pietra dura work found at the Taj Mahal" },
  kerala: { mood: "water",
    wide: "Kerala's palm-lined backwaters with one traditional thatched wooden houseboat",
    ground: "the wooden deck of a houseboat gliding along a narrow Kerala canal, coconut palms on both banks",
    detail: "the bow of a wooden boat parting still green water, palm reflections breaking into ripples" },
  kashmir: { mood: "water",
    wide: "Dal Lake with a lone shikara boat and snow-capped Himalayan peaks behind",
    ground: "the front of a cushioned wooden shikara moving across Dal Lake toward distant mountains",
    detail: "a wooden heart-shaped paddle dipping into clear lake water beside lotus leaves" },
  rajasthan: { mood: "desert",
    wide: "rolling Thar desert dunes with a small camel caravan crossing a ridge",
    ground: "a sandy track between Thar desert dunes, one saddled camel with a colourful woven blanket ahead",
    detail: "fine wind-blown sand moving over the ripples of a dune crest" },
  goa: { mood: "beach",
    wide: "a palm-fringed Goa beach with gentle waves rolling onto golden sand",
    ground: "a quiet Goa lane of pastel Indo-Portuguese houses with bougainvillea over the walls",
    detail: "a thin sheet of foamy wave sliding over wet golden sand and small shells" },
  meghalaya: { mood: "water",
    // the 9 Nov 2026 clip came back with karst towers and a ribboned long-tail prow, which is Thailand
    wide: "the crystal-clear emerald Umngot river at Dawki between low forested green hills and rocky banks, one small plain narrow Khasi rowing boat with a single oarsman far away; no limestone karst towers, no long-tail boat, no ribbons",
    ground: "a living root bridge of the Khasi hills in dense wet forest, a clear stream below",
    detail: "rounded river stones seen through perfectly transparent green water, the shadow of a small boat passing" },
  sikkim: { mood: "mountain",
    wide: "a North Sikkim alpine valley, a braided river between pine ridges and snow peaks",
    ground: "a stone path lined with fluttering colourful prayer flags, snow peaks of Sikkim beyond",
    detail: "colourful prayer flags rippling in the wind, mountains softly out of focus behind" },
  himachal: { mood: "mountain",
    wide: "pine and deodar ridgelines above the Kangra valley with the Dhauladhar snow range behind",
    ground: "a footpath through a tall deodar cedar forest in Himachal, snow peaks between the trunks",
    detail: "dew on deodar cedar needles, a misty Himalayan valley out of focus behind" },
  "ladakh-pangong": { mood: "mountain",
    wide: "the turquoise and cobalt Pangong lake ringed by stark, barren high-altitude mountains",
    ground: "the pebbled shore of Pangong lake, small clear waves, barren mountains across the water",
    detail: "crystal-clear Pangong water lapping over smooth coloured pebbles" },
  kumaon: { mood: "mountain",
    wide: "the terraced Kumaon hills with mist in the valleys and distant snow peaks",
    ground: "a stone village path between terraced fields in Kumaon, a slate-roofed house with a carved wooden door",
    detail: "mist drifting through oak and rhododendron branches with red rhododendron flowers" },
  kasol: { mood: "mountain",
    wide: "the Parvati valley near Kasol, a turquoise river between pine forests and snow-dusted peaks",
    ground: "a riverside footpath under tall pines near Kasol, the Parvati river rushing alongside",
    detail: "clear turquoise river water rushing over smooth grey boulders" },
  dharamshala: { mood: "mountain",
    wide: "the green Kangra valley slopes around Dharamshala with the snow-capped Dhauladhar range behind",
    ground: "a path through terraced tea gardens near Dharamshala, the Dhauladhar range ahead",
    detail: "fresh green tea leaves on the bush, snow peaks softly out of focus behind" },
};

/**
 * The five looks. `shots` = [view, camera move] for shot 1 and shot 2; both share `light`, so the cut feels
 * like one film. `hook` is the opening line (first ~2 s). It never states a price, an offer or a fact about
 * a package. `layout` + `accent` go to engine/card.js makeStyledOverlay.
 */
const STYLES = [
  { id: "arrive", name: "Step inside", layout: "route", accent: "#2EC4B6",
    light: "bright clear late-morning daylight, crisp natural colours, blue sky",
    shots: [["ground", "a first-person walking view at eye level, steady and natural, moving forward"], ["wide", "a slow sideways aerial slide"]],
    hook: "Imagine arriving in {place}" },
  { id: "details", name: "Small details", layout: "headline", accent: "#FFFFFF",
    light: "soft diffused overcast light, rich deep natural colours",
    shots: [["detail", "an extreme close-up with very shallow focus, almost still"], ["wide", "a slow aerial pull-back that reveals the whole landscape"]],
    hook: "Can you guess this place?" },
  { id: "postcard", name: "Retro postcard", layout: "postcard", accent: "#E0451F",
    light: "vintage 1980s Kodak travel film look: soft film grain, slightly faded warm colours, a gentle light leak at one edge",
    shots: [["wide", "a locked-off tripod shot, only the natural elements move"], ["detail", "a locked-off tripod close-up, only the natural elements move"]],
    hook: "A postcard from {place}" },
  { id: "sweep", name: "Golden sweep", layout: "corner", accent: "#F4A21E",
    light: "warm golden-hour light, long soft shadows",
    shots: [["wide", "a slow aerial push forward, high above"], ["ground", "a gentle eye-level glide forward"]],
    hook: "Save this for your {place} trip" },
  { id: "dusk", name: "Blue hour", layout: "ticket", accent: "#F7C645",
    light: "deep blue hour just after sunset, cool blue tones with small warm glowing lights",
    shots: [["ground", "a low, slow tracking shot close to the ground"], ["wide", "a slow rising crane shot"]],
    hook: "Who would you take to {place}?" },
];
const STYLE_BY_ID = new Map(STYLES.map((s) => [s.id, s]));

// Weekly order: neighbours differ in the kind of place AND the music mood, across the wrap too (tested).
const WEEK_ORDER = ["ladakh-pangong", "meghalaya", "rajasthan", "sikkim", "agra", "kumaon", "kerala", "himachal", "goa", "kashmir"];
const WEEK_ZERO = Date.UTC(2027, 0, 4); // Monday 4 January 2027
const mod = (a, n) => ((a % n) + n) % n;

function viewsFor(slug) { return VIEWS[slug] || null; }
function moodFor(slug) { return (VIEWS[slug] || {}).mood || ""; }
function hookFor(style, label) { return String(style.hook).replace("{place}", String(label || "").trim()); }

/** One prompt per shot. No text/logos/people close up, and natural sound only: the music is added later. */
function buildShotPrompts(style, scene) {
  const v = viewsFor(scene.slug);
  if (!v) return [];
  return style.shots.map(([view, camera]) =>
    `Ultra-photorealistic vertical travel footage. One continuous shot: ${camera}. Subject: ${v[view]}. ` +
    `Light and look: ${style.light}. Calm, unhurried movement; no fast fly-through, no whip pan, no cuts. ` +
    "Keep the place true to life: no invented landmarks. No text, no logos, no people in close-up. " +
    "Audio: natural ambient sound of the place only, no music, no voices.");
}

/**
 * The plan for one week: which place and which look. Pure calendar maths, so the routine that films the clip
 * and the job that brands it agree without sharing a database. Ten places and five looks share a factor, so
 * the look shifts by one more step each round; otherwise a place would always get the same look.
 */
function weeklyPlan({ now, scenes, place, style } = {}) {
  const list = scenes || require("./video-scenes").SCENES;
  const week = Math.floor(((now ? now.getTime() : Date.now()) - WEEK_ZERO) / (7 * 86400000));
  const n = WEEK_ORDER.length;
  let scene = list.find((s) => s.slug === WEEK_ORDER[mod(week, n)]);
  if (place) {
    const want = String(place).trim().toLowerCase();
    scene = list.find((s) => s.slug === want || s.label.toLowerCase() === want);
    if (!scene) throw new Error(`unknown place "${place}"`);
  }
  if (style && !STYLE_BY_ID.has(style)) throw new Error(`unknown style "${style}" (${STYLES.map((s) => s.id).join(", ")})`);
  const st = style ? STYLE_BY_ID.get(style) : STYLES[mod(week + Math.floor(week / n), STYLES.length)];
  return { week, scene, style: st, prompts: buildShotPrompts(st, scene), hook: hookFor(st, scene.label), mood: moodFor(scene.slug) };
}

/** A style for a run that named none: the one used longest ago. `recent` = style ids, newest first. */
function pickStyle({ now, recent = [] } = {}) {
  const day = Math.floor((now ? now.getTime() : Date.now()) / 86400000);
  return leastRecent(STYLES.map((_, i) => STYLES[mod(day + i, STYLES.length)]), recent);
}
function leastRecent(items, recent) {
  const age = (x) => { const i = recent.indexOf(x.id); return i < 0 ? Infinity : i; };
  return items.reduce((best, x) => (age(x) > age(best) ? x : best), items[0]);
}

/** Installed tracks only: a manifest entry whose file is missing is never picked. */
function loadTracks(dir = MUSIC_DIR) {
  let list = [];
  try { list = JSON.parse(fs.readFileSync(path.join(dir, "tracks.json"), "utf8")).tracks || []; } catch { return []; }
  return list.map((t) => ({ ...t, path: path.join(dir, path.basename(String(t.file || ""))) }))
    .filter((t) => t.file && fs.existsSync(t.path));
}

/**
 * The track for a Reel: one that suits the place, never the track of the previous Reel while another is
 * installed, and the one heard longest ago. If the place's own mood was only just used, a fresh track of
 * another mood beats a repeat. `recent` = track ids, newest first.
 */
function pickTrack({ slug, recent = [], tracks = loadTracks() } = {}) {
  if (!tracks.length) return null;
  const own = tracks.filter((t) => t.id !== recent[0] && (t.moods || []).includes(moodFor(slug)));
  if (own.length) return leastRecent(own, recent);
  const fresh = tracks.filter((t) => t.id !== recent[0]);
  return leastRecent(fresh.length ? fresh : tracks, recent);
}

module.exports = { STYLES, STYLE_BY_ID, VIEWS, MOODS, WEEK_ORDER, WEEK_ZERO, DEFAULT_TRACK, MUSIC_DIR,
  weeklyPlan, pickStyle, pickTrack, loadTracks, buildShotPrompts, hookFor, moodFor };

if (require.main === module) {
  const arg = (k) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : undefined; };
  try {
    const date = arg("date");
    const now = date ? new Date(date + "T12:00:00Z") : new Date();
    if (Number.isNaN(now.getTime())) throw new Error(`bad --date "${date}"`);
    const p = weeklyPlan({ now, place: arg("place"), style: arg("style") });
    console.log(JSON.stringify({ place: p.scene.label, style: p.style.id, look: p.style.name, opening: p.hook, musicMood: p.mood, clipSeconds: 4, prompts: p.prompts }, null, 2));
  } catch (e) { console.error(String(e.message || e)); process.exit(2); }
}
