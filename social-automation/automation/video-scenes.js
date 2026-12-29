/**
 * video-scenes.js — the per-destination CINEMATIC SHOT descriptions + rotation for the auto video Reel.
 *
 * A Skyline intro Reel is a 3-shot montage of real Skyline destinations. Each destination maps to (a) a
 * short on-screen LABEL ("Explore Rajasthan") and (b) a grounded, drone-forward SHOT description fed into
 * the Higgsfield prompt. Only destinations with a well-known, safely-renderable signature scene are
 * listed — so the AI video stays photoreal and on-brand (no invented specifics). pickScenes() rotates a
 * fresh trio each run, avoiding the ones used most recently (passed in from history) so consecutive Reels
 * don't repeat the same places.
 */

// slug → { label (region name shown on screen), shot (cinematic, drone-forward, people-light) }
const SCENES = [
  { slug: "agra", label: "Agra", shot: "a slow cinematic aerial drone push toward the Taj Mahal at misty golden sunrise, perfect mirror reflection in the still river, soft haze" },
  { slug: "kerala", label: "Kerala", shot: "a low aerial glide over Kerala's emerald backwaters at warm morning light, a traditional wooden houseboat drifting past dense coconut palms" },
  { slug: "kashmir", label: "Kashmir", shot: "a sweeping aerial over the mirror-still Dal Lake at dawn, a lone shikara boat crossing the water with snow-capped Himalayan peaks glowing behind" },
  { slug: "rajasthan", label: "Rajasthan", shot: "a golden-hour top-down aerial over a honey-coloured sandstone desert fort and rolling dunes, a camel caravan casting long shadows on the sand" },
  { slug: "goa", label: "Goa", shot: "a cinematic aerial along a palm-fringed Goa beach at warm sunset, gentle waves rolling onto golden sand, silhouetted leaning coconut palms" },
  { slug: "meghalaya", label: "Meghalaya", shot: "a slender wooden boat floating on the crystal-clear emerald Dawki river, water so transparent the boat appears to hover above the riverbed, lush green cliffs around" },
  { slug: "sikkim", label: "Sikkim", shot: "a cinematic aerial over a North Sikkim alpine valley at sunrise, a braided glacial river winding between pine-forested ridges toward snow-dusted peaks" },
  { slug: "himachal", label: "Himachal", shot: "a sweeping aerial over pine-and-deodar Himalayan ridgelines above the Kangra valley, morning mist drifting, the Dhauladhar snow range rising behind" },
  { slug: "ladakh-pangong", label: "Ladakh", shot: "a wide cinematic aerial over the turquoise-and-cobalt Pangong lake ringed by stark barren high-altitude mountains under a deep blue sky" },
  { slug: "kumaon", label: "Kumaon", shot: "a serene aerial over the Kumaon hills at first light, terraced slopes and mist-filled valleys with distant snow peaks on the horizon" },
  { slug: "assam", label: "Assam", shot: "a slow low aerial over flat emerald Assam tea gardens with tall shade trees at misty sunrise, the land level to the horizon" },
  // PIN-ONLY (owner request 2026-10-22, a Kasol + Dharamshala Reel): used only when a run pins them
  // (SOCIAL_VIDEO_PLACE / the workflow's `place` input), never by the automatic rotation below.
  { slug: "kasol", label: "Kasol", pinOnly: true, shot: "a slow cinematic aerial along the Parvati valley near Kasol, a clear turquoise river rushing over smooth boulders between tall pine forests, snow-dusted Himalayan peaks beyond, soft morning light" },
  { slug: "dharamshala", label: "Dharamshala", pinOnly: true, shot: "a slow cinematic aerial over the green Kangra valley slopes around Dharamshala, terraced tea gardens and deodar forests with colourful prayer flags in the breeze, the snow-capped Dhauladhar range rising behind" },
];
// The automatic rotation: every scene except the pin-only ones.
const ROTATION = SCENES.filter((s) => !s.pinOnly);

const BY_SLUG = new Map(SCENES.map((s) => [s.slug, s]));

/**
 * Pick `count` distinct scenes for one Reel, rotating deterministically by day and de-prioritising any
 * slugs used recently (recent = array of slugs, most-recent-first). Never repeats within a Reel.
 * @param opts.now Date (defaults real now), opts.count (default 3), opts.recent slugs to avoid.
 */
function pickScenes({ now, count = 3, recent = [] } = {}) {
  const n = Math.max(1, Math.min(count, ROTATION.length));
  // only rotation slugs count as "recent": a pinned Kasol run must not crowd out real rotation history
  const inRotation = new Set(ROTATION.map((s) => s.slug));
  const avoid = new Set((recent || []).map(String).filter((s) => inRotation.has(s)).slice(0, Math.max(0, ROTATION.length - n)));
  const dayIndex = Math.floor((now ? now.getTime() : Date.now()) / 86400000);
  // Rotate the full list by the day, then take the first `n` that aren't in the avoid set; top up if short.
  const rotated = ROTATION.map((_, i) => ROTATION[(dayIndex + i) % ROTATION.length]);
  const picked = [];
  for (const s of rotated) { if (picked.length >= n) break; if (!avoid.has(s.slug) && !picked.includes(s)) picked.push(s); }
  for (const s of rotated) { if (picked.length >= n) break; if (!picked.includes(s)) picked.push(s); }
  return picked.slice(0, n);
}

/**
 * Build the video prompt. ONE DESTINATION PER REEL (owner's call, 2026-09-10): a text-to-video model
 * returns a single continuous shot, so a "3-place montage" prompt produced footage of one place that we
 * then captioned with three different names. One place per clip means the on-screen label is always true.
 *
 * Motion is deliberately SLOW. The first Reels flew past far too fast for a 8-15s vertical clip - a
 * viewer needs to register the landscape, not be pushed through it.
 */
function buildVideoPrompt(scenes) {
  const list = Array.isArray(scenes) ? scenes : [scenes];
  const shots = list.length === 1 ? list[0].shot : list.map((s, i) => `(${i + 1}) ${s.shot}`).join("; ");
  const motion = list.length === 1
    ? "one single continuous SLOW aerial drone shot - a gentle, unhurried, gliding push at a steady creep, " +
      "as if on a cinema crane. NO fast fly-throughs, no whip pans, no rapid descents, no cuts."
    : "smooth stabilised DRONE / aerial camera moves, slow and unhurried, with clean cuts between shots";
  return (
    "Cinematic 4K travel footage, ultra-photorealistic, filmed like a top-tier travel commercial: " +
    motion + " Subject: " + shots + ". " +
    "Rich cinematic colour grade, warm golden light, shallow depth of field, premium luxury travel " +
    "aesthetic, calm and serene pacing. No text, no logos, no people in close-up."
  );
}

/**
 * Resolve a pinned place list ("Kasol, Dharamshala" or "kasol,dharamshala") to scenes, in order. All or
 * nothing: one unknown name returns [] so a typo can never drop a place and leave the others' labels over
 * the wrong footage. At most `max` places (a 5 s clip each); duplicates are refused the same way.
 */
function resolvePinned(text, { max = 3 } = {}) {
  const wants = String(text || "").split(",").map((w) => w.trim().toLowerCase()).filter(Boolean);
  if (!wants.length || wants.length > max) return [];
  const hits = wants.map((w) => SCENES.find((x) => x.label.toLowerCase() === w || x.slug.toLowerCase() === w));
  if (hits.some((h) => !h) || new Set(hits).size !== hits.length) return [];
  return hits;
}

module.exports = { SCENES, BY_SLUG, pickScenes, buildVideoPrompt, resolvePinned };
