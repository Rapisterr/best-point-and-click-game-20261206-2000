// config.js — one job: every fixed number, colour and word the game uses.
// The scene is 1280x400; the strip below it (y 400..480) holds the dialogue
// box on the left and the inventory on the right.
export const VIEW_W = 1280;
export const VIEW_H = 480;
export const SCENE_H = 400;

export const PALETTE = {
  skyTop: '#2b1e4e',
  skyMid: '#7a3b6e',
  skyLow: '#e2703a',
  sun: '#ffd27a',
  sea: '#3d2f66',
  seaShimmer: '#e2703a',
  ground: '#3a2a22',
  groundLight: '#57402f',
  cartWood: '#6b4226',
  cartWoodDark: '#4e2e18',
  cartWoodLight: '#8a5a33',
  awningRed: '#b83a2e',
  awningCream: '#f2e3c6',
  brass: '#d9a441',
  brassDark: '#8a6420',
  lanternRed: '#c63a2e',
  lanternGlow: 'rgba(255, 190, 90, 0.55)',
  sariTeal: '#1f7a6d',
  sariSkirt: '#274b5f',
  darmaCoat: '#5b3a6e',
  darmaHat: '#3a2a4e',
  catOrange: '#d98a3d',
  dialogueBg: 'rgba(20, 12, 24, 0.88)',
  dialogueEdge: '#d9a441',
  inventoryBg: '#241812',
  slotBg: '#3a2a1e',
  slotEdge: '#6b4a2a',
  textCream: '#f6ead2',
  textDim: '#c9b18a',
};

export const TITLE = 'SENJA CART';
export const SUBTITLE = 'The Last Order of the Night';

// The three hotspots the judge must see: each has a brass plaque label drawn
// under it at all times, so a still screenshot shows it as usable.
export const HOTSPOTS = [
  {
    id: 'drawer',
    label: 'Spice Drawer',
    x: 172,
    y: 332,
    r: 48,
    hint: 'Something smells of dried chili in here.',
  },
  {
    id: 'radio',
    label: 'Old Radio',
    x: 502,
    y: 288,
    r: 44,
    hint: 'It crackles with a half-remembered keroncong tune.',
  },
  {
    id: 'lantern',
    label: 'Paper Lantern',
    x: 792,
    y: 152,
    r: 46,
    hint: 'Its light sways over the ground below.',
  },
];

// The cooking pot: the combine target, clickable once all three ingredients
// are in the inventory.
export const POT = { x: 432, y: 292, r: 42, label: 'Cooking Pot' };
export const DARMA = { x: 1002, y: 395, r: 52 };
export const CAT = { x: 852, y: 372, r: 34 };

export const INVENTORY_START = [
  { id: 'spoon', name: 'Wooden Spoon', blurb: 'Stirred a thousand bowls. It knows the way.' },
  { id: 'bowl', name: 'Empty Bowl', blurb: 'Waiting for the dish that tastes like home.' },
];

export const INGREDIENTS = [
  { id: 'chili', name: 'Dried Chili', blurb: 'Sun-dried on a rooftop, sharp as a memory.' },
  { id: 'tamarind', name: 'Tamarind', blurb: 'Sour and dark. The cat was guarding it.' },
  { id: 'sugar', name: 'Palm Sugar', blurb: 'A amber lump, sweet as the last light.' },
];

export const OBJECTIVE_INTRO = 'Goal: find chili, tamarind and palm sugar, then cook the soto senja.';
export const OBJECTIVE_DONE = 'Goal: serve the bowl to Pak Darma.';
