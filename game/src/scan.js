// The survey scan: a pulse that answers. Firing a scan spends its cooldown;
// every unscanned site inside the radius is charted at once, pays its
// yields, and lands one line in the discovery log. The Relay Buoy also
// reveals the far ring on the chart.
import { SCAN } from './config.js';

export function createScan() {
  const scan = {
    cooldownLeft: 0,
    /** The expanding ring the renderer draws, 0 when no scan is running. */
    ring: 0,
    ringMax: 0,
    /** The last scan's answer, for the HUD flash: 'found', 'empty' or ''. */
    lastAnswer: '',
  };

  /** Fire a scan from (x, y). Returns the sites it charted. */
  function fire(x, y, map, log) {
    if (scan.cooldownLeft > 0) return [];
    scan.cooldownLeft = SCAN.cooldown;
    scan.ring = 1;
    scan.ringMax = SCAN.radius;
    const found = [];
    for (const site of map.sites) {
      if (site.scanned) continue;
      if (Math.hypot(site.x - x, site.y - y) > SCAN.radius + 30) continue;
      site.scanned = true;
      found.push(site);
      if (site.kind === 'buoy') map.farRevealed = true;
      const parts = [];
      if (site.fuel > 0) parts.push(`+${site.fuel} FUEL`);
      if (site.ore > 0) parts.push(`+${site.ore} ORE`);
      if (site.data > 0) parts.push(`+${site.data} DATA`);
      log.push(`${site.name} — ${site.note} (${parts.join(', ')})`);
    }
    scan.lastAnswer = found.length > 0 ? 'found' : 'empty';
    return found;
  }

  function step(dt) {
    if (scan.cooldownLeft > 0) scan.cooldownLeft = Math.max(0, scan.cooldownLeft - dt);
    if (scan.ring > 0) {
      scan.ring += dt * 520;
      if (scan.ring >= scan.ringMax) scan.ring = 0;
    }
  }

  return { scan, fire, step };
}
