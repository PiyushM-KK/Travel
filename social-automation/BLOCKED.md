# BLOCKED — owner-only actions (social-automation)

Owner-only steps (accounts, keys, provider config) that the agent cannot do.
Secret-free by policy — this repo is public. Never paste tokens/passphrases here;
the real values live in the local `.env` (gitignored) and the Vercel project env.

---

## B-IMAGE-MODEL - ✅ DONE BY THE OWNER 2026-10-28 (added gpt-image-2.5-flare; gpt-image-2 allowed) - code now uses flare, falls back to gpt-image-2

What happens: every package-post without a stock photo is skipped. Vercel logs (`vercel logs skyline-social-nine.vercel.app`)
show `image_gen_error` "Project `proj_...` does not have access to model `gpt-image-2`" (27-28 Oct). OpenAI shut
`gpt-image-1` down 2026-10-23, so the old model cannot come back. This is the project's ALLOWED-MODELS list, not the
organization verification error (that one says "must be verified").

Owner steps (from OpenAI community answers; OpenAI's help page refused our fetch, so the exact menu is NOT CONFIRMED):
1. Open https://platform.openai.com/settings/organization/projects and pick the project whose key `skyline-social` uses.
2. In that project's Limits page, under Model usage, add `gpt-image-2` to the allowed models (keep the ones already
   allowed; an empty "select models" list blocks everything). Save.
3. If gpt-image-2 is not offered, or the call then says "must be verified": verify the organization at
   https://platform.openai.com/settings/organization/general (access can take about 15 minutes after it passes).
4. Tell the agent: it reads the next package-post's `image_gen` logs (no redeploy; `IMAGE_MODEL` env can pin another
   allowed image model if the owner prefers one).

## B-LAKSHADWEEP-PUBLISH - ✅ DONE 2026-10-06 (`4783783`, owner's "publish") - the Lakshadweep page + chat anthropic-10 are LIVE

Website + chat, not social automation, listed here so it is not missed (time-limited: travel 5-20 Nov 2026). One push of
branch `chat-worker-anthropic-10-fix` to main ships the page and the worker together; GitHub Actions tests and deploys
the worker. Owner questions first (start/end dates, the Bangaram resort's brand, meals, prices for 1/3/children, the
permit): `../HANDOVER-PROMPT.md` PENDING - OWNER. Agent steps after the push: same file, PENDING - AGENT.

## B-AIRTABLE-QUOTA - ✅ SWITCHED TO REDIS 2026-10-22 - only the optional history import is left
**Done 2026-10-22 (fullfirm-3f, owner "switch to Redis" + "go Pay As You Go"):** Upstash for Redis database
`skyline-queue` (Pay As You Go, iad1, eviction/auto-upgrade/prod-pack off) added to the team's existing Upstash
installation and connected to `skyline-social` for Production only (prefix KV: `KV_REST_API_URL` / `KV_REST_API_TOKEN`
and three more). `redis-selftest.js` 11/11 against the real database; GitHub secrets `UPSTASH_REDIS_REST_URL` /
`UPSTASH_REDIS_REST_TOKEN` set for `video-post.yml`; `skyline-social` redeployed (`skyline-social-6vfqcyacj`).
First run after the switch: package-post 2026-10-22 03:40 UTC (run 39718095404) SUCCESS, `"store":"redis"`.
Still optional: importing the Airtable history (blocked by the same quota; CSV export below). Rollback:
`SOCIAL_STORE=airtable` on skyline-social. The original notes follow.

**What happened.** Airtable answered every call with `429 PUBLIC_API_BILLING_LIMIT_EXCEEDED` - the
workspace's MONTHLY API allowance. Nothing has read or written the queue since: no drafts, no
approvals, no publishing, no package posts, no Reels. Every scheduled run since 2026-09-18 has failed
(HTTP 500), and today's 08:39 UTC run failed the same way. The consumer was the dashboard, not the
jobs - a store priced per call means that LOOKING at the business can stop the business.

**The decision (owner, 2026-09-20): a permanent fix, not a bigger allowance.** The queue moves to
Redis (Upstash), which is what the firm's own lead responder already uses for the same reason - its
store says outright "never Airtable here: it meters calls per month". Paying Airtable would buy a
larger cliff, not remove it, and would leave the claim race below unfixed.

**Built and tested offline (not yet live):** `automation/redis-store.js` (the same twelve methods,
parity-tested against the in-memory reference in `tests/check_redis_store.js`),
`automation/migrate-airtable-to-redis.js` + `tests/check_airtable_csv_import.js`,
`automation/redis-selftest.js`, and `run.js` now prefers Redis. **The Airtable adapter stays,
configured and tested** - this is a switch, not a demolition.

**It also fixes a correctness bug.** Airtable has no atomic compare-and-set, so its `claim()` is
read-verify-write with a race its own comment calls "narrowed, not closed"; the real duplicate guard
was a second check. On Redis a claim is `SET NX PX` - one atomic operation - and the lock's expiry IS
the stale window, so a runner that dies frees the row by the clock.

