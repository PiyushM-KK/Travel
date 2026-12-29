/**
 * reel-styles.js - what makes one Reel look and sound different from the next one.
 *
 * Until 2026-12-29 every Reel used the same shot recipe (a slow golden-hour aerial), the same overlay and
 * the same 30 s music file, so they all looked and sounded alike (owner's feedback). This file holds:
 *   STYLES  - five complete looks: camera + light, opening line, overlay layout, accent colour
 *   VIEWS   - per destination: a wide view, an eye-level view, a close detail, its town or village (`town`) and a
 *             second famous spot (`more`), TRUE to that place and with no light or camera words (the style adds those)
 *   MUSIC   - the traditional sound of each region, and what to leave out (tracks: assets/music/tracks.json)
 *   weeklyPlan / pickStyle / pickTrack - the rotation: neighbouring Reels never share a look, and each has its own region's music
 *
 * A Reel is FIVE 3 s shots of the SAME destination, 15 s (owner, 2026-12-29: "increase time of reel to 15 Sec to add
 * more views of destinations"). One destination per Reel stays the rule: the label on screen must be true for every
 * second of the footage, so every view lies inside the region the label names.
 *
 * CLI for the Reel Producer routine (prints JSON, generates nothing, spends nothing):
 *   node automation/reel-styles.js [--date 2027-01-04] [--place Goa] [--style postcard]
 */
const fs = require("fs");
const path = require("path");

const MUSIC_DIR = path.join(__dirname, "..", "assets", "music");
const DEFAULT_TRACK = "hindi-travel"; // the original bed, still the fallback when no other track is installed

/**
 * THE SOUND OF EACH REGION (owner, 2026-12-29: "use traditional music of Kumaon region ... for Assam, Assam
 * traditional music"). Each entry briefs ONE original instrumental. It never copies an existing song.
 *   sound - the regional form and instruments to ask for
 *   avoid - sacred, ritual or mourning music, which must not sell holidays
 *   check - "local ear first": rare instruments a music model is likely to fake; someone from the region should
 *           hear the track before it is used. That rating is our judgement; the facts come from `source`.
 */
const MUSIC = {
  ladakh: { sound: "Ladakhi pastoral folk: a plucked dranyen (damnyan) long-neck lute leads, a lingbu bamboo flute answers, soft daman kettledrums, slow swinging dance pulse",
    avoid: "monastery chant, long horns, cymbals", check: true, source: "villagesquare.in/?p=17128; reachladakh.com 'The dying art of folk music in Ladakh'" },
  meghalaya: { sound: "Khasi folk: a finger-picked four-string duitara leads, light ksing drums, a soft sharati bamboo flute",
    avoid: "the maryngod mourning fiddle, ritual drumming", check: true, source: "meghalayatourism.in 'Rhythm of Meghalaya'; theweek.in 'Is Khasi duitara on a revival path'" },
  rajasthan: { sound: "Manganiyar folk of western Rajasthan: bowed kamaicha leads, khartal wooden clappers, dholak and a twanging morchang, lively and earthy",
    avoid: "film-song or belly-dance cliches", check: false, source: "livehistoryindia.com 'The Manganiyars'" },
  sikkim: { sound: "Himalayan folk of Sikkim in the Tamang Selo manner: a plucked tungna lute, damphu frame drum and madal, a bamboo flute, bright and swaying",
    avoid: "monastery chant; Lepcha instruments, which are few and protected", check: true, source: "en.wikipedia.org/wiki/Music_of_Sikkim; sikkimproject.org 'Folk instruments of Sikkim'" },
  agra: { sound: "Rasiya folk of the Braj country around Agra and Mathura: harmonium and sarangi carry the tune over a bouncing dholak",
    avoid: "devotional singing", check: false, source: "en.wikipedia.org/wiki/Rasiya" },
  kumaon: { sound: "Kumaoni hill folk: a muruli wooden flute leads, a small hurka hand drum and light dhol-damau, upbeat and festive like a village fair",
    avoid: "jagar spirit rituals, wedding war horns", check: true, source: "en.wikipedia.org/wiki/Chholiya; INTACH archive 'Hurka'; en.wikipedia.org/wiki/Music_of_Uttarakhand" },
  kerala: { sound: "Kerala boat-song rhythm (vanchipattu): a steady rowing pulse on hand drums, small bronze cymbals, a warm bamboo flute, call and answer between flute and drums",
    avoid: "temple percussion ensembles, sopana temple singing", check: true, source: "outlooktraveller.com 'The Sounds of Onam'" },
  himachal: { sound: "Himachali nati dance folk: a gentle shehnai and bamboo flute over a swaying dhol, small manjira cymbals",
    avoid: "the karnal, ransinga and nagara, which are played for village deities", check: true, source: "kulludussehra.hp.gov.in 'Divine music'; en.wikipedia.org/wiki/Music_of_Himachal_Pradesh" },
  goa: { sound: "Goan mando easing into a quick dulpod: violin leads, nylon guitar and mandolin, a ghumot clay-pot drum",
    avoid: "electronic beach-party music, temple festival drumming", check: false, source: "en.wikipedia.org/wiki/Music_of_Goa" },
  assam: { sound: "Assamese Bihu folk: a lively two-headed Bihu dhol, a buffalo-horn pepa, a gogona bamboo jaw harp, toka bamboo clappers and a bahi flute, five-note scale",
    avoid: "borgeet devotional song, the khol drum", check: true, source: "en.wikipedia.org/wiki/Music_of_Assam; en.wikipedia.org/wiki/Assamese_musical_instruments" },
  kashmir: { sound: "Kashmiri chakri and rouf folk: rubab lute and santoor share the tune, tumbaknari clay drum and nout pot, graceful and flowing",
    avoid: "Sufiana kalam, which is devotional", check: false, source: "en.wikipedia.org/wiki/Music_of_Jammu_and_Kashmir" },
};

