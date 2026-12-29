# Handover — Skyline Travel Planner: Social Media Automation

Scope: **only the `social-automation/` folder.** The rest of the Skyline project
(the travel website) is unchanged and separate. Read `README.md` here first for the
structure + provenance. **NOTE: this session also changed the WEBSITE (language fix) and started the
client CHATBOT (`../pricing-portal/`) — see the checkpoint below; those live OUTSIDE this folder.**

**CHECKPOINT 2026-10-28 (fullfirm-71) - NEXT AGENT START HERE.** Everything below is LIVE on main (last `cf01c44`).
- AI SCENES: OpenAI shut gpt-image-1 down 2026-10-23 (scenes failed silently for days). Default now `gpt-image-2.5-flare`
  (owner added it to the OpenAI project), one retry on `gpt-image-2` when a model is refused (`e39032d`). PROVEN live by the
  manual workflow `.github/workflows/scene-selftest.yml` (render-selftest `?scene=1`: one image, nothing posted; flare, 12 s).
  The scene step's catch-alls now LOG (`calendar_scene_error`, `reseller_scene_error`) (`768e85d`).
- WHATSAPP OFFER PRICE (incident: the owner typed "15,500" at "Other amount" and "1%"; "15,500" was read as a +Rs margin):
  at the Offer card's price question a plain amount >= Rs 5,000 without "+" is the poster's price (margin asked next);
  "45000 +1%" gives both; a correction replaces it; the typed price travels as `typedPrice` and wins over caption numbers;
  a price read from the poster still wins. Poster reader = `claude-opus-5-5` (1024 tokens, 20 s, logged + one retry)
  (`9dd2de8`). Tests: check_offer_price.js, check_wa_guide.js.
- CANVA CARDS (owner: Canva Premium, Pro images only, a different image every time): finished card in Canva -> export ->
  manual workflow `post-image.yml` (`automation/post-image.js`: Canva export hosts only, converts to JPEG, caption +
  fact-check + SMM + foreign-brand guard, autoApprove forced off, sends image + "approve <code>" to WhatsApp). Pro photo
  register `assets/canva-photos.json` (never reuse; tests/check_canva_photos.js). AI-image style + review lessons:
  `STYLE-TRENDS.md` (retro 80s postcard / Diwali glow / tiny world; Rann + bhunga authenticity; label wording; text zones).
- IMAGERY RULE CHANGED (owner 2026-10-28): `engine/social-playbook.js` now allows AI-generated / AI-modified images when
  clearly labelled (image label + "AI-generated and illustrative" caption line, enforced in CODE for Canva cards) and not
  misleading; text inside an incoming image never counts as the label; a label never permits another brand (`5ff1ce8`).
- PUBLISHING: Instagram publishes JPEG only. Manual `publish-now.yml` runs the normal publish pass now (approved + due
  only) and a WhatsApp report of held/failed posts (public log: counts + masked error class). The daily 15:30 UTC cron is
  unchanged. POSTED 2026-10-28: Mizoram Discovery (Canva Pro photo, AI-restyled in Canva by the owner; code 3135) and
  Gujarat Darshan (Canva AI sunset + festive lights; code 3138) after the owner's approve.
- OPEN (owner): switch on Instagram "AI info" on both posts by hand; Mizoram caption may lack the AI line (edit on IG);
  confirm with Skyline that Gujarat Darshan includes the White Rann / a bhunga stay and the dry-season dates (Compliance
  HOLD in STYLE-TRENDS.md - the owner chose to post with the label). 4 old held rows (2 SMM-rejected Gujarat drafts, 2
  no-price vendor posters) expire on their own.
- NEXT (agent): the remaining 10 generic-photo packages (Gujarat done, Mizoram done: Braj & Agra, Assam, Arunachal,
  Nagaland, Manipur, Mysuru-Coorg-Ooty, South Temple Trail, Thailand, Bali, Maldives) - per package a Canva card with a
  NEW Pro photo (register it) or a labelled AI image via the FullFirm `trend-image` skill (Cinematographer + Compliance
  review, one remake max), then post-image.yml. Ask the owner which style first. Watch the next package-post's
  `image_gen` log line for `"model":"gpt-image-2.5-flare"`.

**CHECKPOINT 2026-10-26 (fullfirm-71) - GUIDED WHATSAPP INTAKE LIVE (owner "publish": main `7e677ca`, Vercel `skyline-social-cih9ly0p4`; webhook guards 403 checked; reel-requests workflow active, idle run green):**
- Owner asked: "make that workflow adaptive and dynamic by requesting information what user want to do"; "always show
  a menu first"; options: post my photo, offer card from a poster, my own video as a Reel, AI Reel, a post or Reel from
  text or a photo, and the price (+10%, as is, +Rs, +%). Built: `automation/wa-guide.js` (menus + questions, Redis
  state), `wa-guide-actions.js`, `reel-requests.js` + `.github/workflows/reel-requests.yml` (Reels built on GitHub),
  `photo-clip.js`; markup in `packages.js`/`reseller.js`; reference: `SKYLINE-SOCIAL-AUTOMATION.md` section 9b.
- Reviews: Bug Hunter + App Security + QA (acceptance by side effects) round 1 -> all findings fixed (`296a5ee`);
  round 2 (Bug Hunter + QA) on the fixed code: no HIGH; its 3 items fixed (`git log` on the branch). Accepted, small: a
  photo Reel whose run died AFTER building can be built twice (free, both held); a Reel row stranded by a hard kill is
  not swept; 'Post from my note' drafts a text post exactly as the old note intake did (check the first live one).
  `npm test` 29 suites green (check_wa_guide 83 checks, no network).
- OPEN: the first live WhatsApp test by the owner (send a photo -> the menu appears; try one offer card and one note).
  Off switch: Vercel env `SOCIAL_WHATSAPP_GUIDE=off`. The docs commit `1a69863` went out with it.

**CHECKPOINT 2026-10-26 (fullfirm-66) - posting healthy; a music-bed Reel waits for approval; docs fixed:**
- **Posting works.** Instagram shows the Diwali offer posters and package cards (Meghalaya Wonders, Gangtok & Darjeeling,
  Sikkim Honeymoon) going out. The GitHub `package-post` runs log `skipped:["package-<slug>-<date>-s<n>"]` because
  Skyline's OWN Vercel cron (vercel.json, same endpoint) runs first and the GitHub run hits the smid dedup - expected,
  not a failure. Real skips on 26 Oct (both slots): "no stock photo and the AI scene didn't pass the quality check" for
  the generic package (by design: deferred to the next rotation).
- **Reel row_31** (Rajasthan, workflow_dispatch by PiyushM-KK 13:18 UTC, likely a supplied clip_url): pending_approval,
  WhatsApp notice sent; it HAS the music bed (AAC) and is 8 s. B-MUSIC marked resolved in BLOCKED.md.
- **NOT done (owner asked; paid):** a NEW generated Reel with the music bed - ~11.2 Higgsfield API credits (~US$0.70);
  today needs `-f retry=<tag>` (the daily guard holds the video-<date> slot): `gh workflow run video-post.yml --repo
  PiyushM-KK/Travel --ref main -f retry=music-<date>` (held for approval; never `live`). Waiting for the owner's go.
- **Queue access for agents:** the local `.env` UPSTASH_* point to an EMPTY database (not the live `skyline-queue`, which
  Vercel injects as KV_*); the local OPS_KEY is rejected (403) by `/api/ops-status`. Read the queue via the owner's /ops
  dashboard (owner enters the key) or have the owner refresh the local env. The auto-mode check refused using CRON_SECRET
  for a read - do not work around it.
- Untracked owner files left alone: `New_Design/`, `VSCODE-PROMPT-diwali-bali.md`, `images/Lkshadeep/`.
- This commit is LOCAL (docs only); pushing `main` redeploys Vercel + Pages - push on the owner's word.

**CHECKPOINT 2026-10-22 (fullfirm-3f) - THE QUEUE IS ON REDIS; posting works again; Diwali posts out:**
- **Queue = Upstash Redis `skyline-queue`** (Pay As You Go, iad1; on the team's existing Upstash installation;
  connected to `skyline-social` Production only, prefix KV). Selftest 11/11 on the real database; GitHub secrets
  `UPSTASH_REDIS_REST_URL/TOKEN` set (video-post.yml); redeploy `skyline-social-6vfqcyacj`. Every job green since:
  package-post 03:40 + 08:45 UTC, video Reel 05:42 UTC (all `"store":"redis"`). The Airtable history (pre-2026-09-18)
  was NOT imported (Airtable still quota-blocked; optional, BLOCKED.md B-AIRTABLE-QUOTA). Rollback: `SOCIAL_STORE=airtable`.
- **Dated festive offers** (`f6e028b`): `facts.js BUSINESS.offers` (Diwali in Bali ₹1,15,000 until 3 Nov 00:00 IST;
  Lakshadweep Escape ₹54,000 / ₹47,000 until 21 Nov 00:00 IST). The caption checker accepts their prices only while
  live and only in a caption that names the offer; the package rotation/calendars never pick them
  (`tests/check_festive_offers.js`, 25 checks; Bug Hunter + App Security x2: ship). The `engine/` change is
  Skyline-only: re-apply after any copy from FullFirm (RE-VENDOR-FROM-FULLFIRM.md).
- **Diwali offer posters** (owner-approved, 2K 2160x2700, hosted on the site at `images/social/diwali-offers-2026*.jpg`,
  linked from nothing): #1 POSTED 2026-10-22 10:34 UTC (IG 18166584871469370, FB 437743929683019_1622715272889156;
  queue row_4, published by a manual Run of the cron-publish job). Scheduled in the queue as approved rows, one a day
  at the 15:30 UTC publish run: row_5 23 Oct (Claude Design layout), row_6 24 Oct (diya on water), row_7 25 Oct
  (terracotta diya), row_8 26 Oct (emerald diya). Art: gpt-image-2.5-sunburst via Higgsfield + one Canva image, text
  set by code; the Claude Design canvas https://claude.ai/artifact/KobVgAWyaziFyxjiS8jdiX (private).
- **Video Reel:** the 2026-10-22 run made a 5 s, ONE-scene, silent Ladakh Reel (row_2, pending_approval, approval code
  4549 - the owner replies "approve 4549" on WhatsApp and the webhook posts it). Still open: B-MUSIC (no licensed track,
  Reels are silent) and why this run made one scene instead of the 3-scene montage.
- **Local main** was rebased onto origin/main (its 5 held commits were already upstream; backup branch
  `backup/main-before-sync-2026-10-22`); the "never push local main plainly" rule in HANDOVER-PROMPT.md no longer applies.

**WEBSITE + CHAT CHECKPOINT 2026-10-06 (outside this folder; fullfirm-d2):** PUBLISHED on the owner's "publish" (`4783783`):
the Lakshadweep Diwali page + destination, the Bali regular rates in the chat, and chat worker anthropic-10, now deployed by
GitHub Actions (`.github/workflows/chat-worker.yml`: test, deploy, health - first run green; secrets CLOUDFLARE_API_TOKEN +
CLOUDFLARE_ACCOUNT_ID, in `sync-gh-secrets.sh` KEYS). No more pasting the worker. State and open items:
`../HANDOVER-PROMPT.md`. (The Redis commits this note once held back are upstream since 2026-10-22.)

**WEBSITE CHECKPOINT 2026-09-27 (outside this folder):** the Diwali in Bali page in EN / HI / GU, a new `/offers`
page and a promo card in the visitor's language are LIVE (`89c2980`). Current state, the held-commits push rule
and every pending website task: `../HANDOVER-PROMPT.md` (CURRENT STATE / PENDING).

---

## CHECKPOINT 2026-09-20 - THE QUEUE IS LEAVING AIRTABLE FOR REDIS (built + reviewed; two owner clicks left)

**Why.** The 2026-09-17 outage below never cleared: every scheduled run since 2026-09-18 has failed
with `PUBLIC_API_BILLING_LIMIT_EXCEEDED`, today's included. Airtable meters API calls per workspace
per MONTH, and the biggest consumer was the dashboard, not the jobs - a store priced per call means
that LOOKING at the business can stop the business. The owner asked for a permanent answer rather
than a bigger allowance, so the queue moves to Redis (Upstash), which is what the firm's own lead
responder already uses for exactly this reason.

**It is also a correctness upgrade, not only a billing one.** Airtable has no atomic compare-and-set,
so its `claim()` is read-verify-write with a race its own comment calls "narrowed, not closed", and
the real duplicate guard was a second check. On Redis a claim is `SET NX PX`: one atomic operation,
and **the lock's expiry IS the stale window**, so a runner that dies mid-publish frees the row by the
clock rather than by anyone remembering to clean up.

**New / changed:** `automation/redis-store.js` (the store), `automation/migrate-airtable-to-redis.js`
(CSV -> Redis), `automation/redis-selftest.js` (the contract against the REAL database),
`tests/check_redis_store.js` + `tests/check_airtable_csv_import.js`, a Redis case added to
`tests/check_claim_atomicity.js`, `run.js` (store selection + `SOCIAL_STORE`), `queue-sweep.js`
(daily index reconciliation), `verify-live.js` (rung 1 now verifies whichever store is live),
`engine/publish.js` (redaction), `sync-gh-secrets.sh` and `.github/workflows/video-post.yml`.
**555 offline checks, all green.** The Airtable adapter is untouched and still works.

**The design, in one paragraph.** A row is a Redis HASH and is the only truth; the `status:<name>`
sets are indexes. The writes that must agree - a row and its index entry - go through `/multi-exec`,
a real transaction, because Upstash documents pipelined commands as non-atomic and an aborted request
can land the first command and not the second. `listByStatus` drops index entries the row contradicts,
but that repair only works one way, so `reconcile()` rebuilds the indexes from the rows and runs in
the daily sweep.

### What the two reviewers caught, all fixed (this is why the pass exists)

- **CRITICAL, Bug Hunter: a second migration run duplicated rows.** Dedup relied on a record id or a
  WhatsApp dedup key; Airtable's ordinary CSV export has neither for a calendar or Gmail row. Running
  the documented command twice created every such row again - and an `approved` row existing twice is
  a post published twice to the client's real accounts. My own "importing, twice" test missed it
  because its fixtures all had explicit ids. Rows now carry a FINGERPRINT derived from their own
  content (never the status, which moves between exports). Reproduced, fixed, and tested.
