# Reel music

Every track a Reel may use is listed in `tracks.json` (what the code reads) and here (where it came from and why we
may use it). `automation/reel-styles.js` gives each Reel its own region's track, and this neutral one to a region that has none
yet. It never uses another region's music.

## `reel-bed.mp3` (id `hindi-travel`)

| Field | Value |
|---|---|
| Track | "Hindi Travel" |
| Creator | HappinessInMusic (Pixabay) |
| Source | https://pixabay.com/music/india-hindi-travel-538258/ |
| Licence | Pixabay Content License (free commercial use, no attribution required; no standalone resale or redistribution as music). Not marked "Content ID Registered" on its page (checked 2026-10-22); Pixabay labels it "AI generated". |
| Downloaded | 2026-10-22 by the owner's OK (fullfirm-3f), file happinessinmusic-hindi-travel-538258.mp3 (177.98 s, 256 kbps) |
| Excerpt | 1:24-1:54 (30 s, the strongest 30 s of the track) |
| Mastering | two-pass loudnorm to -14 LUFS / -1 dBTP (measured -14.2 LUFS, peak -3.1 dBFS), MP3 192 kbps 48 kHz; sha256 2117e3cdd9e9 |
| In a Reel | full level + 1 s fade-in + 1.5 s fade-out + limiter 0.89: a 10 s test mix measured -12.8 LUFS, peak -1.9 dBFS |

## Adding a track
1. Instrumental, 15 s or longer, with a licence that covers a client's commercial Instagram and Facebook posts, and the
   owner's choice. Pixabay (not "Content ID Registered") is one source. Not allowed: songs from Instagram's own music
   library, or Canva Pro music (BLOCKED.md, B-MUSIC).
2. Start it at its strongest point: a Reel is only 8 s long.
3. Master to -14 LUFS / -1 dBTP, MP3 192 kbps.
4. Add it to `tracks.json` with its `regions`, and add its source and licence here. `tests/check_reel_styles.js` fails if
   a file, its manifest entry or its credit is missing.

Wanted: one per region - Ladakh, Meghalaya, Rajasthan, Sikkim, Agra (Braj), Kumaon, Kerala, Himachal, Goa, Assam, Kashmir.
The brief, what to leave out and the sources are in `MUSIC`, reel-styles.js. Where `check` is true, have someone from
the region listen before the track goes on a Reel: music models know little Indian folk music, and locals will notice.