const VIEWS = {
  agra: { region: "agra",
    wide: "the Taj Mahal seen across the still Yamuna river, its reflection in the water",
    ground: "the long reflecting pool and cypress-lined path leading to the Taj Mahal, a few distant visitors",
    detail: "white marble inlaid with small coloured-stone flowers, the kind of pietra dura work found at the Taj Mahal",
    town: "a busy old Agra bazaar street with cycle rickshaws and small shopfronts, seen from a little distance",
    more: "the green lawns and paths of the Mehtab Bagh garden, with the Taj Mahal beyond on the far bank of the Yamuna river" },
  kerala: { region: "kerala",
    wide: "Kerala's palm-lined backwaters with one traditional thatched wooden houseboat",
    ground: "the wooden deck of a houseboat gliding along a narrow Kerala canal, coconut palms on both banks",
    detail: "the bow of a wooden boat parting still green water, palm reflections breaking into ripples",
    town: "the Kochi waterfront with a row of large cantilevered Chinese fishing nets on wooden poles over the water",
    more: "the rolling tea hills of Munnar, clipped green tea bushes in curving rows and mist on the ridges" },
  kashmir: { region: "kashmir",
    wide: "Dal Lake with a lone shikara boat and snow-capped Himalayan peaks behind",
    ground: "the front of a cushioned wooden shikara moving across Dal Lake toward distant mountains",
    detail: "a wooden heart-shaped paddle dipping into clear lake water beside lotus leaves",
    town: "a row of long carved wooden houseboats moored along the calm edge of Dal Lake in Srinagar",
    more: "a wide green Kashmir mountain meadow edged with tall pine forest, snow peaks behind" },
  rajasthan: { region: "rajasthan",
    wide: "rolling Thar desert dunes with a small camel caravan crossing a ridge",
    ground: "a sandy track between Thar desert dunes, one saddled camel with a colourful woven blanket ahead",
    detail: "fine wind-blown sand moving over the ripples of a dune crest",
    town: "a narrow lane between blue-painted houses in the old city of Jodhpur",
    more: "a street of honey-coloured sandstone houses with finely carved fronts in Jaisalmer" },
  goa: { region: "goa",
    wide: "a palm-fringed Goa beach with gentle waves rolling onto golden sand",
    ground: "a quiet Goa lane of pastel Indo-Portuguese houses with bougainvillea over the walls",
    detail: "a thin sheet of foamy wave sliding over wet golden sand and small shells",
    town: "a calm crescent bay in south Goa, palm trees along soft pale sand, a few small wooden fishing boats pulled up on the beach",
    more: "bright green rice fields with coconut palms and one small white village chapel far away in inland Goa" },
  meghalaya: { region: "meghalaya",
    // the 9 Nov 2026 clip came back with karst towers and a ribboned long-tail prow, which is Thailand
    wide: "the crystal-clear emerald Umngot river at Dawki between low forested green hills and rocky banks, one small plain narrow Khasi rowing boat with a single oarsman far away; no limestone karst towers, no long-tail boat, no ribbons",
    ground: "a living root bridge of the Khasi hills in dense wet forest, a clear stream below",
    detail: "rounded river stones seen through perfectly transparent green water, the shadow of a small boat passing",
    town: "the hill town of Shillong, houses with steep sloping roofs among rolling pine-covered hills",
    more: "the Nohkalikai waterfall near Cherrapunji, one tall single plunge down a green misty cliff into a blue-green pool" },
  sikkim: { region: "sikkim",
    wide: "a North Sikkim alpine valley, a braided river between pine ridges and snow peaks",
    ground: "a stone path lined with fluttering colourful prayer flags, snow peaks of Sikkim beyond",
    detail: "colourful prayer flags rippling in the wind, mountains softly out of focus behind",
    town: "the town of Gangtok spread along a steep green ridge, tiers of buildings, the snowy Kangchenjunga range far behind",
    more: "the high-altitude Tsomgo lake in Sikkim, still water reflecting bare slopes and snow-capped peaks" },
  himachal: { region: "himachal",
    wide: "pine and deodar ridgelines above the Kangra valley with the Dhauladhar snow range behind",
    ground: "a footpath through a tall deodar cedar forest in Himachal, snow peaks between the trunks",
    detail: "dew on deodar cedar needles, a misty Himalayan valley out of focus behind",
    town: "the hill town of Shimla spread over a forested ridge, half-timbered buildings and coloured roofs among tall cedars",
    more: "a Himachal apple orchard on a mountain slope, a clear river in the valley and snow peaks beyond" },
  "ladakh-pangong": { region: "ladakh",
    wide: "the turquoise and cobalt Pangong lake at the foot of huge, stark, barren high-altitude mountains",
    ground: "the pebbled shore of Pangong lake, small clear waves, tall barren brown mountains rising close across the water",
    detail: "a string of colourful prayer flags snapping in the wind on a high Ladakh mountain pass, bare brown mountains softly out of focus behind",
    // the first clip (2026-12-29) was an endless crowded city with no trees; photos of Leh show a small town with green between
    town: "the old town of Leh in Ladakh, a small hill town of flat-roofed mud-brick houses in white and earth tones on a bare brown hillside, green poplar and willow trees between the houses, open ground around the town, barren mountains behind",
    more: "the pale sand dunes of Hundar in Ladakh's Nubra valley, a few two-humped Bactrian camels walking far off, bare rocky mountains rising behind" },
  kumaon: { region: "kumaon",
    wide: "the terraced Kumaon hills with mist in the valleys and distant snow peaks",
    ground: "a stone village path between terraced fields in Kumaon, a slate-roofed house with a carved wooden door",
    detail: "mist drifting through oak and rhododendron branches with red rhododendron flowers",
    town: "the lake town of Nainital in Kumaon, houses on steep wooded hills around a green lake, a few small rowing boats",
    more: "a winding road through tall Kumaon pine forest, the snowy Himalayan range on the horizon" },
  assam: { region: "assam",
    wide: "flat emerald Assam tea gardens with tall shade trees and light mist, low land all the way to the horizon",
    ground: "a red-earth path between waist-high tea bushes under shade trees on flat land in Assam",
    detail: "two fresh tea leaves and a bud with dew drops, green tea rows softly out of focus behind",
    town: "a riverside village on Majuli island in Assam, simple bamboo houses raised on stilts among green fields and palms",
    more: "the tall grassland and shallow wetland of Kaziranga in Assam, one one-horned rhinoceros grazing far away" },
  kasol: { region: "himachal",
    wide: "the Parvati valley near Kasol, a turquoise river between pine forests and snow-dusted peaks",
    ground: "a riverside footpath under tall pines near Kasol, the Parvati river rushing alongside",
    detail: "clear turquoise river water rushing over smooth grey boulders",
    town: "a small mountain village above the Parvati river near Kasol, wooden houses with sloping roofs among pines",
    more: "a narrow footbridge over the rushing Parvati river near Kasol, pine forest on both banks" },
  dharamshala: { region: "himachal",
    wide: "the green Kangra valley slopes around Dharamshala with the snow-capped Dhauladhar range behind",
    ground: "a path through terraced tea gardens near Dharamshala, the Dhauladhar range ahead",
    detail: "fresh green tea leaves on the bush, snow peaks softly out of focus behind",
    town: "the hillside town of McLeod Ganj above Dharamshala, colourful buildings among deodar trees, strings of prayer flags",
    more: "the grassy Triund ridge above Dharamshala, the rocky, snowy Dhauladhar range rising straight ahead" },
};

