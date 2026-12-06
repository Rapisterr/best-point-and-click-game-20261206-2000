// puzzle.js — one job: the puzzle rules. Three ingredients, found through
// the story, never by combining everything with everything; the pot cooks
// only when all three are in the inventory.
import { INGREDIENTS } from './config.js';
import { darmaLine, hotspotLine, potLine, setDialogue } from './dialogue.js';
import { addToInventory, collectCount, hasAllIngredients } from './state.js';

function ingredient(id) {
  return INGREDIENTS.find((entry) => entry.id === id);
}

// A hotspot's action, fired after Sari walks to it. Returns a sound name.
export function useHotspot(game, id) {
  game.examined.add(id);
  if (id === 'drawer') {
    if (!game.flags.chili) {
      // The first-visit line is spoken before the flag flips: hotspotLine
      // reads the flags, so it must be called first.
      const line = hotspotLine(game, id);
      game.flags.chili = true;
      game.flags.drawerOpen = true;
      addToInventory(game, ingredient('chili'));
      setDialogue(game, line.speaker, line.text);
      return 'collect';
    }
    const line = hotspotLine(game, id);
    setDialogue(game, line.speaker, line.text);
    return 'click';
  }
  if (id === 'radio') {
    if (!game.flags.radioOn) {
      const line = hotspotLine(game, id);
      game.flags.radioOn = true;
      game.flags.catAwake = true;
      setDialogue(game, line.speaker, line.text);
      return 'tune';
    }
    if (!game.flags.tamarind) {
      game.flags.tamarind = true;
      addToInventory(game, ingredient('tamarind'));
      setDialogue(game, 'Sari', 'There — in the basket, under where the cat slept. Dark, sour tamarind. Two down.');
      return 'collect';
    }
    const line = hotspotLine(game, id);
    setDialogue(game, line.speaker, line.text);
    return 'click';
  }
  // lantern
  if (!game.flags.sugar) {
    const line = hotspotLine(game, id);
    game.flags.sugar = true;
    game.flags.lanternLit = true;
    addToInventory(game, ingredient('sugar'));
    setDialogue(game, line.speaker, line.text);
    return 'collect';
  }
  const line = hotspotLine(game, id);
  setDialogue(game, line.speaker, line.text);
  return 'click';
}

// The cooking pot: cooks only with all three ingredients.
export function usePot(game) {
  if (game.flags.served) {
    const line = potLine(game);
    setDialogue(game, line.speaker, line.text);
    return 'click';
  }
  if (game.flags.cooking) {
    const line = potLine(game);
    setDialogue(game, line.speaker, line.text);
    return 'click';
  }
  if (!hasAllIngredients(game)) {
    const line = potLine(game);
    setDialogue(game, line.speaker, line.text);
    return 'click';
  }
  game.flags.cooking = true;
  game.act = 'cooking';
  game.cookT = 0;
  const line = potLine(game);
  setDialogue(game, line.speaker, line.text);
  return 'cook';
}

// Called every frame while cooking: bubbles rise, then the dish is done.
export function tickCooking(game, dt) {
  if (!game.flags.cooking || game.flags.served) return;
  game.cookT += dt;
  if (game.cookT >= 2.4) {
    game.flags.cooking = false;
    game.flags.served = true;
    game.act = 'served';
    game.serveT = 0;
    setDialogue(game, 'Sari', 'The soto senja is ready — steam, gold and memory. One bowl, for the traveller.');
  }
}

// Serve the finished bowl to Pak Darma: the ending.
export function serveDish(game) {
  if (!game.flags.served) return 'click';
  game.act = 'served';
  const line = darmaLine(game);
  setDialogue(game, line.speaker, line.text);
  return 'win';
}

export function progressText(game) {
  return `${collectCount(game)} of 3 ingredients found`;
}