### OWNER STEP 1 - create the Redis database (2 minutes, a browser is unavoidable)
**This is the only step that truly blocks the move.** Tried from the CLI twice on 2026-09-20, including
against the team's existing Upstash installation, and both stop at *"Additional setup required. Opening
browser"* - Upstash requires a console confirmation no headless session can give. Neither attempt created
anything (verified: no resource, project env untouched).
- Vercel dashboard -> the **skyline-social** project -> **Storage** -> Upstash for Redis -> create a
  database (suggested name `skyline-queue`, a region near the functions) and connect it to this project
  for **Production**. Vercel injects `KV_REST_API_URL` / `KV_REST_API_TOKEN`; the store reads that pair
  or the `UPSTASH_REDIS_REST_*` pair, so nothing needs renaming.
- Its OWN database, not the firm's `buildwise-leads` one: a client's content queue and the firm's leads
  do not share a store.
- **Connecting it switches nothing by itself.** A Vercel deployment keeps the environment it was built
  with, so the pipeline moves only on the next deploy - deliberately the last step below.

### OWNER STEP 2 - the existing queue data (OPTIONAL, and it can wait)
The history matters for two things: `results` (which platform already has the post - the do-not-post-twice
record) and `imageSource.sceneMeta` (the do-not-repeat-a-destination history). Neither is needed to START
posting again. Two ways to bring it over:
- **Wait for the quota to reset, then one command, no export at all:**
  `node automation/migrate-airtable-to-redis.js --from-airtable --write`. Rows keep their REAL record
  ids, so an approval code already sitting in WhatsApp still matches. Confirmed still spent on
  2026-09-20 (`PUBLIC_API_BILLING_LIMIT_EXCEEDED` on a single probe).
- **Or export now:** Airtable -> Queue table -> view menu -> Download CSV (the web interface does not
  spend quota), then `--file Queue.csv`. Add a `RECORD_ID()` column named `Id` first to keep the ids.
  An agent cannot do this one: it needs the owner's Airtable login in a browser.

### THEN (agent, in this order)### THEN (agent, in this order)
1. `node automation/redis-selftest.js` - the contract against the REAL database, under a throwaway
   key prefix it cleans up. It must pass before anything is migrated.
2. The migration, when the data is available: `--from-airtable` (once the quota resets) or
   `--file Queue.csv`. Dry run first - it prints a plan - then `--write`. The plan says how many rows
   carry a recorded post id and a scene history, and
   refuses any row whose `results` or `imageSource` cell will not parse rather than importing it
   hollow. Re-running is safe - rows are recognised by record id, by dedup key, or by a fingerprint
   taken from their own content.
3. `bash sync-gh-secrets.sh` so the GitHub Actions get the same credentials - `video-post.yml` runs
   the pipeline itself and would otherwise keep talking to the dead store.
4. Redeploy `skyline-social` (this is the actual switch), then watch the next `package-post` Action go
   green and open `/ops` once.

**Rollback, if the new store ever misbehaves:** set `SOCIAL_STORE=airtable` on the `skyline-social`
project (or remove the Upstash variables). No deploy, no code change. The Airtable path is unchanged.

**What this does NOT change:** the dashboard is still the heaviest reader, and a whole-queue read
costs roughly one Redis command per row. The difference is the failure mode: any Redis limit resets
DAILY and over-use is billed in cents, where Airtable's was monthly and stopped the business dead for
a fortnight. If the published history ever grows past a few thousand rows, give the trend chart its
own counter rather than scanning rows.

## B-VIDEO - AI VIDEO Reels - ✅ WORKING END-TO-END (2026-09-10). Owner decision left: go live?
**First fully automated Reel produced and held for approval.** Run 34503381435:
`status: pending_approval`, scenes Sikkim/Himachal/Ladakh, hosted on Vercel Blob.
Verified with ffprobe: **H.264, 1080x1920, 24fps, 10.04s, 10.7 MB** - correct Reel format, and the 10s
runtime confirms the clip length now matches the branded label timing.

**Five real bugs stood between "credentials set" and "working". Each one printed a message that looked
like the previous problem, so read the ACTUAL error before assuming:**
1. `"not configured"` - keys pasted onto still-**commented-out** `.env` lines, AND `video-post.yml`
   forwarded only `HF_CREDENTIALS`, never the `HF_API_KEY_ID`/`SECRET` pair (de69c9b).
2. `404 model_not_found` - `DEFAULT_T2V_ENDPOINT` was `/v1/text2video`, invented when there was no key to
   check it against. The real v2 API is model-per-path with a FLAT body (231fe42).
3. `"Not enough credits"` - API credits are a **separate wallet** from the higgsfield.ai app subscription.
   The app pool (2300 credits, `max` plan, one workspace) is NOT spendable via the API.
4. `status=unknown (no usable url)` - we called v2 but parsed the **v1 SDK result shape**. A completed,
   already-paid-for clip was discarded. `readResult()` now reads V2Response first (d4fe93b).
5. `Unrecognized option '/filter_complex'` - typo for `-filter_complex_script`; ffmpeg rejects the entire
   arg list on one bad option. **The test had encoded the typo as its expected value**, so the suite was
   green throughout (a586df1).

