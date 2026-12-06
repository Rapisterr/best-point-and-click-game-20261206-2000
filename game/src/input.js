// input.js — one job: mouse and keyboard. Clicking a hotspot sends Sari
// walking to it first — walking and using answer at once — and the action
// fires when she arrives, never after a wait.
import { CAT, DARMA, HOTSPOTS, POT, SCENE_H } from './config.js';
import { catLine, darmaLine, itemLine, setDialogue } from './dialogue.js';
import { playSound } from './audio.js';
import { serveDish, useHotspot, usePot } from './puzzle.js';
import { createGameState } from './state.js';
import { inventorySlots } from './render.js';

const WALK_SPEED = 300; // px per second: quick, never a wait.

function dist2(ax, ay, bx, by) {
  return (ax - bx) * (ax - bx) + (ay - by) * (ay - by);
}

function hitHotspot(game, x, y) {
  for (const spot of HOTSPOTS) {
    const rx = spot.r + 6;
    const ry = spot.r * 0.82 + 6;
    const dx = (x - spot.x) / rx;
    const dy = (y - spot.y) / ry;
    if (dx * dx + dy * dy <= 1) return spot;
  }
  return null;
}

function hitSlot(game, x, y) {
  for (const slot of inventorySlots(game)) {
    if (x >= slot.x && x <= slot.x + slot.w && y >= slot.y && y <= slot.y + slot.h) return slot;
  }
  return null;
}

// Sari walks to `x`, then the queued action fires on arrival.
function walkTo(game, x, action) {
  game.sari.targetX = Math.max(150, Math.min(1150, x));
  game.sari.face = game.sari.targetX >= game.sari.x ? 1 : -1;
  game.sari.walking = true;
  game.pendingAction = action;
}

export function tickWalking(game, dt) {
  if (!game.sari.walking) return;
  const dx = game.sari.targetX - game.sari.x;
  const step = WALK_SPEED * dt;
  if (Math.abs(dx) <= step) {
    game.sari.x = game.sari.targetX;
    game.sari.walking = false;
    const action = game.pendingAction;
    game.pendingAction = null;
    if (action) fireAction(game, action);
    return;
  }
  game.sari.x += Math.sign(dx) * step;
}

function fireAction(game, action) {
  game.clicks += 1;
  let sound = 'click';
  if (action.type === 'hotspot') sound = useHotspot(game, action.id);
  else if (action.type === 'pot') sound = usePot(game);
  else if (action.type === 'darma') sound = serveDish(game);
  playSound(sound);
}

function handleClick(game, x, y) {
  if (game.flags.cooking) return; // The pot is busy: let it sing.
  // Inventory first: examining an item speaks its line.
  const slot = hitSlot(game, x, y);
  if (slot && slot.item) {
    game.selectedItem = slot.item.id;
    const line = itemLine(game, slot.item);
    setDialogue(game, line.speaker, line.text);
    playSound('click');
    return;
  }
  // The traveller: talk, or take the finished bowl.
  if (dist2(x, y, DARMA.x, DARMA.y - 60) < 52 * 52) {
    if (game.flags.served) {
      walkTo(game, DARMA.x - 220, { type: 'darma' });
    } else {
      const line = darmaLine(game);
      setDialogue(game, line.speaker, line.text);
      playSound('click');
    }
    return;
  }
  // The cat, curled on her basket.
  if (dist2(x, y, CAT.x, CAT.y) < 40 * 40) {
    const line = catLine(game);
    setDialogue(game, line.speaker, line.text);
    playSound('click');
    return;
  }
  // The pot: cook when all three ingredients are in.
  if (dist2(x, y, POT.x, POT.y) < POT.r * POT.r) {
    walkTo(game, POT.x + 40, { type: 'pot' });
    return;
  }
  // A hotspot: walk there, then use it.
  const spot = hitHotspot(game, x, y);
  if (spot) {
    game.focusHotspot = HOTSPOTS.findIndex((entry) => entry.id === spot.id);
    walkTo(game, spot.x + (spot.x < 640 ? 60 : -60), { type: 'hotspot', id: spot.id });
    return;
  }
  // Bare ground: Sari strolls over, nothing more.
  if (y < SCENE_H) {
    walkTo(game, x, null);
    playSound('click');
  }
}

function updateHover(game, x, y) {
  game.mouse = { x, y };
  const spot = hitHotspot(game, x, y);
  game.hover = spot ? spot.id : null;
}

export function attachInput(canvas, game) {
  const toGameCoords = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 480,
    };
  };
  canvas.addEventListener('pointermove', (event) => {
    const pos = toGameCoords(event);
    updateHover(game, pos.x, pos.y);
    const spot = hitHotspot(game, pos.x, pos.y);
    const slot = hitSlot(game, pos.x, pos.y);
    const nearPot = dist2(pos.x, pos.y, POT.x, POT.y) < POT.r * POT.r;
    const nearDarma = dist2(pos.x, pos.y, DARMA.x, DARMA.y - 60) < 52 * 52;
    const nearCat = dist2(pos.x, pos.y, CAT.x, CAT.y) < 40 * 40;
    canvas.style.cursor = spot || slot || nearPot || nearDarma || nearCat ? 'pointer' : 'default';
  });
  canvas.addEventListener('pointerleave', () => {
    game.mouse = null;
    game.hover = null;
  });
  canvas.addEventListener('click', (event) => {
    const pos = toGameCoords(event);
    handleClick(game, pos.x, pos.y);
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === '1' || event.key === '2' || event.key === '3') {
      const spot = HOTSPOTS[Number(event.key) - 1];
      game.focusHotspot = Number(event.key) - 1;
      walkTo(game, spot.x + (spot.x < 640 ? 60 : -60), { type: 'hotspot', id: spot.id });
    } else if (event.key === 'Tab') {
      event.preventDefault();
      game.focusHotspot = (game.focusHotspot + 1) % HOTSPOTS.length;
      game.hover = HOTSPOTS[game.focusHotspot].id;
    } else if (event.key === 'Enter' || event.key === ' ') {
      const spot = HOTSPOTS[game.focusHotspot];
      event.preventDefault();
      walkTo(game, spot.x + (spot.x < 640 ? 60 : -60), { type: 'hotspot', id: spot.id });
    } else if (event.key === 'p' || event.key === 'P') {
      walkTo(game, POT.x + 40, { type: 'pot' });
    } else if (event.key === 'd' || event.key === 'D') {
      const line = darmaLine(game);
      setDialogue(game, line.speaker, line.text);
      playSound('click');
    } else if (event.key === 'r' || event.key === 'R') {
      const fresh = createGameState();
      Object.assign(game, fresh);
      playSound('click');
    } else if (event.key === 'm' || event.key === 'M') {
      game.muted = !game.muted;
    }
  });
}
