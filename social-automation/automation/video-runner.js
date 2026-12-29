/**
 * video-runner.js — the scheduled AI VIDEO Reel pipeline (B-VIDEO). One run:
 *   pick 3 Skyline destinations (rotating, avoiding recent) -> Higgsfield cinematic drone montage
 *   -> download -> detect cuts -> VIDEO QA (re-generate once on fail) -> brand (logo + timed
 *   "EXPLORE <place>" labels + CTA, 1080x1920) -> host -> PUBLISH (live-gated) or HOLD for the owner.
 *
 * It runs in GitHub Actions (ffmpeg + long timeout), NOT a Vercel function (no ffmpeg, 300s cap). Every
 * heavy/dependency step is injectable so the orchestration is unit-testable offline. Publishing is gated:
 * with SOCIAL_VIDEO_LIVE!=true (or no creds) it holds the branded Reel and sends the owner a preview link
 * on WhatsApp — it never silently auto-posts a paid 60-credit video until the owner turns it on.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { pickScenes, buildVideoPrompt } = require("./video-scenes");
const { resolveCuts, hasRealCuts, concatClips, probeDuration } = require("./video-branding");
const { REEL_SECONDS, STYLE_BY_ID, DEFAULT_TRACK, pickStyle, pickTrack, buildShotPrompts, hookFor, regionFor } = require("./reel-styles");
const { allPackages, priceNum } = require("./packages");
const { redact } = require("../engine/publish"); // secret-safe error text on the failure paths

function dateKey(now) { return (now || new Date()).toISOString().slice(0, 10); }

/** sceneMeta of the most recent video Reels, newest first. Best-effort: no history is not an error. */
async function recentReels(store, limit = 12) {
  try {
    const rows = [];
    for (const st of ["published", "pending_approval", "failed"]) {
      if (typeof store.listByStatus === "function") rows.push(...(await store.listByStatus(st)));
    }
    return rows.filter((r) => r.source === "video-post" && r.sceneMeta && Array.isArray(r.sceneMeta.slugs))
      .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")))
      .slice(0, limit).map((r) => r.sceneMeta);
  } catch { return []; }
}

/** Slugs used by the most recent video Reels, so pickScenes can avoid repeating them. Best-effort. */
async function recentSceneSlugs(store, limit = 6) {
  return (await recentReels(store)).flatMap((m) => m.slugs).slice(0, limit);
}

/**
 * When each overlay of a styled single-place Reel is on screen: the opening line, then the place, then how
 * to book. A clip under 5 s has no room for the closing card, so the place stays up to the end.
 */
function stylePhases(duration) {
  const d = Number(duration) || 8, r = (x) => Math.round(x * 1000) / 1000;
  const hookEnd = r(Math.min(2, d * 0.28));
  const closeAt = d >= 5 ? r(d - (d >= 12 ? 3 : d >= 7 ? 2.3 : 1.7)) : null;
  // 0.02 s short of the next start: ffmpeg's between() includes both ends, which would draw two at once
  return [{ phase: "hook", start: 0, end: r(hookEnd - 0.02) },
    { phase: "main", start: hookEnd, ...(closeAt ? { end: r(closeAt - 0.02) } : {}) },
    ...(closeAt ? [{ phase: "close", start: closeAt }] : [])];
}

/** The brand-intro caption — grounded in the REAL destinations shown; honest AI-visuals disclaimer. */
function buildCaption(scenes, ctx = {}) {
  const places = scenes.map((s) => s.label);
  const list = places.length > 1 ? places.slice(0, -1).join(", ") + " and " + places.slice(-1) : places[0];
  const phone = ctx.phone || "+91 88660 50291";
  const tags = places.map((p) => "#" + String(p).replace(/\s+/g, "")).join(" ");
  return (
    `Explore ${list} — your India trip, planned around you ✨\n\n` +
    `Skyline Travel Planner builds custom India itineraries and plans the whole trip with you on WhatsApp — ` +
    `hotels, sightseeing, and WhatsApp support, tailored to your dates and pace.\n\n` +
    `📲 WhatsApp us to plan: ${phone}\n🌐 skylinetravelplanner.com\n\n` +
    // ctx.visualNote: a Reel of the owner's own photo is not AI footage (the guided WhatsApp intake)
    `Your Journey, Our Passion.\n${ctx.visualNote || "(Visuals are AI-generated · illustrative)"}\n\n` +
    `#IndiaTravel #TravelReels #IncredibleIndia #CustomTrips ${tags} #SkylineTravelPlanner`
  );
}