**COST - the "~60 credits per Reel" in older notes was WRONG** (that was the manual 4K connector path).
Measured via the free estimate endpoint (`POST /estimate/<path>`, generates nothing):
kling v2.5-turbo pro **11.2 credits ($0.70) at 10s**, 5.6 at 5s; kling v2.1 master 44.8; minimax
hailuo-2.3 standard 8.96; wan-25 16.0. So **200 API credits ~ 17 Reels ~ 51 days** at the 3-day cadence.

**OWNER DECISION - the only thing left:** every Reel is currently HELD for approval. To auto-post, set
`gh variable set SOCIAL_VIDEO_LIVE --body true --repo PiyushM-KK/Travel`. Watch a few held previews first.

**Re-testing:** `gh workflow run video-post.yml --repo PiyushM-KK/Travel --ref main -f retry=<tag>` - the
daily guard matches rows in ANY status, so a failed run otherwise blocks the slot for 3 days.
**Free probes:** auth -> `GET /requests/<fake-uuid>/status` = 404 valid / 401 invalid. Path -> POST an
invalid body = 400/422 exists, 404 does not. Cost -> `POST /estimate/<path>`.

## B-ROUTINE - move generation to a Claude Code routine (owner: create it)
**The audio + vertical problem is solved by moving GENERATION off the GitHub Action.** Veo 3.1 / Kling 3.0
have native audio AND native 9:16, but live on the Higgsfield **app**, reachable only via the claude.ai
connector (OAuth) - a headless Action cannot authenticate there. A **Claude Code routine** is a real
session, so it can. The seam already exists: `video-post.yml` takes `clip_url` + `place`, so the routine
generates and the Action still does branding / QA / hosting / approval / publishing.

**FIRST RUN (2026-09-10): stopped at step 1 with** `403: GitHub access to this repository is not enabled
for this session`. Nothing generated, nothing published, no credits spent - the guardrails behaved
correctly. The scheduled environment had **no repo attached**, and `add_repo` needs live approval so an
unattended run cannot self-serve it. It failed BEFORE reaching Higgsfield, so **whether a routine session
can use the connector is still UNVERIFIED** - the prompt now preflights both and reports both.

**OWNER ACTION:** create a routine at **https://claude.ai/code/routines** named **Skyline Reel Producer**
using the prompt in **`social-automation/ROUTINE-REEL-PRODUCER.md`** (same pattern as the Kaelmoor Producer
routine in FullFirm). Verify the routine session can actually reach the Higgsfield connector - that is the
one unknown; Kaelmoor Producer is the test case.

**NOTE this changes B-MUSIC:** connector clips carry their own audio, so a licensed music track is only
needed if we ever fall back to the Action's own (silent) API generation.

## B-MUSIC - ✅ RESOLVED 2026-10-22 (`688320c`) - Reels now carry a licensed music bed
`assets/music/reel-bed.mp3` = a 30 s excerpt of 'Hindi Travel' by HappinessInMusic (Pixabay Content License, not Content
ID registered), mastered -14 LUFS / -1 dBTP; source + licence in `assets/music/CREDITS.md`. Verified 2026-10-26: the Reel
of that day (row_31, Rajasthan) has an AAC audio track (1080x1920, 8 s). The history below is kept for reference.

### 2026-12-29 - owner: "music is same in all reels ... all reels looks same" - rotation LIVE 2026-12-29 (owner chose Kling 4.5 and the new style)
Cause: one track (`reel-bed.mp3`) replaced the sound of every clip, one prompt recipe filmed every place as a slow
golden-hour aerial, and one overlay sat on all of them. Now: `automation/reel-styles.js` (five looks, five 3 s shots
per Reel = 15 s since the owner asked on 2026-12-29, 37.5 credits on Kling 4.5, weekly plan, track choice) + `makeStyledOverlay` in `engine/card.js` + the `style` input of `video-post.yml`.
Off switch: `style=classic`. Kumaon has its two approved songs and Ladakh its instrumental; the other regions still use the old track until the owner
clears theirs (`assets/music/waiting.json`).

### (history) Reels had NO audio; a licensed track was needed
**Every Reel is silent, and no code change can fix it** - the clips themselves carry no audio. Verified
against the API, not assumed: of the models enabled on this account, kling v2.5-turbo / v2.1 master and
minimax hailuo-2.3 have **no audio field at all**, and wan-25-preview has `audio_url` (you SUPPLY audio,
it does not generate it). The two that do generate audio natively - **veo3.1** (which also offers a native
`aspect_ratio: 9:16`, removing the need to crop) and **sora-2** - both return `model_not_found` here.
The claude.ai Higgsfield **connector cannot fill the gap either**: its audio tool is speech-only and its
own instructions forbid using the music model for standalone audio.

**Code side is DONE** (8d30d8f): `brandVideo` muxes `assets/music/reel-bed.mp3` when present -
`-stream_loop -1` so a short track covers the Reel, volume ducked to 0.35, 1s fade in, 1.5s fade out,
`-shortest` to trim. A missing file logs `reel_music_missing` and renders silent rather than failing.

