# TOP-5 NOTE — best-space-exploration-game-20261204-1200 (written 5 Dec 2026, ~08:45 WITA)

## What the leaderboard actually shows: NOTHING (blind rounds)

- 5,668 submissions at fetch time (API, 5 Dec ~08:40 WITA); rounds API:
  4 blind rounds at 2026-12-05T06:00Z / 2026-12-06T00:00Z / 2026-12-06T18:00Z /
  2026-12-07T12:00Z, **0 judged**, board **hidden**, entries `[]`, scores not visible.
- Blind rounds hide every rank/score until results publish, so no top-5 entry
  can be read: no repos, no screenshots, no rates. Any "top 5" claim from the
  public board would be invented.
- What CAN be known: the kit starter (= house game #2 of 4 fixed house games)
  and the judge's 5 sealed criteria (RULES.txt, "The judge").

## The known baseline: the kit starter (house game #2)

- "Block Dodger": a paddle at the bottom dodges falling red blocks and
  collects gold coins. ~877 lines, 7 source files + main.ts.
- HUD: Score top-left, Level top-centre, Lives top-right (3 squares).
  3 lives, 1.5 s invulnerability after a hit. 12-second levels (max 12);
  block speed +30/level, spawn interval ×0.88/level. Dodge +1, coin +10.
  Game over panel shows final score + best, "Press Space or click to
  play again". Flat dark palette (#11141b), plain rectangles, no sound.
- It is NOT a space exploration game at all: no ship, no map of space,
  no planets or sites, no resource figure, no log of what was found.
  It fails criterion 1 on its face — the most important criterion.
- It is WEAK on criterion 2: escalation is only faster + more blocks;
  scoring is flat (dodge +1, coin +10), no route decision, no fuel/time,
  nothing changes the next move, no reward for going further.
- It is WEAK on criterion 4: muted dark colours, plain rectangles, no
  signature look, nothing reads as a place; the ship silhouette does not
  exist.
- It is fine on criterion 3 (instant restart, same-frame input) and 5
  (7 files, one job each) — the bar to match, not beat.

## The judge's 5 criteria (most important first)

1. Complete space exploration game, shown in screenshots: a ship or a
   rover on a map of space or a surface, planets or sites worth reaching,
   a resource figure, and a log of what was found. Not playable loses.
2. Fun and depth: fuel and time that make a route a decision, discoveries
   that change the next move, and a map that rewards going further.
3. Feel and polish: thrust and drift you can see, a scan that answers,
   and a discovery that lands.
4. Look and originality: planets, stars and surfaces that read as places
   in one frame, a ship silhouette you know, and an interface that fits
   the fiction. A copy of a commercial game loses to an original one.
5. Structure: source split into files with one clear job each, named for
   what they do. (The judge sees the outline: file paths + first
   declarations. Names are most of what it sees of the code.)
- The judge sees the game MOSTLY through the screenshots (contact sheet:
  cover large on top, others small beneath; 1,536-token judge view, the
  sheet takes most of it). Screenshots decide; the source outline is short.

## TARGET (strictly above the starter, on every criterion)

Build "VERGE ATLAS": a survey ship charting the unmapped Verge sector.
You are the survey vessel Kestrel. Chart all 12 sites before the survey
window closes.
- C1 (screenshots): cover shot shows, in ONE frame, the ship mid-thrust
  near a ringed planet, 3+ named planets/sites on the star map, the
  resource figure (FUEL / HULL / ORE / DATA), the survey clock, sites
  charted x/12, and the discovery log with real entries. Scan shot shows
  the scan ring answering with a discovery. End shot shows the debrief
  panel with final score, sites charted and the cause.
- C2 (depth): FUEL makes every route a decision (thrust burns fuel, ice
  refuels, the far ring costs more to reach but pays more); TIME is a
  6-minute survey window with a solar storm that doubles the asteroid
  rate in the last 2 minutes; DISCOVERIES change the next move (the Relay
  Buoy reveals the far ring on the map; the derelict pays a big data
  cache; ice fields refuel); the map rewards going further (ring 3 pays
  2–3× ring 1, and the First Light beacon is the win).
- C3 (feel): visible thrust flame + drift trail, inertia you can feel,
  scan ring that expands and answers with a flash + chime + floating
  "+120 DATA", screen shake + hull flash on a hit, instant restart
  (Space/click), every death names its cause in the debrief.
- C4 (look): deep-space navy field with parallax starfield, distinct
  planets (ringed gas giant, cratered moon, banded world, derelict
  freighter, anomaly), a recognisable triangular survey ship with cyan
  engine glow, amber/gold survey UI that fits the fiction; original
  names, fiction and art — no commercial-game copy.
- C5 (structure): ~11 source files, one job each, named for what they do
  (config, random, input, audio, map, ship, scan, world, render, shots,
  main).
- EXACT CHANGE THAT BEATS THE BASELINE: the starter is not a space game
  at all; VERGE ATLAS adds the whole exploration loop the criteria ask
  for — a real star map with named sites, fuel-as-route-decision, a scan
  that reveals and redirects, a discovery log, and a far ring that pays
  for the risk — while matching its instant restart, same-frame controls
  and clean file structure. Nothing in the starter is reused except the
  hand-in layout (main.ts/vendor pattern); the game code is written fresh
  in this session.

## Live facts (verified 5 Dec 2026 ~08:40 WITA)

- Deadline 7 Dec 2026 20:00 WITA (2026-12-07T12:00Z). Fee $0. Pot $175.
  Paid places 50: 1st $35, 2nd $20, 3rd $14, 4th $11, 5th $7, 6–7 $5,
  8–10 $4, 11–14 $3, 15–32 $2, 33–50 $1.
- submissionCount 5,668. submission_rule: Force_Last, max/day 10, max
  total 20, transcripts required, OSI license, repo created after opening.
- Kit CLI status: entries made 0, left today 6 of 6, can submit now: yes.
  Round 1 entry open until 2026-12-05T06:00:00Z (14:00 WITA 5 Dec).
- Kit: best-space-exploration-game-20261204-1200-kit.tar.gz (8,770,188
  bytes; tarball sha256 2612130f3ce7ee16252c693848388804c82e154b80f332bc620c4ee3c5ce8a33),
  kit.json bundle_sha256 3792b3f2bfc5fb328c7e6d00f790515d5fd4570ae51d092f7a9ea43522add0fd
  (matches the competition object), 24 files, all hashes verified.
- Program: main.ts (Node 22, stdlib only), runs twice, ≤10 s per run,
  1 CPU / 1024 MB. Game ≤48 MiB / ≤993 files, index.html ≤1 MiB,
  dossier ≤1.5 MiB, screenshots 3–4, each ≤256 KiB, long side ≤1280,
  short side ≥480. Dossier source text cap 160 KiB.
- Final heat: top 200 dev-board entrants → 3 Swiss rounds → playoff
  top 40. Places 1–40 by playoff, 41–50 by final rate. Ties: playoff
  head-to-head, then earlier receipt.
