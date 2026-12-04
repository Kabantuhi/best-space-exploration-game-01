// Everything the eye sees, and nothing else: the starfield, the sector, the
// ship, the scan ring, the HUD (fuel, hull, ore, data, clock, sites), the
// discovery log, the minimap and the title / pause / debrief panels. The
// renderer never changes the world; it only paints a state.
import { FONT, PALETTE, SCAN, SHIP, VIEW, WORLD } from './config.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_PAUSED = 2;
export const SCREEN_OVER = 3;

const LOG_LINES = 6;
const MINI = { x: 1052, y: 556, w: 200, h: 140 };

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

function label(ctx, text, x, y, size, color, align = 'left', bold = false) {
  ctx.font = `${bold ? '700 ' : ''}${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function outlined(ctx, text, x, y, size, color) {
  ctx.font = `700 ${size}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(4, 6, 16, 0.9)';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

export function createRenderer(canvas) {
  // The backing store matches the view exactly: without this the canvas
  // keeps its 300x150 default and the drawing comes out zoomed and clipped.
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  const ctx = canvas.getContext('2d');
  let shake = 0;

  function addShake(mag) {
    shake = Math.min(14, shake + mag);
  }

  function camera(ship) {
    return {
      x: clamp(ship.x - VIEW.width / 2, 0, WORLD.width - VIEW.width),
      y: clamp(ship.y - VIEW.height / 2, 0, WORLD.height - VIEW.height),
    };
  }

  function drawStars(cam, elapsed) {
    ctx.fillStyle = PALETTE.space;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    const nebulae = [
      { x: 500, y: 300, r: 420, c: PALETTE.nebulaA },
      { x: 2100, y: 1300, r: 480, c: PALETTE.nebulaB },
      { x: 1500, y: 300, r: 360, c: PALETTE.nebulaA },
    ];
    for (const n of nebulae) {
      const sx = n.x - cam.x * 0.2;
      const sy = n.y - cam.y * 0.2;
      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, n.r);
      g.addColorStop(0, n.c);
      g.addColorStop(1, 'rgba(7, 11, 26, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(sx - n.r, sy - n.r, n.r * 2, n.r * 2);
    }
  }

  function drawStarPoints(stars, cam, elapsed) {
    for (const s of stars) {
      const par = [0.3, 0.55, 0.85][s.layer];
      const sx = s.x - cam.x * par;
      const sy = s.y - cam.y * par;
      const x = ((sx % WORLD.width) + WORLD.width) % WORLD.width - cam.x * 0;
      const y = ((sy % WORLD.height) + WORLD.height) % WORLD.height;
      if (x < -4 || x > VIEW.width + 4 || y < -4 || y > VIEW.height + 4) continue;
      const tw = 0.55 + 0.45 * Math.sin(elapsed * 2 + s.twinkle);
      ctx.globalAlpha = tw;
      ctx.fillStyle = PALETTE.star;
      ctx.fillRect(x, y, s.size, s.size);
    }
    ctx.globalAlpha = 1;
  }

  function siteColor(kind) {
    switch (kind) {
      case 'station': return '#9fb4d8';
      case 'planet': return '#c96f3f';
      case 'moon': return '#b8c4d6';
      case 'buoy': return '#8ef7c1';
      case 'giant': return '#d9a05b';
      case 'derelict': return '#8b93a3';
      case 'belt': return '#a89f91';
      case 'anomaly': return '#c77dff';
      case 'beacon': return '#ffd166';
      case 'garden': return '#7ddc8a';
      case 'reef': return '#ff9e7d';
      default: return '#eef3ff';
    }
  }

  function siteRadius(kind) {
    switch (kind) {
      case 'giant': return 64;
      case 'planet': return 42;
      case 'garden': return 38;
      case 'moon': return 26;
      case 'station': return 24;
      case 'derelict': return 30;
      case 'belt': return 46;
      case 'anomaly': return 34;
      case 'beacon': return 22;
      case 'buoy': return 12;
      case 'reef': return 36;
      default: return 24;
    }
  }

  function drawSite(site, cam, elapsed) {
    const x = site.x - cam.x;
    const y = site.y - cam.y;
    const r = siteRadius(site.kind);
    if (x < -r - 80 || x > VIEW.width + r + 80 || y < -r - 80 || y > VIEW.height + r + 80) return;
    const color = siteColor(site.kind);
    ctx.save();
    ctx.translate(x, y);
    if (site.kind === 'giant') {
      ctx.fillStyle = '#c98a4b';
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#a86a35';
      ctx.fillRect(-r, -12, r * 2, 8);
      ctx.fillRect(-r, 8, r * 2, 6);
      ctx.fillStyle = '#e8b06a';
      ctx.fillRect(-r, -2, r * 2, 4);
      ctx.strokeStyle = '#e8c98a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, r + 16, 12, -0.3, 0, Math.PI * 2);
      ctx.stroke();
    } else if (site.kind === 'planet' || site.kind === 'garden') {
      const g = ctx.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.2, 0, 0, r);
      g.addColorStop(0, site.kind === 'garden' ? '#9fe8a8' : '#e08a52');
      g.addColorStop(1, site.kind === 'garden' ? '#2f7d4f' : '#7a3f1d');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(20, 40, 30, 0.35)';
      ctx.beginPath();
      ctx.arc(-r * 0.3, r * 0.2, r * 0.45, 0, Math.PI * 2);
      ctx.fill();
      if (site.kind === 'garden') {
        ctx.fillStyle = '#4a90d9';
        ctx.beginPath();
        ctx.arc(r * 0.35, -r * 0.25, r * 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (site.kind === 'moon') {
      ctx.fillStyle = '#c3cedd';
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#9aa7bd';
      for (const [cx, cy, cr] of [[-8, -6, 6], [10, 8, 5], [4, -12, 4]]) {
        ctx.beginPath();
        ctx.arc(cx, cy, cr, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (site.kind === 'station') {
      ctx.strokeStyle = '#c7d6ee';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-r, 0);
      ctx.lineTo(r, 0);
      ctx.moveTo(0, -r);
      ctx.lineTo(0, r);
      ctx.stroke();
      ctx.fillStyle = '#e8eefc';
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffb347';
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (site.kind === 'buoy') {
      const blink = 0.5 + 0.5 * Math.sin(elapsed * 4);
      ctx.fillStyle = `rgba(142, 247, 193, ${0.4 + 0.6 * blink})`;
      ctx.beginPath();
      ctx.arc(0, 0, 8 + blink * 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#8ef7c1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.stroke();
    } else if (site.kind === 'derelict') {
      ctx.fillStyle = '#6e7686';
      ctx.beginPath();
      ctx.moveTo(-r, -8);
      ctx.lineTo(r * 0.6, -12);
      ctx.lineTo(r, 4);
      ctx.lineTo(-r * 0.4, 12);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ff6b6b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-6, -8);
      ctx.lineTo(4, 8);
      ctx.stroke();
    } else if (site.kind === 'belt') {
      ctx.fillStyle = '#8d8478';
      for (let i = 0; i < 9; i += 1) {
        const a = (i / 9) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7, 7 + (i % 3) * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (site.kind === 'anomaly') {
      const pulse = 0.5 + 0.5 * Math.sin(elapsed * 2.5);
      for (let i = 0; i < 3; i += 1) {
        ctx.strokeStyle = `rgba(199, 125, 255, ${0.7 - i * 0.2})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, r * (0.5 + i * 0.25) + pulse * 4, elapsed * (0.4 + i * 0.2), elapsed * (0.4 + i * 0.2) + Math.PI * 1.4);
        ctx.stroke();
      }
      ctx.fillStyle = '#e9d5ff';
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
    } else if (site.kind === 'beacon') {
      const pulse = 0.6 + 0.4 * Math.sin(elapsed * 3);
      ctx.strokeStyle = `rgba(255, 209, 102, ${pulse})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, r + 10 + pulse * 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(8, 0);
      ctx.lineTo(0, r);
      ctx.lineTo(-8, 0);
      ctx.closePath();
      ctx.fill();
    } else if (site.kind === 'reef') {
      ctx.fillStyle = '#ff9e7d';
      for (let i = 0; i < 5; i += 1) {
        const a = (i / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.lineTo(Math.cos(a + 0.5) * r * 0.5, Math.sin(a + 0.5) * r * 0.5);
        ctx.closePath();
        ctx.fill();
      }
    }
    if (site.scanned) {
      ctx.strokeStyle = 'rgba(142, 247, 193, 0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r + 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#8ef7c1';
      ctx.font = `700 11px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('✓', r + 12, -r - 4);
    }
    outlined(ctx, site.name, 0, r + 22, 13, PALETTE.text);
    ctx.restore();
  }

  function drawAsteroids(asteroids, cam) {
    for (const rock of asteroids) {
      const x = rock.x - cam.x;
      const y = rock.y - cam.y;
      if (x < -40 || x > VIEW.width + 40 || y < -40 || y > VIEW.height + 40) continue;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rock.rot);
      ctx.fillStyle = '#7d7468';
      ctx.beginPath();
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * Math.PI * 2;
        const rr = rock.radius * (0.8 + 0.25 * Math.sin(rock.seed * 20 + i * 2.4));
        if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
        else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5d554b';
      ctx.beginPath();
      ctx.arc(-rock.radius * 0.25, -rock.radius * 0.2, rock.radius * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawShip(ship, cam, elapsed) {
    const x = ship.x - cam.x;
    const y = ship.y - cam.y;
    for (const point of ship.trail) {
      ctx.globalAlpha = point.a;
      ctx.fillStyle = PALETTE.ship;
      ctx.beginPath();
      ctx.arc(point.x - cam.x, point.y - cam.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ship.angle);
    if (ship.thrusting) {
      const flick = 0.7 + 0.3 * Math.sin(elapsed * 40);
      ctx.fillStyle = `rgba(255, 179, 71, ${0.85 * flick})`;
      ctx.beginPath();
      ctx.moveTo(-12, -6);
      ctx.lineTo(-26 - 8 * flick, 0);
      ctx.lineTo(-12, 6);
      ctx.closePath();
      ctx.fill();
    }
    const blink = ship.invulnerable > 0 && Math.floor(elapsed * 12) % 2 === 0;
    ctx.globalAlpha = blink ? 0.35 : 1;
    ctx.fillStyle = PALETTE.ship;
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(-12, -11);
    ctx.lineTo(-7, 0);
    ctx.lineTo(-12, 11);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0b1030';
    ctx.beginPath();
    ctx.arc(4, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(4, 0, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawScanRing(scan, ship, cam) {
    if (scan.ring <= 0) return;
    const x = ship.x - cam.x;
    const y = ship.y - cam.y;
    ctx.strokeStyle = `rgba(142, 247, 193, ${Math.max(0, 1 - scan.ring / scan.ringMax)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, scan.ring, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(142, 247, 193, 0.25)';
    ctx.beginPath();
    ctx.arc(x, y, SCAN.radius, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawFloats(floats, cam) {
    for (const f of floats) {
      ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
      outlined(ctx, f.text, f.x - cam.x, f.y - cam.y, 15, PALETTE.gold);
    }
    ctx.globalAlpha = 1;
  }

  function bar(x, y, w, h, frac, color, bg) {
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = color;
    ctx.fillRect(x, y, Math.max(0, Math.min(1, frac)) * w, h);
    ctx.strokeStyle = 'rgba(238, 243, 255, 0.5)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, w, h);
  }

  function drawHud(state, score, timeLeft) {
    const ship = state.ship;
    const scanned = state.map.scannedCount();
    const total = state.map.sites.length;
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(0, 0, VIEW.width, 64);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.beginPath();
    ctx.moveTo(0, 64);
    ctx.lineTo(VIEW.width, 64);
    ctx.stroke();
    label(ctx, 'FUEL', 16, 24, 13, PALETTE.muted, 'left', true);
    bar(60, 12, 150, 14, ship.fuel / 100, ship.fuel < 25 ? PALETTE.danger : PALETTE.fuel, '#1a2440');
    label(ctx, `${Math.ceil(ship.fuel)}`, 216, 25, 14, PALETTE.text, 'left', true);
    label(ctx, 'HULL', 16, 48, 13, PALETTE.muted, 'left', true);
    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = i < ship.hull ? PALETTE.hull : '#2a3352';
      ctx.beginPath();
      ctx.arc(70 + i * 22, 43, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    label(ctx, `ORE ${state.ore}`, 260, 25, 15, PALETTE.gold, 'left', true);
    label(ctx, `DATA ${state.data}`, 260, 48, 15, PALETTE.data, 'left', true);
    label(ctx, `SCORE ${score}`, 640, 30, 22, PALETTE.text, 'center', true);
    label(ctx, `SITES ${scanned}/${total}`, 640, 52, 14, scanned === total ? PALETTE.data : PALETTE.muted, 'center', true);
    const urgent = timeLeft <= 60;
    label(ctx, `WINDOW ${fmtClock(timeLeft)}`, 1264, 25, 15, urgent ? PALETTE.danger : PALETTE.text, 'right', true);
    label(ctx, state.map.storm ? '☢ SOLAR STORM' : 'SECTOR CALM', 1264, 48, 13, state.map.storm ? PALETTE.danger : PALETTE.muted, 'right', true);
    const cd = state.scan.cooldownLeft;
    label(ctx, cd > 0 ? `SCAN … ${cd.toFixed(1)}s` : 'SCAN READY [SPACE]', 16, 84, 13, cd > 0 ? PALETTE.muted : PALETTE.scan, 'left', true);
    label(ctx, 'WASD thrust · SPACE scan · P pause · M mute', 640, 84, 12, PALETTE.muted, 'center');
  }

  function fmtClock(seconds) {
    const left = Math.max(0, Math.ceil(seconds));
    return `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  }

  function drawLog(log, elapsed) {
    const x = 956;
    const y = 96;
    const w = 308;
    const h = 30 + LOG_LINES * 20;
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.strokeRect(x, y, w, h);
    label(ctx, 'DISCOVERY LOG', x + 12, y + 20, 12, PALETTE.gold, 'left', true);
    const lines = log.slice(-LOG_LINES);
    lines.forEach((entry, i) => {
      const t = fmtClock(entry.t);
      ctx.font = `12px ${FONT}`;
      ctx.textAlign = 'left';
      ctx.fillStyle = PALETTE.log;
      const text = `T+${t}  ${entry.text}`;
      const max = 46;
      ctx.fillText(text.length > max ? `${text.slice(0, max - 1)}…` : text, x + 12, y + 42 + i * 20);
    });
  }

  function drawMinimap(state) {
    const { x, y, w, h } = MINI;
    const sx = w / WORLD.width;
    const sy = h / WORLD.height;
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.strokeRect(x, y, w, h);
    label(ctx, 'CHART', x + 8, y + 14, 10, PALETTE.muted, 'left', true);
    for (const site of state.map.sites) {
      const far = site.x > 1800;
      const px = x + site.x * sx;
      const py = y + site.y * sy;
      if (far && !state.map.farRevealed && !site.scanned) {
        ctx.fillStyle = '#5a6a92';
        ctx.font = `700 10px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.fillText('?', px, py + 3);
        continue;
      }
      ctx.fillStyle = site.scanned ? PALETTE.data : '#f2c94c';
      ctx.beginPath();
      ctx.arc(px, py, site.scanned ? 3.5 : 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    const ship = state.ship;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x + ship.x * sx, y + ship.y * sy, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 93, 93, 0.7)';
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  }

  function drawPanel(title, lines, accent) {
    ctx.fillStyle = 'rgba(4, 7, 18, 0.72)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    const w = 640;
    const h = 150 + lines.length * 26;
    const x = (VIEW.width - w) / 2;
    const y = (VIEW.height - h) / 2;
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
    label(ctx, title, VIEW.width / 2, y + 52, 34, accent, 'center', true);
    lines.forEach((line, i) => {
      label(ctx, line, VIEW.width / 2, y + 96 + i * 26, 16, PALETTE.text, 'center');
    });
  }

  function draw(state, screen, best, score, timeLeft) {
    const elapsed = state.elapsed;
    shake = Math.max(0, shake - 0.6);
    const cam = camera(state.ship);
    const ox = shake > 0 ? (Math.random() - 0.5) * shake : 0;
    const oy = shake > 0 ? (Math.random() - 0.5) * shake : 0;
    ctx.save();
    ctx.translate(ox, oy);
    drawStars(cam, elapsed);
    drawStarPoints(state.map.stars, cam, elapsed);
    for (const site of state.map.sites) drawSite(site, cam, elapsed);
    drawAsteroids(state.map.asteroids, cam);
    drawScanRing(state.scan, state.ship, cam);
    drawShip(state.ship, cam, elapsed);
    drawFloats(state.floats, cam);
    ctx.restore();
    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) {
      drawHud(state, score, timeLeft);
      drawLog(state.log, elapsed);
      drawMinimap(state);
    }
    if (screen === SCREEN_TITLE) {
      drawPanel('VERGE ATLAS', [
        'Survey vessel Kestrel. Chart all 12 sites before the window closes.',
        'Thrust with WASD or arrows — fuel is the route. SPACE scans what is near.',
        'Ice refuels. Ore and data score. The far ring pays more. First Light is the win.',
        `Best score: ${best}`,
        'Press SPACE or click to launch.',
      ], PALETTE.ship);
    } else if (screen === SCREEN_PAUSED) {
      drawPanel('PAUSED', ['The Verge waits. Press P or click to keep flying.'], PALETTE.gold);
    } else if (screen === SCREEN_OVER) {
      const won = state.outcome === 'won';
      const lines = [
        state.cause,
        `Sites charted: ${state.map.scannedCount()} of ${state.map.sites.length}`,
        `Data ${state.data}  ·  Ore ${state.ore} (×2 = ${state.ore * 2})` +
          (won ? `  ·  Chart bonus ${300}  ·  Time bonus ${Math.floor(timeLeft * 2)}` : ''),
        `FINAL SCORE ${score}`,
        `Best ${Math.max(best, score)}`,
        'Press SPACE or click to fly again.',
      ];
      drawPanel(won ? 'SECTOR CHARTED' : 'MISSION OVER', lines, won ? PALETTE.data : PALETTE.danger);
    }
  }

  return { draw, addShake };
}
