/**
 * keep-tracks.js - Skyline's own lasting copy of every Reel track.
 *
 * Higgsfield promises its files for 7 days only, and a region's turn can be weeks away. This copies each track that
 * is listed by address (tracks.json = approved, waiting.json = kept but NOT approved) to the Vercel Blob store the
 * Reels already use, under social/music/, and prints the new addresses to put in the lists. It generates, spends,
 * posts and messages nothing, and never touches the queue.
 *
 * The key holds the file's fingerprint, so running it again is harmless: a copy that is already there is only
 * checked. image-host.deleteHosted refuses this folder, so no clean-up can remove a track.
 *
 *   node automation/keep-tracks.js       (GitHub: video-post.yml with keep_tracks=true)
 */
const fs = require("fs");
const path = require("path");
const { MUSIC_DIR } = require("./reel-styles");
const { fetchTrackBytes } = require("./video-runner");
const { MUSIC_PREFIX } = require("./image-host");

const keyFor = (t) => `${MUSIC_PREFIX}${t.id}-${t.sha256.slice(0, 12)}.mp3`;
const isOurs = (t) => { try { const u = new URL(t.url); return u.hostname.endsWith(".public.blob.vercel-storage.com") && u.pathname === "/" + keyFor(t); } catch { return false; } };

async function keepTracks(tracks, opts = {}) {
  const put = opts.put || require("@vercel/blob").put;
  const out = [];
  for (const t of tracks) {
    try {
      const bytes = await fetchTrackBytes(t, opts); // the approved bytes, or an error
      if (isOurs(t)) { out.push({ id: t.id, status: "already kept", url: t.url }); continue; }
      const r = await put(keyFor(t), bytes, { access: "public", contentType: "audio/mpeg", token: opts.token || process.env.BLOB_READ_WRITE_TOKEN, addRandomSuffix: false, allowOverwrite: true });
      await fetchTrackBytes({ ...t, url: r.url }, opts); // read the copy back before anyone relies on it
      out.push({ id: t.id, status: "kept", url: r.url });
    } catch (e) { out.push({ id: t.id, status: "failed", error: require("../engine/publish").redact(String((e && e.message) || e)) }); }
  }
  return out;
}

const listed = (dir = MUSIC_DIR) => ["tracks.json", "waiting.json"]
  .flatMap((f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")).tracks).filter((t) => t.url);

module.exports = { keepTracks, keyFor, isOurs, listed };

if (require.main === module) {
  keepTracks(listed()).then((r) => { console.log(JSON.stringify(r, null, 2)); process.exit(r.some((x) => x.status === "failed") ? 1 : 0); })
    .catch((e) => { console.error(String((e && e.message) || e)); process.exit(1); });
}
