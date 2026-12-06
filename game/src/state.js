// state.js — one job: the game's mutable state and how it starts.
// Nothing here touches the network or the clock: shot staging sets the same
// fields, so a screenshot is a frozen frame of real play.
import { INVENTORY_START } from './config.js';

export function createGameState() {
  return {
    // Animation clock, seconds. Frozen in shot mode, driven by the loop in play.
    time: 0,
    frozen: false,
    // Act flow: intro -> collecting -> ready -> cooking -> served.
    act: 'intro',
    flags: {
      chili: false,
      tamarind: false,
      sugar: false,
      radioOn: false,
      catAwake: false,
      drawerOpen: false,
      lanternLit: false,
      cooking: false,
      served: false,
    },
    inventory: INVENTORY_START.map((item) => ({ ...item })),
    selectedItem: null,
    dialogue: {
      speaker: 'Sari',
      text: 'A traveller stops as the lamps come on. “One bowl of soto senja — the dish that tastes like home.”',
    },
    objective: 'Goal: find chili, tamarind and palm sugar, then cook the soto senja.',
    // Sari walks to a hotspot before its action fires: walking answers at once.
    sari: { x: 330, targetX: 330, walking: false, face: 1 },
    hover: null,
    focusHotspot: 0,
    cookT: 0,
    serveT: 0,
    clicks: 0,
    particles: [],
    muted: false,
    examined: new Set(),
  };
}

export function hasAllIngredients(game) {
  return game.flags.chili && game.flags.tamarind && game.flags.sugar;
}

export function addToInventory(game, item) {
  if (!game.inventory.some((entry) => entry.id === item.id)) {
    game.inventory.push({ ...item });
  }
}

export function collectCount(game) {
  return (game.flags.chili ? 1 : 0) + (game.flags.tamarind ? 1 : 0) + (game.flags.sugar ? 1 : 0);
}