**CANVA IS NOT AN OPTION - checked 2026-09-10, do not revisit.** Canva's Content License Agreement says Pro
Music "can't be made available ... on a standalone basis, which means making it available outside of Canva
or without being part of a Canva Design", and that you "can't repackage the music pieces or upload or use
them as **audio samples, sound effects, music beds**". Extracting a Canva MP3 to mux into a clip generated
outside Canva is the expressly prohibited case, and a Content ID claim would land on the CLIENT's account.
(Building the Reel AS a Canva design and exporting the MP4 with audio inside IS permitted - but that moves
branding out of ffmpeg, and the Canva connector is OAuth via claude.ai so it cannot run in a headless
Action, exactly like the Higgsfield connector.)
**AND the connector cannot add audio at all** - `edit-design`'s operation list has no audio operation, and
`insert_fill`/`update_fill` accept `asset_type` of only **image or video**. So even the permitted route
cannot be automated; adding a track would be a manual step in the Canva editor for every single Reel.
Owning a Canva Pro licence does not change this: the restriction IS the Pro Music licence.

**OWNER ACTION - supply ONE licensed instrumental track** at `social-automation/assets/music/reel-bed.mp3`
(15s+; it loops). It plays on a CLIENT's commercial Instagram/Facebook, so the licence must permit
commercial use - a copyright claim would hit Skyline's account, not ours. Safe sources: YouTube Audio
Library, Pixabay Music, Free Music Archive (CC0/CC-BY), or a paid Epidemic Sound / Artlist subscription.
Record the source + licence the way `photo-credits.html` does for images.
ALTERNATIVE: if veo3.1 can be enabled on the Higgsfield account, it solves audio AND vertical framing in
one move - worth asking their support before buying a music subscription.

## B-VIDEO (original build notes)
**Goal (owner):** a short cinematic AI travel Reel on a schedule → AI VIDEO QA → post to IG Reels / FB (or hold for approval).

**Proven manually (this session):** two 4K montage Reels (Kling `4k` via the Higgsfield connector) were branded
(logo + timed "EXPLORE <place>" labels + WhatsApp CTA, 1080×1920) and **published live to IG + FB** — Agra/Kerala/
Kashmir and Rajasthan/Goa/Meghalaya. That end-to-end flow is now CODE:

**Built & tested (offline; 34 new checks across `check_video_publish` + `check_video_pipeline` + the 17 `check_video_qa`):**
- `automation/video-scenes.js` — per-destination cinematic DRONE shot descriptions + `pickScenes` (rotates a fresh
  distinct trio each run, avoids recent) + `buildVideoPrompt`.
- `automation/higgsfield.js` — now also `generateVideoFromText` / `resolveHiggsfieldText` (the montage is TEXT-to-video).
- `automation/video-branding.js` — ffmpeg overlay: `detectCuts` (scene cuts), `resolveCuts` (even-split fallback),
  `buildBrandFilter` (timed labels, logo, CTA, credit — normalises to 1080×1920), `brandVideo` (injectable runner).
- `automation/video-publish.js` — Meta **IG Reel** (container → poll `status_code` → media_publish) + **FB /videos**,
  per-platform error isolation.
- `automation/video-runner.js` — `runVideoPost`: pick → generate → QA (re-gen once on fail) → brand → host → PUBLISH
  (gated by `SOCIAL_VIDEO_LIVE`) or HOLD + WhatsApp the owner a preview link. Idempotent per day.
- `.github/workflows/video-post.yml` — runs it every 3 days (needs ffmpeg + a long timeout → GitHub Actions, NOT Vercel).
- `automation/video-qa.js` + `engine/generate.assessVideoQuality` — the cinematic frame QA (montage-aware, fails soft faces).

**SAFE by default:** with `SOCIAL_VIDEO_LIVE` unset it never auto-posts — it holds the Reel and sends the owner a
preview. It SKIPS cleanly (no error, no credit spend) until Higgsfield creds are set.

