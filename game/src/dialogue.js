// dialogue.js — one job: every word spoken in the game.
// Pak Darma remembers what Sari has found: each line is chosen from the
// flags, so the same hotspot answers differently the second time.
import { OBJECTIVE_DONE, OBJECTIVE_INTRO } from './config.js';

export function setDialogue(game, speaker, text) {
  game.dialogue = { speaker, text };
}

export function introLine(game) {
  setDialogue(
    game,
    'Sari',
    'A traveller stops as the lamps come on. “One bowl of soto senja — the dish that tastes like home.”',
  );
}

// What each hotspot says when clicked, first visit and later visits.
export function hotspotLine(game, id) {
  const seen = game.examined.has(id);
  if (id === 'drawer') {
    if (!game.flags.chili) {
      return {
        speaker: 'Sari',
        text: 'The drawer sticks — then gives. Dried chili, sun-dried on a rooftop. One ingredient found.',
      };
    }
    return seen
      ? { speaker: 'Sari', text: 'Empty now, but it still smells of chili and rain.' }
      : { speaker: 'Sari', text: 'The drawer is empty. The chili is already in my basket.' };
  }
  if (id === 'radio') {
    if (!game.flags.radioOn) {
      return {
        speaker: 'Radio',
        text: '♫ …keroncong drifts out, thin and gold — and the cat leaps off the basket with a yowl!',
      };
    }
    if (!game.flags.tamarind) {
      return { speaker: 'Sari', text: 'The tune plays on. Something dark and sour waits in the basket.' };
    }
    return seen
      ? { speaker: 'Sari', text: 'The radio hums its tune. The cat pretends it never slept here.' }
      : { speaker: 'Sari', text: 'The old radio keeps its tune. The tamarind is already in my basket.' };
  }
  // lantern
  if (!game.flags.sugar) {
    return {
      speaker: 'Sari',
      text: 'I swing the lantern low — and there it is, glinting under the cart step: a lump of palm sugar.',
    };
  }
  return seen
    ? { speaker: 'Sari', text: 'The lantern sways. Its light finds nothing new tonight.' }
    : { speaker: 'Sari', text: 'The lantern light is warm and empty now. The sugar is in my basket.' };
}

// Pak Darma reacts to what Sari carries: the NPC remembers.
export function darmaLine(game) {
  if (game.flags.served) {
    return {
      speaker: 'Pak Darma',
      text: 'Just like home. The broth, the sourness, the sweet — my mother is at this table again. Thank you, Sari.',
    };
  }
  if (game.flags.cooking) {
    return { speaker: 'Pak Darma', text: 'That smell… I know that smell. Hurry, child — my heart is already at the table.' };
  }
  const found = (game.flags.chili ? 1 : 0) + (game.flags.tamarind ? 1 : 0) + (game.flags.sugar ? 1 : 0);
  if (found === 3) {
    return { speaker: 'Pak Darma', text: 'Chili, tamarind, palm sugar — you have them all! Into the pot, child. My mother is waiting.' };
  }
  if (game.flags.chili) {
    return { speaker: 'Pak Darma', text: 'Ah — chili. My mother dried them on the roof, too, and the whole street sneezed at noon.' };
  }
  if (game.flags.tamarind) {
    return { speaker: 'Pak Darma', text: 'Tamarind… the sour note. Without it the broth is only warm water pretending.' };
  }
  if (game.flags.sugar) {
    return { speaker: 'Pak Darma', text: 'Palm sugar — the sweet that steadies the sour. You cook like someone who listens.' };
  }
  return {
    speaker: 'Pak Darma',
    text: 'My mother’s soto senja: chili for courage, tamarind for truth, palm sugar for kindness. Find them, child.',
  };
}

export function potLine(game) {
  if (game.flags.served) {
    return { speaker: 'Sari', text: 'The pot is empty and the bowl is gone — served, with all my heart.' };
  }
  if (game.flags.cooking) {
    return { speaker: 'Sari', text: 'It bubbles and sings. Just a breath more…' };
  }
  const missing = [];
  if (!game.flags.chili) missing.push('chili');
  if (!game.flags.tamarind) missing.push('tamarind');
  if (!game.flags.sugar) missing.push('palm sugar');
  if (missing.length > 0) {
    return {
      speaker: 'Sari',
      text: `The pot waits. It still needs ${missing.join(' and ')} before the soto senja can be born.`,
    };
  }
  return { speaker: 'Sari', text: 'Chili, tamarind, palm sugar — into the pot, all at once!' };
}

export function catLine(game) {
  if (game.flags.catAwake) {
    return { speaker: 'Sari', text: 'Momo the cat glares at me from the ground. “It was my basket,” her eyes say.' };
  }
  return { speaker: 'Sari', text: 'Momo sleeps curled on the basket, guarding whatever is underneath.' };
}

export function itemLine(game, item) {
  return { speaker: 'Sari', text: `${item.name} — ${item.blurb}` };
}

export function refreshObjective(game) {
  game.objective = game.flags.served || game.flags.cooking ? OBJECTIVE_DONE : OBJECTIVE_INTRO;
}
