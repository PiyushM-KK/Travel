/**
 * check_reel_styles.js - neighbouring Reels must not look or sound the same (owner, 2026-12-29). Offline: no
 * network, no keys, nothing generated or posted. The last block renders one real Reel when ffmpeg is present.
 */
const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync, spawnSync } = require("child_process");
const S = require("../automation/reel-styles");
const { SCENES } = require("../automation/video-scenes");
const { runVideoPost, stylePhases } = require("../automation/video-runner");
const { buildOverlayFilter, brandVideoOverlay, concatClips } = require("../automation/video-branding");
const { makeStyledOverlay, LAYOUTS, SAFE } = require("../engine/card");
const { OBJECTS, objectSvg } = require("../engine/reel-objects");
const { InMemoryStore } = require("../automation/store");

let pass = 0;
const ok = (c, m) => { assert.ok(c, m); console.log("  ok -", m); pass++; };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "rstyle-"));
const LOGO = path.join(__dirname, "..", "assets", "Skyline_Logo.png");
const weekOf = (i) => new Date(S.WEEK_ZERO + i * 7 * 86400000 + 14 * 3600000);

(async () => {
  // ---------- the looks and the places ----------
  ok(S.STYLES.length === 5 && new Set(S.STYLES.map((s) => s.layout)).size === 5 && new Set(S.STYLES.map((s) => s.hook)).size === 5
    && new Set(S.STYLES.map((s) => s.light)).size === 5, "five looks, each with its own layout, opening line and light");
  ok(S.STYLES.every((s) => LAYOUTS.includes(s.layout)), "every look names a layout the card engine can draw");
  ok(SCENES.every((s) => S.VIEWS[s.slug] && S.MUSIC[S.VIEWS[s.slug].region] && ["wide", "ground", "detail", "town", "more"].every((v) => S.VIEWS[s.slug][v])), "every destination has five views and its own region's music brief");
  ok(S.WEEK_ORDER.slice().sort().join() === SCENES.filter((s) => !s.pinOnly).map((s) => s.slug).sort().join(), "the weekly order holds every rotation place once, and no pin-only place");
  ok(!/fort|palace|temple/i.test(JSON.stringify(S.VIEWS)), "no fort, palace or temple the model would have to invent");
  ok(!/₹|rs\.?\s?\d|free|discount|24\/7|guarantee/i.test(S.STYLES.map((s) => s.hook).join(" ")), "no opening line states a price, an offer or a support claim");

  // ---------- two years of Mondays ----------
  const plans = Array.from({ length: 104 }, (_, i) => S.weeklyPlan({ now: weekOf(i) }));
  for (let i = 1; i < plans.length; i++) {
    const a = plans[i - 1], b = plans[i];
    assert.ok(a.scene.slug !== b.scene.slug && a.style.id !== b.style.id && a.region !== b.region && a.style.light !== b.style.light, `weeks ${i - 1}/${i} are too alike`);
  }
  ok(true, "104 Mondays: neighbours always differ in place, look, light and region music");
  ok(new Set(plans.slice(0, 55).map((p) => p.scene.slug + p.style.id)).size === 55, "55 weeks pass before any place repeats a look");
  ok(S.weeklyPlan({ now: new Date("2027-01-04T14:03:00Z") }).style.id !== "sweep", "the first new Reel is not the old golden aerial look");
  ok(S.weeklyPlan({ now: new Date("2026-12-01T00:00:00Z") }).scene, "a date before the start still gives a plan");
  assert.throws(() => S.weeklyPlan({ place: "Atlantis" })); assert.throws(() => S.weeklyPlan({ style: "nope" }));
  ok(true, "an unknown place or look is refused");

  // ---------- prompts ----------
  for (const p of plans) {
    assert.ok(p.prompts.length === 5 && new Set(p.prompts).size === 5 && new Set(p.style.shots.map((x) => x[0])).size === 5, "five different shots, one per view");
    for (const t of p.prompts) assert.ok(/no text, no logos/i.test(t) && /no music, no voices/i.test(t) && t.includes(p.style.light), t);
    // Kling's first Ladakh sample: tiny hills, and an aerial that barely moved
    assert.ok(p.prompts.every((t) => /clearly/.test(t) && !/almost still/.test(t)) && p.prompts.every((t, i) => (p.style.shots[i][0] === "detail") !== /large and close/.test(t)), "movement or scale missing");
    assert.ok(p.prompts.every((t) => /camera does not move/.test(t) === Boolean(p.style.still) && /never a still shot/.test(t) !== Boolean(p.style.still)), "camera orders contradict");
  }
  ok(true, "each plan films five shots of one place, asks for natural sound only and bans text and logos");

  // ---------- music ----------
  const T = [...Object.keys(S.MUSIC).map((k) => ({ id: "t-" + k, regions: [k] })), { id: "bed", regions: ["any"] }];
  let hist = [];
  for (const p of plans) {
    const t = S.pickTrack({ slug: p.scene.slug, recent: hist, tracks: T });
    assert.ok(t.id === "t-" + p.region && t.id !== hist[0], `${p.scene.slug} got ${t.id}`);
    hist = [t.id, ...hist].slice(0, 12);
  }
  ok(true, "104 Reels: each has its own region's music, and never the same track twice in a row");
  ok(S.pickTrack({ slug: "assam", tracks: T.filter((t) => t.id !== "t-assam") }).id === "bed", "a region without a track gets the neutral bed, never another region's music");
  ok(S.pickTrack({ slug: "kasol", tracks: T }).id === "t-himachal", "Kasol and Dharamshala use Himachal's music");
  ok(S.pickTrack({ slug: "goa", recent: ["g1"], tracks: [{ id: "g1", regions: ["goa"] }, { id: "g2", regions: ["goa"] }] }).id === "g2", "two tracks for one region take turns");
  for (const k of Object.keys(S.MUSIC)) { const m = S.MUSIC[k], b = S.musicBrief(k); assert.ok(m.source && m.avoid && typeof m.check === "boolean" && /original/i.test(b) && /no vocals/i.test(b) && b.includes(m.sound), k); }
  ok(new Set(Object.values(S.MUSIC).map((m) => m.sound)).size === 11, "11 regions, 11 different briefs, each with sources and what to leave out");
  const manifest = JSON.parse(fs.readFileSync(path.join(S.MUSIC_DIR, "tracks.json"), "utf8")).tracks;
  const credits = fs.readFileSync(path.join(S.MUSIC_DIR, "CREDITS.md"), "utf8");
  const files = fs.readdirSync(S.MUSIC_DIR).filter((f) => /\.(mp3|m4a|wav)$/i.test(f));
  ok(files.every((f) => manifest.some((t) => t.file === f)) && manifest.filter((t) => !t.url).every((t) => files.includes(t.file)), "music files and tracks.json match one to one");
  ok(manifest.filter((t) => t.url).every((t) => !t.file && /^https:\/\//.test(t.url) && /^[0-9a-f]{64}$/.test(t.sha256)), "every track kept by address has an https link and the approved file's fingerprint");
  ok(S.pickTrack({ slug: "kumaon" }).id === "kumaon-flute" && S.pickTrack({ slug: "kumaon", recent: ["kumaon-flute"] }).id === "kumaon-jhoda" && S.pickTrack({ slug: "kumaon", recent: ["kumaon-jhoda", "kumaon-flute"] }).id === "kumaon-flute", "Kumaon: the flute song first, then the jhoda, in turns");
  ok(S.CLIP_SECONDS * 5 === S.REEL_SECONDS && S.REEL_SECONDS === 15, "five 3 s shots make the 15 s the owner asked for");
  ok(S.VIEWS["ladakh-pangong"].town.includes("Leh"), "Ladakh shows its town, Leh");
  const jan4 = S.weeklyPlan({ now: new Date("2027-01-04T14:03:00Z") });
  ok(jan4.region === "ladakh" && S.pickTrack({ slug: jan4.scene.slug }).id === "ladakh-instrumental", "Monday Jan 4 2027 is Ladakh, with the Ladakhi track the owner chose");
  ok(manifest.every((t) => t.id && t.source && t.licence && t.regions.length && t.regions.every((m) => m === "any" || S.MUSIC[m]) && credits.includes(t.file || `\`${t.id}\``)), "every track has a source, a licence, a known region and a CREDITS.md entry");

  // ---------- overlays ----------
  const { Jimp } = require("jimp");
  ok(Object.keys(OBJECTS).sort().join() === Object.keys(S.MUSIC).sort().join(), "every region with its own music also has its own local object");
  ok(Object.entries(OBJECTS).every(([k, v]) => v.name && v.note && v.source && typeof v.check === "boolean" && v.base > 0.5 && /<path|<circle|<ellipse/.test(objectSvg(k))), "every object is drawn, explained, sourced and marked if a local person should check it");
  ok(objectSvg("kumaon") === objectSvg("kumaon", "green") && objectSvg("kumaon", "green") !== objectSvg("kumaon", "black"), "Kumaon's cap comes in green (asked for) and black");
  assert.throws(() => objectSvg("atlantis"));
  // Short, tall and wide objects, so each one is tried standing on each shape.
  for (const region of ["kashmir", "rajasthan", "kerala"]) for (const st of S.STYLES) for (const phase of ["hook", "main", "close"]) {
    const png = await makeStyledOverlay({ layout: st.layout, phase, accent: st.accent, region, hook: S.hookFor(st, "Dharamshala"), headline: "Dharamshala",
      subtitle: "Shillong · Cherrapunji · Dawki · Mawlynnong", cta: "WhatsApp us to plan", phone: "+91 88660 50291", logoPath: LOGO });
    const im = await Jimp.read(png);
    assert.ok(im.width === 1080 && im.height === 1920);
    const alpha = (x, y) => im.bitmap.data[(y * 1080 + x) * 4 + 3];
    // Words and logos are (nearly) opaque; shades never go past 0.7. Nothing opaque may sit in the app's own area.
    for (let y = 0; y < 1920; y += 3) for (let x = 0; x < 1080; x += 3) {
      const inside = y >= SAFE.top && y <= SAFE.bottom && x >= SAFE.side - 2 && x <= 1080 - SAFE.side + 2;
      const frame = st.layout === "postcard" && y > SAFE.bottom; // the postcard's plain cream border, no words
      if (!inside && !frame && alpha(x, y) > 190) assert.fail(`${region}/${st.id}/${phase}: something solid at ${x},${y}`);
    }
  }
  ok(true, "45 overlays (longest names, three objects): all words and logos stay out of the top 14%, bottom 35% and side margins");
  {
    const one = (o) => makeStyledOverlay({ phase: "main", headline: "Goa", hook: "x", phone: "1", logoPath: LOGO, ...o });
    const [a, b, plain] = [await one({ layout: "corner", region: "goa" }), await one({ layout: "corner", region: "assam" }), await one({ layout: "corner" })];
    ok(!a.equals(b) && !a.equals(plain) && plain.length > 1000, "the object follows the region, and a place without one still gets its banner");
  }
  {
    // Owner, 2026-12-29: the last banner "covers entire view". It is now one band of clear glass at the top and no veil.
    for (const st of S.STYLES) {
      const im = await Jimp.read(await makeStyledOverlay({ layout: st.layout, phase: "close", accent: st.accent, region: "kumaon", headline: "Kumaon", cta: "WhatsApp us to plan", phone: "+91 88660 50291", logoPath: LOGO }));
      const pc = st.layout === "postcard", X = pc ? [92, 988] : [0, 1080], Y = pc ? [502, 1578] : [0, 1920]; // postcard: judge its picture, not the paper
      let n = 0, hidden = 0, band = 0, solid = 0;
      for (let y = Y[0]; y < Y[1]; y += 4) for (let x = X[0]; x < X[1]; x += 4) { const a = im.bitmap.data[(y * 1080 + x) * 4 + 3]; n++; if (a > 64) hidden++; if (y > (pc ? 532 : 284) && y < (pc ? 768 : 520) && x > 110 && x < 960) { band++; if (a > 190) solid++; } }
      assert.ok(hidden / n < (pc ? 0.36 : 0.2), `${st.id}: the closing banner hides ${(100 * hidden / n).toFixed(0)}% of the view`);
      assert.ok(solid / band < 0.4, `${st.id}: the glass itself is ${(100 * solid / band).toFixed(0)}% solid`);
      if (!pc) for (const y of [120, 700, 1100, 1500, 1850]) assert.ok(im.bitmap.data[(y * 1080 + 540) * 4 + 3] === 0, `${st.id}: a veil at ${y}`);
    }
    ok(true, "the closing banner is clear glass in a band at the top: the rest of the view is untouched, in all five looks");
  }
  {
    // Owner, 2026-12-29: the first banners also drew more attention than the views. Opening line and place: one small strip at the top.
    let most = 0;
    for (const st of S.STYLES) for (const phase of ["hook", "main", "close"]) {
      if (st.layout === "postcard") continue; // its words are on the paper, above the picture
      const im = await Jimp.read(await makeStyledOverlay({ layout: st.layout, phase, accent: st.accent, region: "ladakh", hook: S.hookFor(st, "Dharamshala"), headline: "Dharamshala", subtitle: "Shillong · Cherrapunji · Dawki · Mawlynnong", phone: "+91 88660 50291", logoPath: LOGO }));
      let any = 0, n = 0, low = 0;
      for (let y = 0; y < 1920; y += 4) for (let x = 0; x < 1080; x += 4) { n++; if (im.bitmap.data[(y * 1080 + x) * 4 + 3] > 12) { any++; low = Math.max(low, y); } }
      assert.ok(any / n < (phase === "close" ? 0.16 : 0.1), `${st.id}/${phase}: the banner touches ${(100 * any / n).toFixed(1)}% of the picture`);
      // The logo is a 190 px square since 2026-12-29 (owner: the Landmarks logo, see-through, on Reels and images); under a long strip it ends here.
      assert.ok(low <= (phase === "close" ? 760 : phase === "main" ? 645 : 510), `${st.id}/${phase}: something at ${low}, in the part kept free for the view`);
      if (phase !== "close") most = Math.max(most, any / n);
    }
    ok(true, `opening line and place: one strip at the top on at most ${(100 * most).toFixed(1)}% of the picture, glass included, and nothing below it`);
  }
  {
    // The owner can type any 28-letter place for a photo Reel, and a route can be long: the words must stay on the glass.
    // So nothing solid and bright may sit in the side margins, beside the glass.
    for (const st of S.STYLES) for (const [label, region] of [["Andaman And Nicobar Islands", ""], ["MUMBAI MAHABALESHWAR WAYANAD", ""], ["Andaman And Nicobar Islands", "kerala"]]) for (const phase of ["hook", "main", "close"]) {
      if (st.layout === "postcard") continue;
      const im = await Jimp.read(await makeStyledOverlay({ layout: st.layout, phase, accent: st.accent, region, hook: S.hookFor(st, label), headline: label, subtitle: "Thiruvananthapuram · Mahabaleshwar · Visakhapatnam · Rameswaram", phone: "+91 88660 50291" }));
      const low = phase === "close" ? 528 : 410; // above the note
      for (let y = 270; y < low; y += 2) for (const x of [1018, 1024, 1040, 1060, 1078, 2, 30, 50]) { const i = (y * 1080 + x) * 4, d = im.bitmap.data; assert.ok(!(d[i + 3] > 190 && d[i] > 200), `${st.id}/${phase}: "${label}" leaves the picture's safe width at ${x},${y}`); }
    }
    ok(true, "long typed places and long routes stay inside the side margins in every phase");
  }
  {
    // Owner, 2026-12-29: the see-through Landmarks logo on Reels and images. No box: the corners of its square stay clear, its name is there,
    // and the AI note never lies on it, whether the logo is beside the strip (a short name) or under it (a long one).
    const logo = await Jimp.read(LOGO), at = (im, x, y) => im.bitmap.data[(Math.round(y) * im.width + Math.round(x)) * 4 + 3];
    assert.ok([[2, 2], [logo.width - 3, 2], [2, logo.height - 3], [logo.width - 3, logo.height - 3]].every(([x, y]) => at(logo, x, y) < 8) && at(logo, logo.width / 2, logo.height * 0.7) > 240);
    for (const st of S.STYLES) for (const [headline, subtitle] of [["Goa", ""], ["Dharamshala", "Shillong · Cherrapunji · Dawki · Mawlynnong"]]) {
      const o = { layout: st.layout, phase: "main", accent: st.accent, region: "goa", hook: "x", headline, subtitle, phone: "1" };
      const a = await Jimp.read(await makeStyledOverlay({ ...o, logoPath: LOGO })), b = await Jimp.read(await makeStyledOverlay({ ...o, logoPath: LOGO, credit: " " }));
      const none = await Jimp.read(await makeStyledOverlay({ ...o })), box = (p, q) => { let x0 = 9999, y0 = 9999, x1 = -1, y1 = -1; for (let y = 260; y < 900; y += 2) for (let x = 0; x < 1080; x += 2) { const i = (y * 1080 + x) * 4; if (Math.abs(p.bitmap.data[i + 3] - q.bitmap.data[i + 3]) > 90) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } } return { x0, y0, x1, y1 }; };
      const note = box(a, b); assert.ok(none && note.x1 > 0, `${st.id}: no AI note`);
      let solid = 0; for (let y = note.y0; y <= note.y1; y += 2) for (let x = note.x0; x <= note.x1; x += 2) if (at(b, x, y) > 200) solid++;
      assert.ok(solid === 0, `${st.id}/${headline}: the AI note lies on the logo or the glass (${solid})`);
    }
    ok(true, "the logo is see-through with no box, and the AI note never lies on it, in all five looks, short and long names");
  }
  await assert.rejects(makeStyledOverlay({ layout: "nope", phase: "main" }));
  ok(true, "an unknown layout is an error, not a blank overlay");

  // ---------- timing ----------
  for (const d of [4, 5, 8, 10, 15]) {
    const ph = stylePhases(d);
    assert.ok(ph[0].start === 0 && ph.every((p, i) => i === 0 || (p.start > ph[i - 1].end && p.start - ph[i - 1].end < 0.05)) && ph[ph.length - 1].end == null, `gaps at ${d}s`);
  }
  ok(stylePhases(15).map((p) => p.start).join() === "0,2,12", "in 15 s: the opening line for 2 s, the place for 10 s, how to book for 3 s");
  ok(stylePhases(8).length === 3 && stylePhases(4).length === 2, "opening line, place, how to book; a very short clip drops the closing card");

  // ---------- filters ----------
  ok(/crop=900:1080/.test(buildOverlayFilter([{ path: "a" }], { window: { x: 90, y: 500, w: 900, h: 1080 } })) && /crop=1080:1920/.test(buildOverlayFilter([{ path: "a" }])), "postcard puts the footage in its window; the rest stay full screen");
  const seen = [];
  const run = (audio) => async (bin, args) => { seen.push(args); return { stdout: /ffprobe/.test(bin) ? (audio ? "1\n" : "") : "", stderr: "" }; };
  await brandVideoOverlay({ inputPath: "a.mp4", outPath: "o.mp4", overlays: [{ path: "p" }], musicPath: "m.mp3", musicVolume: 1, naturalSound: true, musicFadeIn: 0.15, duration: 8, run: run(true) });
  ok(/amix=inputs=2/.test(seen[seen.length - 1].join(" ")) && /d=0.15/.test(seen[seen.length - 1].join(" ")), "natural sound is mixed under the music, and the music starts with the opening line");
  await brandVideoOverlay({ inputPath: "a.mp4", outPath: "o.mp4", overlays: [{ path: "p" }], musicPath: "m.mp3", naturalSound: true, duration: 8, run: run(false) });
  ok(!/amix/.test(seen[seen.length - 1].join(" ")), "a silent clip gets music only");
  await concatClips(["a", "b"], "o.mp4", { keepAudio: true, run: run(false) });
  ok(seen.some((a) => a.join(" ").includes("concat=n=2:v=1:a=0")), "two shots join without sound when one is silent");
  {
    const long = async (bin, args) => { seen.push(args); return { stdout: /ffprobe/.test(bin) ? (args.join(" ").includes("duration") ? "4.04\n" : "1\n") : "", stderr: "Duration: 00:00:04.04, start" }; };
    const j = await concatClips(["a", "b", "c", "d", "e"], "o.mp4", { keepAudio: true, maxClip: 3, run: long });
    ok(j.duration === 15 && j.cuts.join() === "3,6,9,12" && /\[4:v\]trim=duration=3,/.test(seen.map((a) => a.join(" ")).join(" ")) && /\[4:a\]atrim=duration=3,/.test(seen.map((a) => a.join(" ")).join(" ")), "five clips of any length are cut to 3 s each: exactly 15 s, picture and sound");
  }

  // ---------- the pipeline ----------
  const ctx = (over = {}) => ({ client: "skyline", now: weekOf(0), tmpDir: tmp, logoPath: LOGO, duration: 8, phone: "+91 88660 50291",
    scenes: [SCENES.find((s) => s.slug === "goa")], generateVideo: async () => ({ url: "https://clip.test/x.mp4" }),
    download: async (u, d) => { fs.writeFileSync(d, u); return d; },
    concatClips: async (f, o) => { fs.writeFileSync(o, "j"); return { outPath: o, cuts: [4], duration: 8 }; },
    brand: async (o) => { fs.writeFileSync(o.outPath, "b"); return o.outPath; }, hostVideo: async () => ({ url: "https://blob/r.mp4" }), notify: false, ...over });
  {
    const store = new InMemoryStore(); const looks = [];
    for (let i = 0; i < 12; i++) {
      const out = await runVideoPost(store, ctx({ now: weekOf(i), smid: "r" + i }));
      const row = await store.get(out.id); row.createdAt = weekOf(i).toISOString(); store.rows.get(out.id).createdAt = row.createdAt;
      looks.push(row.sceneMeta.style);
    }
    ok(looks.every((l, i) => i === 0 || l !== looks[i - 1]) && new Set(looks.slice(0, 5)).size === 5, "with no look named, the pipeline still never repeats one: " + looks.slice(0, 6).join(", "));
  }
  {
    const store = new InMemoryStore(); const got = []; let b = null;
    const out = await runVideoPost(store, ctx({ style: "postcard", clipUrls: ["https://c/1.mp4", "https://c/2.mp4"], naturalSound: true, duration: undefined,
      download: async (u, d) => { got.push(u); fs.writeFileSync(d, u); return d; }, brand: async (o) => { b = o; fs.writeFileSync(o.outPath, "b"); return o.outPath; } }));
    const row = await store.get(out.id);
    ok(out.status === "pending_approval" && got.join() === "https://c/1.mp4,https://c/2.mp4", "two ready-made shots are joined into one Reel, held for approval");
    ok(b.window && b.naturalSound && b.overlays.length === 3 && row.sceneMeta.style === "postcard" && row.sceneMeta.music && row.sceneMeta.cuts.length === 0, "the named look and the track are applied and recorded");
  }
  {
    const prompts = []; const store = new InMemoryStore();
    await runVideoPost(store, ctx({ shotPair: true, style: "dusk", duration: undefined, generateVideo: async (p, o) => { prompts.push([p, o.duration]); return { url: "https://c/x.mp4" }; } }));
    ok(prompts.length === 3 && new Set(prompts.map((p) => p[0])).size === 3 && prompts.every((p) => p[1] === 5 && /blue hour/.test(p[0])), "when the Action films it: three 5 s shots in the chosen look, 15 s");
  }
  {
    let b = null; const store = new InMemoryStore();
    await runVideoPost(store, ctx({ style: "classic", brand: async (o) => { b = o; fs.writeFileSync(o.outPath, "b"); return o.outPath; } }));
    ok(b.overlays.length === 1 && b.musicFadeIn === undefined, "style \"classic\" is the old overlay, unchanged (off switch)");
    await assert.rejects(runVideoPost(new InMemoryStore(), ctx({ style: "nope" })));
    ok(true, "an unknown look stops the run before anything is made");
  }

  // ---------- a track kept by address ----------
  {
    const { fetchTrack } = require("../automation/video-runner");
    const body = Buffer.from("the approved song"), sha256 = require("crypto").createHash("sha256").update(body).digest("hex");
    const t = { id: "k", url: "https://m/k.mp3", sha256 }; const nap = async () => {}; const master = async (i, o) => { fs.copyFileSync(i, o); return o; };
    const reply = (b, status = 200) => async () => ({ ok: status === 200, status, arrayBuffer: async () => b });
    const p = await fetchTrack(t, tmp, { fetchImpl: reply(body), master, sleep: nap });
    ok(fs.readFileSync(p).equals(body), "the approved track is fetched and mastered");
    let n = 0; await fetchTrack(t, tmp, { fetchImpl: async () => { if (++n < 3) throw new Error("reset"); return reply(body)(); }, master, sleep: nap });
    ok(n === 3, "a passing network error is tried again");
    await assert.rejects(fetchTrack(t, tmp, { fetchImpl: reply(body, 404), master, sleep: nap }), /could not be fetched \(HTTP 404\)/);
    await assert.rejects(fetchTrack(t, tmp, { fetchImpl: reply(Buffer.from("another song")), master, sleep: nap }), /not the approved file/);
    await assert.rejects(fetchTrack({ ...t, sha256: "" }, tmp, { fetchImpl: reply(body), master, sleep: nap }), /needs an https url/);
    ok(true, "a dead link, a changed file or a missing fingerprint is an error, not a different song");
    const kumaon = [SCENES.find((s) => s.slug === "kumaon")]; let made = 0, branded = null; const store = new InMemoryStore();
    const held = await runVideoPost(store, ctx({ scenes: kumaon, live: true, creds: { pageToken: "x" }, publish: async () => { throw new Error("must not post"); }, fetchTrack: async () => { throw new Error("the music track is gone"); }, generateVideo: async () => { made++; return { url: "https://c/x.mp4" }; }, brand: async (o) => { branded = o; return o.outPath; } }));
    ok(held.status === "held" && made === 0 && !branded && /music track is gone/.test((await store.get(held.id)).lastError), "no track, no Reel: it is held before a clip is made, and nothing is posted");
    const good = await runVideoPost(new InMemoryStore(), ctx({ scenes: kumaon, smid: "k2", fetchTrack: async () => "/x/kumaon.mp3", brand: async (o) => { branded = o; fs.writeFileSync(o.outPath, "b"); return o.outPath; } }));
    ok(good.status === "pending_approval" && branded.musicPath === "/x/kumaon.mp3", "with the track there, a Kumaon Reel carries it");
  }

  // ---------- our own lasting copy of each track ----------
  {
    const K = require("../automation/keep-tracks"), { deleteHosted } = require("../automation/image-host"), crypto = require("crypto");
    const waiting = JSON.parse(fs.readFileSync(path.join(S.MUSIC_DIR, "waiting.json"), "utf8")).tracks;
    ok(waiting.length === 10 && new Set(waiting.map((t) => t.sha256)).size === 10 && waiting.every((t) => t.approved === false && S.MUSIC[t.regions[0]] && !S.loadTracks().some((x) => x.id === t.id || x.sha256 === t.sha256)), "the 10 regional tracks still waiting are kept, marked not approved, and no Reel can pick one");
    const body = Buffer.from("song"), t = { id: "a", url: "https://h/a.mp3", sha256: crypto.createHash("sha256").update(body).digest("hex") };
    const store = new Map([[t.url, body], ["https://h/b.mp3", Buffer.from("other")]]); let puts = 0;
    const o = { sleep: async () => {}, fetchImpl: async (u) => ({ ok: store.has(u), status: store.has(u) ? 200 : 404, arrayBuffer: async () => store.get(u) }),
      put: async (k, b, x) => { puts++; assert.ok(k.startsWith("social/music/") && x.addRandomSuffix === false); const url = "https://s.public.blob.vercel-storage.com/" + k; store.set(url, b); return { url }; } };
    const [a, b] = await K.keepTracks([t, { ...t, id: "b", url: "https://h/b.mp3" }], o);
    ok(a.status === "kept" && store.get(a.url).equals(body) && b.status === "failed" && puts === 1, "an approved file is copied and read back; a changed one is never stored");
    ok((await K.keepTracks([{ ...t, url: a.url }], o))[0].status === "already kept" && puts === 1, "running it again only checks the copy");
    const gone = []; const del = async (u) => { gone.push(u); };
    for (const u of [a.url, a.url + "?download=1", "social/music/a.mp3", "https://s.public.blob.vercel-storage.com/social%2Fmusic/a.mp3"]) await deleteHosted(u, { del, token: "t" });
    const reel = "https://s.public.blob.vercel-storage.com/social/video-reel-x.mp4"; await deleteHosted(reel, { del, token: "t" });
    ok(gone.join() === reel, "the clean-up still removes an old Reel but can never remove a track");
    const { sweepStaleQueue } = require("../automation/queue-sweep"); const q = new InMemoryStore(); gone.length = 0;
    await q.create({ status: "held", createdAt: "2020-01-01T00:00:00Z", imageUrl: a.url }); await sweepStaleQueue(q, { now: new Date(Date.now() + 9e9), sweepHosted: (u) => deleteHosted(u, { del, token: "t" }) });
    ok(gone.length === 0, "the daily queue clean-up can't delete a track, even if a row pointed at one");
  }

  // ---------- samples: look, never touch ----------
  {
    const { runJob } = require("../automation/run");
    const saved = { ...process.env }; const realFetch = global.fetch;
    const live = new InMemoryStore(); let rows = 0; const c = live.create.bind(live); live.create = (r) => { rows++; return c(r); };
    const calls = [];
    global.fetch = async (u, o) => { calls.push([(o && o.method) || "GET", String(u)]); return { ok: false, status: 404, arrayBuffer: async () => new ArrayBuffer(0), json: async () => ({}), text: async () => "" }; };
    Object.assign(process.env, { SOCIAL_VIDEO_SAMPLE: "true", SOCIAL_VIDEO_LIVE: "true", SOCIAL_VIDEO_CLIP_URL: "https://c/1.mp4,https://c/2.mp4", SOCIAL_VIDEO_PLACE: "Ladakh", SOCIAL_VIDEO_STYLE: "arrive", WHATSAPP_TO: "1", WHATSAPP_TOKEN: "t", WHATSAPP_PHONE_NUMBER_ID: "2" });
    try {
      const r = await runJob({ job: "video-post", clientId: "skyline", store: live });
      ok(r.sample === true && rows === 0 && !calls.some(([, u]) => /graph\.facebook/.test(u)), "a sample writes nothing to the queue and messages or posts to nobody, even with live=true");
      delete process.env.SOCIAL_VIDEO_SAMPLE; process.env.SOCIAL_VIDEO_MUSIC_URL = "https://m/x.mp3";
      await assert.rejects(runJob({ job: "video-post", clientId: "skyline", store: live }), /samples only/);
      ok(rows === 0, "an unlicensed music link is refused for a real Reel");
    } finally { global.fetch = realFetch; for (const k of Object.keys(process.env)) if (!(k in saved)) delete process.env[k]; Object.assign(process.env, saved); }
  }

  // ---------- one real render ----------
  if (spawnSync("ffmpeg", ["-version"]).status === 0) {
    const clip = (n, src, hz) => { const f = path.join(tmp, n); execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", `${src}=s=360x640:r=24:d=4`, "-f", "lavfi", "-i", `sine=f=${hz}:d=4`, "-pix_fmt", "yuv420p", "-c:a", "aac", f]); return f; };
    const src = { "https://c/1.mp4": clip("a.mp4", "testsrc", 300), "https://c/2.mp4": clip("b.mp4", "testsrc2", 500) };
    let final = null;
    await runVideoPost(new InMemoryStore(), ctx({ style: "postcard", clipUrls: Object.keys(src), naturalSound: true, duration: undefined, concatClips: undefined, brand: undefined,
      download: async (u, d) => { fs.copyFileSync(src[u], d); return d; }, hostVideo: async (buf) => { final = path.join(tmp, "final.mp4"); fs.writeFileSync(final, buf); return { url: "https://blob/r.mp4" }; } }));
    ok(final, "ffmpeg rendered the Reel");
    const info = String(execFileSync("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type,width,height:format=duration", "-of", "csv=p=0", final]));
    ok(/video,1080,1920/.test(info) && /audio/.test(info) && Math.abs(parseFloat(info.trim().split("\n").pop()) - 8) < 0.25, "1080x1920, with sound, 8 s: " + info.trim().replace(/\n/g, " "));
  } else console.log("  (no ffmpeg here - the real render was skipped)");

  console.log(`\nREEL-STYLES PASS: five looks, place-matched music, safe text areas, five shots per Reel, history-aware rotation. (${pass} checks)`);
})().catch((e) => { console.error("FAIL:", e); process.exit(1); });
