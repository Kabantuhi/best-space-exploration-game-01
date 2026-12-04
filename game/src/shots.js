// The screenshot scenes behind ?shot=start|play|scan|end. Each one plays the
// real rules forward from a fresh world for a fixed number of steps, steered
// by an autopilot, so the frame is what a short game really looks like and
// the same seed always gives the same frame. The good pilot flies to the
// nearest unscanned site (fuel sites first when the tanks run low), scans
// in range and dodges rocks; the end scene's pilot flies straight at the
// nearest rock and never scans, as a hurried player is.
import { STEP } from './config.js';
import { EVENT_FOUND, EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 40;
const SCAN_LIMIT_SECONDS = 90;
const END_LIMIT_SECONDS = 400;

/** Where the good pilot wants to go: fuel first when the tanks run low. */
function pickTarget(state) {
  const ship = state.ship;
  const unscanned = state.map.sites.filter((s) => !s.scanned);
  if (unscanned.length === 0) return null;
  if (ship.fuel < 35) {
    const fuelSites = unscanned.filter((s) => s.fuel > 0);
    if (fuelSites.length > 0) return nearest(ship, fuelSites);
  }
  return nearest(ship, unscanned);
}

function nearest(ship, sites) {
  let best = null;
  let bestD = Infinity;
  for (const site of sites) {
    const d = Math.hypot(site.x - ship.x, site.y - ship.y);
    if (d < bestD) {
      bestD = d;
      best = site;
    }
  }
  return best;
}

function nearestRock(state) {
  let best = null;
  let bestD = Infinity;
  for (const rock of state.map.asteroids) {
    const d = Math.hypot(rock.x - state.ship.x, rock.y - state.ship.y);
    if (d < bestD) {
      bestD = d;
      best = rock;
    }
  }
  return best;
}

/**
 * The good pilot: desired velocity toward the target, dodging rocks, scan
 * when a site is in range. Returns { axes, scan } for one step. With
 * `avoid` false it flies the same route but never dodges — a player who
 * watches the objective and not the rocks.
 */
export function autopilot(state, avoid = true) {
  const ship = state.ship;
  const target = pickTarget(state);
  let ax = 0;
  let ay = 0;
  if (target !== null) {
    const dx = target.x - ship.x;
    const dy = target.y - ship.y;
    const dist = Math.hypot(dx, dy) || 1;
    const wantX = (dx / dist) * 220;
    const wantY = (dy / dist) * 220;
    ax = wantX - ship.vx;
    ay = wantY - ship.vy;
  }
  for (const rock of state.map.asteroids) {
    if (!avoid) break;
    const dx = ship.x - rock.x;
    const dy = ship.y - rock.y;
    const d = Math.hypot(dx, dy);
    if (d < 150 && d > 0.01) {
      const push = ((150 - d) / 150) * 420;
      ax += (dx / d) * push;
      ay += (dy / d) * push;
    }
  }
  const mag = Math.hypot(ax, ay);
  const axes = mag > 40 ? { x: ax / mag, y: ay / mag } : { x: 0, y: 0 };
  let scan = false;
  if (state.scan.cooldownLeft <= 0) {
    for (const site of state.map.sites) {
      if (!site.scanned && Math.hypot(site.x - ship.x, site.y - ship.y) < 300) {
        scan = true;
        break;
      }
    }
  }
  return { axes, scan };
}

/** The reckless pilot: full thrust at the nearest rock, never a scan. */
function reckless(state) {
  const rock = nearestRock(state);
  if (rock === null) return { axes: { x: 0, y: 0 }, scan: false };
  const dx = rock.x - state.ship.x;
  const dy = rock.y - state.ship.y;
  const d = Math.hypot(dx, dy) || 1;
  return { axes: { x: dx / d, y: dy / d }, scan: false };
}

/**
 * Set `world` to the named scene (start, play, scan or end; any other name
 * is start) and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'scan' && name !== 'end') {
    for (let i = 0; i < START_SECONDS / STEP; i += 1) world.step(STEP, { x: 0, y: 0 }, false, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'scan') {
    let afterFound = -1;
    for (let i = 0; i < SCAN_LIMIT_SECONDS / STEP; i += 1) {
      const pilot = autopilot(world.state);
      const events = world.step(STEP, pilot.axes, pilot.scan, false);
      if (events & EVENT_OVER) break;
      if (afterFound >= 0) {
        afterFound += 1;
        if (afterFound >= 18) break;
      } else if (events & EVENT_FOUND) {
        afterFound = 0;
      }
    }
    const over = world.state.outcome !== 'playing';
    return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.score() };
  }
  if (name === 'end') {
    for (let i = 0; i < END_LIMIT_SECONDS / STEP; i += 1) {
      const pilot = reckless(world.state);
      if (world.step(STEP, pilot.axes, pilot.scan, false) & EVENT_OVER) break;
    }
    return { screen: SCREEN_OVER, best: world.score() };
  }
  for (let i = 0; i < PLAY_SECONDS / STEP; i += 1) {
    const pilot = autopilot(world.state);
    if (world.step(STEP, pilot.axes, pilot.scan, false) & EVENT_OVER) break;
  }
  const over = world.state.outcome !== 'playing';
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.score() };
}
