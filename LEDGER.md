# LEDGER — Lullock (u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

- Competition: Lullock: the bedtime puzzle that dims you to sleep
- Prize: $2 USDC, 1st place only. Deadline: 30 Nov 2026 15:00 UTC = 22:00 WIB.
- Account: @lukman-nur-hakim. Submission rule: Force_Last.
- Blind rounds are ON: nothing is judged on submit; rounds judge entries whose grade
  finished by the cutoff. Next round cutoff (per kit RULES.txt): 2026-11-29T12:12:44Z
  (= 19:12 WIB 29 Nov 2026). Submitting before then puts this entry in that round.

## Quota (lowest applicable cap, per skill)

- competition.yaml says max_per_day 5. The rules-page quota table could not be fetched
  (competition page URL returned 404 on the text fetch), so the skill's lowest tier cap
  applies: 3 entries/day (high-risk tier).
- Real cap used for planning: 3/day. Entries used for this competition: 0.
- Remaining: 3 today. Reserve 1 for the final version → 2 usable before the final.

## Build — v1 (29 Nov 2026, built in this session, seed 1)

Original game, built from the kit spec (no copied game code; starter used only as the
layout reference for main.ts / serve.ts / shots.json shape, and vendor/makefun-game.ts
+ LICENSE copied unchanged from the kit as the rules require).

The game: one slow rotating puzzle. Twelve dream motes ride a circular track around a
moon; each mote carries one phase of the moon and a matching slot on the track shows
the same phase. Drag a mote home, or drag the ring to turn every awake mote together;
arrow keys nudge the selected mote, Tab moves the selection. A mote settles softly
(with a chime and a halo) when it reaches its slot. As motes settle the scene dims
and the pad quiets, stars come out, and a dusk arc fills around the moon. When all
twelve are home, a breathing cue closes the session: three slow breaths, 4 s in,
6 s out, then "Good night." No score, no timer, no fail state. Sound is synthesised
WebAudio (low pad + settle chime), M mutes, R restarts.

Files (entry root = this directory):

- game/index.html — page + canvas (sha256 2d11ae33…73cd0)
- game/src/config.js — tuning, palette (e022d5eb…82c7bb)
- game/src/random.js — seeded RNG (4d1dc1f7…a95a6e6c821)
- game/src/world.js — puzzle state, settle, breathing (fa545a0b…3b2f5c755)
- game/src/render.js — canvas painting, dimming, breath cue (13dae98d…620cd02be4a8)
- game/src/input.js — mouse drag + keys (a58c89ae…b9d0bb28a)
- game/src/audio.js — WebAudio pad + chime (2805f3f9…4a858)
- game/src/shots.js — ?shot=start|play|end staging (a5436923…aabf8868)
- game/src/main.js — boot + fixed-step loop (d5e47b3c…e4a895f3b)
- main.ts — hand-in program, copies game/ + screenshots/, writes dossier.json
  (b6242ad0…df1286d25b92c775)
- vendor/makefun-game.ts — kit library, unchanged (dc671875…4376129, matches kit.json)
- LICENSE — MIT from the kit (babfa6d8…0ed6e0ed55, matches kit.json)
- serve.ts — local static server (dev only, not submitted)
- shots.json — shot list for the screenshot helper

Screenshots (real renders of this app in headless Chromium, 1280x720, seed 1):

- screenshots/1-start.jpg (35,957 B) — cover: title screen, bright, motes scattered
- screenshots/2-play.jpg (34,124 B) — mid-session: 5 motes settled, dimmer, stars out
- screenshots/3-end.jpg (30,163 B) — breathing cue, "breathe in…", scene dimmed

## Local grading (29 Nov 2026)

- App serves from static files and plays in headless Chromium: 0 console errors.
- Interactive smoke test: drag on the ring changes the frame; Space/Tab/arrows/M
  work with no errors.
- ?shot=start|play|end all stage and paint deterministically (window.__shotReady).
- All 8 game .js files parse as ES modules (node --check as .mjs).
- No external references: only relative local imports; no http/https URLs in game/.
- game/: 11 entries, 33,091 bytes, 0 symlinks (caps: 993 / 48 MiB). index.html 847 B.
- Screenshots: 3 JPEGs, 1280x720 each, each < 256 KiB.
- main.ts builds dossier.json deterministically: two runs → identical sha256
  52e9714305036609452826e7501a86e442d4fc66436e28026381ac78e7827afc
  (168,860 bytes, under the 1.5 MiB cap).
- Note: Node prints a benign MODULE_TYPELESS_PACKAGE_JSON warning for main.ts
  (no package.json, same as the starter); it does not affect the build.
- Fix during build: shots.js missed the PHASE_TITLE import (ReferenceError on the
  start shot); fixed, re-shot, all three shots re-verified visually.

## Submissions

- None yet. This version (v1) is built and verified locally, NOT submitted.
  Parent bundles + submits. Do not resubmit a worse version (Force_Last).

## Grading (server)

- Pending: no server grade yet — entry not submitted. After submit, check the
  entry status and the rounds board (GET /api/competitions/<slug>/rounds).

## Submission

- Submission: 01a22573-90df-77f5-af3d-a1a9c79c2b55
- Commit: c3dfad0ff81489ec48ac02a2f61b2f5f60dff5a2
- Repo: https://github.com/lukmannurh/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95
- Claim code: AF-PEWM8-PJEM2-KNHK2-44KW8
- Submitted: 2026-11-29T03:57:58.056Z (parent pipeline)
