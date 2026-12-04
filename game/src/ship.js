// The survey vessel Kestrel: position, velocity, fuel and hull. Thrust
// accelerates, drag bleeds speed slowly, and the ship drifts — the thrust
// and the drift are both visible in the trail the renderer draws.
import { SHIP, WORLD } from './config.js';

export function createShip() {
  const ship = {
    x: 300,
    y: 900,
    vx: 0,
    vy: 0,
    angle: 0,
    fuel: SHIP.fuelStart,
    hull: SHIP.hullMax,
    invulnerable: 0,
    thrusting: false,
    trail: [],
  };

  function reset() {
    ship.x = 300;
    ship.y = 900;
    ship.vx = 0;
    ship.vy = 0;
    ship.angle = 0;
    ship.fuel = SHIP.fuelStart;
    ship.hull = SHIP.hullMax;
    ship.invulnerable = 0;
    ship.thrusting = false;
    ship.trail = [];
  }

  /** One step: thrust along `axes`, burn fuel, drift, stay inside the sector. */
  function step(dt, axes, stormWind) {
    const mag = Math.hypot(axes.x, axes.y);
    ship.thrusting = mag > 0 && ship.fuel > 0;
    if (ship.thrusting) {
      const nx = axes.x / (mag || 1);
      const ny = axes.y / (mag || 1);
      ship.vx += nx * SHIP.thrust * dt;
      ship.vy += ny * SHIP.thrust * dt;
      ship.fuel = Math.max(0, ship.fuel - SHIP.fuelBurn * dt);
      ship.angle = Math.atan2(ny, nx);
    }
    if (stormWind > 0) ship.vx += stormWind * dt;
    const drag = Math.max(0, 1 - SHIP.drag * dt);
    ship.vx *= drag;
    ship.vy *= drag;
    const speed = Math.hypot(ship.vx, ship.vy);
    if (speed > SHIP.maxSpeed) {
      ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
      ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
    }
    ship.x += ship.vx * dt;
    ship.y += ship.vy * dt;
    ship.x = Math.min(WORLD.width - SHIP.radius, Math.max(SHIP.radius, ship.x));
    ship.y = Math.min(WORLD.height - SHIP.radius, Math.max(SHIP.radius, ship.y));
    if (ship.invulnerable > 0) ship.invulnerable = Math.max(0, ship.invulnerable - dt);
    ship.trail.push({ x: ship.x, y: ship.y, a: ship.thrusting ? 0.55 : 0.25 });
    if (ship.trail.length > 26) ship.trail.shift();
    for (const point of ship.trail) point.a *= 0.94;
  }

  return { ship, reset, step };
}
