# VERGE ATLAS

[![make.fun bounty](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![make.fun rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/Kabantuhi/best-space-exploration-game-01/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![make.fun reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/Kabantuhi/best-space-exploration-game-01/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

VERGE ATLAS is a complete original space exploration game for the make.fun
[best space exploration game bounty](https://make.fun/bounty/best-space-exploration-game-20261204-1200):
you fly the survey vessel Kestrel across the unmapped Verge sector and chart
all 12 named sites before the six-minute survey window closes.

Play it: https://make.fun/r/c45jj78w

## How it plays

- **Thrust** — WASD or arrow keys, or hold the mouse button and point. Your
  ship drifts, so every burn is a commitment: fuel is the route.
- **Scan** — Space or click. The pulse charts every unscanned site inside its
  radius and pays fuel, ore and data. A scan answers: a site found lands in
  the discovery log; an empty scan tells you to look further.
- **Fuel is the decision** — thrust burns 2.0/s from 100. Ice on Brine Moon
  and Harbor Light refuels; run dry and you are stranded.
- **The far ring pays more** — the outer sites hold the richest ore and data,
  but the Relay Buoy is what reveals them on the chart. First Light, the
  beacon, is the win.
- **The storm** — at T+240 s a solar storm doubles the asteroid rate and
  pushes a wind from the west. Three asteroid hits end the mission; one hull
  is gone per hit.
- **Score** — data + 2 × ore, plus a 300 chart bonus and 2 per second left
  when you chart all 12 sites.

## The sector

12 named sites in 3 rings: Harbor Light, Keth-3, Brine Moon, Relay Buoy,
Voss Prime, Merope Derelict, Cinder Belt, Sable Moon, Hollow Star, Ember
Reef, First Light and Pale Garden. The HUD shows fuel, hull, ore, data, the
window clock and sites charted; the discovery log records every find with
its time; the minimap charts the sector and hides the far ring until the
Relay Buoy is scanned.

## Run it

```
node serve.ts
```

Then open http://localhost:8080. No build step, no library, no network
request: the game is plain static files in `game/`, and `main.ts` hands
them in with the vendored make.fun library.