async function defaultDownload(url, dest) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`download failed HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(dest, buf);
  return dest;
}
/**
 * A track listed by address: fetched when a Reel needs it, checked byte for byte against the sha256 the owner's
 * approved file has, then brought to the usual loudness. Any failure throws, so the Reel is held, never given other music.
 */
async function fetchTrackBytes(track, opts = {}) {
  const say = (why) => new Error(`the music track "${track.id}" ${why} - the Reel was stopped, no other music was used`);
  if (!/^https:\/\//.test(String(track.url || "")) || !/^[0-9a-f]{64}$/.test(String(track.sha256 || ""))) throw say("needs an https url and a sha256 in tracks.json");
  const get = opts.fetchImpl || fetch;
  let buf = null, why = "";
  for (let i = 0; i < 3 && !buf; i++) {
    if (i) await (opts.sleep || ((ms) => new Promise((r) => setTimeout(r, ms))))(2000 * i);
    try {
      const res = await get(track.url, { signal: AbortSignal.timeout(30000) });
      if (res.ok) buf = Buffer.from(await res.arrayBuffer()); else why = `HTTP ${res.status}`;
    } catch (e) { why = String((e && e.message) || e); }
  }
  if (!buf) throw say(`could not be fetched (${why})`);
  if (require("crypto").createHash("sha256").update(buf).digest("hex") !== track.sha256) throw say("is not the approved file any more");
  return buf;
}
async function fetchTrack(track, dir, opts = {}) {
  const raw = path.join(dir, `track-${track.id}.src`);
  fs.writeFileSync(raw, await fetchTrackBytes(track, opts));
  return (opts.master || require("./video-branding").masterTrack)(raw, path.join(dir, `track-${track.id}.mp3`));
}
async function defaultHostVideo(buffer, keyHint, opts = {}) {
  const { put } = require("@vercel/blob");
  const key = `social/${String(keyHint).toLowerCase().replace(/[^a-z0-9._-]+/g, "-").slice(0, 48)}.mp4`;
  const r = await put(key, buffer, { access: "public", contentType: "video/mp4", token: opts.token || process.env.BLOB_READ_WRITE_TOKEN, addRandomSuffix: true });
  return { url: r.url };
}

/**
 * Owner notification. Delivery stays BEST-EFFORT - a WhatsApp outage must never fail the run or lose a
 * finished Reel - but the outcome is now LOGGED. It was previously swallowed by a bare `catch {}`, which
 * hid the one failure that matters most: the approval message is the ONLY way the owner learns a Reel is
 * waiting, and on a Meta TEST number it can only arrive inside the 24h session window. A silent failure
 * looked exactly like a delivered one.
 */
async function notifyOwner(ctx, kind, text) {
  const log = (o) => { try { console.log(JSON.stringify({ evt: "video_notify", kind, ...o })); } catch { /* ignore */ } };
  if (ctx.notify === false || !ctx.sendText || !ctx.to) { log({ sent: false, reason: "notifications off or no recipient configured" }); return false; }
  try { await ctx.sendText(ctx.to, text); log({ sent: true }); return true; }
  catch (e) { log({ sent: false, error: String((e && e.message) || e).slice(0, 200) }); return false; }
}

/**
 * The REAL "from" price for a destination, or "" when the catalogue has none.
 *
 * Never invents a figure - Ladakh, for one, has no package at all, and a made-up price on a client's ad
 * is far worse than no price. Picks the CHEAPEST matching package so the on-screen "From ..." is true,
 * and reads the same catalogue the website renders so the Reel cannot contradict the site.
 */
/** The route line ("Shimla · Manali · Dharamshala") from the destination's cheapest package, or "". */
function routeForLabel(label, pkgs) {
  const L = String(label || "").trim().toLowerCase();
  if (!L) return "";
  const hits = (pkgs || []).filter((p) => `${p.item} ${p.route || ""}`.toLowerCase().includes(L));
  let best = null, bestN = Infinity;
  for (const h of hits) { const n = priceNum(h); if (n && n < bestN) { bestN = n; best = h; } }
  return best && best.route ? String(best.route) : (hits[0] && hits[0].route ? String(hits[0].route) : "");
}

function priceForLabel(label, pkgs) {
  const L = String(label || "").trim().toLowerCase();
  if (!L) return "";
  const hits = (pkgs || []).filter((p) => `${p.item} ${p.route || ""}`.toLowerCase().includes(L));
  let best = null, bestN = Infinity;
  for (const h of hits) { const n = priceNum(h); if (n && n < bestN) { bestN = n; best = h; } }
  return best ? String(best.price) : "";
}

async function runVideoPost(store, ctx = {}) {
  const now = ctx.now || new Date();
  const smid = ctx.smid || `video-${dateKey(now)}`;
  const tmp = ctx.tmpDir || os.tmpdir();

  // Idempotent: one Reel per key (day) — a re-run finds the row and skips.
  if (typeof store.findBySourceMessageId === "function") {
    const ex = await store.findBySourceMessageId(smid);
    if (ex) return { status: "skipped", reason: "a Reel already exists for " + smid, id: ex.id };
  }
  const generateVideo = ctx.generateVideo || (() => { throw new Error("no video generator"); });
  if (!ctx.generateVideo && !ctx.__allowNoGen) {
    return { status: "skipped", reason: "video generation not configured — set Higgsfield creds (HF_CREDENTIALS)" };
  }

  const history = await recentReels(store);
  const recent = history.flatMap((m) => m.slugs).slice(0, 6);
  // ctx.scenes pins the destination - required when branding a PRE-GENERATED clip, because the label
  // must name the place actually in that footage rather than whatever the rotation would have picked.
  let scenes = (Array.isArray(ctx.scenes) && ctx.scenes.length ? ctx.scenes
    : pickScenes({ now, count: ctx.count || 1, recent })); // ONE destination per Reel - label must match footage // `let`: the honesty gate below may narrow this to one
  // THE LOOK. ctx.style names one (the routine passes the look it filmed); otherwise take the one used longest
  // ago, so neighbouring Reels always differ. "classic" is the old single overlay, kept as an off switch.
  if (ctx.style && ctx.style !== "classic" && !STYLE_BY_ID.has(ctx.style)) throw new Error(`unknown Reel style "${ctx.style}"`);
  const style = ctx.style === "classic" ? null
    : ctx.style ? STYLE_BY_ID.get(ctx.style) : pickStyle({ now, recent: history.map((m) => m.style).filter(Boolean) });
  // THE MUSIC. One that suits the place and was not on the previous Reel. A Reel from before the track list
  // existed carried the original bed, so an entry with no music id counts as that one.
  const track = ctx.musicPath ? null : pickTrack({ slug: scenes[0].slug, recent: history.map((m) => m.music || DEFAULT_TRACK) });
  // THREE 5 s SHOTS of the same place when we film it ourselves (ctx.shotPair): this API makes nothing shorter than 5 s.
  const shotPrompts = ctx.shotPair && style && scenes.length === 1 ? buildShotPrompts(style, scenes[0]).slice(0, 3) : [];
  // TRUE MONTAGE: one generation PER destination, joined locally. Kling's duration is an enum (5|10), so
  // 3 places x 5s = a 15s Reel. `duration` is the WHOLE montage; perClip is what we ask the model for.
  // A single-destination Reel (the default since 77cdf41) gets Kling's full 10 s clip; only a montage
  // splits into 5 s clips. Before 2026-10-22 the 5 s montage value applied to single Reels too, so every
  // Reel came out 5 s long - half what higgsfield.js DEFAULT_DURATION and the original 10 s Reel assumed.
  const perClip = ctx.perClip || (scenes.length === 1 && shotPrompts.length < 2 ? 10 : 5);
  const duration = ctx.duration || perClip * Math.max(scenes.length, shotPrompts.length);

  const row = await store.create({
    status: "planned", source: "video-post", sourceMessageId: smid, client: ctx.client || "skyline",
    subject: `Reel: ${scenes.map((s) => s.label).join(" · ")}`, platforms: ["instagram", "facebook"],
  });

  const download = ctx.download || defaultDownload;
  const brand = ctx.brand || require("./video-branding").brandVideo;
  const detectCuts = ctx.detectCuts || require("./video-branding").detectCuts;
  const assessVideo = ctx.assessVideo; // video-qa.assessVideoFile; if absent, QA is skipped (fail-open)
  const hostVideo = ctx.hostVideo || defaultHostVideo;

  // Generate + QA (re-generating once on QA fail) then brand + host. ALL of this is wrapped: a Higgsfield
  // error, a download 404, an ffmpeg failure or a bad Blob token must HOLD the row + tell the owner —
  // never crash the job leaving an orphaned `planned` row (which the queue sweep wouldn't clean up).
  const maxTries = Math.max(1, ctx.maxTries || 2);
  let rawFile = null, cuts = null, qa = { pass: true }, clipUrl = null, videoUrl = null, caption = null, sceneMeta = null;
  let montageDuration = duration; // real joined length, set once the clips are concatenated (loop-scoped `joined` is not visible below)
  const rejected = [];
  try {
    // a track kept by address is fetched FIRST: if it is gone, the Reel stops before any clip is paid for
    if (track && track.url) track.path = await (ctx.fetchTrack || fetchTrack)(track, tmp);
    for (let attempt = 1; attempt <= maxTries; attempt++) {
      // ONE clip per destination. A single text-to-video call returns one continuous shot however the
      // prompt is worded, so asking it for a 3-place montage yielded footage of ONE place with three
      // different place names stamped over it. Generating each place separately costs more (3 x 5s
      // instead of 1 x 10s) and is the only way a label can be guaranteed to sit over its own footage.
      const files = [];
      // Shots to fetch: ready-made clips of the one pinned place, else a styled pair, else one per place.
      const jobs = ctx.clipUrls && ctx.clipUrls.length ? ctx.clipUrls.map((url) => ({ url }))
        : shotPrompts.length ? shotPrompts.map((prompt) => ({ prompt }))
          : scenes.map((sc) => ({ prompt: buildVideoPrompt([sc]) }));
      for (const job of jobs) {
        const g = job.url ? { url: job.url } : await generateVideo(job.prompt, { ...(ctx.videoGenOpts || {}), duration: perClip });
        const u = g && (g.url || g);
        if (!u) break;
        const cf = path.join(tmp, `vclip-${smid}-${attempt}-${files.length}.mp4`);
        await download(u, cf);
        files.push(cf);
      }
      if (files.length !== jobs.length) { rejected.push(`generator returned ${files.length}/${jobs.length} clips`); continue; }
      clipUrl = files.length === 1 ? files[0] : "";
      rawFile = path.join(tmp, `vraw-${smid}-${attempt}.mp4`);
      // Cuts come from the join itself - we made the boundaries, so we know them exactly and never
      // have to infer them with scene detection.
      const concat = ctx.concatClips || concatClips; // injectable, like brand/hostVideo (tests use a stub)
      // A single clip needs no join - skip the extra re-encode and use it as-is.
      const joined = files.length === 1
        ? { outPath: (rawFile = files[0]), cuts: [], duration: await probeDuration(files[0]) }
        : await concat(files, rawFile, { cwd: ctx.cwd, keepAudio: scenes.length === 1,
          ...(scenes.length === 1 && files.length > 2 ? { maxClip: REEL_SECONDS / files.length } : {}) });
      cuts = scenes.length === 1 ? [] : joined.cuts; // a cut between two shots of ONE place changes no label
      montageDuration = joined.duration || duration;
      // Safety net: if probing failed and we could not derive real boundaries, do NOT fall back to even
      // splits across several place names - narrow to a single label instead.
      if (!hasRealCuts(cuts, scenes.length, montageDuration) && scenes.length > 1) {
        try { console.log(JSON.stringify({ evt: "video_cuts_unverified", asked: scenes.length, kept: 1, place: scenes[0].label })); } catch { /* ignore */ }
        scenes = [scenes[0]];
        // ...and use ONLY the first place's own clip: the joined file also holds the other places'
        // footage, which must never run under this one label (Bug Hunter 2026-10-22).
        rawFile = files[0];
        montageDuration = (await probeDuration(files[0])) || perClip;
        cuts = resolveCuts([], scenes.length, montageDuration);
      }
      if (assessVideo) {
        try { qa = await assessVideo(rawFile, { minScore: ctx.videoMinScore || 7 }); }
        catch { qa = { pass: true, note: "QA errored — passing" }; } // fail-open on QA outage
      }
      if (qa.pass) break;
      rejected.push(qa.note || `attempt ${attempt} failed video QA`);
    }
    if (!rawFile || (qa && !qa.pass)) {
      const reason = !rawFile ? "no clip produced by the generator" : "video QA failed: " + (rejected.slice(-1)[0] || "");
      await store.update(row.id, { status: "held", lastError: reason });
      await notifyOwner(ctx, "held", `⚠️ Skyline Reel held — ${reason}`);
      return { status: "held", id: row.id, reason, rejected };
    }
    const brandedFile = path.join(tmp, `vbrand-${smid}.mp4`);
    // BRAND FURNITURE as transparent PNGs, from the same satori template as the feed cards - logo chip,
    // big place name, route line, service badges, green WhatsApp pill, handle, phone. NO PRICE (owner).
    const pkgs = ctx.packages || allPackages();
    const overlays = [];
    if (ctx.overlays) { overlays.push(...ctx.overlays); }
    else if (style) {
      const { makeStyledOverlay } = require("../engine/card");
      for (let i = 0; i < scenes.length; i++) {
        const sc = scenes[i];
        // one place: opening line -> place -> how to book. Several places: just each name over its own footage.
        const phases = scenes.length === 1 ? stylePhases(montageDuration)
          : [{ phase: "main", start: i === 0 ? 0 : cuts[i - 1], ...(i < scenes.length - 1 ? { end: cuts[i] } : {}) }];
        for (const ph of phases) {
          const png = await makeStyledOverlay({
            layout: style.layout, phase: ph.phase, accent: style.accent, region: regionFor(sc.slug), hook: hookFor(style, sc.label),
            headline: sc.label, subtitle: sc.route || routeForLabel(sc.label, pkgs),
            cta: "WhatsApp us to plan", phone: ctx.phone, handle: ctx.handle, logoPath: ctx.logoPath,
            ...(ctx.visualNote ? { credit: String(ctx.visualNote).replace(/^\(|\)$/g, "") } : {}),
          });
          const op = path.join(tmp, `vov-${smid}-${i}-${ph.phase}.png`);
          fs.writeFileSync(op, png);
          overlays.push({ path: op, start: ph.start, ...(ph.end != null ? { end: ph.end } : {}) });
        }
      }
    }
    else {
      const { makeVideoOverlay } = require("../engine/card");
      for (let i = 0; i < scenes.length; i++) {
        const sc = scenes[i];
        const png = await makeVideoOverlay({
          headline: sc.label,
          subtitle: sc.route || routeForLabel(sc.label, pkgs),
          cta: "WhatsApp us to plan",
          phone: ctx.phone,
          handle: ctx.handle,
          tagline: ctx.tagline,
          logoPath: ctx.logoPath,
        });
        const op = path.join(tmp, `vov-${smid}-${i}.png`);
        fs.writeFileSync(op, png);
        // One overlay per scene, each live only for its own slice so a label never sits over another place.
        overlays.push({ path: op, ...(scenes.length > 1 ? { start: i === 0 ? 0 : cuts[i - 1], ...(i < scenes.length - 1 ? { end: cuts[i] } : {}) } : {}) });
      }
    }
    try { console.log(JSON.stringify({ evt: "video_overlays", n: style ? scenes.length : overlays.length, places: scenes.map((x) => x.label), layers: overlays.length, style: style ? style.id : "classic", music: track ? track.id : "" })); } catch { /* ignore */ }
    await brand({ inputPath: rawFile, logoPath: ctx.logoPath, outPath: brandedFile, scenes, cuts, overlays, phone: ctx.phone,
      cwd: ctx.cwd, fontDir: ctx.fontDir,
      // Music is muxed HERE: no video model enabled on this account produces audio, so every clip
      // arrives silent and a silent Reel performs badly. Missing track -> silent, never a failure.
      musicPath: ctx.musicPath || (track && track.path) || path.join(__dirname, "..", "assets", "music", "reel-bed.mp3"),
      ...(style ? { musicFadeIn: 0.15, naturalSound: ctx.naturalSound === true } : {}),
      ...(style && style.layout === "postcard" ? { window: require("../engine/card").POSTCARD_WINDOW } : {}),
      // The clips are silent, so the bed is the ONLY sound: play the (pre-mastered, -14 LUFS) track at
      // full level. brandVideo's own 0.35 default was set for a bed under other audio.
      musicVolume: ctx.musicVolume != null ? ctx.musicVolume : 1,
      duration: montageDuration });
    const hosted = await hostVideo(fs.readFileSync(brandedFile), `video-reel-${smid}`, ctx.hostOpts || {});
    videoUrl = hosted.url;
    caption = buildCaption(scenes, ctx);
    sceneMeta = { slugs: scenes.map((s) => s.slug), labels: scenes.map((s) => s.label), cuts,
      style: style ? style.id : "classic", music: track ? track.id : "" };
  } catch (e) {
    const msg = redact(String((e && e.message) || e));
    await store.update(row.id, { status: "held", lastError: "video generation/branding error: " + msg });
    await notifyOwner(ctx, "build_failed", `⚠️ Skyline Reel failed to build — ${msg}`);
    return { status: "held", id: row.id, reason: "generation/branding error", error: msg };
  }

  // Publish gate — TRUST the caller's computed gate (run.js already folds SOCIAL_VIDEO_LIVE + client.live
  // into ctx.live); re-reading the env here would defeat the client.live half of that gate.
  const live = ctx.live === true;
  const creds = ctx.creds || {};
  if (live && creds.pageToken) {
    const publish = ctx.publish || require("./video-publish").publishVideo;
    const res = await publish({ videoUrl, caption, creds, sleep: ctx.sleep, fetchImpl: ctx.fetchImpl });
    const ok = !!(res.instagram || res.facebook);
    await store.update(row.id, { status: ok ? "published" : "failed", imageUrl: videoUrl, caption, sceneMeta, results: res, lastError: ok ? "" : `IG:${res.instagramError || ""} FB:${res.facebookError || ""}` });
    await notifyOwner(ctx, "publish_result", `🎬 Skyline Reel ${ok ? "auto-posted" : "publish issue"} — ${scenes.map((s) => s.label).join(" · ")}\n${videoUrl}\nIG: ${res.instagram || res.instagramError}  FB: ${res.facebook || res.facebookError}`);
    return { status: ok ? "published" : "failed", id: row.id, videoUrl, results: res, scenes: sceneMeta.labels };
  }

  // HOLD for owner approval — send the preview link on WhatsApp.
  await store.update(row.id, { status: "pending_approval", imageUrl: videoUrl, caption, sceneMeta, lastError: !live ? "SOCIAL_VIDEO_LIVE not set — held for owner" : "no publish creds" });
  // The code is what makes a Reel APPROVABLE from WhatsApp. Without it the owner has nothing to reply
  // with and the preview is a dead end - which it was until now.
  const code = (() => { try { return require("./whatsapp").shortCode(row.id); } catch { return ""; } })();
  await notifyOwner(ctx, "awaiting_approval", `🎬 New Skyline Reel ready for your OK — ${scenes.map((s) => s.label).join(" · ")}
Preview (4K-source, 1080p Reel): ${videoUrl}

Reply "approve ${code}" to post it to Instagram + Facebook, or "reject ${code}" to bin it.`);
  return { status: "pending_approval", id: row.id, videoUrl, scenes: sceneMeta.labels };
}

module.exports = { fetchTrack, fetchTrackBytes, runVideoPost, buildCaption, recentSceneSlugs, recentReels, stylePhases, dateKey, hostVideo: defaultHostVideo };