// Where the facts of `town` and `more` come from (read 2026-12-29): incredibleindia.gov.in (Hundar dunes, Tsomgo lake,
// Palolem, Dal Lake), agra.nic.in (Mehtab Bagh), meghalayatourism.in (Nohkalikai), en.wikivoyage.org (Leh, Jodhpur,
// Jaisalmer, Shimla, Shillong), en.wikipedia.org (Nainital, Kaziranga), majuli.assam.gov.in (stilt-house villages),
// khaleejtimes.com (Gangtok's ridge). The finer details (roofs, colours) are common knowledge, so LOOK at each clip.

const REEL_SECONDS = 15, CLIP_SECONDS = 3;

/**
 * The five looks. `shots` = [view, camera move] for the five shots, in order; all share `light`, so the cuts feel
 * like one film. `hook` is the opening line (first ~2 s). It never states a price, an offer or a fact about
 * a package. `layout` + `accent` go to engine/card.js makeStyledOverlay.
 */
const STYLES = [
  { id: "arrive", name: "Step inside", layout: "route", accent: "#2EC4B6",
    light: "bright clear late-morning daylight, crisp natural colours, blue sky",
    shots: [
      ["ground", "a first-person walking view at eye level, moving forward at a natural walking pace, the near ground passing underfoot"],
      ["town", "a smooth sideways glide a little above the rooftops that clearly crosses the scene, the near side sliding past faster than the far background"],
      ["more", "a steady low glide forward that clearly travels into the scene"],
      ["detail", "a close-up with shallow focus, the camera clearly drifting sideways past the subject"],
      ["wide", "a smooth aerial glide sideways that clearly crosses the scene, the near ground sliding past faster than the far background"],
    ],
    hook: "Imagine arriving in {place}" },
  { id: "details", name: "Small details", layout: "headline", accent: "#FFFFFF",
    light: "soft diffused overcast light, rich deep natural colours",
    shots: [
      ["detail", "an extreme close-up with very shallow focus, the camera drifting past while the subject itself moves"],
      ["ground", "an eye-level view that starts close to a foreground object and clearly slides past it to show the place"],
      ["more", "a slow forward push that clearly moves closer to the main subject"],
      ["town", "a slow sideways slide that clearly reveals the place from behind a near edge"],
      ["wide", "a steady aerial pull-back that starts close and clearly opens up to the whole landscape"],
    ],
    hook: "Can you guess this place?" },
  { id: "postcard", name: "Retro postcard", layout: "postcard", accent: "#E0451F",
    light: "vintage 1980s Kodak travel film look: soft film grain, slightly faded warm colours, a gentle light leak at one edge",
    shots: [
      ["wide", "a locked-off tripod shot, only the natural elements move"],
      ["town", "a locked-off tripod view of the place, only small natural movement"],
      ["more", "a locked-off tripod shot, only the natural elements move"],
      ["ground", "a locked-off tripod shot at eye level, only the natural elements move"],
      ["detail", "a locked-off tripod close-up, only the natural elements move"],
    ],
    still: true, hook: "A postcard from {place}" },
  { id: "sweep", name: "Golden sweep", layout: "corner", accent: "#F4A21E",
    light: "warm golden-hour light, long soft shadows",
    shots: [
      ["wide", "a steady low aerial push forward, the near ground passing below and the view growing larger"],
      ["town", "a wide aerial arc that clearly curves around the place"],
      ["more", "a low aerial glide forward that clearly travels over the scene"],
      ["detail", "a close-up with shallow focus, the camera clearly gliding past the subject"],
      ["ground", "a smooth eye-level glide forward that clearly travels into the scene"],
    ],
    hook: "Save this for your {place} trip" },
  { id: "dusk", name: "Blue hour", layout: "ticket", accent: "#F7C645",
    light: "deep blue hour just after sunset, cool blue tones with small warm glowing lights",
    shots: [
      ["ground", "a low tracking shot close to the ground, clearly moving forward"],
      ["town", "a slow rising shot that clearly lifts above the first roofs"],
      ["more", "a slow forward glide that clearly moves deeper into the scene"],
      ["detail", "a close-up with shallow focus, the camera clearly drifting past the subject"],
      ["wide", "a rising crane shot that clearly lifts from near the ground to a high view"],
    ],
    hook: "Who would you take to {place}?" },
];
const STYLE_BY_ID = new Map(STYLES.map((s) => [s.id, s]));

