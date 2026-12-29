# Skyline Travel Planner — Project Memory / Status Log

_Running record of state, decisions, and pending work. See `HANDOVER.md` for full technical detail._

## Snapshot (as of 2026-07-08)
- **Live & launch-ready:** https://piyushm-kk.github.io/Travel/
- **Repo:** `PiyushM-KK/Travel` (public) · **Host:** GitHub Pages (`main`, root, `.nojekyll`) · entry `index.html`
- **Owner:** Piyush Mehta ((address kept out of this public file)) · **Business WhatsApp:** +91 88660 50291

## Everything done this project
1. **Fixed broken navigation** — Home nav/footer pointed to non-existent `Domestic.dc.html` / `International.dc.html`.
   - Renamed `Domestic Tours.dc.html` → `Domestic.dc.html` (removed the space).
   - **Created `International.dc.html`** (Thailand, Bali, Maldives using real images).
   - Footer "Services" links now point to the real Flights/Trains/Buses/Hotels pages.
2. **Responsive header + mobile hamburger menu** on the homepage (the DC runtime can't parse `@media` inside inline styles, so real CSS classes were used).
3. **Copyright year** made dynamic (was hardcoded 2024).
4. **Header logo** shrunk from 160px → 48px across pages.
5. **Real WhatsApp links** — all "Chat"/WhatsApp buttons now open `wa.me/918866050291` with prefilled text (were pointing at a simulated in-browser page that only worked in the design preview).
6. **Lead form now delivers** — `Customize.dc.html` posts to **Formspree** (email) + keeps a WhatsApp prefilled button; added basic validation (name + phone/email required). Formspree endpoint is in the file.
7. **SEO + social** — favicon on every page; `<title>` + meta description + Open Graph + Twitter tags in the real `<head>` of index, Domestic, International, Customize, Flights, Trains, Buses, Hotels, Package, Privacy (so link previews work + crawlers see them despite client rendering).
8. **Domestic package photos fixed** — broken `t-*.png` references repointed to real `dest-*`/`uttarakhand-*` images (stand-ins used for Gujarat, the 3 Sikkim/Darjeeling packages, South Temple Trail — replace with real photos later).
9. **Performance** — added `preconnect`/`dns-prefetch` to unpkg on all pages.
10. **AI chat is LIVE** — floating "Ask Skyline AI" widget wired to a **Cloudflare Worker** (`server/anthropic-chat-worker.js`) running **Claude `claude-haiku-4-5`**; key held as a Cloudflare secret; WhatsApp fallback if unreachable. Worker URL: `https://hello-world.skyline-dev.workers.dev`.
    - Budget is **optional** (assistant never pushes for money).
    - A **price-disclaimer note** is auto-appended whenever a reply quotes ₹/Rs/INR ("Prices are indicative starting-from estimates and can change with season, hotel availability and current rates").
11. **Deployed** to GitHub Pages (renamed Home→index, added `.nojekyll`, committed, pushed, enabled Pages).
12. **Clickable destination cards + detail pages** — homepage destination cards (domestic, Uttarakhand, international) are now `<a>` links to **`Destination.dc.html?dest=<slug>`** with a hover-zoom + card-lift. New `Destination.dc.html` renders a rich per-destination page (hero, top places, best time, ideal duration, indicative "from ₹X", highlights, hotel tiers, price-disclaimer note, big Customize/WhatsApp CTA, related links) for all 12 destinations. Based on web research (see chat/sources).

## Key decisions
- Host = GitHub Pages (free, public repo). Domain not bought yet.
- AI backend = Cloudflare Worker + Anthropic Claude (chosen over OpenAI). Model = Haiku 4.5 for cost; can switch to Sonnet 5 for quality (one line + redeploy).
- Site stays client-rendered via `support.js`/unpkg (no build step); pre-compilation deferred (needs the `dc-runtime` build tool that isn't in the repo).

## How to ship changes (quick)
- **Site:** edit files → `git add -A && git commit -m "..." && git push` → Pages rebuilds ~1 min → hard-refresh (Ctrl+Shift+R). Pages caches 10 min.
  - **Push auth (since 2026-07-08):** `.env` token is gone. Git uses the **gh CLI at `~/.local/bin/gh`** (global `credential.https://github.com.helper`), logged in as `PiyushM-KK`, token in the **macOS keychain**. If the helper breaks, re-download gh to `~/.local/bin` and run `gh auth setup-git` — do NOT install gh into a session scratchpad (a prior session did; the folder was auto-deleted and broke pushes).
- **AI (model/prompt):** edit `server/anthropic-chat-worker.js` → Cloudflare dashboard → Worker → Edit code → paste → Deploy (manual, not git).

13. **Destination explorer upgrade (2026-07-06)** — on `index.html`: filter chips (All / Mountains / Beaches / Heritage / Wildlife / North-East, translated en/hi/gu), "from ₹X" prices on every card, new **Sikkim** card, and the cycling-photo card **generalized** — any destination with `imgs[]` + `spots[]` in the `destinations` data crossfades with a place-label chip (Uttarakhand ×4 photos, Sikkim ×2; timer class `sky-cyc`). Ported to `Home.dc.html` in its static-card style (`data-tags` + `.fchip` chips + a plain filter script; **fixed its dead links** — cards pointed at `Domestic Tours.dc.html`, intl cards at a `Package.dc.html?pkg=` slug the Package page doesn't handle; all now go to `Destination.dc.html?dest=<slug>`). `Destination.dc.html`: hero now shows a "From ₹X per person*" chip, North-East + Sikkim entries got `fromPrice`, related links prefer same region.

14. **2026-07-07/08 session** — animated **language dropdown** (English/हिन्दी/ગુજરાતી, hover/focus-driven, `.sky-lang*` classes) on index, Home, Customize, Privacy; hi/gu translation fixes (gu "unexplored" mistranslation, gu hero-subheading parity, gu CTA phrasing, Customize hi disclaimer grammar; localized Explore chips). **Owner asked to remove payment mentions from marketing surfaces**: "No Payments" card gone from Why Choose Us, "no payments" footer line gone from both homepages, **prices removed from homepage destination cards** (duration only; Destination detail pages still show "From ₹X per person"). Mobile: plane hero animation restored on `Home.dc.html` (small crossing planes + Ken Burns; multi-layer slideshow stays desktop-only — it caused flicker), international cards full-width under 768px. All pushed live.

## Pending / next
- **"Live" cycling photos for more cards:** mechanism is DONE (per-destination `imgs[]` + `spots[]` in `index.html`) — just add the extra photos the user is bringing (~2-4 per destination) to `images/` and list them in the destination's `imgs[]`/`spots[]`.
- Update remaining images / background of the website (see `HANDOVER.md` §5).
- Buy custom domain `skylinetravelplanner.com` (Hostinger) + DNS to GitHub Pages.
- Housekeeping: revoke old GitHub tokens; delete unused `OPENAI_API_KEY` Cloudflare secret + `server/openai-chat-worker.js`; add real Domestic package photos; optional `sitemap.xml`/`robots.txt`.

## Secrets (locations only — never in the repo)
- GitHub push token → macOS keychain via gh CLI (`~/.local/bin/gh`, account `PiyushM-KK`). The old `.env` file is deleted.
- Anthropic API key → Cloudflare Worker secret `ANTHROPIC_API_KEY`.

---

## 2026-07-10 — GitHub sync + duplicate-page reconciliation

**Synced:** pulled 26 commits from GitHub (work done via Copilot/another agent) — fast-forward, nothing lost. Added: `Cabs.dc.html` (new cab section), `live.html` (auto-reload dev preview), animated heroes on Flights/Trains/Buses/Hotels, 5-mode flight search + passenger picker, live train search + `server/train-api.js|.py`, Customize localization + custom date picker + WhatsApp/email notify, AI widget minimise, North-East India destinations, ~40 new images, `screenshots/`, and `uploads/` is now tracked.

**⚠️ Duplicate pages reconciled — READ THIS BEFORE EDITING:**
The repo had drifted into two homepages and two domestic pages, with the *newest* fixes landing in the duplicates while GitHub Pages served the other. Resolved as follows:

| File | Status |
|---|---|
| `index.html` | ✅ **SOURCE OF TRUTH — the live homepage.** Edit this. |
| `Home.dc.html` | 🔁 **Redirect stub → `index.html`.** Do NOT edit/add content. |
| `Domestic.dc.html` | ✅ **SOURCE OF TRUTH for domestic tours.** Edit this. Now holds all **19 packages** (incl. North-East: Kausani, Meghalaya, Assam, Arunachal, Nagaland, Manipur, Mizoram) merged in from the duplicate, plus SEO/OG/favicon and the site gradient background. |
| `Domestic Tours.dc.html` | 🔁 **Redirect stub → `Domestic.dc.html`.** Do NOT edit/add content. |

Stubs use `<meta http-equiv="refresh">` + `location.replace()` + `rel=canonical` + `noindex`, so old links/bookmarks still work without duplicate-content SEO penalties. All internal links across the site were repointed (`Home.dc.html`→`index.html`, `Domestic Tours.dc.html`→`Domestic.dc.html`) and link integrity was verified — 0 broken relative links.

**Note:** a remote branch `copilot/travel-repo-link` exists on GitHub and has NOT been reviewed or merged.

---

## Social Media Automation added (2026-08-01) — see `social-automation/`

A new **`social-automation/`** folder was ADDED to this project (nothing else in the
Skyline project was changed). It is Skyline's own Instagram + Facebook content
automation, grounded in Skyline's real packages and fact-checked. Read
`social-automation/HANDOVER.md` and `social-automation/README.md` first.

- **LIVE:** first real posts (Royal Rajasthan) published on **@skylinetravelplanner**
  and the Skyline **Facebook Page**. Meta app **1711772623363887** under the Skyline
  business portfolio. Page ID **437743929683019**, IG user ID **17841404608201511**
  (≠ business portfolio ID 710114242690946).
- **`social-automation/engine/`** is a **vendored copy** of the firm's reusable social
  engine (upstream: FullFirm `SociaMedia_Auto/engine`). Skyline's own logic is only in
  `facts.js` / `calendar.js` / `profile.js`. Tests: `node social-automation/tests/check_skyline_social.js`.
- **Live publishing plumbing currently runs on the FIRM's Vercel site + env vars**
  (OAuth callback + publish endpoints + Skyline's tokens). Migration to Skyline's own
  infra is planned — until then don't delete the firm-side endpoints.
- **Pending:** Meta App Review submission (both required calls already made); the
  automation framework (queue/approval/scheduler/reporting) to be vendored here later.
- This folder was committed on branch **`add-social-automation`** (not yet merged/pushed).
- Kept separate from the FullFirm repo on purpose — the two projects are not merged.

## 2026-09-26 — Diwali in Bali offer page (`diwali-bali.html`) + site promo card

- **The offer:** "Diwali in Bali", 7N/8D, departs Tue 3 Nov 2026, Singapore Airlines ex-Ahmedabad, from ₹1,15,000
  per person. 4N Kuta (Fairfield by Marriott / Nagraa / Legian or similar), 1N Ubud (Mara River Safari Lodge or
  similar - NOT a Marriott property), 2N Jimbaran (Royal Tulip or similar, 1-BR private pool villa). Diwali 2026 is
  Sun 8 Nov = day 6. Inclusions are exactly the six on the page - never invent more.
- **The page** is standalone HTML (not a `.dc.html` component, no `support.js`): dark editorial, marigold `#FFA630`
  (no green/lime anywhere), toran, rangoli, diya cursor (off on touch), `LiveScene` canvas backgrounds, a pinned
  6-chapter story, Stays grid, "Bali in motion" videos, Diwali-nights gallery, FAQ. The enquiry form posts to
  Formspree **`xrewyvoz`** (the same endpoint as `Customize.dc.html`), with a WhatsApp +91 88660 50291 fallback.
- **`diwali-promo.js`** is the floating card on `index.html` and `International.dc.html`. It shows no price and
  hides itself from **2026-11-03 00:00 IST** (departure; it was 9 Nov until 2026-09-27, which advertised a trip that had left). Remove the two `<script src="diwali-promo.js">` tags after Diwali if you
  want the code clean.
- **Media lives in `images/diwali-bali/`**, self-hosted since 2026-09-26 (no Higgsfield/CloudFront URL is left on
  the page). The AI images (Higgsfield) are 2560px JPEGs; the three AI videos were HEVC 10-bit as delivered, which
  most browsers cannot play, and are re-encoded to H.264 8-bit (`-pix_fmt yuv420p`, 1.7-2.6 MB each). Every AI
  image and video is labelled "Illustrative", and the fine print says so. The old Mac `fetch-images.sh` was
  deleted: the files are in git now, and re-running it would have brought back the unplayable HEVC videos.
- **Owner's photos (2026-09-26):** `uluwatu-cliff.jpg` (story chapter 4) and `uluwatu-gate.jpg` (the Uluwatu tile)
  are Canva AI enhancements of two photographs by Bali Star Island; the fine print credits them. `villa.jpg` (the Jimbaran
  tile) is Canva AI; its baked-in made-up name "Serene Sunset Villa" was cropped off because the stay is "Royal
  Tulip or similar".
- **Chat assistant** (`server/anthropic-chat-worker.js`, version `anthropic-5`): knows the offer until departure,
  then says it has left, then from 2026-11-09 says nothing about it - the dates retire it, nothing to remove. Git
  does NOT deploy it: paste the file into Cloudflare -> Workers -> `hello-world` -> Edit code -> Deploy, then GET
  the worker URL and expect `"version":"anthropic-5"`.
- **Phones (same day, `9386008`):** 11 pages were wider than a 390px phone (the header never folded), so pages
  scrolled sideways and fixed buttons sat off-screen. The page runtime ignores inline `@media`, so the fix is
  classes (`skh-*`, `skc-*`) plus an `@media` block in each page's first `<style>`. Trap: `class` on an
  `<image-slot>` becomes a literal `classname` attribute - style it by its id.
- **Sharp Diwali photos:** the canvas was capped at 1.8 MP / 1.5x density and stretched by the browser, a
  red/cyan 'lens fringe' doubled every edge, and the water ripple sliced the jet-ski scene. Now 4.2 MP at up to
  2x, each photo shrunk ONCE at high quality (per-frame high-quality resampling cost 60 -> 22 fps on the owner's
  Intel UHD 630), no fringe, no ripple on the surf scene, grain halved, tiles at 30 fps, and a safety valve that
  lowers resolution on a slow computer. The dotted spray in `surf.jpg` is in the AI image itself - only a new
  image would remove it.
- **Second round (same day):** the hero is the owner's Canva AI "Diwali Celebration" banner, photo half only
  (`hero-diwali.jpg`, `hero-diwali-m.jpg` for tall screens; the banner's baked-in words, button and gold corners are
  cropped away), headline about 27% smaller. The plane (`flight.jpg`, `flight-m.jpg`) wears Singapore Airlines colours
  at the owner's request: an AI edit of the plane only, the sky is the original. It is a twin-jet, not the A380 the
  owner asked for - the free AI editor keeps the two-engine shape - and the fine print says the aircraft type may
  differ. Chapter 3 is a real photo, "Parasailing in Tanjung Benoa" by Christophe95 (CC BY-SA 4.0, credited in the
  fine print; the free AI image services gave nothing realistic). Chapter 4 uses the biggest clifftop copy (3776px,
  sharpened; `uluwatu-cliff-m.jpg` is its phone crop). Chapter 6 is `villa.jpg` with fireworks. Tiles: Jimbaran =
  `jimbaran-villa.jpg`, new Day 4 `beach-day.jpg` and Day 7 `villa-day.jpg` (Canva AI, captions cropped, labelled
  Illustrative). `surf.jpg` is no longer used. The phone/desktop crops (hero, and every chapter with an `-m` file)
  are re-picked when a phone is turned (`reframe`); they used to be fixed at page load.
- **Pictures went soft after ~20 s on slower PCs (fixed in the second round):** the water ripple and lens drops drew
  the canvas onto itself, strip by strip - about 100 full-canvas copies a frame - so the safety valve kept cutting the
  resolution. They now read one copy per frame (`LiveScene.grab`); the valve never goes below the size the page drew
  before the sharpness work (1.5x density, 1.8 MP; tiles 0.6 MP), and tiles judge the page's frame rate rather than
  their own every-other-frame one. Owner's Intel UHD 630 at 1920x1080: 31-47 fps at 70% resolution before, 60 fps at full resolution after (a 2x screen: 14-22 fps before, 51-60 fps after).
- **Third round (2026-09-27): Hindi + Gujarati, Festive offers.** `diwali-bali.html` and the new `offers.html` run on the
  site's EN / हिं / ગુ switcher and `skyline_lang` key (LANG-FIX-SPEC.md section 7); `?lang=hi|gu` opens a page in that
  language. English is unchanged except for the switcher and a "Festive offers" footer link. The translations came from
  two translators + an editor + a back-translation fact check per section, with one glossary ("Illustrative" =
  "AI से बना चित्र" / "AI ચિત્ર · અસલ ફોટો નથી"; hotel and airline names stay in English). A fluent Hindi and Gujarati
  reader should still read both pages once. Enquiries carry a `language` field; every value sent to the inbox stays
  English. `diwali-promo.js` follows `skyline_lang` too. `offers.html`: add a festival by adding an entry (with its
  `_hi`/`_gu` fields) to `FESTIVALS`; no prices on that page (each offer's own page carries its price). Both pages end
  with "Built & maintained by BuildWise Digital" (same wording and link as the homepage). HI/GU "Illustrative" labels
  say "AI-made" only ("AI से बना चित्र" / "AI ચિત્ર"), never "not a real photo": two of those images are AI-enhanced
  real photographs (Bali Star Island). Film labels now show at every width.
- **4th video, not made yet ("garland welcome on Diwali evening").** Higgsfield flagged the first attempt `ip_detected`.
  Reworded prompt for Higgsfield image-to-video, start frame `images/diwali-bali/garland-night.jpg`: "Gentle cinematic
  motion at dusk. Outside a carved stone temple gateway hung with marigold garlands, a hostess in a white lace blouse
  places a fresh marigold garland around a smiling traveller's neck while his partner smiles beside him. Small clay oil
  lamps flicker along the steps and around a flower-petal floor pattern; warm lantern light; palm leaves move slightly
  in the breeze; slow push-in. Realistic, natural movement, no text." If it is flagged again, run the same prompt as
  text-to-video without the start image (the faces in the still may be what trips the filter). Then re-encode to H.264
  8-bit (`-pix_fmt yuv420p -profile:v high`) and add a fourth film to "Bali in motion", labelled Illustrative · AI video.
