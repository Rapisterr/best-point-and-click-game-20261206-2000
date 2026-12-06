// main.js — one job: boot the game, run its loop, and stage screenshots.
// `?shot=cover|mid|cook|end` freezes a real game state at a fixed clock, so
// a screenshot is a frozen frame of the game itself, never a mock-up.
import { VIEW_H, VIEW_W } from './config.js';
import { darmaLine, potLine, setDialogue } from './dialogue.js';
import { attachInput, tickWalking } from './input.js';
import { render } from './render.js';
import { createGameState, hasAllIngredients } from './state.js';
import { tickCooking } from './puzzle.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const game = createGameState();

// Screenshot staging: each shot is a genuine state the player can reach.
function applyShot(game, shot) {
  game.frozen = true;
  game.time = 1.0;
  if (shot === 'mid') {
    game.flags.chili = true;
    game.flags.tamarind = true;
    game.flags.radioOn = true;
    game.flags.catAwake = true;
    game.flags.drawerOpen = true;
    game.inventory.push(
      { id: 'chili', name: 'Dried Chili', blurb: 'Sun-dried on a rooftop, sharp as a memory.' },
      { id: 'tamarind', name: 'Tamarind', blurb: 'Sour and dark. The cat was guarding it.' },
    );
    game.sari.x = 470;
    game.sari.targetX = 470;
    const line = darmaLine(game);
    setDialogue(game, line.speaker, line.text);
  } else if (shot === 'cook') {
    game.flags.chili = true;
    game.flags.tamarind = true;
    game.flags.sugar = true;
    game.flags.radioOn = true;
    game.flags.catAwake = true;
    game.flags.drawerOpen = true;
    game.flags.lanternLit = true;
    game.flags.cooking = true;
    game.act = 'cooking';
    game.cookT = 1.2;
    game.inventory.push(
      { id: 'chili', name: 'Dried Chili', blurb: 'Sun-dried on a rooftop, sharp as a memory.' },
      { id: 'tamarind', name: 'Tamarind', blurb: 'Sour and dark. The cat was guarding it.' },
      { id: 'sugar', name: 'Palm Sugar', blurb: 'A amber lump, sweet as the last light.' },
    );
    game.sari.x = 470;
    game.sari.targetX = 470;
    const line = potLine(game);
    setDialogue(game, line.speaker, line.text);
  } else if (shot === 'end') {
    game.flags.chili = true;
    game.flags.tamarind = true;
    game.flags.sugar = true;
    game.flags.radioOn = true;
    game.flags.catAwake = true;
    game.flags.drawerOpen = true;
    game.flags.lanternLit = true;
    game.flags.served = true;
    game.act = 'served';
    game.inventory.push(
      { id: 'chili', name: 'Dried Chili', blurb: 'Sun-dried on a rooftop, sharp as a memory.' },
      { id: 'tamarind', name: 'Tamarind', blurb: 'Sour and dark. The cat was guarding it.' },
      { id: 'sugar', name: 'Palm Sugar', blurb: 'A amber lump, sweet as the last light.' },
    );
    game.sari.x = 430;
    game.sari.targetX = 430;
    const line = darmaLine(game);
    setDialogue(game, line.speaker, line.text);
  }
  // 'cover' and anything else: the opening state, untouched.
}

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) applyShot(game, shot);

attachInput(canvas, game);

// A handle for play-testing and debugging: the live state, nothing more.
window.__game = game;

let last = performance.now();
let frames = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!game.frozen) {
    game.time += dt;
    tickWalking(game, dt);
    if (game.flags.cooking) tickCooking(game, dt);
    if (game.flags.served) game.serveT += dt;
    if (game.flags.served && hasAllIngredients(game) && game.serveT > 0.1 && !game.servedShown) {
      game.servedShown = true;
    }
  }
  render(ctx, game);
  frames += 1;
  if (frames === 2) {
    // The staged scene has painted: screenshots may be taken.
    window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}

canvas.width = VIEW_W;
canvas.height = VIEW_H;
requestAnimationFrame(frame);