**Owner-gated — the ONE remaining step to go live (add GitHub *repo secrets*, Settings → Secrets and variables → Actions):**
1. **`HF_CREDENTIALS`** = `"<KEY_ID>:<KEY_SECRET>"` (from cloud.higgsfield.ai) — required to generate. Never paste in chat.
2. `META_PAGE_TOKEN`, `META_PAGE_ID`, `META_IG_USER_ID`, `BLOB_READ_WRITE_TOKEN`, `ANTHROPIC_API_KEY`,
   `AIRTABLE_API_KEY`, `AIRTABLE_BASE_ID`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_TOKEN`, `WHATSAPP_TO` (same values as the
   Vercel project). Optional repo *variables*: `SOCIAL_VIDEO_LIVE="true"` to auto-post; else it holds for approval.
3. **Verify the text-to-video SDK contract** — `@higgsfield/client` is early (v0.2.1). `generateVideoFromText` targets
   `subscribe(HIGGSFIELD_T2V_ENDPOINT, {input:{model,prompt}})` (default endpoint `/v1/text2video`, guessed). Once keys
   exist, run the Action once (workflow_dispatch) and, if it errors, set repo vars `HIGGSFIELD_T2V_ENDPOINT` /
   `HIGGSFIELD_T2V_MODEL` to the real values from the Higgsfield docs — no code change needed.
   NOTE: the interactive **Higgsfield connector (MCP)** used for the manual Reels is NOT available in a headless Action,
   so the scheduled path needs this HTTP-SDK contract confirmed.

**Also new (owner rule):** daily QUEUE HYGIENE — `automation/queue-sweep.js` clears any `pending_approval`/`held` row
older than ~20h (`SOCIAL_QUEUE_MAX_AGE_H`, default 20) for BOTH the image and video workflows, so unapproved drafts
never pile up. Runs at the start of the daily `prep` job and the `video-post` job.

## B-WA-APPROVAL-IMG — ✅ RESOLVED 2026-08-08 (`06685e6`) — WhatsApp approvals now include the IMAGE
**Was:** the owner got approval digests as TEXT ONLY — no picture — even though 16-17/19 drafts already had
a public hosted image URL and `whatsapp.js` had a built `sendImage()`. Cause: `whatsappChannel.sendDigest`
only called `sendText`. **Fix:** it now sends a short header + ONE message per post WITH ITS IMAGE (falls
back to text for image-less drafts). Verified live (WhatsApp accepted image sends; the owner's 19-post
queue was re-sent with images). Also this session: cron-prep 504 fixed (see B-504), the 26 "held for
review" clutter rows were cleared (→ rejected) on owner request, and `SOCIAL_CALENDAR_COUNT=0` was set on
`skyline-social` to stop generating new image-less calendar briefs.

## B-LANG-FOLLOWUP — ✅ RESOLVED 2026-08-07 (`ecefa2d`) — the site is now fully 3-language
Both deferred items from the main pass (`ad247c7`) are done, so the whole site now switches EN/हिं/ગુ:
1. `AssistantWidget.dc.html` — instead of the fragile "read the parent page via localStorage" idea, the
   embedded floating assistant got its OWN EN/हिं/ગુ toggle in its header (Duda widgets are isolated —
   a widget can't read another widget's state, so a self-contained toggle is both simpler and better UX).
   A `T` dictionary + `phrase()` translate title/subtitle/greeting/quick-chips/placeholder/WhatsApp
   button/disclaimer + launcher/minimize/fallback strings; a `langNote()` directive asks the AI to reply
   in the chosen language (the Cloudflare Worker already drops the leading assistant greeting so
   user-first ordering holds). English stays default.
2. Long-form prose on `Package.dc.html` (23 pkgs: duration/season/audience/highlights) and
   `Destination.dc.html` (19 dests: tagline/about/best-time/visa notes/place descriptions/highlights)
   now has `_hi`/`_gu` fields wired through the existing `tr()`. Data + wiring only — English canonical,
   no prices/ids/links/logic touched. Verified: all three script blocks re-parse, per-field balance +
   3-language render + base-text integrity checked, adversarial review found no defects introduced.

### ✅ 2026-08-08 follow-on — JS card arrays + cross-page persistence (`0c952a9 653f3db 0da4fb4`)
Two more gaps found + fixed so the site is TRULY fully 3-language:
- **JS-rendered CARD arrays** (not `data-*`) stayed English: fixed `Cabs` (cabTypes/partners/routes), `Flights`
  (airlines), `Trains` (services), `Buses` (busTypes), `index.html` home (destinations/international/tags/steps/
  why-us) — added `_hi`/`_gu` + mapped through `tr()`; brands/URLs/prices kept.
- **Language now persists across pages:** every page reads/writes `localStorage('skyline_lang')` (was: each page
  reset to English on navigation). Pick once → all pages follow.

## B-CRONSECRET — ✅ DONE 2026-08-07 — package-post GitHub Action can now run
The `CRON_SECRET` repo secret was set on **PiyushM-KK/Travel** (from `.env`), so
`.github/workflows/package-post.yml` authenticates and fires (verified: manual dispatch → HTTP 200).
Package-post now triggers reliably 9 AM / 2 PM IST + a manual "Run workflow" button. (Vercel Hobby
throttles >2 crons, which is why the Vercel package-post crons were unreliable — the GHA is the fix.)

## B-PKGCARD — ✅ RESOLVED 2026-08-07 (was: package-post card "has no image" / SMM "price missing")
**Real cause was the CAPTION, not hosting.** Ground-truth from the live queue: own-catalogue cards
deliberately omitted the price ("it's on the image"), so the SMM accessibility rule flagged EVERY card
"price/CTA missing" → `revise` → held/rejected (the `imageUrl:false` on the rejected rows was a symptom
— the cards were swept after the SMM reject, not a hosting failure). **Fix (deployed `604fefb`):** for
Skyline's OWN packages the price + WhatsApp number are grounded facts, so the caption now states
"from ₹X per person" + one WhatsApp CTA (the vendor "don't repeat prices" guard in `briefFromRow` was
scoped to vendor sources only). Verified live: SMM now **8/10 PASS**. Also (a) the twice-daily auto-post
now posts the FRESH AI scene, not the repeating stock photo, and (b) owner messages carry source
provenance. Tests `check_pkgcard_fix.js` (17). Superseded by the AI Scene Generator (`9e04931`) + the
reseller-flow extension.

## B-CHATBOT — ✅ BUILT + LIVE + VERIFIED 2026-08-07 (owner console shipped end-to-end)
The owner-only website-edit chatbot is **done and working live**. Console: **https://skyline-chatbot-wheat.vercel.app**
(the site's `Chatbot.dc.html` redirects there). Owner setup complete (OAuth App, scoped commit PAT, Vercel
project, all env incl. SESSION_SECRET). **Verified end-to-end:** the owner logged in (GitHub → allow-list →
session), chatted "set Goa to ₹9,999", approved the diff, and the scoped bot committed it live
(`2ad150e`). Stack (all in `pricing-portal/`, tests 87 checks): `lib/commit.js` (Git Data API atomic
commit), `api/auth/*` + `lib/session.js`/`allowlist.js` (GitHub OAuth + allow-list + HMAC session),
`agent/chatbot.js` (Claude tool-use, PDF/image vision, propose→diff), `lib/actions.js` (typed action →
bounded writer), `api/chat.js`/`api/apply.js`, `public/index.html` (console UI). After-publish shows the
live **website page** link, not a commit. **Remaining (owner):** rotate the PAT + OAuth client secret
(they passed through the build chat); add the Skyline owner's GitHub username to `PORTAL_ALLOWED_LOGINS`
(currently just `PiyushM-KK`). Upload accepts PDF+images (≤~4 MB) + pasted tables; .docx needs conversion
or a future server-side parser. Original owner-setup steps kept below for reference.

### (original owner-setup — done; kept for reference/re-do)
The `Chatbot.dc.html` page becomes an **owner-only console** to edit website prices/packages/hotels by
chat: GitHub-login (allow-list of the owner + Piyush), Claude tool-use, preview→commit via a scoped bot.

**Phase 1 is BUILT + shipped** (`5c0c6b3`, see `pricing-portal/CHATBOT.md`): the data model + bounded
writers + reader + rate-sheet parser, all tested (40 checks) + reviewed. Decisions locked: **auth =
GitHub login**; **hotels = both** a city hotel-rate catalog (on Hotels.dc.html, ships EMPTY) AND
per-package 4★/5★ tier prices (Domestic/International). Vendor reckoners are **scanned image PDFs**
(no text layer) → the agent reads them by **Claude vision**; a clean Markdown/CSV table is the exact
fallback. Vendor NET rates get Skyline's **margin** before going public (mirrors the reseller +10% rule).

**Owner-only prerequisites to run Phase 2 live (I can't create GitHub apps / set prod secrets):**
1. **GitHub OAuth App** (owner login) — GitHub → Settings → Developer settings → OAuth Apps → New.
   Homepage = the chatbot URL; callback = `<chatbot>/api/auth/callback`. → `GITHUB_OAUTH_CLIENT_ID` +
   `GITHUB_OAUTH_CLIENT_SECRET`.
2. **Allow-list** the two GitHub usernames (owner + Piyush) → `PORTAL_ALLOWED_LOGINS`.
3. **BuildWise commit bot** (least-privilege, NOT a personal token) — a GitHub App on `PiyushM-KK/Travel`
   with **Contents: read & write** (App ID + Installation ID + private key) OR a fine-grained PAT scoped
   to that one repo with an expiry → `GH_APP_ID`/`GH_APP_INSTALLATION_ID`/`GH_APP_PRIVATE_KEY` (or `GH_BOT_TOKEN`).
4. **Vercel project** (root = `pricing-portal`) + the env vars above + `ANTHROPIC_API_KEY`.
The client/owner already has GitHub. Hand me the IDs and I wire Phase 2 (`lib/commit.js` + `api/auth/*`
OAuth + `agent/chatbot.js` tool-use loop incl. PDF vision + the secured `Chatbot.dc.html` UI).

**NOTE (data leak guard):** vendor rate sheets (e.g. the Touracle reckoner in `social-automation/assets/`)
carry confidential B2B net pricing and are **gitignored** — never commit them to this PUBLIC repo. Only
Skyline SELL prices reach the site.

## B-CODE — ✅ RESOLVED 2026-08-06 (was: "B- 9880" approval became a junk post / stale-code dead-ends)

**Cause:** the client replied **"B- 9880"** to approve card B, but `parseDecision` only accepted
`B 9880` — the dash made it fall through to INTAKE, so it created a junk post (`subject:"B- 9880"`, no
image) that then failed to publish (*"image_url must be a public https URL"*). Also, deleting +
rebuilding a card changes its short-code, so an old code silently matched nothing.
**Fix (deployed):** `parseDecision` now accepts the letter/verb + code with ANY separator
(`B 9880` / `B9880` / `B-9880` / `B- 9880` / `B: 9880`); a reply that looks like a mistyped approval
is asked-to-reformat instead of becoming a post; and the resolver matches the code against every
pending post (collision-safe) and, on a stale/unknown code, lists the codes actually waiting so the
client just retypes. Locked by `tests/check_parse_decision.js`. (Best practice for resends: prefer
editing the row in place to keep its code, rather than delete+recreate.)

---

## B-OPENAI — ✅ RESOLVED 2026-08-06 (was: card B always decorative, never the AI scene)

**Cause:** the prod env var was misnamed **`OPEN_API_KEY`** but `image-gen.js` reads **`OPENAI_API_KEY`**
(or `IMAGE_API_KEY`). So `resolveImageGen()` returned null and card B silently fell back to the
code-drawn **decorative** gradient instead of a gpt-image-1 AI scene — for days, unnoticed.
**Fix (done, owner-authorized):** added `OPENAI_API_KEY` to `skyline-social` (Production) from the
working value in `social-automation/.env`, removed the dead `OPEN_API_KEY`, redeployed. Verified the key
generates locally (gpt-image-1 → 1.9 MB PNG). Also added a `console.warn({evt:"image_gen_unconfigured"})`
in the decorative-fallback path so a future missing/misnamed key is VISIBLE in the logs, not silent.

---

## B-AIRTABLE — ✅ RESOLVED 2026-08-06 (was: deployed AIRTABLE token invalid = why the crons stopped)

**RESOLVED:** with the owner's go-ahead, the prod `AIRTABLE_API_KEY` + `AIRTABLE_BASE_ID` on
`skyline-social` were reset to the working values from `social-automation/.env` (via `vercel env`,
stdin) and a fresh `vercel --prod` deploy shipped them. Verified: `cron-prep` now gets PAST Airtable
(no more 500) and **built today's calendar card** (`calendar-himachal-hills-2026-08-06`, pending
approval). If it ever recurs, the steps below still apply.

### ⚠️ FOLLOW-UP (new, 2026-08-06) — `cron-prep` returns 504 (too heavy for the 60s Hobby limit)
After the token fix, `cron-prep` returns **HTTP 504**: it does email(Gmail IMAP) + calendar-cards
(image-gen) + the full prep(intake+generate over all planned rows) sequentially, which exceeds Vercel
Hobby's 60s function cap. The USEFUL work still completes first (email + the daily calendar card run
before the slow generate tail), so the card is produced — but the generate tail is cut off and can
strand a `drafting` row (the reaper self-heals it on the next pass). FIX OPTIONS: trim `cron-prep`
(drop/limit the image-less calendar-brief drafting; it only produces QA-held clutter — or set
`SOCIAL_CALENDAR_COUNT=0`), split it into two crons, or move to a plan with a higher `maxDuration`.
Not urgent (the card still gets built), but worth trimming.

### (original diagnosis, kept for reference)
**Symptom:** every scheduled run on `skyline-social` 500s at the first Airtable call:
`airtable GET Queue: Invalid permissions, or the requested model was not found`. So `cron-prep`
(7 PM IST) and the others do nothing — no cards, no drafts, no publishing. **The LOCAL
`social-automation/.env` Airtable token reads the same base fine**, so this is a DEPLOYED-ENV problem:
the prod `AIRTABLE_API_KEY` (3 days old) and/or `AIRTABLE_BASE_ID` (changed 1 day ago) no longer match
a valid token↔base pair.

**Fix (owner — Vercel dashboard, ~2 min):**
1. `skyline-social` → Settings → Environment Variables (Production).
2. Set **`AIRTABLE_API_KEY`** to the valid token — the exact value in `social-automation/.env`
   (that one is confirmed working). Also confirm **`AIRTABLE_BASE_ID`** equals the `.env` value
   (`appSzw…`); set it if it differs.
3. **Redeploy so the new env takes effect** — do a FRESH deploy, not a plain "Redeploy" (that can
   reuse the old env snapshot): push any commit, or `vercel --prod` from `social-automation/`.
4. Verify: `curl -H "Authorization: Bearer $CRON_SECRET" https://skyline-social-nine.vercel.app/api/cron-prep`
   → expect **200** (no `Invalid permissions`). That single call also COMPLETES a missed 7 PM run.

**CLI alternative** (from `social-automation/`, logged in as the project owner):
`vercel link --yes --project skyline-social` → `vercel env rm AIRTABLE_API_KEY production -y` →
`printf %s '<valid-token>' | vercel env add AIRTABLE_API_KEY production` → `vercel --prod`.

(An agent attempt to set this via CLI was correctly blocked as a production-secret write — it needs the
owner's explicit go-ahead.)

---

## B-IMG — image hosting: VERIFIED WORKING (2026-08-06). Optional hygiene below.

**Status: RESOLVED — no owner action required for hosting.** Tested live: the deployed
`render-selftest` returns **200** with `host: {configured:true, ok:true}` — render (satori png) AND
host→public-URL→delete all work, so `BLOB_READ_WRITE_TOKEN` is set on `skyline-social`. The earlier
"hosting is the blocker" theory was wrong. The real blocker was a STRANDED draft (fixed by the reaper,
and the stuck card was recovered live).

**Health check (re-run anytime — guarded, safe, deletes what it hosts):**
```
curl -H "Authorization: Bearer $CRON_SECRET" https://skyline-social-nine.vercel.app/api/render-selftest
```
- **200** → render + host both OK (current state).
- **503** → hosting became unconfigured → Vercel → project **skyline-social** → **Storage** →
  create/connect a **Blob** store (adds `BLOB_READ_WRITE_TOKEN`, Production scope) → redeploy → re-check.
- **500** → a real fault; read the JSON `host.error` / `makeCard.error`.

**Optional hygiene — stop the daily image-less "held" pile:** the `calendar` BRIEF intake creates
image-less rows that QA correctly holds (Skyline uses the image-bearing `calendar-cards` job instead).
Set **`SOCIAL_CALENDAR_COUNT=0`** on `skyline-social` to disable briefs (default unset = 8). Not a
blocker — the real cards already flow to approval.

---

## B-INFRA — publishing still runs on the FIRM's infra (migration pending)

Publishing (`oauth-callback.js`, `publish-test.js`) and Skyline's `META_*` tokens currently live in
the **firm `site` project** + the FullFirm GitHub Action `social-publish.yml`. Do NOT delete those
firm-side endpoints — publishing depends on them until this deployment is migrated onto Skyline's own
infra. See HANDOVER.md → "Live plumbing runs on the FIRM's infra."

---

## B-DASH — ✅ BUILT 2026-08-06 — the `/ops` monitoring dashboard

Live at **https://buildwise-digital.com/ops.html** (read-only). Executive view: verdict, KPIs, live
pipeline (Intake→Approval→Live), recent-activity journeys, per-workflow next-run countdowns,
published-over-time chart, and plain-English issues (problem→impact→action). Auth: a dedicated
read-only **`OPS_KEY`** (set on `skyline-social` + in the local `.env`; CRON_SECRET also works). Data
from `GET /api/ops-status`. Full detail: `SKYLINE-SOCIAL-AUTOMATION.md` §11b. Scale by adding clients
to the `CLIENTS` list in `site/ops.html`.

## B-504 — ✅ RESOLVED + DEPLOYED + VERIFIED 2026-08-08 (cron-prep 504 → 200)

**2026-08-08 update:** the deadline fix (below) was deployed but cron-prep STILL 504'd — because the deadline
only bounds `generate`, which ran LAST, after the slow AI-image `calendar-cards` (~40-50s) had already eaten
the 60s budget, so `generate` never started (heartbeat stuck ~43h; board RED; 1 stuck draft). **Real fix
(`d43d4a6`): reorder cron-prep** so the critical `intake→generate→approve` runs BEFORE `calendar-cards`;
generate persists its drafts + heartbeat to Airtable as it goes, so it's durable even if calendar-cards is
then cut off at 60s. **Verified live:** cron-prep now returns **HTTP 200 in ~42s**, `generate` ran (age 0,
was 43h), all 5 workflows "Running on schedule", health RED→AMBER. `calendar-cards` is best-effort/last (the
twice-daily `package-post` GHA makes publishable package cards regardless). **Optional cleanup:** the 26
AMBER "held" rows are image-less calendar BRIEFS that QA always holds — set `SOCIAL_CALENDAR_COUNT=0` on
`skyline-social` to stop generating them (removes clutter + shortens the generate queue).

### (original, kept for reference) — ✅ FIXED IN CODE 2026-08-06 — ⏳ deploy pending

**Was:** `cron-prep` (the daily prep composite: email + calendar-cards + intake + generate + approve)
exceeded Vercel Hobby's 60 s cap → `generate` was killed mid-pass, never heartbeated, and a card
could stay stuck in `drafting` → the "Prep" workflow read idle (board RED).

**Fix (committed `cf05f6a`, pushed to `main`):** `runGenerate` now takes an absolute **wall-clock
deadline**. It checks the clock BETWEEN rows (never mid-draft), reserving one row's worth of headroom,
so it ALWAYS heartbeats + returns before the cap and DEFERS leftover rows to the next pass (the queue
drains across runs). It also (a) heartbeats BEFORE the loop so a mid-row kill still leaves a fresh
heartbeat, (b) always drafts ≥1 row/pass (forward-progress — a heavy preamble/tiny budget can't stall
the queue), and (c) drafts OLDEST-first (FIFO) so the tail is never starved. Unbounded by default
(GitHub Actions / CLI unchanged); only the Vercel cron opts in. `cron-prep` sets `deadline = now + 50s`
(env `CRON_PREP_BUDGET_MS` overrides; `"0"` opts out). Locked by `tests/check_generate_deadline.js`
(12 assertions); reviewed by Bug Hunter + App Security (0 HIGH/CRITICAL; residuals documented in code).

**⏳ REMAINING (owner, ~1 min): deploy to prod.** The push to `main` deploys automatically IF the
Vercel project is git-connected; otherwise run a fresh `vercel --prod` from `social-automation/` (the
agent's CLI deploy was blocked by the harness guardrail — owner action). After deploy, the next
`cron-prep` (13:30 UTC) returns 200 and the /ops "Prep" workflow goes green.

**Optional complementary trim (owner):** set `SOCIAL_CALENDAR_COUNT=0` on `skyline-social` to stop the
daily image-less briefs — pure QA-held clutter AND the main source of generate's queue length. With
the deadline fix the 504 is already gone; this just makes the queue drain faster and cleaner.
