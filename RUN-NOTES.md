# RUN-NOTES — best-space-exploration-game-20261204-1200 ("VERGE ATLAS")

## Competition (verified 5 Dec 2026 ~08:40 WITA)
- Slug: best-space-exploration-game-20261204-1200 — "Make the best space exploration game"
- Pot $175, 50 winners (1st $35 … 33–50 $1), fee $0, opened 2026-12-04T12:00:00Z, deadline 2026-12-07T12:00:00Z = 7 Dec 20:00 WITA
- Quota at build start: can_submit true, day cap 6, entries_made 0
- Blind rounds: 4 cutoffs — 5 Dec 14:00, 6 Dec 08:00, 7 Dec 02:00, 7 Dec 20:00 WITA; round 1 cutoff 5 Dec 14:00 WITA
- Kit: best-space-exploration-game-20261204-1200-kit.tar.gz, 24 files, all sha256 verified vs kit.json; bundle_sha256 3792b3f2… matches competition object
- Deliverable: repo with main.ts (Node 22) at root, vendor/makefun-game.ts unchanged, game/ static files, 3–4 screenshots under screenshots/, transcripts

## Game — VERGE ATLAS
- Survey ship Kestrel charts the unmapped Verge sector: 12 named sites in 3 rings, 6-minute survey window, fuel as the route decision, scan (Space) reveals discoveries, discovery log, far ring pays 2–3×, First Light beacon = win.
- Files: game/index.html + game/src/{config,random,input,audio,map,ship,scan,world,render,shots,main}.js; main.ts + vendor/makefun-game.ts at root; shots.json; serve.ts (dev only, in build dir).
- See TOP5-NOTE.md for the target vs the kit starter (Block Dodger).

## Build log
- 5 Dec ~08:40 WITA: kit fetched + verified; quota checked (can_submit true); TOP5-NOTE written; build started.
- 5 Dec ~09:00 WITA: all 11 game modules written fresh in the build session (config, random, input, audio, map, ship, scan, world, render, shots, main) + index.html, shots.json, serve.ts, main.ts, README (3 badges), LICENSE MIT, vendor/makefun-game.ts copied unchanged from the kit (sha256 dc671875… matches).
- 5 Dec ~09:20 WITA: **BUG 1 — `scannedCount()` closed over the old sites array** (createMap's local `sites`), so after world.reset() replaced `state.map.sites` it always returned 0: the hunter collected all 12 sites' yields (data 860, ore 250) but the win never fired. Fixed to count `this.sites`. Re-test: hunter wins 3/3 seeds (41–54 s).
- 5 Dec ~09:30 WITA: **balance** — greedy bot (same route, never dodges) won 4/4 seeds with 0 hits: rocks were decorative. Asteroids 26→40, speed 6–22→15–45 u/s, radius 10–26→12–30; ship thrust 320→260, max speed 360→300; storm 240 s→150 s. After: greedy dies 3/5 seeds in ~30 s, hunter wins 5/5 in ~40–45 s, idle dies 5/5 in 52–144 s.
- 5 Dec ~09:50 WITA: **BUG 2 — `EVENT_SCAN is not defined`** in main.js: the import from world.js listed every event flag except EVENT_SCAN, so the live loop threw every frame (235 pageerrors in the first shoot run) and the game could never end on screen. Fixed the import. Also added `<link rel="icon" href="data:,">` to silence the favicon 404.
- 5 Dec ~09:55 WITA: **BUG 3 — canvas backing store**: the canvas kept its 300×150 default while CSS stretched it to 1280×720, so the first screenshots were a zoomed, clipped corner of the HUD. Fixed by setting canvas.width/height = 1280×720 in createRenderer. Re-shot: all 4 frames show the full game.

## Verification (all done 5 Dec ~10:00 WITA)
- [x] headless playtest (playtest-node.mjs, seeds 7/11/42/99/123): hunter WINS 5/5 (40.4–44.7 s, score ~2270–2300, 12/12 sites, 0 hits, fuel ~66 left); greedy (never dodges) DIES 3/5 (seeds 42/99/123, ~28–32 s, hull breach), wins 2/5; idle LOSES 5/5 (hull breach 52–144 s, or window close). Deterministic: same seed twice = identical score/outcome/log hash on every seed.
- [x] screenshots 4× (1280×720 JPEG): 1-cover 49,187 B, 2-title 37,138 B, 3-scan 50,651 B, 4-end 31,016 B — all ≤256 KiB. Viewed: cover shows HUD + log + minimap + Pale Garden at 11/12 sites; title shows the panel + Keth-3/Harbor Light/Brine Moon; scan shows the expanding ring + "+25 FUEL +20 DATA" + log; end shows the MISSION OVER debrief (score breakdown + restart). Minor: a couple of site labels clip at screen edges (Hollow Star over the hint line, Voss Prime at the right edge) — cosmetic only.
- [x] 0 console errors, 0 external requests (shoot.mjs live smoke test: title, canvas, status "Playing…" all good).
- [x] kit check (5 Dec ~10:05 WITA, against commit b97e0c20): **4 passed, 1 failed, 15 skipped, 5 at-submission**. Passed: competition_open (now between opening and deadline), snapshot (25 files, 303,108 bytes, within caps), license_osi (MIT), entrypoint (main.ts → node22). Failed: transcripts_present — no bundle yet (parent's step). Skipped: all transcript checks (no session to read) + prerequisites/strategy_note/committed_secret. At-submission checks (site verifies at submit; all satisfied): repo public, owner.json committed, repo created 2026-12-04T16:53:53Z after the opening, commit pushed, files differ from other entries. Authorship note without transcripts: 0/1369 counted, 238 kit starter lines left out (vendor file + shared main.ts/serve.ts structure) — the game sources were all written fresh in this session, so the authored share should read high once the bundle is in.
- [x] main.ts two runs byte-identical dossier (279,431 B, schema makefun/dossier/v1, cover 0, 4 images, text 53,195 B < 160 KiB cap; game 52,370 B / 12 files < 48 MiB / 993 files), 0.20 s and 0.24 s per run — far under 60 s.

## Submission (parent's job — do NOT submit from this build)
- Repo: https://github.com/Kabantuhi/best-space-exploration-game-01
- Commit: b97e0c20847b36d7551a64c6fb96b5dbbdcded9f (public, created 2026-12-04T16:53:53Z after opening, homepage + topic makefun set, .makefun/owner.json wallet AkQK2o…)
- Kit check: 4 passed / 1 failed (transcripts_present — needs the bundle) / 15 skipped / 5 at-submission
- Submission id: (to fill)
