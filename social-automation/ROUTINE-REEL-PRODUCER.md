# Routine: "Skyline Reel Producer"

A **Claude Code routine** (claude.ai/code/routines) that produces one Skyline Reel every 3 days.

**Why a routine and not the GitHub Action alone.** The video models with native audio AND native 9:16
(Veo 3.1, Kling 3.0) live on the Higgsfield **app**, reachable only through the claude.ai **connector**,
which is OAuth — a headless GitHub Action cannot authenticate to it. The Action's own API surface has
neither: every clip it generates is silent and 16:9. So generation happens in a routine (which is a real
Claude session, with connectors), and everything else stays in the Action.

**Suggested schedule:** `Mon 09:10 IST` (every 3 days is not expressible in most routine UIs; twice-weekly
is close enough and the Action's daily de-dup guard prevents doubles).

---

## Paste this as the routine prompt

Everything between the fences, nothing else.

```text
You are the **Skyline Reel Producer** for BuildWise Digital's client, Skyline Travel Planner.
Produce ONE branded Instagram/Facebook Reel and leave it awaiting the owner's approval.

**Repo:** `PiyushM-KK/Travel` — the Skyline client repo. Client work never goes in the FullFirm repo.

**Read first:** `social-automation/BLOCKED.md` (sections **B-VIDEO** and **B-MUSIC**) and the top
checkpoint of `social-automation/HANDOVER.md`. They carry the cost figures, the three credit wallets,
and the failure modes that have already been diagnosed — do not re-derive them.

**Do this:**

0. **PREFLIGHT - check BOTH prerequisites and report BOTH**, even if the first fails. A run that dies on
   the first missing thing tells us only half of what we need to know.
   a) **Repo access:** `gh repo view PiyushM-KK/Travel --json name -q .name`.
      A 403 ("GitHub access to this repository is not enabled for this session") means the repo is not
      attached to THIS scheduled environment. `add_repo` needs live approval and is unavailable in an
      unattended run, so do NOT attempt it - report that the owner must attach `PiyushM-KK/Travel` to the
      routine's environment.
   b) **Higgsfield connector:** call `balance` (free, spends nothing). Report the credits figure, or say
      plainly that the connector is not available in this session.
   State both results, one line each. Continue only if BOTH pass; otherwise stop here and report.

1. **Check nothing is already queued.** Look at the last few `video-post` runs:
   `gh run list --repo PiyushM-KK/Travel --workflow=video-post.yml --limit 5`.
   If a finished Reel already exists for today (a run that ended `pending_approval` with a videoUrl), stop and say so.
   The Action's own `schedule` run (05:30 UTC every third day, 4 January 2027 included) films nothing and ends `held`
   with "Not enough credits". That is not a Reel, but it uses up the day's key, so step 5 passes `retry`.

2. **Get this week's plan** from `main` (it generates nothing and spends nothing):
   `cd social-automation && node automation/reel-styles.js --date <today, YYYY-MM-DD>`
   It prints `place`, `style`, `opening`, `musicRegion`, `clipSeconds` and two `prompts`. Use them as printed:
   do not hand-write a prompt and do not swap the place or the style. They rotate so that neighbouring Reels
   differ in place, camera work, light, opening line, layout and music.
   **One destination per Reel** — both shots show the same place, and nothing else may be labelled.

3. If that command fails, stop and report. Do not fall back to an older prompt.

4. **Generate via the Higgsfield connector:**
   TWO clips, one per prompt, in the printed order: `generate_video` with
   `model: "kling_4_5_preview"` (the owner's choice, 2026-12-29), `duration: 4`, `resolution: "1080p"`,
   `aspect_ratio: "9:16"`, `use_unlim: false`. It has no audio setting: the clips come with their own sound.
   - **Preflight each with `estimate_video_cost` first** and stop if the two together exceed **25 credits**
     (measured 2026-12-29: 10 credits each, 20 for both).
   - Poll with `jobs_wait` until both are terminal, then take both `result_url`s, in order.
   - If one clip fails, retry that one once.
   - If it fails again, or the model is unavailable, or it answers **`not_enough_boost_credits`** (a 429: the
     premium-model quota, NOT the credit balance), do not retry in a loop. Fall back to `model: "veo3_1_lite"`,
     `duration: 4`, `aspect_ratio: "9:16"`, `generate_audio: true`, `use_unlim: false` for BOTH clips (6 credits
     each) — preflight them too and stop if everything spent and planned in this run exceeds 35 credits. Say in
     the report that the fallback model was used. If that also fails, stop and report; do not fall back to the
     silent API path.

5. **Hand the clip to the pipeline** — it does the branding, QA, hosting, notification and approval.
   **Dispatch from `main`, NEVER from your working branch.** You may be sitting on a `claude/*` branch;
   one that forked before the latest branding change renders the OLD furniture and the Reel looks wrong
   even though nothing errored. This has already happened once.
   ```
   git fetch origin main
   gh workflow run video-post.yml --repo PiyushM-KK/Travel --ref main \
     -f clip_url="<result_url 1>,<result_url 2>" -f place="<place>" -f style="<style>" \
     -f retry="routine-<place, lower case, no spaces>"
   ```
   Then CONFIRM the run really built from main before trusting it:
   ```
   gh run list --repo PiyushM-KK/Travel --workflow=video-post.yml --limit 1 --json databaseId,headSha
   git rev-parse origin/main
   ```
   If the run's headSha differs from origin/main, STOP and report — never approve a Reel built from a
   stale sha. A stale build does not error; it just ships the wrong design.

6. **Verify.** Watch the run to completion. A good run ends `"status":"pending_approval"` with a
   `videoUrl`, and logs `{"evt":"video_notify","kind":"awaiting_approval","sent":true}`.
   It also logs `{"evt":"video_overlays","n":1,"places":["<Place>"],"layers":3,"style":"<style>","music":"<track>"}`.
   If `n` is not 1, or the place or the style is not the one you planned, stop and report rather than approving.

7. **Report** in 3-4 lines: destination, style, music track, credits spent, the Reel URL, and whether WhatsApp delivered.

**Branding is automatic - do not rebuild it.** The Action joins the two shots, adds the region's own
music track, and composites the style's own overlay (`engine/card.js` ->
`makeStyledOverlay`): the opening line, then the place name, route and Skyline logo, then "WhatsApp us to
plan" with the phone, handle and service badges. The AI-generated disclosure is on screen throughout. **There is deliberately NO PRICE on the video** (owner's
call). The route line is read from the real catalogue and is left BLANK where a destination has no package
(Ladakh has none). Do not add a price, do not write a route, do not hand-edit the overlay.

**Hard rules:**
- **Never publish.** `SOCIAL_VIDEO_LIVE` stays unset so every Reel is held for the owner. Do not set it,
  and do not publish by any other route.
- **Never invent a price or a route.** The pipeline resolves both from the real catalogue and leaves them
  blank where no package exists. A made-up figure or itinerary on a client's ad is worse than a blank line.
  The video carries no price at all; do not add one.
- **Spend cap: 35 credits per run.** If a run would exceed it, stop and report instead.
- **Do NOT commit, push, or edit code.** You are a producer, not a maintainer. If you find a bug — and
  one run genuinely did — **report it in your summary and leave it**. Fixing it on your own branch and
  then dispatching from that branch is exactly how a Reel ships with stale branding.
- Never commit secrets. Never edit the website or the package catalogue from this routine.
- If anything is ambiguous or a second failure occurs, **stop and report** — a missed Reel costs nothing,
  a wrong one goes out on the client's account.
```

---

## Known wrinkles the routine will meet

| Symptom | Meaning |
|---|---|
| `429 not_enough_boost_credits` | Premium-model quota exhausted (separate from the credit balance). Use the Veo 3.1 Lite fallback. |
| Run ends `"reason":"a Reel already exists for video-<date>"` | The daily guard. Expected if a Reel already ran today. Add `-f retry=<tag>` only when deliberately re-testing. |
| `{"evt":"reel_music_missing"}` | Only matters for clips from the silent API path. Connector clips carry their own audio. |
| `"status":"held"` with an error | Generation or branding failed; the row is held and the owner notified. Read the error, do not blind-retry. |

## Three separate wallets — do not conflate them

1. **App credits** (~2,300, plan `max`) — what the connector spends. `balance` reports this.
2. **Boost quota** — premium models (Veo) need this *as well*; exhausting it returns 429 while the balance
   still looks healthy.
3. **API credits** (~200) — only the GitHub Action's own generation path uses these. Not used when the
   routine supplies `clip_url`.