- **HIGH, Bug Hunter: a JSON cell that would not parse was dropped in silence.** Excel turns straight
  quotes into curly ones when it re-saves a CSV. That silently emptied `results` (the record of what
  was already posted) and `imageSource.sceneMeta` (the don't-repeat-a-destination history) while the
  row still imported as a success. Those two columns now REFUSE the row and name it; the rest import
  with a reported warning.
- **HIGH, Bug Hunter: the status index could lose a row permanently.** See the design paragraph:
  `/multi-exec` plus `reconcile()`.
- **LOW, Bug Hunter: the lock was released with a blind `DEL`.** If the TTL lapsed mid-call it could
  delete someone else's lock. Now a compare-and-delete script that only removes our own token.
- **HIGH, App Security: the store's bearer token was in no redaction list.** `redact()` masks by known
  shape or by exact value from `SENSITIVE_ENV`; an Upstash token matches no shape and was on no list,
  so the credential with full read/write over the queue had zero coverage in a PUBLIC repo whose
  Actions logs are public. Added, with `KV_REST_API_TOKEN`.
- **App Security, smaller:** `http://` endpoints refused (the token would travel in clear text),
  `sourceMessageId` length-bounded before it becomes part of a key, and the two new scripts redact
  before printing like every other entry point here.

### Left to do - ONE OWNER CLICK, then three commands (full runbook: BLOCKED.md -> B-AIRTABLE-QUOTA)

1. **Owner: create the Redis database** in the Vercel dashboard (skyline-social -> Storage -> Upstash
   for Redis). This is the ONLY hard blocker. Tried twice from the CLI on 2026-09-20, including against
   the team's existing installation: both stop at "Additional setup required. Opening browser", and
   neither created anything.
2. Agent: `node automation/redis-selftest.js`, then `bash sync-gh-secrets.sh`, then redeploy - the
   redeploy IS the switch. Posting resumes at that point, with or without the old rows.
3. The history can follow later and needs no export: `--from-airtable --write` once the monthly quota
   resets (rows keep their real record ids). A CSV export is only the impatient route, and it is the
   one step an agent cannot do - it needs the owner's Airtable login in a browser.

**Rollback at any point:** `SOCIAL_STORE=airtable` on the project, or remove the Upstash variables.
No code change, no deploy.

**Known gap, deliberately not changed here (pre-existing, identical in all three stores):** `update()`
does not check the claim token, so a reaped-but-still-alive generate pass could overwrite a row that
has moved on. The Bug Hunter could not build a reproduction against today's configuration and it is
not something this migration made better or worse. Worth a conscious decision later.

**Sizing, so nobody repeats the mistake in a new currency:** a whole-queue read costs roughly one
Redis command per row, and the dashboard remains the heaviest reader. The difference that matters is
the failure mode - Redis limits reset DAILY and over-use is billed in cents, where Airtable's were
monthly and stopped the business for a fortnight. If the published history ever passes a few thousand
rows, give the `/ops` trend chart its own counter instead of scanning rows.

### Session end 2026-09-22 - state of this repo

- **2 commits ahead of `origin/main`, deliberately unpushed** (`555b274`, `9dcefb8`). Pushing `main`
  auto-deploys, and the store switch should follow the data, not precede it.
- **559 offline checks green** (`npm test`), including the new `check_redis_store.js` parity suite and
  `check_airtable_csv_import.js`, and a Redis case added to `check_claim_atomicity.js`.
- **The pipeline is still down** - Airtable answered `PUBLIC_API_BILLING_LIMIT_EXCEEDED` again on
  2026-09-20 and nothing has posted since 2026-09-18. That is the reason for all of the above.
- **The only blocker is one browser click**: create the Upstash database on the `skyline-social` project.
  Tried twice from the CLI (including against the team's existing installation); both stop at "Additional
  setup required. Opening browser" and create nothing.
- The migration no longer needs a CSV export at all once the quota resets: `--from-airtable --write`
  reads the base directly and keeps every row's real record id.
- Known gap, pre-existing and identical in all three stores: `update()` does not check the claim token.
  Not introduced here, no reproduction against today's config - a conscious decision for later.

## CHECKPOINT 2026-09-17 - AIRTABLE MONTHLY API QUOTA EXHAUSTED: every automation is paused (owner: B-AIRTABLE-QUOTA)

**What was seen:** the firm dashboard showed "No run recorded yet" for all five workflows while the jobs
ran and heartbeated (package-post answered `store: airtable, ok: true` at 08:44 UTC).
**What it was:** a lone read of the Runs table returned **HTTP 429
`PUBLIC_API_BILLING_LIMIT_EXCEEDED` - "API billing plan limit exceeded. You've reached the maximum
number of requests allowed for this month."** Airtable meters API calls per workspace per month (the
free plan allows very few); once spent, EVERY call fails until the month resets or the plan is upgraded.
So: drafting, approvals, publishing, package-post and video-post all stop until then (the next
package-post Action will fail with HTTP 500 from the endpoint). The old dashboard code swallowed the
failed reads and displayed them as "never ran" - a fake fact on a monitoring page.
**What spent the quota:** the dashboard itself - `buildOpsStatus` made ~16 Airtable reads per refresh
(nine filtered queue reads, the published set now spans two pages, a drafting re-read, six heartbeat
reads) and the firm's `/ops` page refreshed every 60 s whenever a tab was open: ~1,000 calls/hour, more
than the jobs use in a month. A burst like that also risks Airtable's 5 requests/s per-base limit.

**Fixed in code (this checkpoint):**
- `automation/airtable-store.js`: every request paced to at most 4 per rolling second (`maxPerSec`/`sleepImpl` injectable; short runs never wait);
  all three Airtable error body shapes parsed (`{error:".."}`, `{error:{type,message}}`,
  `{errors:[{error,message}]}` - the quota one); a 429 is named as **monthly API quota exhausted**
  (`err.quotaExhausted`) or as the per-second limit; batched readers `listAll()` (one paged scan) and
  `lastHeartbeats(jobs)` (newest 100 Runs rows, per-job fallback). `automation/store.js` mirrors both.
- `automation/ops-status.js`: the queue is read once and the run history once - **3 requests per
  briefing, was 16+**; a FAILED read is REPORTED (workflow status `unknown` / "Run history unavailable",
  `dataErrors[]`, error text through `redact()` first) and the quota case raises ONE red alert
  "Airtable monthly API quota exhausted - every automation is paused" with the owner's two options.
  "No run recorded yet" now means the read succeeded and found nothing.
- Firm repo `site/ops.html`: polls every **5 minutes, only while the tab is visible** (was 60 s always).
- Tests: `check_ops_status.js` scenario D (+ redaction), new `check_airtable_throttle.js`; `npm test` green.

**Owner decision (B-AIRTABLE-QUOTA):** upgrade the Airtable workspace plan or wait for the monthly
reset; until then keep the `/ops` tab closed. After it clears, run `npm run verify-live` and check the
next package-post Action succeeds. Rule for every Airtable-backed reader: budget requests per call and
per month, and surface a failed read as "unavailable", never as zero / never-ran.

## CHECKPOINT 2026-09-10/15 - VIDEO REELS ARE LIVE (de69c9b..85638f0)

**First automated Reel PUBLISHED to Instagram + Facebook** (IG `18073536977440028`, FB `853137387790443`).
The pipeline works end to end. Everything below is done and pushed.

**Getting there took five separate bugs, each printing a message that looked like the previous problem:**
1. `"not configured"` - keys pasted onto still-COMMENTED-OUT `.env` lines, and `video-post.yml` forwarded
   only `HF_CREDENTIALS`, never the `HF_API_KEY_ID`/`SECRET` pair.
2. `404 model_not_found` - `DEFAULT_T2V_ENDPOINT` was `/v1/text2video`, invented when no key existed to
   check it. Real API is model-per-path with a FLAT body. Spec: `docs.higgsfield.ai/docs/openapi.json`.
3. `"Not enough credits"` - API credits are a SEPARATE wallet from the app subscription.
4. `status=unknown` - we called v2 but parsed the v1 SDK result shape, discarding an already-paid-for clip.
5. `Unrecognized option '/filter_complex'` - ffmpeg 7 REMOVED `-filter_complex_script` in favour of
   `-/filter_complex`. NEITHER is a typo; the flag must follow the installed version (CI is pre-7, a
   modern box is 9.x). `filterFileFlag()` probes `ffmpeg -version` and picks.

**Product decisions the owner made after seeing output:**
- **ONE destination per Reel.** A text-to-video model returns ONE continuous shot, so a "3-place montage"
  produced footage of one place captioned with three names. One place per clip makes the label true by
  construction. The multi-clip path still exists and is tested (`count:3`).
- **Drone motion SLOW** - `buildVideoPrompt` demands "a gentle, unhurried, gliding push at a steady creep".
- **NO PRICE on the video.** Price code still exists but the runner does not pass one.
- **Branding = the SAME satori template as the feed cards** (`engine/card.js` -> `makeVideoOverlay`),
  rendered as a transparent 1080x1920 PNG and composited. Logo chip, place name, route line, four service
  badges, green WhatsApp pill, handle, phone, AI disclosure. This replaced ffmpeg `drawtext`, which cannot
  draw a rounded pill, needs fontconfig (segfaults on Windows) and makes every comma an escaping hazard.
  The route line comes from the REAL catalogue and is BLANK where no package exists (Ladakh has none).

**WhatsApp approval loop is CLOSED (4ec7d2e, hardened in 85638f0).** The held-Reel message now carries a
short code, and replying `approve <code>` routes to `publishVideo()` (Meta Reels flow), not the image
publisher. App Security then found four issues in that fix, all corrected: no claim guard (Meta redelivers
webhooks -> double-post), a 240s poll budget inside a 60s function (stranded rows, which the daily cron
would then have posted AS AN IMAGE - the very bug the loop was built to fix), bare `process.env.META_*`
instead of `client.creds`, and an unscoped approval pool. `publish-runner` now explicitly skips
`source === "video-post"`.

**Model / cost reality (three separate wallets - do not conflate):**
- **App credits** (~2,300, plan `max`) - what the claude.ai connector spends.
- **Boost quota** - premium models (Veo) need this AS WELL; exhausting it returns `429
  not_enough_boost_credits` while the balance still looks healthy. Hit this on 2026-09-10.
- **API credits** (~200) - only the GitHub Action's own generation path.
Free probes worth reusing: auth -> `GET api.higgsfield.ai/requests/<fake-uuid>/status` = 404 valid /
401 invalid. Path exists -> POST an invalid body = 400/422 yes, 404 no. Cost -> `POST /estimate/<path>`.
Measured: kling v2.5-turbo pro 11.2 credits ($0.70) per 10s; **veo3_1_lite 12 credits and it is the only
one with NATIVE AUDIO + NATIVE 9:16** (the API catalogue has neither; the APP catalogue does).

**NEXT AGENT - what is actually pending:**
1. **Owner is holding 3-4 Reels for manual approval** before enabling auto-post. Do NOT set
   `SOCIAL_VIDEO_LIVE`. Per-run publishing exists instead: `-f live=true` on a dispatch (0a7f289).
2. **The routine** (`ROUTINE-REEL-PRODUCER.md`) - the connector IS reachable from a routine (verified: it
   generated a Meghalaya clip). Its first run failed on repo access; its second dispatched the workflow
   from its OWN branch, which forked before the card branding, so the Reel rendered the old furniture.
   The prompt now pins `--ref main` AND verifies headSha, and forbids the routine from committing code.
3. `images/places` is 18 MB in git; 2 Manipur places still photo-less; Dharamshala photo hazy.

---

## CHECKPOINT 2026-09-10 - website photo overhaul + a live SECURITY fix + CI fix (94ef4c1..b548b71)

**All pushed to `main` and verified live. Reviewed by Bug Hunter + App Security (both clean).**

**1. SECURITY (live hole, fixed) - 94ef4c1, e8b1026.** `image-slot.js` is a mockup/prototype component that shipped
to production; it made every destination card a **drag-drop + click-to-browse upload zone**, and its Replace/Remove
buttons were only CSS-hidden so they stayed **keyboard-reachable (Tab+Enter)**. A visitor could put their own image
on a card *in their own session* and screenshot the client's site with arbitrary imagery. Nothing persisted
server-side (the editor bridge `window.omelette.writeFile` does not exist in prod), so it was never a defacement for
other users. Fix: every input path (drag/drop, file picker, Replace, Remove) is gated behind one `isEditable()`
check, and the controls are `disabled` so they leave the tab order.

**2. CI (my earlier regression, fixed) - 897fe6c.** package-post failed ~every other day. Cause: the Action curled
with `-m 120` while cron-package-post is allowed `maxDuration: 300` (I raised it on 08-29 for the image-QA re-rolls
and never raised the caller). **Verified in Airtable: NO posts were lost** - all four "failures" published 2-5 min
after curl gave up. Now `-m 330` + `timeout-minutes: 8`, with a comment tying the three numbers together.

**3. PHOTOS - every destination place and every package now has a real, licensed photo.**
- 647d1af Destination "Top places to visit" cards (were text-only).
- b9e13ec Package pages showed **"Add Photos of <package>"** - an *editor prompt* visible to customers - with 6
  empty upload boxes that (after fix #1) could never be filled. Replaced with real photos.
- 371ccd5 **5 package pages had EMPTY galleries**: my extraction regex only matched *unquoted* object keys, so
  PKG_PHOTOS had 18 of 23; quoted ones ('shimla-manali': etc.) were missed. All 23 wired now (98 refs). Also added
  4K Spiti photos (Spiti must NOT borrow Shimla/Manali shots) and enlarged the photo grids (minmax 240px -> 340px).
- 3e269dd Images rendered **tall/portrait**: the `height` attribute becomes a CSS hint, and `aspect-ratio` is only
  honoured when one dimension is `auto`. Added `height:auto` on both grids.
- d966e6b + dba9243 **4K nature standard** (owner request): sourced TRUE 4K (>=3840px) originals, nature-first for
  scenic places, monuments stay monuments. Reviewed EVERY candidate by eye at the exact card crop; installed 37
  upgrades and kept the existing photo wherever it was already better.
- 0f5dd02 first image per grid is loading="eager" + fetchpriority="high" (the grids sit near the fold).

**Accuracy is the hard part - automated matching is NOT trustworthy.** Rejected along the way: a butterfly for
Thekkady; moths for Nainital/Shillong/Chiang Mai (museum specimens tagged with a collection locality); a temple in
West Bengal for Vrindavan; an office building for Loktak Lake; dry tea leaves for two tea-garden cards; a police tow
truck for Aizawl; a **Great Barrier Reef** starfish for Maldives house reefs (looked fine - only GPS/category
metadata caught it); Meghamalai (~250km off) for Nilgiri tea; an **1903 map** for Tawang; a 1944 battlefield for
Kohima. **Always verify visually AND against Commons metadata before shipping a photo.**

**State: 74 of 76 places have a photo.** Only manipur/Sendra Island and manipur/Keibul Lamjao are deliberately
photo-less (every candidate was a bird, a signboard, or a duplicate) - the card renders text-only via `hasImg`.
`photo-credits.html` lists all 74 with author, licence linked to its deed, and source; authors are parsed tag-first
so no raw HTML (and no contributor e-mail) reaches the page. `images/places` is now **18 MB** in the repo.

**4. VIDEO REEL - diagnosed: NOT broken, never configured.** Every run exits
`"status":"skipped","reason":"video generation not configured - set Higgsfield creds (HF_CREDENTIALS)"`.
`gh secret list` shows **only CRON_SECRET**; `gh variable list` is empty. The Actions read *repo secrets*, not
`social-automation/.env`. Added `sync-gh-secrets.sh` (b548b71) which pipes values to `gh secret set` on stdin so
nothing is printed. In `.env` I added an `HF_CREDENTIALS=` field and **filled BLOB_READ_WRITE_TOKEN from the
skyline-social Vercel project**.

**RESOLVED same day - credentials are in.** The owner created a Higgsfield Cloud key at cloud.higgsfield.ai
(NOT platform.higgsfield.ai - that host 405s and was wrong in my earlier notes). All 15 `.env` values are now GitHub
**repo secrets**. Key verified live: `GET api.higgsfield.ai/requests/<fake-id>/status` -> **404** with the real key vs
**401** with a bad one, which authenticates it for free without generating anything. Two silent-skip traps were fixed
on the way: the keys had been pasted onto still-**commented-out** lines, and `video-post.yml` forwarded only
`HF_CREDENTIALS` and never the `HF_API_KEY_ID`/`HF_API_KEY_SECRET` pair (de69c9b now forwards all three). Both
failure modes printed the exact same "not configured" message as having set nothing at all - check for them first if
this ever regresses. **The first real run has not happened yet**; `SOCIAL_VIDEO_LIVE` is unset so it will HOLD the
Reel and WhatsApp a preview. If it errors on text-to-video, set repo vars `HIGGSFIELD_T2V_ENDPOINT` /
`HIGGSFIELD_T2V_MODEL` (SDK v0.2.1) - no code change. Balance: ~1800 credits, `max` plan, ~60/Reel. See BLOCKED.md B-VIDEO.

**PENDING - next agent (optional):** the 2 photo-less places above; the Dharamshala photo is hazy/grey vs the
others; images/places at 18 MB may want a CDN rather than git; caption generator still drifts to food copy sometimes.

**Useful:** headless screenshots work - `chrome --headless=new --screenshot=OUT.png --window-size=1500,1400
--virtual-time-budget=40000 URL` (pass a Windows-style output path). Lazy images below the fold can capture blank;
confirm with `--dump-dom` before believing a "missing image".


---

## ✅ CHECKPOINT 2026-08-29 — AI IMAGE-QUALITY overhaul + scheduled AI VIDEO Reel pipeline (`faf06de`..`ba11de0`)

**All reviewed by Bug Hunter + App Security; full test suite green (~19 files). Recent commits: faf06de 2a225f6
009e766 c788ab1 e384ecf de06150 ce92f08 f778c34 26688ce 57727c9 ba11de0.**

1. **Image-quality QA gate** (`engine/generate.assessAiSceneQuality`, `automation/scene-qa.js`) — a "15-yr travel
   photographer" vision reviewer scores EVERY AI scene before it posts. Fails weird renders (warped hands, melted
   architecture, garbled text), BLANK/empty/gradient frames, and **soft/unclear faces** (owner-flagged). A
   malformed reply (null score) no longer auto-passes. One SHARED gate covers calendar-card, package-post,
   WhatsApp-reseller and Gmail-reseller.
2. **QA FEEDBACK → regeneration** — a rejected scene's defects feed the next image prompt; an anatomy defect
   steers the re-roll to a PEOPLE-FREE landscape. Bounded by `imageQaMaxTries` (3) + `SOCIAL_IMAGE_QA_BUDGET_MS`
   (200000 on Vercel; cron `maxDuration` 60→300).
3. **NO blank cards** — the decorative-gradient fallback is GONE. A failed AI scene drops card B (real photo stands
   alone); a no-photo package with a failed scene is DEFERRED to next rotation.
4. **ALL 22 destinations rotate** (was ~8) — `featurablePackages()` returns every package when an image API is set;
   a no-stock-photo package uses its QA-gated AI scene AS card A. Proven live (Maldives posted). An AI-scene card A
   is honestly labelled (never "REAL PHOTO").
5. **Grounding + CTA fixes** — the fact sheet now carries each package's route (SMM stopped false-rejecting real
   itinerary stops); a WhatsApp CTA in the caption now satisfies `requireCta` (fixed the false "no CTA" auto-post
   hold).