// Weekly order: neighbours differ in place, look and region music, across the wrap too (tested).
const WEEK_ORDER = ["ladakh-pangong", "meghalaya", "rajasthan", "sikkim", "agra", "kumaon", "kerala", "himachal", "goa", "assam", "kashmir"];
const WEEK_ZERO = Date.UTC(2027, 0, 4); // Monday 4 January 2027
const mod = (a, n) => ((a % n) + n) % n;

function viewsFor(slug) { return VIEWS[slug] || null; }
function regionFor(slug) { return (VIEWS[slug] || {}).region || ""; }
function hookFor(style, label) { return String(style.hook).replace("{place}", String(label || "").trim()); }

/** The brief for a region's own track: an original tune in the regional style, never a copy of a known song. */
function musicBrief(region) {
  const m = MUSIC[region];
  if (!m) throw new Error(`no music brief for "${region}"`);
  return `Original instrumental in a traditional regional style of India, recorded live and close, acoustic instruments only. ${m.sound}. ` +
    `A new melody of its own; do not imitate any existing song. The tune and the rhythm start on the very first beat, no slow intro. ` +
    `Leave out: ${m.avoid}. No vocals, no synthesizers, no Western pop chords, no trailer drums.`;
}

// Kling's Ladakh sample (2026-12-29) had tiny hills under a huge sky, and an aerial that barely moved.
// The banner sits at the top, so the top of the picture is kept plain and the place fills the rest.
const FRAMING = "Framed for a tall phone screen: the top quarter of the frame is only plain sky or soft distant background, and the main scenery is large and close and fills everything below it. ";
const MOVING = "Smooth camera travel you can clearly see from the first frame to the last, never a still shot.";
const STILL = "The camera does not move, but the scene itself is clearly alive with natural motion.";

