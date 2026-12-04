// Every tuning number, colour and site in one place. The world is a fixed
// 2600x1800 sector; the renderer shows a 1280x720 window of it that follows
// the ship, so no rule below depends on the screen size.
export const WORLD = { width: 2600, height: 1800 };
export const VIEW = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The survey window, in seconds: chart all 12 sites before it closes. */
export const WINDOW_SECONDS = 360;
/** When the solar storm arrives: 14 more asteroids and a wind from the west. */
export const STORM_AT = 150;

export const SHIP = {
  radius: 14,
  thrust: 260,
  drag: 0.10,
  maxSpeed: 300,
  fuelMax: 100,
  fuelBurn: 2.0,
  fuelStart: 100,
  hullMax: 3,
  invulnerable: 2.0,
};

export const SCAN = { radius: 340, cooldown: 4 };

export const SCORE = { oreValue: 2, winBonus: 300, timeBonusPerSecond: 2 };

/** One site each: kind decides how it is drawn, yields decide what a scan pays. */
export const SITES = [
  { name: 'Harbor Light', kind: 'station', x: 300, y: 900, fuel: 25, ore: 0, data: 20, note: 'Home station. Tanks topped, charts open.' },
  { name: 'Keth-3', kind: 'planet', x: 650, y: 620, fuel: 0, ore: 40, data: 30, note: 'Ferric dunes under a thin sky.' },
  { name: 'Brine Moon', kind: 'moon', x: 820, y: 1150, fuel: 40, ore: 0, data: 20, note: 'Ice fields. Melt it, burn it, fly on.' },
  { name: 'Relay Buoy', kind: 'buoy', x: 980, y: 800, fuel: 0, ore: 0, data: 60, note: 'Old relay. It lights the far ring on the chart.' },
  { name: 'Voss Prime', kind: 'giant', x: 1250, y: 450, fuel: 0, ore: 0, data: 80, note: 'Banded giant. Storms the size of moons.' },
  { name: 'Merope Derelict', kind: 'derelict', x: 1500, y: 950, fuel: 0, ore: 0, data: 120, note: 'A freighter, cold for a decade. Its logs are intact.' },
  { name: 'Cinder Belt', kind: 'belt', x: 1350, y: 1350, fuel: 0, ore: 60, data: 20, note: 'A shattered world, rich in ore.' },
  { name: 'Sable Moon', kind: 'moon', x: 1700, y: 600, fuel: 0, ore: 50, data: 40, note: 'Dark basalt plains, heavy metals below.' },
  { name: 'Hollow Star', kind: 'anomaly', x: 2050, y: 1100, fuel: 0, ore: 0, data: 150, note: 'Something is wrong with this star. It is hollow.' },
  { name: 'Ember Reef', kind: 'reef', x: 2250, y: 500, fuel: 0, ore: 70, data: 30, note: 'Glowing reefs of crystal and ore.' },
  { name: 'First Light', kind: 'beacon', x: 2400, y: 900, fuel: 0, ore: 0, data: 200, note: 'The far beacon. Chart it and the sector is yours.' },
  { name: 'Pale Garden', kind: 'garden', x: 2100, y: 1500, fuel: 0, ore: 30, data: 90, note: 'A green world where none should grow.' },
];

export const ASTEROIDS = { count: 40, minRadius: 12, maxRadius: 30, minSpeed: 15, maxSpeed: 45, stormExtra: 14 };

export const PALETTE = {
  space: '#070b1a',
  spaceFar: '#0b1030',
  star: '#dfe8ff',
  nebulaA: '#1b2a5e',
  nebulaB: '#3d1e5e',
  ship: '#7fe7ff',
  shipDark: '#2a7ea6',
  thrust: '#ffb347',
  scan: '#8ef7c1',
  text: '#eef3ff',
  muted: '#9aa7c7',
  gold: '#f2c94c',
  fuel: '#58d68d',
  hull: '#ff6b6b',
  data: '#8ef7c1',
  panel: 'rgba(10, 16, 38, 0.82)',
  panelEdge: '#2c3a66',
  log: '#c8d4f2',
  danger: '#ff5d5d',
  beacon: '#ffd166',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'verge-atlas.best';