6. **🎬 SCHEDULED AI VIDEO REEL PIPELINE (B-VIDEO) — BUILT & wired** (`ba11de0`). New: `video-scenes.js`,
   `video-branding.js` (ffmpeg overlay), `video-publish.js` (Meta IG Reel + FB video), `video-runner.js`,
   `queue-sweep.js`, `higgsfield.js` text-to-video, `.github/workflows/video-post.yml` (every 3 days on GitHub
   Actions — needs ffmpeg). Flow: pick 3 destinations → Higgsfield drone montage → video-QA (re-gen once) → brand
   (logo + timed EXPLORE labels + WhatsApp CTA, 1080×1920) → host → PUBLISH (gated) or HOLD + WhatsApp the owner.
   **Safe by default** (holds until `SOCIAL_VIDEO_LIVE=true`); **skips cleanly** until Higgsfield creds are set.
7. **Daily QUEUE HYGIENE** (`queue-sweep.js`) — clears `pending_approval`/`held` rows older than ~20h
   (`SOCIAL_QUEUE_MAX_AGE_H`, default 20) for BOTH image + video workflows; runs at the start of `prep` + `video-post`.

**Done LIVE this session (manual, proven):** posted image posts (Kashmir, a Sikkim AI scene, a **Maldives** no-photo
AI scene) and **TWO 4K branded video Reels** to IG + FB (Agra·Kerala·Kashmir; Rajasthan·Goa·Meghalaya) via the Meta
Graph Reels/video flow. Higgsfield **connector (MCP)** used for the manual Reels (~120 credits). The scheduled path
uses the Higgsfield **HTTP SDK** (the MCP isn't available headless).

**PENDING — owner-gated (the ONLY things blocking the video Reel):**
- Add GitHub *repo secrets* — chiefly `HF_CREDENTIALS` (`KEY_ID:KEY_SECRET`), plus `META_PAGE_TOKEN/PAGE_ID/
  IG_USER_ID`, `BLOB_READ_WRITE_TOKEN`, `ANTHROPIC_API_KEY`, `AIRTABLE_API_KEY/BASE_ID`, `WHATSAPP_*`. Optional repo
  var `SOCIAL_VIDEO_LIVE="true"` to auto-post. See **B-VIDEO** in `BLOCKED.md`.
- **Verify the Higgsfield text-to-video SDK contract** on the first Action run — if it errors, set repo vars
  `HIGGSFIELD_T2V_ENDPOINT` / `HIGGSFIELD_T2V_MODEL` (no code change). `@higgsfield/client` is early (v0.2.1).
- **WhatsApp is a Meta TEST number** (+1 555-672-3214): free-form approval msgs only deliver inside a 24h window the
  owner opens by replying; outside it only templates deliver. Long-term: register a real business number.
- Still open from earlier: rotate the chatbot commit PAT + OAuth client secret; add the Skyline owner's GitHub login
  to `pricing-portal` `PORTAL_ALLOWED_LOGINS`.

**PENDING — next agent (optional):** caption generator sometimes drifts to food/restaurant copy for travel posts (QA
holds it) — tune `engine/generate.js`/SMM prompt.

**How to work:** `npm test` (all offline, no keys). Live-publish gated by `SOCIAL_LIVE`/`SOCIAL_VIDEO_LIVE` + client.live
+ creds. `.env` has no dotenv — CLI uses `load-env`; ad-hoc scripts parse `.env` manually. For the Blob token locally:
`vercel env pull .env.pulled --environment=production --scope full-firm`, load AFTER `.env` (so `.env`'s Airtable base
wins), then DELETE `.env.pulled` (it holds all prod secrets).

---

## ⭐ 2026-08-08 (later) — CHECKPOINT: social-automation HEALTH CHECK → all GREEN (2 real bugs fixed live)

Ran a full health check of the deployed pipeline (`skyline-social-nine.vercel.app`: ops-status, render-selftest,
all crons, Airtable queue, heartbeats). Found + fixed two real breakages; health went **RED → GREEN** ("All
systems operational"). Commits: `d43d4a6` (cron-prep 504) · `06685e6` (WhatsApp approval images) · `78e5ef7`
`06d454b` (docs). Details in BLOCKED **B-504** + **B-WA-APPROVAL-IMG**.

1. **cron-prep was 504-timing-out for ~43h → daily drafts stalled.** In `api/cron-prep.js` the slow AI-image
   `calendar-cards` step (~40-50s) ran BEFORE the critical `intake→generate→approve`, so on Vercel Hobby's 60s
   cap `generate` never ran (heartbeat stuck 43h; board RED; 1 stuck draft). **Fix (`d43d4a6`): reordered** —
   email(light) → **generate (deadline-bounded, persists drafts+heartbeat to Airtable as it goes)** →
   calendar-cards (best-effort, last). Verified: cron-prep now 200 in ~42s; generate age 0; all 5 workflows
   "Running on schedule"; stuck draft cleared. The B-504 deadline still bounds generate; ordering was the miss.
2. **WhatsApp approvals were TEXT-ONLY (owner got no image).** `automation/approval-channel.js`
   `whatsappChannel.sendDigest` only called `sendText`, despite `whatsapp.js` having `sendImage()` and 17/19
   drafts already carrying a public hosted image URL. **Fix (`06685e6`):** it now sends a header + ONE message
   per post WITH ITS IMAGE (text fallback for image-less drafts). Verified live (WhatsApp accepted image
   sends); **the owner's 19-post pending queue was re-sent WITH images** so they can approve.
3. **Cleaned up:** cleared the 26 "held for review" clutter rows (→ rejected, on owner request); set
   **`SOCIAL_CALENDAR_COUNT=0`** on `skyline-social` (Production) to stop generating image-less calendar
   briefs (takes effect next deploy). What's healthy + unchanged: publishing (IG+FB, 20 live), the twice-daily
   package-post GitHub Action, image render + Vercel-Blob hosting, the /ops dashboard, vendor-email intake.

**NEXT AGENT — social-automation pending:** 19 posts await the owner's WhatsApp approval (now with images);
the caption generator occasionally produces food/restaurant-flavoured copy for TRAVEL posts (QA correctly
holds these — worth tuning `engine/generate.js` / the SMM prompt); the ~19 `planned` rows drain across daily
cron-prep runs. Owner security TODO (unchanged): rotate leaked keys per `SECURITY-AUDIT-*.md` if any.

## ⭐ 2026-08-08 — CHECKPOINT: OWNER CHATBOT built & LIVE · full site 3-language · Goa price synced · Book-Cab map+fare

**Everything below is on `main` (website = GitHub Pages `PiyushM-KK/Travel` → skylinetravelplanner.com).**
Commits this session: `5c0c6b3 a674863 9e75e7e 4bc823f 38c0fc9 6d833a1 e73829a f8c450a 72af08a ef49d15 04ab895 3d4ef0b`
(chatbot) · `2ad150e` (owner's live test) · `4933c2d` (Goa sync) · `6791881` (sync+fix-error capabilities) ·
`0c952a9 653f3db 0da4fb4` (service+home card language + Book-Cab map + language-persists-across-pages).

### 1. OWNER CONSOLE CHATBOT — BUILT, DEPLOYED, VERIFIED LIVE ✅  (was B-CHATBOT; now RESOLVED)
An **owner-only** chatbot that updates the live website by chat. Console: **https://skyline-chatbot-wheat.vercel.app**
(the site's `Chatbot.dc.html` redirects there). Lives in **`../pricing-portal/`** (Vercel project `skyline-chatbot`,
scope full-firm). **Verified end-to-end:** owner logged in (GitHub OAuth → allow-list → HMAC session), said
"set Goa to ₹9,999", approved the diff, the scoped bot committed it live (`2ad150e`).
- **Auth:** GitHub OAuth (`api/auth/*`) + `lib/session.js` (signed cookie) + `lib/allowlist.js`
  (`PORTAL_ALLOWED_LOGINS` — currently just `PiyushM-KK`; **add the owner's GitHub username**).
- **Agent:** `agent/chatbot.js` — Claude tool-use (raw Anthropic fetch), grounded on the LIVE catalog; two
  tools: `search_site` (find text) + `propose_changes` (typed actions). PDF/image **vision** upload (≤~4 MB;
  bigger scans → paste a table). Vendor NET rates get the owner's **margin** before publishing.
- **Writers (`lib/`, all bounded + tested — 104 checks):** apply-prices (3★), apply-package (4★/5★ tiers +
  add/remove pkg), apply-hotel (city hotel-rate catalog), apply-destination (destination "From" price),
  apply-text (fix a reported typo/wording — allow-listed pages + a syntax break-guard). `actions.js` routes
  each typed action to the right file/writer; **`set_place_price` updates a place's price in ALL 3 spots**
  (package + home card + destination page) so prices never drift. `lib/commit.js` = one atomic commit via the
  Git Data API (least-privilege PAT). Every change is **previewed as a diff → owner approves → commit →** the
  console shows the **live website page** link (not a git commit). `read-catalog`/`catalog-remote` read live
  source from the repo.
- **Site data model:** Hotels page has a hotel-rate catalog (ships EMPTY — owner fills real rates); packages
  carry optional 4★/5★ `price4`/`price5`; International packages got `id`/`slug` so they're editable.
- **Env (Vercel, all set):** GITHUB_OAUTH_CLIENT_ID/SECRET, PORTAL_ALLOWED_LOGINS, GH_BOT_TOKEN, ANTHROPIC_API_KEY
  (reused from `social-automation/.env`), SESSION_SECRET. Local staging in gitignored `../pricing-portal/.env`.
  **Spec:** `../pricing-portal/CHATBOT.md`; owner setup `../pricing-portal/OWNER-SETUP.md`.
- **⚠️ OWNER TODO (security):** rotate the commit **PAT** + the OAuth **client secret** — both passed through the
  build chat. Regenerate each, put in `../pricing-portal/.env`, and the next agent sets them via `vercel env`.

### 2. FULL SITE 3-LANGUAGE — now truly complete (EN/HI/GU)
The earlier pass wired static `data-en/hi/gu` + package grids, but **JS-rendered CARD ARRAYS** stayed English.
Fixed by adding `_hi`/`_gu` + mapping through `tr()`: **Cabs** (cabTypes/partners/routes), **Flights** (airlines),
**Trains** (services), **Buses** (busTypes), and **home page `index.html`** (destinations/international/tags/steps/
why-us). Brand names/URLs/prices kept. AssistantWidget (`../AssistantWidget.dc.html`) already got its own toggle.
Only residuals: the "English" switcher label (correct) + a bare "On request" price value (cosmetic).
**Language now PERSISTS across pages** (`0da4fb4`): every page initialises its language from
`localStorage('skyline_lang')` and writes it on switch — pick once (any page), all pages follow. Mechanism
recap for future pages: `LANG-FIX-SPEC.md` (JS card arrays → `_hi`/`_gu` + `tr()`; persistence via localStorage).

### 3. Goa price mismatch FIXED (`4933c2d`)
Goa's 3★ "from" was ₹9,999 on the package but still ₹14,000 on the home + destination pages. Synced all three
to **₹9,999** (via the console's own `set_place_price` logic); 4★/5★ untouched. Verified LIVE on the site.

### 4. Book-a-Cab MAP + FARE ESTIMATOR (`653f3db`, `../Cabs.dc.html`)
New "Estimate your cab fare" section: **OpenStreetMap/Leaflet** map, Pickup/Drop via **Nominatim** geocode
(India) or map-click, road distance via **OSRM** (haversine fallback), **indicative** per-cab fare
(Hatchback/Sedan/SUV = base + ₹/km) → book via partners. **No API key / no billing** (free map). Live-tested
Delhi→Agra ≈202 km → ₹2,500–₹3,650. **Caveat:** uses public demo endpoints (Nominatim ~1 req/s, OSRM demo) —
fine for low traffic; if volume grows, move to a keyed provider (Google Maps / ORS / Mapbox).

**PENDING / NEXT AGENT (owner-gated or optional):**
1. **Owner:** rotate the commit **PAT** + OAuth **client secret** (passed through the build chat) → put fresh
   values in `../pricing-portal/.env`, then `vercel env rm`+`add` them; add the **owner's GitHub username** to
   `PORTAL_ALLOWED_LOGINS` (Vercel) + redeploy. Owner may also `.docx` upload (agent can add server-side parse).
2. **Optional hardening:** the Book-Cab map uses public Nominatim/OSRM demo endpoints — move to a keyed
   provider if traffic grows. Cosmetic: translate the bare "On request" price value.
3. **Social-automation** (this folder) unchanged this session — its own older checkpoints below still apply
   (approve recreated Goa/Kashmir posts, priced-poster reseller test, standing security audit).

---

## ⭐ 2026-08-07 (late) — CHECKPOINT: B-PKGCARD fixed · AI Scene Generator · reseller AI scenes · rejection-training · recreate override · website 3-language fix · chatbot kickoff

**Committed to `main` (skyline-social auto-deploys; the website deploys via GitHub Pages).** Commits: `604fefb` `9e04931` `8c588f2` `b56533b` `2e7df5a` `9e31799` `538e3d6` `6a5d7b3` `ad247c7` `ecefa2d` (language follow-ups).

1. **B-PKGCARD RESOLVED** (`604fefb`). Root cause was the CAPTION, not hosting: own-catalogue cards omitted the price ("it's on the image") → the SMM accessibility rule flagged EVERY card "price/CTA missing" → held/rejected. Fix: for our OWN packages the price + WhatsApp # ARE grounded facts, so the caption now states "from ₹X per person" + one WhatsApp CTA (the vendor "don't repeat prices" guard in `briefFromRow` scoped to vendor sources only). Verified live: SMM 8/10 PASS. Also: auto-post posts the FRESH AI scene not the repeating stock photo; owner messages carry **source provenance** (website catalogue · category · IST timestamp). Tests `check_pkgcard_fix.js`.
2. **AI SCENE GENERATOR** (`9e04931`) `automation/scene-generator.js`: the owner's 38 KB master prompt (`assets/scene-master-prompt.txt`, committed) is Claude's SYSTEM prompt → returns ONE unique render-ready image prompt + structured metadata (location/scene/moment/season/camera…); `recentScenesFromStore` = the scene-history "avoid repeats" loop (persisted in `imageSource.sceneMeta`; the Airtable store IS the history). Grounded to the package route + keeps the "AI-generated scene · illustrative" disclosure. Env: `SOCIAL_SCENE_GEN=off`, `SOCIAL_SCENE_MODEL`, `SOCIAL_SCENE_TIMEOUT_MS`. Tests `check_scene_generator.js`, `check_scene_intakes.js`. **Verified live end-to-end** (real gpt-image-1 cards rendered).
3. **Reseller flow → AI scenes** (`8c588f2`,`b56533b`): the shared `resolveScenePrompt` wires the dynamic scene into ALL card intakes. Gmail reseller (`email-intake.js`) = **on by default** (async cron). WhatsApp reseller (`reseller.js`/`whatsapp-webhook.js`) = **opt-in** `SOCIAL_WHATSAPP_RESELLER_IMAGE=on` (the webhook is synchronous — a paid image inline risks a provider-retry double-image). WhatsApp reseller owner message now also carries intake **Source + Received time**.
4. **Rejection reasons + TRAINING loop** (`2e7df5a`) `automation/feedback.js`: `reject <code>` → asks why (1 Over-price · 2 Under-price · 3 Incorrect source · 4 Image not good · 5 Other); `reject <code> <r>` / `reason <code> <r>` capture it (tagged in `reviewNotes` as `REJECT:<key>`, no schema change). **Training:** bad-image → the rejected scene enters the generator's avoid-list; over/under-price + wrong-source → a caution on the next post of that package. Client-scoped + recency-bounded. Tests `check_feedback.js`.
5. **Recreate override** (`9e31799`): `api/cron-package-post?pkg=<slug|name>&hold=1` re-features a specific package **held for approval** (not auto-posted). Used it to **recreate the two wrongly-rejected posts** — **Goa Getaway** + **Kashmir Valley** are now `pending_approval` (with the price-in-caption fix + fresh AI scenes) in the owner's WhatsApp queue (the Goa card was re-sent manually — codes are on WhatsApp).
6. **Website 3-language fix** (`ad247c7`) — the client site now switches **EN / HI / GU** on every sub-page incl. the package GRIDS (was a 2-way EN↔HI toggle + English-only grids). See `../LANG-FIX-SPEC.md` (mechanism + glossary + all package translations = source of truth). 11 `.dc.html` pages fixed (Domestic/International/Hotels/Package/Destination/Flights/Trains/Buses/Cabs/Chatbot/WhatsApp); index.html/Customize/Privacy were already 3-way. Each verified: balanced `data-en/hi/gu`, valid widget JS, no stale 2-way code. **Follow-ups now DONE** (`ecefa2d`, see BLOCKED B-LANG-FOLLOWUP): `AssistantWidget.dc.html` got its own EN/हिं/ગु toggle (+ AI replies in the chosen language); long-form prose on Package (23 pkgs) + Destination (19 dests) is fully translated via `tr()`. **The site is now 100% 3-language.**
7. **Client CHATBOT — Phase 1 BUILT** (`538e3d6`,`6a5d7b3`,`5c0c6b3`,`a674863`) in `../pricing-portal/`: the
   OWNER-ONLY "edit the website by chat" console engine. Decisions locked: **auth = GitHub login** (allow-list
   owner+Piyush); **hotels = both** a city hotel-rate catalog (Hotels.dc.html, ships EMPTY, friendly WhatsApp
   empty-state) AND per-package 4★/5★ tier prices (Domestic/International; International got id/slug so it's now
   editable). Engine (all pure+tested, 40 checks, adversarially reviewed): `apply-prices.js` (3★) +
   `apply-package.js` (tiers + add/remove pkg) + `apply-hotel.js` (add/remove/rate) + `read-catalog.js` (grounding)
   + `parse-ratesheet.js` (Markdown/CSV → rows). **Ingestion:** the vendor reckoner is a scanned image PDF (no
   text layer) → the agent reads it by **Claude vision**; a clean table is the exact fallback; vendor NET rates
   get Skyline's **margin** before going public (mirrors reseller +10%). Vendor sheets are **gitignored** (public
   repo). **Phase 2 = owner-gated** (BLOCKED **B-CHATBOT**): GitHub OAuth App + scoped commit bot + Vercel +
   ANTHROPIC key → then I build `lib/commit.js` + `api/auth` + `agent/chatbot.js` (tool-use loop + PDF vision) +
   the secured `Chatbot.dc.html` UI. **Keep it Skyline-only** — BuildWise's rate card (`FullFirm/private/`) stays separate.

**PENDING / NEXT AGENT:** approve or refine the recreated Goa+Kashmir posts; test the WhatsApp reseller with a PRICED poster; finish the chatbot once the owner does B-CHATBOT setup (then: `lib/commit.js` bot + `api/auth` OAuth + `agent/chatbot.js` Claude tool-use loop + hotel catalog); the standing owner security audit. (Language follow-ups DONE `ecefa2d` — the site is now fully 3-language.)

## ⭐ 2026-08-07 — CHECKPOINT: WhatsApp reseller intake + package-post cron fix + chatbot pivot

**Shipped (committed to `main`, skyline-social auto-deploys):**
- **NEW 5th intake — WhatsApp RESELLER** (`e07654f`, `5713046`): the client forwards a supplier offer
  poster on WhatsApp → the webhook reads the price + destination (`describeOffer`/`extractPrices`, now on
  **Sonnet** — haiku read nothing off posters), matches a Skyline package, **reprices vendor +10%**, and
  builds a **clean Skyline card** (no vendor name/phone — the reliable way to "modify" a poster; AI can't
  safely edit poster text) → approve on WhatsApp → posts to IG+FB. Shared core: `automation/reseller.js`
  (reused by the Gmail reseller flow). **+10% is MANDATORY** — the price must come from the POSTER; no
  price → returns `no_price` + the matched package and the webhook tells the owner *"matches X, send a
  poster that shows the price."* (No caption-typed price — that let free text underprice; removed.) A
  clean photo with no offer falls through to the normal draft; only the authorized sender reaches it.
  Test `tests/check_reseller.js` (14); Bug Hunter + App Security reviewed; full suite 217, 0 fails.
  Opt out: `SOCIAL_WHATSAPP_RESELLER=off`. **Live-tested:** a Rajasthan @ ₹24,900 poster → a Rs 27,400
  Skyline card (verified); the client's real **Bali (DMC Hub)** poster → correctly `no_price` (that B2B
  poster shows no per-person price).
- **package-post cron FIXED:** the 9 AM IST trigger wasn't firing because (a) Vercel Hobby throttles >2
  crons and (b) the GitHub Action fallback (`.github/workflows/package-post.yml`, already committed) had
  no `CRON_SECRET`. **Set the `CRON_SECRET` repo secret** (PiyushM-KK/Travel) from `.env`; manually ran
  the Action → **HTTP 200** (works). It'll now fire reliably 9 AM / 2 PM IST + manual dispatch.

**⚠️ Open bug found (see BLOCKED B-PKGCARD):** today's package-post row (`package-goa-2026-08-07-s0`) is
`rejected` with **no card image** (`imageUrl:false`) → SMM flagged "price missing." So even with the cron
fixed, the package card isn't building/hosting its image → fails review → nothing posts. Needs a fix in
the package-post/calendar-card build+host path.

**PIVOT — the pricing portal (Option 2) becomes a CLIENT CHATBOT (owner request 2026-08-07):** instead of
a Word-doc upload portal, build a **client-only conversational AI agent** for all website price/hotel/
package edits: GitHub-OAuth login → Claude (Anthropic API) with **tool-use** (read repo → propose edit →
**preview/diff** → commit via a scoped BuildWise bot), **grounded** on the site + repo (system prompt +
live repo reads — NOT fine-tuning), accepts documents too. Reuses the Option-2 scaffold
(`pricing-portal/`). Preview-and-confirm before every commit; tools scoped to price/package/hotel fields.
Owner critical-path unchanged: create the GitHub **OAuth App** + **bot** (see `pricing-portal/PRICING-PORTAL.md`).
Related: [[fullfirm-social-automation]], [[fullfirm-industry-bots]].

## ⭐ 2026-08-06 (late) — cron-prep 504 fixed in code (B-504)

`generate` now runs under an absolute **wall-clock deadline** (`cf05f6a`, pushed to `main`): it checks
the clock BETWEEN rows (reserving one row's headroom), so it always heartbeats + returns before Vercel's
60 s cap and **defers** leftover rows to the next pass (the queue drains across runs). Also: heartbeats
BEFORE the loop (a mid-row kill never reads dead), always drafts **≥1 row/pass** (forward progress), and
drafts **OLDEST-first** (FIFO — no tail starvation). Unbounded by default (GHA/CLI/tests unchanged);
only the Vercel cron opts in (`cron-prep` → `deadline = now + 50 s`; `CRON_PREP_BUDGET_MS` overrides,
`"0"` opts out). Locked by `tests/check_generate_deadline.js` (12 assertions); Bug Hunter + App Security
reviewed (0 HIGH/CRITICAL — the forced-first-row poison-pill residual is documented + bounded in code).
**⏳ Owner: deploy to prod** (git push auto-deploys if the project is git-connected, else `vercel --prod`
from `social-automation/` — the agent's CLI deploy was blocked by the harness guardrail). Then the next
`cron-prep` returns 200 and the /ops "Prep" workflow goes green. Optional `SOCIAL_CALENDAR_COUNT=0` trims
the image-less briefs so the queue drains faster. See `BLOCKED.md` → B-504.

## 2026-08-06 (evening) — ops dashboard + the whole-session summary

**Read `SKYLINE-SOCIAL-AUTOMATION.md` first** (the single end-to-end reference; mirrored in the FullFirm
repo — keep both in sync).

**Shipped this session (all deployed + tested, full suite 0 failures):**
- **Root-caused + fixed "the automation didn't work":** stranded-draft **reaper** (`generate-runner`),
  image-host preflight + a hosting-probe in `render-selftest`; recovered the stuck card **live**.
- **B-AIRTABLE** (deployed Airtable token invalid = why crons stopped) — **fixed** (owner-authorized).
- **B-OPENAI** (card B was always the decorative fallback — prod var misnamed `OPEN_API_KEY` vs
  `OPENAI_API_KEY`) — **fixed**; card B is now a gpt-image-1 scene.
- **B-CODE** (a `B- 9880` approval became a junk post) — parser now accepts any separator + guards
  mistyped approvals + lists waiting codes.
- **NEW 4th intake:** twice-daily **package-post** (auto-publish-unless-flagged) + a GitHub Actions
  fallback (`Travel/.github/workflows/package-post.yml`; needs the `CRON_SECRET` repo secret).
- **Bug Hunter trained** (liveness/orphan-recovery lens + `0||default` trap) + a full EOD adversarial
  review (2 HIGH + lower fixed; App Security clean). See `AGENTS.md` (FullFirm).
- **`/ops` monitoring dashboard** — https://buildwise-digital.com/ops.html (see BLOCKED.md → B-DASH and
  the reference doc §11b). Dedicated read-only `OPS_KEY` set.
- Published today's Himachal card B to IG+FB manually (the approval had failed on the parser bug).

**🔴 CURRENT PRIORITY — cron-prep 504 (BLOCKED.md → B-504):** the prep composite exceeds the 60 s cap,
so `generate` never completes → the reaper never runs → a card stays stuck and the dashboard reads RED.
Fixing this (trim/split the composite) is the single thing that turns the board green. **Do this first.**

---

## ⭐ 2026-08-06 — READ FIRST (latest changes + open issues)

### NEW: twice-daily PACKAGE-POST intake (4th channel) — auto-publish unless flagged
A new intake features one Skyline **catalogue** package per slot as the branded A/B card and **auto-
publishes the clean ones to IG+FB**, holding anything an agent flags for the owner. (Owner chose: local
catalogue as the source, "auto but hold anything risky", morning + afternoon — evening stays the 7 PM
calendar card.)
- Code: `automation/package-posts.js` (`runPackagePosts`, `riskFlags`), the shared card builder
  `calendar-cards.buildAndDraftCard`, `packageForSlot` (distinct package per slot), job `package-post`
  in `run.js`, endpoint `api/cron-package-post.js` (CRON_SECRET-guarded), tests `check_package_posts.js`.
- Schedule: `vercel.json` crons `30 3 * * *` (`?slot=0`, 9 AM IST) + `30 8 * * *` (`?slot=1`, 2 PM IST).
- Risk gate: a card that passes fact-check + SMM + QA with no flags AND the live gate ON → auto-posts
  variant A (real photo). Flagged (SMM revise / QA note / caption warning / non-English) OR live gate
  OFF → held for the owner on WhatsApp (never left silently `approved`).
- ⚠️ **OWNER — two things to confirm:** (1) This adds 2 crons → **4 total** in `vercel.json`. If the
  Vercel **Hobby plan caps cron jobs** and the deploy is rejected, either upgrade or drive the two times
  with an external scheduler / GitHub Action hitting `…/api/cron-package-post?slot=0|1` with the
  `Authorization: Bearer $CRON_SECRET` header. (2) Auto-posting only happens when `SOCIAL_LIVE=true`
  (+ creds); otherwise every package-post is held for approval.

### WhatsApp image intake — no keyword needed (owner asked)
Just send the photo; its caption becomes the note that steers the post. The ONLY caveat: don't caption a
NEW image with a bare reserved command word (`approve`/`reject`/`hold`/`yes`/`no`/`ok`/`A`/`B`/`both`/
`photo`/`scene`/`decor`, alone or with a 4-digit code) — those apply to a post already waiting. A normal
descriptive sentence is always safe. (An optional `POST:` prefix could be added if the owner wants one.)

### Bug Hunter trained + a full EOD adversarial review ran
The reaper bug escaped review because it was a *missing recovery path* across a crash boundary. The Bug
Hunter (`automation/review.js`) + `AGENTS.md` now carry a **liveness/orphan-recovery lens** ("if the
worker dies here, who cleans up?") and the `0 || default` trap. The EOD review of this session's changes
found + fixed **2 HIGH + several lower** (reaper live-worker race → claimedAt-primary + floor +
createdAt grace + a **claim-atomicity invariant test**; package-post never left silently `approved`;
deterministic cron slot; Host-header parse; loud host-unconfigured log). App Security ends **clean**. The
one residual (an old-created row hit by a *split* claim write) is unfixable by any timestamp and is
guarded by the claim-atomicity invariant (`tests/check_claim_atomicity.js`) + publish idempotency — a
documented, accepted design point, not an open bug. Suite: 141 checks, 0 failures.

### Publish-on-approval is LIVE
Approving a post on WhatsApp now **posts to Instagram + Facebook immediately** (no waiting for a
publish cron — the owner found a fixed late-night time too late). How it works: `api/whatsapp-webhook.js`
— after a successful `approve`, it runs `runJob({ job:"publish" })` (idempotent + claim-guarded) and
replies with the outcome; `automation/whatsapp.js` appends that outcome (`result.published`) to the
WhatsApp reply. Deployed to the Vercel project **skyline-social** (skyline-social-nine.vercel.app),
verified healthy. The scheduled runners stay as a BACKSTOP: Vercel crons (prep 13:30 UTC, publish
15:30 UTC) + the FullFirm GitHub Action `social-publish.yml` (15:00 UTC). Committed to Travel repo (3cc21d6).

### Diagnosis of "the automation didn't work" (2026-08-06) — the REAL blocker
- Tokens are FINE — WHATSAPP_TOKEN + META_PAGE_TOKEN both validated live (Graph `/me`): valid.
- NOT caused by the firm's site/domain changes (firm publish endpoints verified up).
- **ROOT CAUSE: posts are being HELD by QA for "no image attached."** Captions generate, but the
  IMAGE step fails, so cards never reach `pending_approval` → nothing to approve → nothing publishes.
  Live Airtable `Queue`: held(5), rejected(4), one card stuck in `drafting` since Aug 4
  (`recHbJtwnPvelurID`, "Travel Test" gmail), planned(6), published(3). Last activity Aug 5 16:23 UTC.

### 2026-08-06 (later) — IMAGE BUG root-caused + fixed in code (commit a0a945b)
Two compounding causes, both addressed:
- **Stranded drafts** (this is `recHbJtwnPvelurID`, stuck `drafting` since Aug 4): `runGenerate`
  only lists `planned` rows, so a row left in `drafting` by a crashed/timed-out pass was never
  re-listed → lost forever. FIXED: `reapStaleDrafting()` runs at the top of every generate pass and
  resets any `drafting` row whose claim is older than the stale window (15 min, `GENERATE_STALE_MS`)
  back to `planned` to be re-drafted. `recHbJtwnPvelurID` self-heals on the **next generate/prep
  run** (no manual Airtable edit needed). Locked by `tests/check_stale_draft_reaper.js`.
- **Image HOSTING gap** (why cards are "held for no image"): a card RENDERS fine but can't publish
  if it can't be HOSTED — Instagram needs a public URL, hosting needs `BLOB_READ_WRITE_TOKEN`.
  Without it, every daily calendar-card was created then held with a buried "card A render/host
  failed." FIXED (defensive): calendar-cards now preflights the host config and skips with ONE clear
  heartbeated reason instead of polluting the queue; `render-selftest` now probes hosting for real.

### 2026-08-06 (later still) — TESTED LIVE ✅ + diagnosis corrected
Ran the fix against the **live production Airtable + deployed endpoint**:
- **Reaper works live:** `recHbJtwnPvelurID` (stranded `drafting` ~50h) → **recovered to `planned`**,
  claim cleared, `lastError` records the recovery. `drafting` queue is now 0. (This also resolved the
  "unstick the card" item — done.) It will be re-drafted on the next cron-prep.
- **Hosting is HEALTHY in prod (diagnosis corrected):** the deployed `render-selftest` returns **200**
  with `host: {configured:true, ok:true}` — render (satori png, ~1s) AND host→public-URL→delete all
  work. So the earlier "image hosting is the blocker" theory was WRONG; `BLOB_READ_WRITE_TOKEN` IS set.
- **What the 5 `held` rows really are:** image-less `calendar` **BRIEFS** (`intakeFromCalendar`), which
  QA CORRECTLY holds ("no image attached" — IG needs an image). Plus one `gmail` row (Himachal) that
  SMM legitimately rejected. None were a hosting failure. Skyline's real proactive content comes from
  the image-bearing `calendar-cards` job, so the briefs are redundant clutter.
- **Fix (commit b3ab8d9):** `SOCIAL_CALENDAR_COUNT=0` now disables the image-less briefs (the old
  `Number(x)||8` treated 0 as unset — no off-switch existed). Default (unset) stays 8. **OWNER: set
  `SOCIAL_CALENDAR_COUNT=0` on `skyline-social`** to stop the daily held-pile (optional hygiene; not a
  blocker — the good cards already flow). The 9 old held/rejected rows can be left as a record or
  cleared manually.

### PENDING (next agent — priority)
1. ~~Image bug / hosting / stuck card~~ — **DONE + verified live** (see the block just above).
   Optional hygiene: owner sets `SOCIAL_CALENDAR_COUNT=0` to stop image-less brief holds.
3. Publishing still runs partly on the FIRM's infra (site project + FullFirm GHA) — migration to
   Skyline's own infra still pending (see "Live plumbing runs on the FIRM's infra" below).
4. A **monitoring dashboard** for this automation is planned on the firm site (buildwise-digital.com).

### Diagnostics (inspect state locally)
The local `.env` (plaintext, this folder — gitignored) holds all creds. `automation/queue-peek.js`
reads `AIRTABLE_*` from the process env (or set `SECRETS_PASSPHRASE` to decrypt `.env.enc` — value NOT
recorded here; see the private security notes). Queue: load `.env` → GET the Airtable `Queue` table.
Tokens: GET `https://graph.facebook.com/v21.0/me?access_token=…`. Keep it read-only; never print tokens.

## What this is
Skyline's own social content automation for **Instagram + Facebook** — grounded in
Skyline's real packages/destinations and **fact-checked** before anything is suggested
for posting. The `engine/` is a **vendored copy** of the firm's reusable social engine
(upstream: FullFirm `SociaMedia_Auto/engine`, copied 2026-08-01). Skyline's own logic
is only in `facts.js`, `calendar.js`, `profile.js`.

## Current state — LIVE
- **First real posts are published** (Royal Rajasthan) on **@skylinetravelplanner** and
  the Skyline **Facebook Page** (2026-08-01).
- **Meta app `1711772623363887`** sits under the **Skyline Travel Planner business
  portfolio**. Owner of the app / operator: Piyush (alternate id bhavik@…); business in
  Bhavik's name.
- Key IDs (public, not secret): **Page ID `437743929683019`**, **IG user ID
  `17841404608201511`** (@skylinetravelplanner). NOTE: the Page ID is different from the
  Skyline **business portfolio** ID `710114242690946` — don't confuse them.

## ⚠️ Live plumbing runs on the FIRM's infra (migration pending)
Publishing currently runs on the **firm's** Vercel site (`site-phi-virid-94.vercel.app`),
NOT here:
- `oauth-callback.js` (mint tokens) and `publish-test.js` (guarded test publish) live in
  the firm repo's `site/api/`.
- Skyline's tokens live in the firm `site` project's env vars:
  `META_PAGE_ID`, `META_IG_USER_ID`, `META_PAGE_TOKEN`, `META_APP_SECRET`, `META_APP_ID`,
  `META_PUBLISH_TEST_KEY` (all Sensitive except the IDs).
- **Planned:** migrate this deployment + tokens onto Skyline's own infra so this project
  is fully independent. Until then, do NOT delete the firm-side endpoints — publishing
  depends on them.

## Meta gotchas (hard-won — don't relearn these)
- The Skyline Page is a **New Pages Experience** Page → invisible to `/me/accounts`. Get
  a real **Page token** via the Graph API Explorer's **"User or Page" → Page dropdown**;
  verify by running `me` (must return the Page, id 437743929683019, not the person). A
  **user token cannot post to a Page** (fails #200 "must be posted to a page as the page
  itself").
- **Instagram** publish is 2-step: create the media container, then **poll
  `GET /{container-id}?fields=status_code` until FINISHED** before `media_publish`, or you
  get `9007 "Media ID is not available"`.
- **Facebook** photo on a New Pages Page: single-call `POST /{page}/photos?url=` gives
  #200. Instead upload the photo **UNPUBLISHED** then attach it to a `POST /{page}/feed`
  with `attached_media`; fall back to a plain text `/feed` post. (The working logic is in
  the firm's `site/api/publish-test.js`.)
- Resetting the App Secret invalidates every token; update the env var + re-mint, in that
  order. Vercel "Sensitive" edits can silently fail — DELETE + re-add and verify.

## Meta App Review
Both required calls are on record (`instagram_content_publish` + `pages_manage_posts`).
The **submission** (per-permission screencasts + use-case text) is still to do — see the
firm SOP `docs/sops/meta-app-review-sop.md` §6. Approval unlocks Advanced Access.

## Run the tests (offline, no key)
```bash
node tests/check_skyline_social.js
```
Proves the guard blocks referral-booking claims, unhedged tour prices, visa advice,
guarantees and price-locks, and that the calendar only ever suggests real packages.

## What's NOT here yet (still firm-side, being built)
The automation framework (queue → generate → approve → publish → report) is being built
as the firm's platform (GitHub Actions primary + Vercel fallback, Airtable queue,
WhatsApp approvals, Gmail + client-direct intake, a Claude vision step). It will be
**vendored into this folder** when Skyline's automation goes live, with Skyline's own
Gmail app password / Airtable base / WhatsApp / GitHub-Actions secrets set up then.

## Boundaries
- This folder is Skyline's; the firm keeps the reusable engine. **Do not merge the two.**
- Keep improvements to `facts.js`/`calendar.js`/`profile.js` here; when the firm engine
  improves, re-copy `engine/` from upstream.

---

## Update 2026-08-02 — upstream firm engine advanced a LOT (re-vendor when going live)

ADD-ONLY note. Skyline's own files here were NOT changed this window; Skyline
publishing still runs LIVE on the FIRM's `site` Vercel project (unchanged).

The FullFirm reusable engine + framework (upstream: `SociaMedia_Auto/`) gained a great
deal since this folder's `engine/` was vendored (2026-08-01). None of it is in this
vendored copy yet:
- the full **intake → generate → approve → publish → report** pipeline (one entry
  `automation/run.js <job>`), dual-runner-safe publishing (claim + post-id +
  unknown-outcome→held);
- a senior **agent team**: a Social Media Manager that verifies every draft
  (pass/revise/reject, no free-text auto-adopt) + a PR Manager for reviews
  (crisis→owner, never auto-posts);
- **real transports**: WhatsApp as BOTH the approval channel AND an intake source
  (send a photo/note → drafts a post; reply "approve <id>" → applies), SMTP email
  fallback, Gmail IMAP intake with a **sender allow-list**;
- multi-language drafting (EN/HI/GU/mixed), **encrypted local secrets** (AES-256-GCM
  `.env.enc`), a **go-live verifier** (`verify-live.js`), and fixes from **two
  adversarial audits** (Bug Hunter + App Security — double-post, claim race,
  fail-open endpoint, secret redaction, etc.).

**WHEN Skyline's automation goes live:** re-copy the upstream `engine/` + `automation/`
from FullFirm `SociaMedia_Auto/` into this folder (overwrite the vendored engine only;
KEEP Skyline's own `facts.js` / `calendar.js` / `profile.js`). Do NOT merge the repos.
Follow the FullFirm go-live ladder (`HANDOVER-PROMPT.md` §2b): Airtable → WhatsApp
approvals → schedulers/Vercel → App Review → first post. FullFirm Rung 1 (Airtable) is
already proven; Skyline would set its OWN Airtable base + WhatsApp + secrets.

=====================================================================
2026-08-03 — RE-VENDORED THE ENGINE (add-only, engine/ refresh)
=====================================================================
Re-copied the FullFirm reusable engine (`SociaMedia_Auto/engine/`) into this folder's
`engine/`, keeping Skyline's own `facts.js` / `calendar.js` / `profile.js` untouched.
Repos NOT merged. Committed on branch `add-social-automation` (not pushed).

What changed in `engine/`:
- NEW `social-playbook.js` — the shared playbook that "trains" the caption writer +
  reviewers on social-media craft.
- NEW `review-agents.js` — the agent team (Fact-Check → Social Media Manager → **QA
  safety-net**) + `reviewCreative` (SMM vision: caption a finished design).
- UPDATED `generate.js` — image **vision** + multi-language helpers (additive exports).
- UPDATED `publish.js` — `waitForContainer` (IG container poll → fixes Meta `9007`).
- `brand-profile` / `content-calendar` / `kb-adapter` / `validate-post` — byte-identical
  to 2026-08-01 (no change).

Verified: `node tests/check_skyline_social.js` **PASSES** unchanged (all guards intact:
referral-only booking, unhedged prices, visa advice, guarantees, price-locks blocked;
no secrets in the data files). Engine exports are backward-compatible (additive only).

STILL NOT vendored here (deliberately — the "when going live" step): the `automation/`
framework (queue, runners, transports, secrets, Gmail/Airtable/WhatsApp/Blob, the v2
image-hosting + daily-Gmail + card-renderer work). That needs Skyline's OWN Airtable /
WhatsApp / Gmail / Blob setup and is the next Phase-2 increment once those secrets exist.
Publishing still runs LIVE on the FIRM `site` Vercel project (unchanged).

=====================================================================
2026-08-03 — PHASE 2b: VENDORED THE AUTOMATION FRAMEWORK (add-only, dormant)
=====================================================================
Brought the firm's `automation/` + `api/` framework into this folder (add-only, repos
NOT merged), wired to a `skyline` client. Committed on `add-social-automation` (not pushed).

WHAT LANDED:
- `automation/` (24 files): `run.js <job>` (intake·generate·approve·publish·report·prep),
  in-memory + Airtable stores, WhatsApp/Gmail/SMTP transports, image-host/image-source,
  encrypted secrets (`secrets.js`), go-live helpers (verify-live/queue-peek/wa-subscribe/
  push-env-to-vercel), the review harness — and a Skyline-only `clients.js`.
- `api/` (3): whatsapp-webhook, cron-prep (daily draft), cron-publish (gated).
- `clients.js` REWRITTEN for this repo: registers ONLY `skyline` (loads `../facts.js`
  BUSINESS + `../profile.js` PROFILE/travel vertical). The firm's restaurant demo is
  NOT here (and `automation/data/demo.kb.js` was NOT copied). Default `SOCIAL_CLIENT`
  is `skyline` (run.js + all 3 api endpoints).
- `package.json` gained the optional deps (imapflow/mailparser/@vercel/blob/
  google-auth-library/nodemailer) + `prep`/`publish-pass`/`verify-live` scripts;
  `vercel.json` (crons + maxDuration) + a Skyline-tailored `env.example` added.
- `.gitignore` (repo root) now ignores `node_modules/` + `social-automation/.env`.

SAFETY PROVEN OFFLINE — `tests/check_skyline_automation.js` (NEW, 15 checks, PASS):
the registry is skyline-only (no demo leaked), the client loads Skyline's own facts +
travel voice, the runner defaults to skyline, and — critically — **publish is a DRY RUN**
that mutates nothing until ALL of SOCIAL_LIVE + client.live + a real page token hold
(even `live:true` + forced live stays dry without a token). generate skips cleanly with
no API key; the daily `prep` composite drafts but NEVER publishes. `check_skyline_social.js`
still passes. The SDK is lazy-loaded, so the offline tests need no `npm install`.

STILL OWNER-GATED to ACTIVATE (this instance is independent of the firm's — repo-split):
Skyline's OWN Airtable base (Queue w/ ImageSource + SourceMessageId), WhatsApp, Gmail
(GMAIL_ALLOWED_SENDERS = real suppliers + GMAIL_SINCE_DAYS=2), Vercel Blob, Meta creds
(SKYLINE_* or fallback META_*), then encrypt via `secrets.js` and set SOCIAL_LIVE=true.
See README "The automation framework is now vendored — but DORMANT" + env.example.
Skyline publishing still runs LIVE on the firm `site` project until this instance is
activated + a Skyline Vercel project is stood up.

=====================================================================
2026-08-03 — DEPLOYED LIVE (its own instance) — resume at Step 4
=====================================================================
Skyline's social automation now runs on ITS OWN Vercel project (Path A, repo-split honoured).
It is DEPLOYED and DRY-RUN (nothing publishes until SOCIAL_LIVE is set).

WHAT'S LIVE:
- Code re-vendored to the current firm pipeline (enhance-image/enhance-backends/ai-enhancer/
  net-guard + all fixes). Code is on **`main`** (merged from `add-social-automation`), pushed
  to GitHub PiyushM-KK/Travel. PUBLIC repo — NO secrets committed (`.env.enc` is gitignored +
  untracked; verified). package-lock.json present.
- Vercel project **`skyline-social`** (team full-firm) → deploys from GitHub **main**, **Root
  Directory = `social-automation`**, Application Preset = Other. Production:
  **https://skyline-social-nine.vercel.app**. Functions live: /api/whatsapp-webhook,
  /api/cron-prep, /api/cron-publish (all 403 without auth = up + fail-closed). Daily crons
  from vercel.json (0 13 / 30 15 UTC).
- **Own Airtable base `appSzwvIFBzjROooT`** ("Skyline Social", Queue+Runs schema verified
  field-by-field, tables emptied). Scoped Airtable PAT (data r/w + schema, Skyline base only).
- **Own public Blob store `skyline-social-images`** (store_zmVl8VStnUNTZ9rL, iad1) connected →
  BLOB_READ_WRITE_TOKEN auto-injected.
- **All 17 env vars set** on the project: AIRTABLE_API_KEY, AIRTABLE_BASE_ID, ANTHROPIC_API_KEY,
  SOCIAL_CLIENT=skyline, META_PAGE_ID/IG_USER_ID/PAGE_TOKEN (reused from the firm `site`
  project — same Skyline IG @skylinetravelplanner + FB Page), WHATSAPP_* (5), GMAIL_USER/
  APP_PASSWORD/ALLOWED_SENDERS, GMAIL_SINCE_DAYS=2, CRON_SECRET (random, generated),
  BLOB_READ_WRITE_TOKEN. **SOCIAL_LIVE is ABSENT on purpose** (the live gate — set to "true"
  ONLY at the supervised first publish, then decide whether to keep it).
- verify-live PASSED Airtable (round-trip) + WhatsApp (a test message was sent to the owner).

LOCAL DEV NOTES for the next agent:
- `.env(.enc)` lives in `social-automation/` (the deployment dir) — load-env/secrets were
  fixed to look there (not the website repo root). Local runs need SECRETS_PASSPHRASE.
- The env-push tool: from `social-automation`, `vercel link` (pick skyline-social) then
  `node automation/push-env-to-vercel.js skyline-social`. (Fixed: it no longer uses a
  `--cwd` flag, which broke on the spaced path.)
- To redeploy WITHOUT a local .vercel: `vercel redeploy <prod-deployment-url>` (rebuilds from
  GitHub + current env). Do NOT `vercel --prod` from a stray linked dir.

PENDING — RESUME HERE (Step 4 → Step 5):
- **Step 4 (intake):** repoint the Meta WhatsApp webhook (app 1058870697004437) →
  Callback URL `https://skyline-social-nine.vercel.app/api/whatsapp-webhook`, Verify Token =
  Skyline's WHATSAPP_VERIFY_TOKEN, subscribe messages. Then a photo → a Skyline draft →
  reply "approve <id>". (Alt: Gmail — the daily cron-prep reads GMAIL_ALLOWED_SENDERS.) A
  PUBLISHABLE post needs a REAL image (WhatsApp photo / Gmail attachment); calendar ideas are
  photo-BRIEFS and QA holds them by design.
- **Step 5 (supervised first publish):** one image post → approved → set SOCIAL_LIVE=true →
  publish (run.js publish, or cron-publish with CRON_SECRET, or the daily cron) → verify it
  posts to @skylinetravelplanner IG + FB → decide on leaving SOCIAL_LIVE on.
- NOT YET TESTED LIVE: the deployed intake→generate→approve→publish pipeline. Offline tests
  green. First live exercise is Step 4/5.

OWNER OWES: encrypt+delete the plaintext `.env` (`secrets.js encrypt ; Remove-Item .env`);
ROTATE the passphrase (leaked in chat); optional B-22 (AI image provider) to enable
AI-regenerate. AI image-enhance is NOT active — posts publish the image as-is (safe-enhance
resizes/cleans via jimp at publish; AI restyle is dormant until a provider is wired).

=====================================================================
2026-08-04 — 🎉 FIRST AUTOMATED POST PUBLISHED LIVE (full product working)
=====================================================================
The whole product now runs end-to-end and the FIRST real post is LIVE on the client's
own accounts:
  • Instagram: https://www.instagram.com/p/DbnCj46FqDk/   (id 18117051925937614)
  • Facebook : https://www.facebook.com/1552507453243272/posts/1552507103243307
It was a Diwali/Himachal PRICE POSTER (client's own art), published WHOLE (padded to 4:5,
logo + Helpline + all prices intact — not cropped). Airtable row reckgzRHa6ClnJyE7 = published.

PIPELINE PROVEN: WhatsApp photo → instant "processing…" ack → classify photo/graphic →
enhance (photos, Claid) / skip+report (posters) → grounded caption (fact-check + SMM) →
send the finished IMAGE back on WhatsApp → approve BY NUMBER → publish whole to IG + FB.

--- BUGS FIXED THIS SESSION (all committed on main; each de-risked the go-live) ---
1. Deployed AIRTABLE creds were a stale/wrong token → webhook couldn't write the Queue.
   Re-pushed the correct AIRTABLE_API_KEY + AIRTABLE_BASE_ID (appSzwvIFBzjROooT) to Vercel.
   LESSON: `vercel redeploy` REUSES the old deployment's env snapshot — to pick up new env
   you must trigger a FRESH deploy (git push / `vercel deploy`), not `redeploy`.
2. Webhook Callback URL was still the FIRM's (fullfirm-social). Repointed the Meta WhatsApp
   app (1058870697004437) → https://skyline-social-nine.vercel.app/api/whatsapp-webhook via
   the Graph API (POST /{app}/subscriptions). WABA 1331934679097564 already subscribed.
3. **AirtableStore.create() dropped imageSource + sourceMessageId** (explicit field whitelist
   omitted them) → every WhatsApp photo lost its image + dedup id. Added both + regression
   test tests/check_airtable_imagesource.js. THE key bug — the in-memory store hid it.
4. **Image-post caption reliability** (was intermittently held "no valid draft"): the vision
   step transcribed a poster's PRICES, which the grounding guard then refused to caption.
   Fix: describeImage now describes the VISUAL SCENE only + IGNORES text/prices/logos (+ retry
   on empty, escalate to caption model); briefFromRow reframes image posts (image carries the
   offer → mood+CTA, never restate prices). 0/5 → 5/5 drafts on the real poster.

--- FEATURES ADDED THIS SESSION ---
5. Claid image ENHANCEMENT (B-22) wired + LIVE: automation/ai-enhancer.js makeClaidEnhancer
   (hosts input to Blob → POST /v1/image/edit smart_enhance+polish → fetch result URL via the
   SSRF guard → delete temp input). resolveAiEnhancer routes claid.ai URLs to it. Env on Vercel:
   AI_ENHANCER_URL + AI_ENHANCER_KEY (Claid). FINDING (proven on the real poster): AI enhancement
   GARBLES text on posters → a TEXT-SAFETY GATE (engine classifyImageForEnhance PHOTO vs GRAPHIC,
   defaults to graphic on doubt) only enhances text-free PHOTOS; posters skip. Enhancement value
   is modest on a good photo, real on a low-res one, ZERO/harmful on a poster.
6. Enhance ERROR/credit-limit REPORTING: enhance failures (incl. a Claid credit limit) surface
   in the WhatsApp approval note ("⚠️ Image enhancement failed — … Posting your original").
7. Enhanced image is SENT BACK on WhatsApp (automation/whatsapp.js sendImage) so the client
   approves the VISUAL, not just text. Immediate "processing… ~30s" ack on intake.
8. APPROVE BY NUMBER: each pending post gets a stable 4-digit code (whatsapp.shortCode). Reply
   "approve 2429", or just "approve"/"yes" when one is waiting; several waiting → the bot lists
   the numbers. parseDecision accepts a bare verb + short code; the webhook resolves code/blank
   → the real row. Digest shows "POST #<code>".
9. NEVER-CROP GRAPHICS at publish: a poster is 2:3 (taller than IG's 4:5) — cover-fit was
   slicing off the headline/logo. New "pad" fit in enhance-backends (whole image on a blurred
   bg); publish-runner classifies the image and PADs graphics / cover-fits photos (safe default
   = pad). This is why the poster published whole.

--- HOW THE PUBLISH WAS DONE (supervised, one-off) ---
Ran locally: node script → runJob({job:"publish", live:true}) with SOCIAL_LIVE=true FOR THAT RUN
only (Vercel SOCIAL_LIVE stays OFF → no standing auto-publish). BLOB_READ_WRITE_TOKEN pulled
from Vercel (it's NOT sensitive, so `vercel env pull` gets it); the real META page token derived
at run time (see below). After publishing, the gate stayed off.

--- ⚠️ META TOKEN (the one gotcha — PENDING for the deployed pipeline) ---
Both the LOCAL .env and the Vercel META_PAGE_TOKEN were an invalid "[SENSITIVE]" placeholder
("Cannot parse access token"). The owner then added a token, but it was a short-lived USER token
(type USER, "Bhavik Banker", expires ~2026-08-04T09:00Z) — a user token CANNOT post as a Page.
FIX USED: exchange it for a PAGE token at run time — GET /437743929683019?fields=access_token&
access_token=<user token> → returns the Page token (type PAGE, me→Skyline Page). That worked for
this publish. BUT it's still SHORT-LIVED (expires ~09:00). 
PENDING — LONG-LIVED TOKEN: for the DEPLOYED pipeline (cron-publish) to keep publishing, install
a LONG-LIVED page token on Vercel (META_PAGE_TOKEN) + local .env. Needs the app secret for app
1711772623363887: exchange short user token → long-lived user token (GET /oauth/access_token?
grant_type=fb_exchange_token&client_id=1711772623363887&client_secret=<APP_SECRET>&fb_exchange_
token=<user token>) → then GET /{PAGE}?fields=access_token → a page token that never expires.
The owner needs to paste META_APP_SECRET into .env; then mint + push it to Vercel (sensitive).
Key IDs: app 1711772623363887, Page 437743929683019, IG user 17841404608201511.

--- NEXT FEATURE: EMAIL (GMAIL) INTAKE ---
The 2nd of the owner's three intake ways: search Gmail for a new VENDOR email → take its image →
same pipeline (enhance photos / pad posters) → approve → publish. The plumbing largely exists
(gmail-reader.js IMAP + attachment fetch, the `prep`/cron-prep daily job, GMAIL_ALLOWED_SENDERS,
GMAIL_SINCE_DAYS=2). Owner-gate: a WORKING Gmail auth for info@skylinetravelplanner.com — it's a
Google WORKSPACE mailbox (app passwords often blocked → the OAuth service-account path B-20 may
be needed). Wire the same enhance/gate/approve-by-number/send-image-back flow into the Gmail path.

--- PENDING / OWED ---
• LONG-LIVED Meta page token on Vercel + .env (needs app secret) — see above. Until then the
  DEPLOYED cron can't publish; a supervised local run works while a token is fresh.
• EMAIL (Gmail) intake — the next feature.
• Propagate this session's fixes UPSTREAM to FullFirm SociaMedia_Auto (the reusable engine):
  airtable-store create fix, generate.js describeImage scene-only + classifyImageForEnhance,
  generate-runner briefFromRow reframe + enhance gate + error note, enhance-image/enhance-backends
  pad fit, publish-runner classify+pad, ai-enhancer Claid adapter, whatsapp sendImage +
  parseDecision bare/short-code + shortCode, approval-channel POST #code, webhook wiring.
• Encrypt + delete the plaintext .env; ROTATE the leaked passphrase (still owed from before).

=====================================================================
2026-08-04 (cont.) — AUTOMATED, AUTO-PUBLISHING, + the CARD GENERATOR
=====================================================================
Big session. The product is now a fully automated, approval-gated, self-publishing pipeline
across TWO intake channels, plus a professional branded-card generator. Latest git HEAD on
`main`: card generator (satori+resvg). Everything below is on Skyline `main` + deployed to the
Vercel project `skyline-social` (prod https://skyline-social-nine.vercel.app).

--- ✅ DONE + VERIFIED (worked) ---
• FIRST POST LIVE (earlier): Diwali poster → @skylinetravelplanner IG + FB (padded whole).
• WhatsApp photo intake: instant "processing" ack → classify photo/graphic → ENHANCE photos
  (Claid, AI_ENHANCER_* on Vercel) / SKIP+report posters (text-safety gate) → grounded caption
  → SEND THE IMAGE BACK on WhatsApp → APPROVE BY NUMBER (whatsapp.shortCode; "approve 2429" or
  bare "approve"; multiple → lists numbers).
• #2 FOREIGN-BRAND GUARDRAIL: engine detectForeignBrand + generate-runner (checkForeignBrand)
  HOLDS any image carrying ANOTHER company's brand/phone/website. Wired into the webhook.
• EMAIL (GMAIL) INTAKE #3 (reseller model): daily, a vendor email → read destinations
  (describeOffer) + prices (extractPrices) → match a SKYLINE package (packages.matchPackage; no
  match ⇒ held) → REPRICE vendor +10% (repricedLine; else Skyline's own price) → build a SKYLINE
  CARD → host → WhatsApp the card + details (From/Subject/Received IST, package, price) with an
  approve number → post IG+FB. Never posts the vendor's poster. run.js job "email";
  api/cron-email.js (manual) + FOLDED into api/cron-prep.js (runs email FIRST, then calendar).
• LONG-LIVED META TOKEN: minted a NEVER-EXPIRING page token (app 1711772623363887, Page
  437743929683019). Flow: short user token + META_APP_SECRET → fb_exchange_token (long-lived
  user token) → GET /{page}?fields=access_token → page token (expires:never). Installed in .env
  + Vercel META_PAGE_TOKEN. IG/FB publish verified.
• AUTO-PUBLISH ON: SOCIAL_LIVE=true on Vercel; cron-publish confirmed live (dryRun:false, 0
  published because nothing approved). Daily publish cron 15:30 UTC. cron-prep DAILY at 13:30
  UTC = 7 PM IST (owner's choice).
• CARD GENERATOR (engine/card.js) — REBUILT with **satori + @resvg/resvg-js** (NO Chromium;
  runs in the serverless fn) + Poppins fonts (assets/fonts/*.ttf). Designed template: hero
  destination photo + gradient, Skyline logo chip, RED "From Rs X" price badge, bold headline +
  route, saffron price, SERVICE BADGES with matching icons (Hotels/Transport/Sightseeing/Meals),
  a real green WhatsApp BUTTON + logo CTA, tagline footer, photo credit. jimp fallback
  (renderFallback) on any render error so a post is never blocked. Verified rendering LOCALLY
  (card_v5.png) — looks professional.
• ASSETS on GitHub (PiyushM-KK/Travel → social-automation/assets/): Skyline_Logo.jpg (JPG, white
  bg — a transparent PNG would be cleaner), destinations/<slug>-NN.jpg (16 CC seeds from
  Wikimedia; README = naming <slug>-NN.jpg + slug table; CREDITS.md = attribution), fonts/Poppins.
• Deps added to package.json: satori ^0.29, @resvg/resvg-js ^2.6 (native prebuilt binary).

--- 🔧 WORK IN PROGRESS ---
• CARD DESIGN: v5 sent to the owner's WhatsApp for approval — AWAITING design feedback (they
  iterated a lot: clean photo, footer badges, semantic icons, WhatsApp logo). Tweak card.js.
• DEPLOYED CARD RENDER NOT YET VERIFIED: satori+resvg render works LOCALLY; the DEPLOY BUILT OK
  with the deps, but a card has NOT been rendered ON VERCEL yet. RISK: @resvg/resvg-js native
  binary on Vercel (should be fine — the linux-x64-gnu binary is in package-lock optionalDeps;
  if not, the jimp fallback renders a simpler card). TO VERIFY: mark a vendor email unseen + clear
  its gmail-<uid> Airtable row + trigger the deployed /api/cron-email → confirm a satori card is
  generated + sent (or that the jimp fallback fired). Fonts + logo + photos are committed so the
  fn can read them.

--- ⏳ PENDING / OWNER ---
• OWNER: re-encrypt .env → `node automation/secrets.js encrypt` (plaintext .env currently holds
  META_PAGE_TOKEN, META_APP_SECRET, AI_ENHANCER_KEY, etc. — re-lock it). ROTATE the leaked
  passphrase (owed from earlier).
• VERIFY the deployed card render end-to-end (above) → then a real vendor email at 7 PM IST
  should auto-produce a card → approve → auto-publish IG+FB.
• Better DESTINATION PHOTOS: owner to upload clean/owned photos per slug (some seeds are basic;
  himachal-hills replaced with clean Kullu Valley + Spiti already).
• Skyline WhatsApp NUMBER on the card (owner to confirm the number to print, if wanted).

--- 🔮 FUTURE ---
• Broaden email to TEXT-ONLY vendor emails (currently image-emails only; #3 doesn't need an
  image — the offer text suffices, but off-catalogue offers create noise/held rows).
• Show MULTI-TIER pricing on the card (vendor often lists 3 tiers; currently we take min+10%).
• Transparent PNG logo (current JPG shows a white chip).
• More card templates / seasonal variants; per-package hero-photo curation.
• Propagate this whole session's fixes UPSTREAM to FullFirm SociaMedia_Auto (store fix,
  vision/caption reliability, Claid enhancer, sendImage, approve-by-number, pad-fit, foreign-
  brand, card generator, packages, email-intake). FullFirm is the reusable engine; Skyline
  vendored + extended it. Repos NOT merged.

--- KEY FILES (for the next agent) ---
engine/card.js (satori card + jimp fallback) · automation/packages.js (match+reprice) ·
engine/generate.js (extractPrices/describeOffer/detectForeignBrand/classifyImageForEnhance) ·
automation/email-intake.js (card flow) · api/cron-email.js + cron-prep.js · run.js "email" ·
assets/{Skyline_Logo.jpg, destinations/, fonts/}. Meta: app 1711772623363887, Page
437743929683019, IG 17841404608201511, never-expiring token in .env+Vercel.

=====================================================================
2026-08-04 (cont.) — VERCEL RENDER VERIFIED ✅ + DECORATIVE CARD VARIANT
=====================================================================
Git HEAD on `main`: 5c628c8 (decor variant + render self-test).

✅ DONE + VERIFIED:
• DEPLOYED CARD RENDER **VERIFIED ON VERCEL** (the long-open WIP). New guarded endpoint
  `api/render-selftest.js` (CRON_SECRET Bearer, same auth as the crons) renders a sample card
  ON the server and reports which renderer fired. Live result on prod:
  {platform:linux, arch:x64, node v24, satori:{ok:true,~2.16MB,~1s}, makeCard.renderer:"satori(png)"}
  → the native @resvg/resvg-js linux-x64-gnu binary LOADS + renders on Vercel; the jimp fallback
  did NOT need to fire; committed destination seeds are readable by the fn. Card generation on the
  deployed pipeline is proven. Endpoint stays as a permanent health check (fail-closed).
  Verify anytime: curl -H "Authorization: Bearer $CRON_SECRET" \
    https://skyline-social-nine.vercel.app/api/render-selftest   (add ?img=1 to get the PNG).
• DECORATIVE CARD VARIANT (card.js opts.decor): a BRANDED designed backdrop — warm gradient
  (brown #3D1810 → chili red #E0451F → saffron #F4A21E) + a low-opacity sun/compass motif +
  legibility gradient — NO real photo, NO AI-faked place. Same overlay (logo, price badge,
  headline, service icons, WhatsApp button, tagline). decorBackgroundUri() exported; jimp
  fallback fills warm-brand. This is the honest answer to the owner's "use AI image gen" ask:
  we do NOT AI-fake real destinations (misleading for a real travel brand); the decor variant
  gives a photo-free branded look, and an AI *abstract* texture could later drop into it.

🔧 AWAITING OWNER — CARD-STYLE PICK (this is the open item):
• Owner asked to compare BOTH real-photo and decorative and approve which per destination.
  Published a comparison Artifact (photo card vs decor card for Royal Rajasthan, Kerala
  Backwaters, Kashmir Valley, Himachal Hills) with tap-to-pick + copy-picks:
  https://claude.ai/code/artifact/35dcd0d2-c150-4d9c-aff3-d72ab0f783d5
  NEXT: when the owner sends picks, wire per-slug style into the card flow (email-intake makeCard
  passes {decor:true} for decor-picked packages; photo-picked keep photoPath). Consider a small
  per-slug style map (e.g. in packages.js or a styles.js) that email-intake reads.
• If owner keeps any REAL-photo slugs: upgrade those seeds to nicer licensed photos (Kerala/
  Kashmir seeds are a bit dull/overcast; himachal already upgraded). Wikimedia CC / Unsplash /
  Pexels; keep CREDITS.md updated. Local render helper: scratchpad/render_compare.js.

STILL OWED (unchanged): owner re-encrypt .env (`node automation/secrets.js encrypt`) + ROTATE
the leaked passphrase; transparent-PNG logo; propagate fixes upstream to FullFirm.

=====================================================================
2026-08-04 (cont.) — GROUNDED BRAND FIX + SCENE-PROMPT ENGINE
=====================================================================
Git HEAD on `main`: 32520b5. Owner sent Skyline's OWN 4 posters (mascot illustrations + a real
Kerala photo poster) + a master image-gen prompt, and said: decor cards are too basic (make richer
like the posters), enhance the real photos, and MODIFY the master prompt so its Scene is a variable.

✅ DONE:
• GROUNDED BRAND on every card (from Skyline's real posters): facts.js gained slogan
  "Your Journey, Our Passion", positioning "Domestic Tour Operator", email Info@skylinetravelplanner.com,
  instagram @skylinetravelplanner. card.js footer now shows the real slogan + the contact number
  (WhatsApp glyph + "+91 88660 50291", already grounded in facts.locations[0].phone). email-intake
  passes BUSINESS.slogan/phone/instagram. (Old card said "Your journey, our promise" — WRONG, fixed.)
• SCENE-PROMPT ENGINE — automation/scene-prompts.js: the owner's ultra-realistic master prompt,
  MODIFIED so the SCENE is a rotating VARIABLE. MASTER_TEMPLATE (photographic-quality spec, tuned to
  4:5 with negative space for the overlay, no text/logos in-image) + SCENES (13 generic, aspirational,
  themed scenes) + SLUG_THEME + composePrompt/pickScene/promptForSlug → a fresh on-brand prompt EVERY
  time. Human-readable copy: assets/Master-Prompt-Skyline-Decor.md. Original owner prompt kept at
  assets/Master Prompt — Ultra-Realistic T.txt (still UNTRACKED — owner may commit it).
  HONESTY GUARDRAIL baked in: scenes are generic travel MOOD, NOT a specific identifiable real
  landmark passed off as a real photo (project rule "never AI-fake a real place"). Specific
  destinations → REAL licensed photo; generated scenes → decorative backdrops only.
• assets/decor/ drop-folder + README (naming <theme>-NN.jpg) for generated scenes.

🔧 OPEN (owner):
• STYLE PICKS still pending — the photo-vs-decor comparison Artifact:
  https://claude.ai/code/artifact/35dcd0d2-c150-4d9c-aff3-d72ab0f783d5  (decor there = the plain
  gradient; the richer generated-scene decor comes from the scene-prompt engine once images exist).
• GENERATE DECOR IMAGES — two paths (owner's call): (A) MANUAL prompt-pack (ready now): run the
  composed prompts in ChatGPT/image tool, save to assets/decor/<theme>-NN.jpg. (B) AUTO image-API:
  wire a provider (e.g. OpenAI gpt-image-1) into the card flow to auto-generate per post — needs an
  image API key + per-image cost. NOTE: I cannot generate images inside this tool.
• ENHANCE REAL PHOTOS: upgrade the seed destination photos (Kerala/Kashmir seeds are dull) to
  higher-quality licensed shots like the owner's Kerala aerial poster.

NOT YET WIRED (blocked on picks + images existing): using an assets/decor/<theme>-NN.jpg generated
scene as a real-photo-quality decorative card background (falls back to the gradient decor). Add a
pickDecorPhoto(theme) → photoPath path in email-intake once decor images + per-slug style choices land.

BETTER LOGO AVAILABLE: Skyline's real logo (buildings+wave+plane, "Your Journey, Our Passion") is on
the owner's posters — cleaner than the current white-chip assets/Skyline_Logo.jpg. Extract a
transparent PNG when possible.

=====================================================================
2026-08-04 (cont.) — A/B FLOW LIVE-TESTED END TO END + OpenAI ON
=====================================================================
Git HEAD on `main`: 3e19222. OPENAI_API_KEY is set on Vercel + .env (owner). Org verified + project
model-access enabled for gpt-image-1.

✅ AI SCENES WORKING + LIVE-TESTED. Ran the REAL email→A/B pipeline (real Airtable + WhatsApp + Blob +
OpenAI) with a Himachal vendor offer → generated the AI scene, built A (real photo) + B (AI scene)
cards, passed SMM, and SENT BOTH to the owner's WhatsApp (row recv8kepT51rB9dPh, code 1319). The row
is a real pending_approval, so the owner's A/B/both reply flows through the DEPLOYED webhook → publishes.
• COST (metered, exact): low quality portrait 1024x1536 = ~$0.0199 (~₹1.8)/image; medium ~$0.067 (~₹5.9);
  high ~$0.25. **Owner picked LOW** → set as the code default (image-gen.js). One image per vendor email,
  capped IMAGE_GEN_MAX_PER_RUN=8/run.

✅ TWO REAL FIXES this session (both deployed):
1. run.js email job did NOT wire sendImage → the A/B card IMAGES never reached WhatsApp (text-only).
   Fixed (run.js passes sendImage). This was a latent gap in the whole email-card flow, not just A/B.
2. email-intake caption brief let the writer invent specifics (e.g. "colonial streets, monastery walks")
   not in facts → the SMM safety-net (correctly) rejected/held it. Tightened the brief to name ONLY the
   route destinations + mood + invitation, no invented sights/activities/hotels/meals. Now passes SMM.

⚠️ DEPLOYED cron-email LIMITATION (follow-up): the reader only picks up emails with image ATTACHMENTS.
The current B2B vendor senders ((address kept out of this public file), (address kept out of this public file),
(address kept out of this public file), noreply@thesamsaraholidays.in) embed the poster as an INLINE HTML
image, so /api/cron-email returns considered:0 (nothing to process). THAT is why the live demo was run
locally (real services) instead of via the deployed trigger. FOLLOW-UP: extend gmail-reader to also
accept the first substantial INLINE image (skip logos/tracking pixels) so the deployed cron works with
these vendors. Until then, the deployed path needs a vendor email that ATTACHES its poster.
LOCAL-DEMO NOTE: BLOB_READ_WRITE_TOKEN isn't in local .env; pull it with `vercel env pull .env.vercel`
(Sensitive vars come back masked as "[SENSITIVE]" — keep local .env authoritative, take only the
unmasked Blob token). Delete .env.vercel after. To reprocess a read vendor email for a deployed test:
mark it UNSEEN via imapflow messageFlagsRemove(uid,["\\Seen"]) — but it still needs an attachment.

=====================================================================
2026-08-04 (cont.) — FIRST AI-SCENE POST PUBLISHED + JPEG/vendor/vision fixes
=====================================================================
Git HEAD on `main`: 2bf6d94.

✅ FIRST AI-SCENE CARD PUBLISHED LIVE (Himachal Hills, B/AI-scene variant) to:
  • Facebook: https://www.facebook.com/437743929683019/posts/1553092379851446
  • Instagram: media id 18120841069876903 (@skylinetravelplanner)
  Flow: approved variant B (applyDecision) → deployed /api/cron-publish → posted IG+FB. Also
  retired a stale failing row (recdLQjwqQi9hFpAg).

✅ FIXES (all deployed, all reviewed by Bug Hunter + App Security):
1. IG PUBLISH FAILED "Instagram accepts JPEG only" — satori renders the card as PNG. email-intake
   now re-encodes every card (A + B) to JPEG (jimp) before hosting; jimp moved to dependencies.
2. INLINE VENDOR POSTERS: the B2B senders embed the poster INLINE (cid) with a header logo + tracking
   pixels. gmail-reader now picks the LARGEST hostable image (the poster), not the first (logo), and
   keeps attachment size; consistent in fetchNewImagePosts + fetchAttachmentBytes. So NEW vendor
   emails (which arrive unread) auto-process on the deployed cron. (Reprocessing a READ email via IMAP
   is unreliable — Gmail keeps re-applying \Seen — but that only affects manual re-tests, not live ops.)
3. VISION EMPTY ON BIG POSTERS: a 2–3MB poster made describeImage/describeOffer/extractPrices return
   EMPTY. engine/generate.js imageBlockSource is now async + downscales bytes to <=1568px JPEG before
   vision (proven: raw Himachal poster → nothing; downscaled → "Himachal & Ladakh — Manali, Shimla,
   Kasol, Leh…"). SECURITY: a pixel-bomb guard reads dims from the HEADER (imageDims) and refuses to
   jimp-decode a huge/unknown canvas (>25MP or non-PNG/JPEG/GIF) — sends raw so a decompression bomb
   can't OOM the fn. Also handles a raw Buffer input + sniffs MIME from magic bytes. All 5 callers +
   review-agents.js reviewCreative now `await imageBlockSource`.

STATUS: the full email→A/B→publish loop is proven live. A NEW vendor email with an inline poster will,
on the 7 PM IST cron, auto-produce A/B cards → WhatsApp → your pick → IG+FB. IMAGE_QUALITY=low default
(~₹1.8/img). All secrets set on Vercel (OPENAI included).

FOLLOW-UP (minor, noted by reviewers, not blocking): a big poster is jimp-decoded once PER vision
function on the same run (describeOffer + extractPrices in Promise.all, etc.) — bounded + guarded, but
could be downscaled ONCE upstream and shared. And pickBestImage picks by bytes, so a large decorative
banner could beat a smaller offer poster (heuristic).

=====================================================================
2026-08-04 (cont.) — 3rd INTAKE: CALENDAR AUTO-IDEAS → PUBLISHABLE CARDS
=====================================================================
Git HEAD on `main`: 9606254. The THREE intake channels are now all live:
  1. WhatsApp (owner sends a photo/note → draft).
  2. Vendor email (Gmail → Skyline reseller A/B card).
  3. Calendar auto-ideas → **publishable** A/B card (NEW — this entry).

✅ automation/calendar-cards.js (runCalendarCards) + run.js job "calendar-cards" + wired into
api/cron-prep.js (runs once/day after email). One Skyline package/day (stateless rotation
packageForDay = featurablePackages[floor(now/86400000) % N]) → A (real photo) + B (AI scene/gradient)
card, hosted JPEG → pending row (source "calendar-card", options{A,B}) → grounded caption (useSmm)
→ WhatsApp A/B → owner picks → cron-publish posts IG+FB. Skyline's OWN package + OWN price (no markup).
LIVE-PROVEN: ran the job → featured Royal Rajasthan → A/B sent to owner WhatsApp (row rec4RHOZfMSE0DoIq,
code 6877). tests/check_calendar_cards.js (5 checks).

Reviewed by Bug Hunter + QA; fixes applied:
- QA[HIGH]: only feature packages with a REAL matching photo (photoSlug != "generic"). The other ~12
  packages (Maldives/Bali/Thailand/Gujarat/…) fell back to the "generic" seed = a HIMALAYAS-FROM-SPACE
  photo under the wrong headline, credited "Photo: Wikimedia CC" — a real photo of the WRONG place that
  NO agent catches (card A isn't vision-reviewed). Now rotates the 10 photo-backed packages only.
  (To add more: drop real CC photos into assets/destinations/<slug>-NN.jpg and add the slug to
  packages.js SLUG_MAP; they auto-join the rotation.)
- BugHunter[MED]: create the row FIRST (before the paid image-gen) so a cron retry/re-trigger dedups on
  it (smid calendar-<slug>-<YYYY-MM-DD>); guard generateOne against throwing (sweep blobs + hold, not strand).

KNOWN/NOTED (not blocking, shared with email-intake): no orphan-sweep job exists, so a card the owner
never decides leaks its 2 Blob JPEGs (rejecting/approving sweeps them); undecided cards accumulate in
pending_approval (bare "approve" then needs a code); QA agent (useQa) not wired (SMM is the gate, and it
runs blind to the image — image honesty rests on the owner's A/B approval + the photo-backed-only gate).
facts.js DESTINATIONS_WITH_IMAGES list is stale (lists photos not on disk) — reconcile someday.

=====================================================================
2026-08-04 (cont.) — TWO-CANDIDATE A/B CARDS (photo + AI scene, owner picks)
=====================================================================
Git HEAD on `main`: b3ff33a. Reviewed by Bug Hunter + App Security + QA (all fixes applied).

WHAT SHIPPED (owner path B): each vendor-email offer now produces TWO IG/FB cards from the same
branded template and WhatsApps BOTH to the owner:
  • A = real destination photo (assets/destinations seed).
  • B = a DECORATIVE scene GENERATED per post by OpenAI gpt-image-1 (automation/image-gen.js) from
    the Skyline scene prompt (scene-prompts.promptForSlug), composited under the Skyline overlay.
    No key / failure / over the per-run cap ⇒ B falls back to the code-drawn gradient decor.
Owner replies "A" / "B" / "both" (bare, or with the 4-digit code): A/B sets which card publishes;
"both" approves A + CLONES an approved B row (dedup-guarded). Plain "approve" = A. All offline-tested
(tests/check_ab_selection.js, 19 checks). Deployed; render self-test still satori(png) on Vercel.

KEY FILES: automation/image-gen.js (gpt-image-1; timeout; size/magic validation; key redaction),
engine/card.js (opts.photoBytes background + MIME sniff; opts.badges; DEFAULT_BADGES), email-intake.js
(A+B build, imageSource.options carrier, per-run cost cap, held-path blob sweep), whatsapp.js
(parseDecision A/B/both), approve-runner.js (variant apply + clone + blob sweeps), whatsapp-webhook.js
(tightened code resolver). Data model: both card URLs ride in imageSource.options {A,B} — NO Airtable
schema change. publish reads imageUrl directly, so options are ignored at publish.

⏳ OWNER SETUP TO ACTIVATE AI SCENES (until then B = gradient, everything else works):
  • Add OPENAI_API_KEY (SENSITIVE) to .env + Vercel (env.example documents IMAGE_MODEL/SIZE/QUALITY/
    TIMEOUT + IMAGE_GEN_MAX_PER_RUN cap default 8). Cost: gpt-image-1 ~a few cents/image, one per
    vendor email (capped/run). Then re-encrypt .env.
  • MAYBE bump cron-prep/cron-email maxDuration if image-gen (default 45s timeout) + a busy run
    exceeds 60s. Left at 60 (unsure of Vercel plan cap — raising to 300 risks a deploy error). Vendor
    emails are rare (0-1/day) so one gen fits 60s; extras fall back to gradient on the time budget.

⚠️ QA DECISION TO CONFIRM WITH OWNER: the card badges USED to say Hotels/Transport/Sightseeing/Meals
(owner's earlier design). QA flagged Meals/Transport as UNVERIFIABLE on a resold package (and Transport
brushes the referralOnly rule). Changed the default to GROUNDED Skyline services:
Hotels · Sightseeing · Custom Trips · 24/7 Support (all on Skyline's own posters). Badges are now
configurable (card.js opts.badges) — if the owner confirms meals/transport are always included, pass
them back. Also fixed: Meghalaya scene was a Kerala houseboat (now hills); "photo: AI scene" credit
(now "AI-generated scene · illustrative" for B, "Photo: <src>" for A).

=====================================================================
2026-08-05 — DOMAIN LIVE: skylinetravelplanner.com (Cloudflare + GitHub Pages)
=====================================================================
The Skyline WEBSITE is now on its OWN domain: https://skylinetravelplanner.com (valid HTTPS).
- DNS moved to CLOUDFLARE (registrar stays Squarespace; NS jakub/vivienne.ns.cloudflare.com).
- Website served by GITHUB PAGES from PiyushM-KK/Travel (apex A → 185.199.108–111.153 + www CNAME →
  piyushm-kk.github.io, DNS-only; CNAME file in repo; Enforce HTTPS ON; Let's Encrypt cert).
- EMAIL PRESERVED: Google Workspace MX + SPF + DKIM + the q4fu6efzycup verification CNAME were carried
  over untouched — Info@skylinetravelplanner.com + the vendor-email intake (GMAIL_*) are unaffected.
- facts.js `website` + the site's canonical/og meta tags now point to https://skylinetravelplanner.com.
- Gotcha: Windows curl reports a false SEC_E_WRONG_PRINCIPAL on the cert (schannel quirk); openssl
  confirms a valid CN=skylinetravelplanner.com Let's Encrypt cert. Browsers are fine.
- A scoped Cloudflare DNS-edit token was used once (via .env) then revoked by the owner.
