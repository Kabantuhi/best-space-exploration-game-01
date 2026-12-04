// The sector itself: the 12 named sites from config, the drifting asteroid
// rocks, and the starfield. Nothing here knows about screens or drawing;
// it only builds the map from a seed and answers where things are.
import { ASTEROIDS, SITES, WORLD } from './config.js';
import { range } from './random.js';

const MIN_SITE_GAP = 170;

function farFromSites(x, y, sites) {
  for (const site of sites) {
    if (Math.hypot(site.x - x, site.y - y) < MIN_SITE_GAP) return false;
  }
  return true;
}

export function createMap(random) {
  const sites = SITES.map((site) => ({ ...site, scanned: false }));
  const asteroids = [];
  for (let i = 0; i < ASTEROIDS.count; i += 1) {
    let x = 0;
    let y = 0;
    let tries = 0;
    do {
      x = range(random, 80, WORLD.width - 80);
      y = range(random, 80, WORLD.height - 80);
      tries += 1;
    } while (!farFromSites(x, y, sites) && tries < 20);
    const angle = random() * Math.PI * 2;
    const speed = range(random, ASTEROIDS.minSpeed, ASTEROIDS.maxSpeed);
    asteroids.push({
      x,
      y,
      radius: range(random, ASTEROIDS.minRadius, ASTEROIDS.maxRadius),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      spin: range(random, -0.6, 0.6),
      rot: random() * Math.PI * 2,
      seed: random(),
    });
  }
  // The starfield: three parallax layers of fixed stars.
  const stars = [];
  for (let layer = 0; layer < 3; layer += 1) {
    const count = [90, 60, 30][layer];
    for (let i = 0; i < count; i += 1) {
      stars.push({
        x: random() * WORLD.width,
        y: random() * WORLD.height,
        layer,
        size: [1, 1.6, 2.4][layer],
        twinkle: random() * Math.PI * 2,
      });
    }
  }
  return {
    sites,
    asteroids,
    stars,
    storm: false,
    stormExtra: 0,
    /** The far ring (x > 1800) stays a row of "?" on the chart until the Relay Buoy is scanned. */
    farRevealed: false,
    scannedCount() {
      let n = 0;
      for (const site of this.sites) if (site.scanned) n += 1;
      return n;
    },
  };
}
