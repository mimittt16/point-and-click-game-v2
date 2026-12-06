// Every tuning number, colour and layout rect for Warung Senja, in one place.
// The scene is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

// The simulation's fixed step, in seconds: 60 updates a second whatever the
// display's rate. Shot mode steps the world with this same step.
export const STEP = 1 / 60;

// How long a toast-style hint stays on screen, in seconds.
export const HINT_SECONDS = 4;

// The inventory strip: two slots, always visible at the bottom of the scene.
export const INVENTORY = {
  y: 636,
  height: 84,
  slots: [
    { id: 'cup', label: 'Cangkir Kopi', x: 96, y: 642, size: 54 },
    { id: 'key', label: 'Kunci Kuningan', x: 196, y: 642, size: 54 },
  ],
};

// The dialogue box sits just above the inventory strip.
export const DIALOGUE = { x: 360, y: 636, width: 884, height: 84 };

// Clickable spots in the scene, in logical coordinates. `radius` is the
// generous hit area; the drawn hotspot marker sits at (x, y).
export const HOTSPOTS = {
  kettle: { x: 330, y: 420, radius: 64, label: 'Ketel' },
  sugar: { x: 520, y: 430, radius: 56, label: 'Tempat Gula' },
  radio: { x: 905, y: 300, radius: 58, label: 'Radio Tua' },
  cat: { x: 1085, y: 585, radius: 70, label: 'Kucing' },
  darma: { x: 1010, y: 440, radius: 90, label: 'Pak Darma' },
};

// Where the "Mulai" button sits on the title screen.
export const START_BUTTON = { x: 490, y: 520, width: 300, height: 64 };

// The warm dusk palette of the whole game.
export const PALETTE = {
  skyTop: '#2b1b4d',
  skyMid: '#7a3b6e',
  skyLow: '#e8724a',
  sun: '#ffd27a',
  sunCore: '#fff3c4',
  roofFar: '#241a33',
  roofNear: '#1c1428',
  awningA: '#c94f43',
  awningB: '#f2e3c9',
  woodDark: '#5a3a22',
  wood: '#7a4f2c',
  woodLight: '#a4713f',
  counterTop: '#8a5a33',
  wall: '#3d2b4f',
  lampGlow: '#ffd27a',
  text: '#fff6e8',
  muted: '#d9c3a5',
  panel: '#241a2e',
  panelEdge: '#6b4a2f',
  accent: '#ffb347',
  keyGold: '#e8b93c',
  cupCream: '#f7ead2',
  coffee: '#4a2c14',
  steam: 'rgba(255, 244, 220, 0.55)',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const TITLE_FONT = 'Georgia, "Times New Roman", serif';
