// The game's rules and state, with no drawing and no browser in it: the
// ship, the map, the scan, the clock, the score and the win/lose lines.
// step() advances one fixed step and returns what happened as bit flags,
// so the caller can react without the world knowing about screens or sound.
// Nothing here allocates after createWorld returns, except log lines.
import { ASTEROIDS, SCORE, SHIP, STORM_AT, WINDOW_SECONDS, WORLD } from './config.js';
import { createMap } from './map.js';
import { createShip } from './ship.js';
import { createScan } from './scan.js';
import { range } from './random.js';

export const EVENT_SCAN = 1;
export const EVENT_FOUND = 2;
export const EVENT_HIT = 4;
export const EVENT_WIN = 8;
export const EVENT_OVER = 16;
export const EVENT_STORM = 32;
export const EVENT_FUEL = 64;

function fmtTime(seconds) {
  const left = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(left / 60);
  const s = left % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function createWorld(random) {
  const map = createMap(random);
  const { ship, reset: resetShip, step: stepShip } = createShip();
  const { scan, fire: fireScan, step: stepScan } = createScan();
  const state = {
    map,
    ship,
    scan,
    log: [],
    floats: [],
    ore: 0,
    data: 0,
    elapsed: 0,
    outcome: 'playing',
    cause: '',
    stormWarned: false,
    fuelWarned: false,
  };

  function addLog(text) {
    state.log.push({ t: state.elapsed, text });
    if (state.log.length > 40) state.log.shift();
  }

  function addFloat(x, y, text) {
    state.floats.push({ x, y, text, life: 1.6 });
    if (state.floats.length > 12) state.floats.shift();
  }

  function score() {
    const base = state.data + state.ore * SCORE.oreValue;
    if (state.outcome !== 'won') return base;
    return base + SCORE.winBonus + Math.floor(timeLeft() * SCORE.timeBonusPerSecond);
  }

  function timeLeft() {
    return Math.max(0, WINDOW_SECONDS - state.elapsed);
  }

  function reset() {
    const fresh = createMap(random);
    state.map.sites = fresh.sites;
    state.map.asteroids = fresh.asteroids;
    state.map.stars = fresh.stars;
    state.map.storm = false;
    state.map.stormExtra = 0;
    state.map.farRevealed = false;
    resetShip();
    state.scan.cooldownLeft = 0;
    state.scan.ring = 0;
    state.scan.lastAnswer = '';
    state.log = [];
    state.floats = [];
    state.ore = 0;
    state.data = 0;
    state.elapsed = 0;
    state.outcome = 'playing';
    state.cause = '';
    state.stormWarned = false;
    state.fuelWarned = false;
    addLog('Kestrel away from Harbor Light. Chart all 12 sites before the window closes.');
  }

  function spawnStormRocks() {
    for (let i = 0; i < ASTEROIDS.stormExtra; i += 1) {
      const angle = random() * Math.PI * 2;
      const speed = range(random, ASTEROIDS.minSpeed, ASTEROIDS.maxSpeed);
      state.map.asteroids.push({
        x: range(random, 200, WORLD.width - 200),
        y: range(random, 200, WORLD.height - 200),
        radius: range(random, ASTEROIDS.minRadius, ASTEROIDS.maxRadius),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        spin: range(random, -0.6, 0.6),
        rot: random() * Math.PI * 2,
        seed: random(),
      });
    }
  }

  /**
   * One fixed step. `axes` is the thrust direction, `doScan` fires the scan.
   * With `harmless` set (the title screen's backdrop) the ship drifts, rocks
   * drift and nothing scores or ends the run.
   */
  function step(dt, axes, doScan, harmless) {
    let events = 0;
    if (state.outcome !== 'playing') return events;
    state.elapsed += dt;

    if (!harmless && !state.stormWarned && state.elapsed >= STORM_AT) {
      state.stormWarned = true;
      state.map.storm = true;
      spawnStormRocks();
      addLog('SOLAR STORM — asteroid rate doubled, wind from the west.');
      events |= EVENT_STORM;
    }

    stepShip(dt, axes, state.map.storm ? 10 : 0);
    stepScan(dt);

    if (doScan && !harmless && state.scan.cooldownLeft <= 0) {
      const before = state.log.length;
      const found = fireScan(ship.x, ship.y, state.map, {
        push(text) {
          addLog(text);
        },
      });
      events |= EVENT_SCAN;
      if (found.length > 0) {
        events |= EVENT_FOUND;
        for (const site of found) {
          ship.fuel = Math.min(SHIP.fuelMax, ship.fuel + site.fuel);
          state.ore += site.ore;
          state.data += site.data;
          const parts = [];
          if (site.fuel > 0) parts.push(`+${site.fuel} FUEL`);
          if (site.ore > 0) parts.push(`+${site.ore} ORE`);
          if (site.data > 0) parts.push(`+${site.data} DATA`);
          addFloat(site.x, site.y - 40, parts.join('  '));
        }
        if (state.log.length > before && found.some((s) => s.kind === 'buoy')) {
          addLog('Far ring revealed on the chart. The beacon is out there.');
        }
      }
    }

    for (const rock of state.map.asteroids) {
      rock.x += rock.vx * dt;
      rock.y += rock.vy * dt;
      rock.rot += rock.spin * dt;
      if (rock.x < rock.radius) { rock.x = rock.radius; rock.vx = Math.abs(rock.vx); }
      if (rock.x > WORLD.width - rock.radius) { rock.x = WORLD.width - rock.radius; rock.vx = -Math.abs(rock.vx); }
      if (rock.y < rock.radius) { rock.y = rock.radius; rock.vy = Math.abs(rock.vy); }
      if (rock.y > WORLD.height - rock.radius) { rock.y = WORLD.height - rock.radius; rock.vy = -Math.abs(rock.vy); }
      if (harmless || ship.invulnerable > 0) continue;
      const d = Math.hypot(rock.x - ship.x, rock.y - ship.y);
      if (d < rock.radius + SHIP.radius) {
        ship.hull -= 1;
        ship.invulnerable = SHIP.invulnerable;
        const push = Math.hypot(ship.vx, ship.vy) || 1;
        ship.vx = (-ship.vx / push) * 160 + (ship.x - rock.x) * 2;
        ship.vy = (-ship.vy / push) * 160 + (ship.y - rock.y) * 2;
        events |= EVENT_HIT;
        addLog(`Hull hit — asteroid strike. Hull ${Math.max(0, ship.hull)}/3.`);
        if (ship.hull <= 0) {
          state.outcome = 'lost';
          state.cause = 'Hull breached by an asteroid.';
          events |= EVENT_OVER;
          return events;
        }
      }
    }

    for (const f of state.floats) {
      f.life -= dt;
      f.y -= 14 * dt;
    }
    state.floats = state.floats.filter((f) => f.life > 0);

    if (!harmless && !state.fuelWarned && ship.fuel > 0 && ship.fuel < 25) {
      state.fuelWarned = true;
      addLog('LOW FUEL — find ice. Brine Moon melts into fuel.');
      events |= EVENT_FUEL;
    }

    if (!harmless && ship.fuel <= 0) {
      state.outcome = 'lost';
      state.cause = 'Stranded — tanks dry, adrift in the Verge.';
      events |= EVENT_OVER;
      return events;
    }

    if (!harmless && state.map.scannedCount() === state.map.sites.length) {
      state.outcome = 'won';
      state.cause = 'Sector charted — all 12 sites. First Light is lit.';
      events |= EVENT_WIN | EVENT_OVER;
      return events;
    }

    if (!harmless && state.elapsed >= WINDOW_SECONDS) {
      state.outcome = 'lost';
      state.cause = `Window closed — ${state.map.scannedCount()} of 12 sites charted.`;
      events |= EVENT_OVER;
      return events;
    }
    return events;
  }

  reset();
  return { state, reset, step, score, timeLeft, fmtTime };
}