/** One prompt per shot. No text/logos/people close up, and natural sound only: the music is added later. */
function buildShotPrompts(style, scene) {
  const v = viewsFor(scene.slug);
  if (!v) return [];
  return style.shots.map(([view, camera]) =>
    `Ultra-photorealistic vertical travel footage. One continuous shot: ${camera}. Subject: ${v[view]}. ` +
    (view === "detail" ? "" : FRAMING) + `Light and look: ${style.light}. ${style.still ? STILL : MOVING} No fast fly-through, no whip pan, no cuts. ` +
    "Keep the place true to life: no invented landmarks. No text, no logos, no people in close-up. " +
    "Audio: natural ambient sound of the place only, no music, no voices.");
}

/**
 * The plan for one week: which place and which look. Pure calendar maths, so the routine that films the clip
 * and the job that brands it agree without sharing a database. The look shifts by one more step each round,
 * so a place comes back in a different look.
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
  return { week, scene, style: st, prompts: buildShotPrompts(st, scene), hook: hookFor(st, scene.label), region: regionFor(scene.slug) };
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

/**
 * Installed tracks only: a manifest entry whose file is missing is never picked. An entry with a `url` instead of a
 * file is always kept: the build fetches it (video-runner fetchTrack) and stops if it can't, so a dead link can
 * never turn into the wrong music.
 */
function loadTracks(dir = MUSIC_DIR) {
  let list = [];
  try { list = JSON.parse(fs.readFileSync(path.join(dir, "tracks.json"), "utf8")).tracks || []; } catch { return []; }
  return list.map((t) => (t.url ? { ...t } : { ...t, path: path.join(dir, path.basename(String(t.file || ""))) }))
    .filter((t) => t.url || (t.file && fs.existsSync(t.path)));
}

/**
 * The track for a Reel: its own region's music, or the neutral bed ("any") when that region has none yet.
 * Another region's music is NEVER used: Assamese music under Kumaon footage would be wrong, not just dull.
 * With several tracks for a region, the one heard longest ago. `recent` = track ids, newest first.
 */
function pickTrack({ slug, recent = [], tracks = loadTracks() } = {}) {
  const region = regionFor(slug);
  const own = region ? tracks.filter((t) => (t.regions || []).includes(region)) : [];
  const any = tracks.filter((t) => (t.regions || []).includes("any"));
  const pool = own.length ? own : any;
  return pool.length ? leastRecent(pool, recent) : null;
}

module.exports = { REEL_SECONDS, CLIP_SECONDS, STYLES, STYLE_BY_ID, VIEWS, MUSIC, WEEK_ORDER, WEEK_ZERO, DEFAULT_TRACK, MUSIC_DIR,
  weeklyPlan, pickStyle, pickTrack, loadTracks, buildShotPrompts, hookFor, regionFor, musicBrief };

if (require.main === module) {
  const arg = (k) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : undefined; };
  try {
    const date = arg("date");
    const now = date ? new Date(date + "T12:00:00Z") : new Date();
    if (Number.isNaN(now.getTime())) throw new Error(`bad --date "${date}"`);
    const p = weeklyPlan({ now, place: arg("place"), style: arg("style") });
    console.log(JSON.stringify({ place: p.scene.label, style: p.style.id, look: p.style.name, opening: p.hook, musicRegion: p.region, clipSeconds: CLIP_SECONDS, prompts: p.prompts }, null, 2));
  } catch (e) { console.error(String(e.message || e)); process.exit(2); }
}
