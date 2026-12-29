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

## Tracks kept by address
A track in `tracks.json` may have a `url` and a `sha256` instead of a `file`. The build fetches it before anything is
paid for, checks it is the very file the owner approved, masters it, and HOLDS the Reel if any of that fails. It never
swaps in other music.

The addresses point at Skyline's own copy, in the storage the Reels use (`social/music/`). Higgsfield's API
documentation promises files for only 7 days (docs.higgsfield.ai, read 2026-12-29). To keep a new track: list it with
its Higgsfield address, run `video-post.yml` with `keep_tracks=true`, and put the printed address in the list.
`image-host.deleteHosted` refuses that folder, so no clean-up can remove a track.

`waiting.json` holds the 10 regional instrumentals still waiting: kept, NOT approved, and never read when a Reel picks
its music. Ladakh's moved to `tracks.json` on 2026-12-29, when the owner chose it.

## Adding a track
1. Instrumental, 20 s or longer, with a licence that covers a client's commercial Instagram and Facebook posts, and the
   owner's choice. Pixabay (not "Content ID Registered") is one source. Not allowed: songs from Instagram's own music
   library, or Canva Pro music (BLOCKED.md, B-MUSIC).
2. Start it at its strongest point: a Reel is only 15 s long.
3. Master to -14 LUFS / -1 dBTP, MP3 192 kbps.
4. Add it to `tracks.json` with its `regions`, and add its source and licence here. `tests/check_reel_styles.js` fails if
   a file, its manifest entry or its credit is missing.

Wanted: one per region - Ladakh, Meghalaya, Rajasthan, Sikkim, Agra (Braj), Kumaon, Kerala, Himachal, Goa, Assam, Kashmir.
The brief, what to leave out and the sources are in `MUSIC`, reel-styles.js. Where `check` is true, have someone from
the region listen before the track goes on a Reel: music models know little Indian folk music, and locals will notice.

## Made and waiting for a local listener (2026-12-29) - NOT for a public Reel yet
Original 30 s instrumentals, ElevenLabs Music v2.5 through the owner's Higgsfield account, 4.36 credits each. The owner
asked that a local person hears each one first. The owner chose Ladakh's for the 2027-01-04 Reel without that check, so no
Ladakhi listener has heard it yet. After a yes: move its entry from `waiting.json` to
`tracks.json`, with title, source and licence, and add its row here.

| Region | Higgsfield job | Level as made (LUFS) |
|---|---|---|
| ladakh (`ladakh-instrumental`, chosen by the owner 2026-12-29, in use) | 3e7875da-7fa0-430c-b46d-7c45c48d4f3c | -13.6 |
| meghalaya | 0e41b2e8-4933-4fb8-b12a-9645e453ea58 | -19.0 |
| rajasthan | 4ce26fcb-5875-4006-b3a0-ff57c5914cec | -13.9 |
| sikkim | f1d7a753-2f2e-4e4d-be00-d22ee39e2995 | -16.2 |
| agra | b02748b0-db0d-4048-8492-db0f87903a7c | -10.6 |
| kumaon | 43019e2f-7527-420f-a2aa-1c9ce7df105f | -16.0 |
| kerala | 4c4d4f74-2806-4160-8159-2814a6124e01 | -15.6 |
| himachal | 07f5dac1-6fc6-4f6b-b4b7-f615f5224fe9 | -14.7 |
| goa | 2b231c54-362c-4341-b6ca-fed075f811c6 | -14.0 |
| assam | af43c57c-30ec-4fca-9a74-6e9f3f562aad | -20.4 |
| kashmir | c922b753-a0f4-4b6c-9906-f9fcbff38f95 | -16.6 |

### Folk songs (2026-12-29) - sung, beside the 11 instrumentals above, which the owner keeps
The owner asked for folk songs per region, Kumaon first as a sample. Made the same way, 4.36 credits. Only the two
the owner approved are in `tracks.json`; no Kumaoni speaker has checked the words yet.

| Region | Form | Higgsfield job | Level as made (LUFS) |
|---|---|---|---|
| kumaon | `kumaon-jhoda`: new jhoda (call and answer, hurka drum), our own words. Approved by the owner 2026-12-29, Kumaon's second track | c21d17ba-03fc-459d-8f3f-1fd5096d43e8 | -12.9 |
| kumaon | `kumaon-flute`: slow, muruli flute, high (female-sounding) lead, almost no drum, same words. Chosen by the owner 2026-12-29 as Kumaon's main track | 51524358-a362-414a-b9c6-6debe5c4313c | -17.4 |
| kumaon | slow, meant for hudka, but the drum is faint and the lead sounds low; not approved | 9ae30532-6ad6-4882-9387-312f9b34bd2e | -17.0 |
| kumaon | second hudka try, clearer drum, female lead asked for; turned down by the owner 2026-12-29 | 95acbbcd-dffd-4f7d-b20b-696951addeaa | -14.5 |

Known songs with named composers stay out, e.g. Bedu Pako Baro Masa (Mohan Upreti, B. M. Shah, Brijendra Lal Shah).
