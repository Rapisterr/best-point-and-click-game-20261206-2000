// render.js — one job: compose one frame. Painted scene first, then the
// brass hotspot plaques, the dialogue box and the inventory strip, so every
// screenshot shows the whole game at a glance.
import {
  CAT,
  DARMA,
  HOTSPOTS,
  PALETTE,
  POT,
  SCENE_H,
  TITLE,
  SUBTITLE,
  VIEW_H,
  VIEW_W,
} from './config.js';
import {
  drawCart,
  drawCat,
  drawDarma,
  drawFireflies,
  drawGround,
  drawItemIcon,
  drawLantern,
  drawPot,
  drawRadio,
  drawSari,
  drawSeaAndTown,
  drawSky,
  drawStringLights,
} from './art.js';
import { collectCount } from './state.js';

export const DIALOGUE_BOX = { x: 8, y: 406, w: 700, h: 66 };
export const INVENTORY_BOX = { x: 716, y: 406, w: 556, h: 66 };

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

function drawTitleBar(ctx, game) {
  ctx.fillStyle = 'rgba(16, 10, 22, 0.72)';
  ctx.fillRect(0, 0, VIEW_W, 40);
  ctx.fillStyle = PALETTE.textCream;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${TITLE}  ·  ${SUBTITLE}`, 14, 26);
  // Progress: three dots, filled as ingredients are found.
  const found = collectCount(game);
  ctx.textAlign = 'right';
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = PALETTE.textDim;
  ctx.fillText(`${found} of 3 ingredients`, VIEW_W - 96, 26);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < found ? PALETTE.brass : 'rgba(217, 164, 65, 0.3)';
    ctx.beginPath();
    ctx.arc(VIEW_W - 76 + i * 18, 22, 6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHotspotPlaques(ctx, game, t) {
  ctx.textAlign = 'center';
  for (const spot of HOTSPOTS) {
    const done =
      (spot.id === 'drawer' && game.flags.chili) ||
      (spot.id === 'radio' && game.flags.tamarind) ||
      (spot.id === 'lantern' && game.flags.sugar);
    const hovered = game.hover === spot.id;
    const focused = HOTSPOTS[game.focusHotspot] && HOTSPOTS[game.focusHotspot].id === spot.id;
    // A breathing ring while the hotspot still holds something: tight to
    // the object, so the scene stays the star.
    if (!done) {
      const pulse = 0.22 + 0.13 * Math.sin(t * 2.4);
      ctx.strokeStyle = `rgba(255, 210, 122, ${pulse})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(spot.x, spot.y, spot.r * 0.92, spot.r * 0.74, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (hovered || focused) {
      ctx.strokeStyle = 'rgba(255, 240, 200, 0.95)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(spot.x, spot.y, spot.r * 0.92, spot.r * 0.74, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Brass plaque, always visible: a still image must read as usable.
    const label = spot.label;
    ctx.font = 'bold 12px Georgia, serif';
    const w = Math.max(86, ctx.measureText(label).width + 22);
    const px = spot.x - w / 2;
    const py = spot.y + spot.r + 6;
    ctx.fillStyle = done ? 'rgba(90, 70, 30, 0.92)' : 'rgba(60, 40, 14, 0.92)';
    ctx.beginPath();
    ctx.roundRect(px, py, w, 20, 5);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(px, py, w, 20, 5);
    ctx.stroke();
    ctx.fillStyle = done ? '#c9b18a' : '#ffe9b0';
    ctx.fillText(done ? `✓ ${label}` : label, spot.x, py + 14);
    // A small "click" hand hint just above a fresh hotspot.
    if (!done && !hovered) {
      ctx.fillStyle = 'rgba(246, 234, 210, 0.85)';
      ctx.font = '11px Georgia, serif';
      ctx.fillText('click', spot.x, spot.y - spot.r * 0.74 - 6);
    }
  }
  // The pot gets its own small label once it can cook.
  if (game.flags.chili && game.flags.tamarind && game.flags.sugar && !game.flags.served) {
    const label = game.flags.cooking ? 'Cooking…' : 'Cook the soto senja — click the pot';
    ctx.font = 'bold 12px Georgia, serif';
    const w = ctx.measureText(label).width + 22;
    ctx.fillStyle = 'rgba(60, 40, 14, 0.92)';
    ctx.beginPath();
    ctx.roundRect(POT.x - w / 2, POT.y + 30, w, 20, 5);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(POT.x - w / 2, POT.y + 30, w, 20, 5);
    ctx.stroke();
    ctx.fillStyle = '#ffe9b0';
    ctx.fillText(label, POT.x, POT.y + 44);
  }
}

function drawDialogueBox(ctx, game) {
  const box = DIALOGUE_BOX;
  ctx.fillStyle = PALETTE.dialogueBg;
  ctx.beginPath();
  ctx.roundRect(box.x, box.y, box.w, box.h, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.dialogueEdge;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(box.x, box.y, box.w, box.h, 8);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillStyle = game.dialogue.speaker === 'Pak Darma' ? '#c9a24a' : '#7fd1c0';
  ctx.fillText(`${game.dialogue.speaker}:`, box.x + 14, box.y + 20);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = PALETTE.textCream;
  const lines = wrapText(ctx, game.dialogue.text, box.w - 28).slice(0, 2);
  lines.forEach((line, i) => ctx.fillText(line, box.x + 14, box.y + 42 + i * 19));
}

export function inventorySlots(game) {
  const slots = [];
  const slotW = 84;
  const gap = 6;
  for (let i = 0; i < 6; i++) {
    slots.push({
      x: INVENTORY_BOX.x + 8 + i * (slotW + gap),
      y: INVENTORY_BOX.y + 6,
      w: slotW,
      h: 54,
      item: game.inventory[i] ?? null,
      index: i,
    });
  }
  return slots;
}

function drawInventory(ctx, game) {
  const box = INVENTORY_BOX;
  ctx.fillStyle = PALETTE.inventoryBg;
  ctx.beginPath();
  ctx.roundRect(box.x, box.y, box.w, box.h, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.slotEdge;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(box.x, box.y, box.w, box.h, 8);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillStyle = PALETTE.textDim;
  ctx.fillText('INVENTORY', box.x + 10, box.y + 14);
  for (const slot of inventorySlots(game)) {
    ctx.fillStyle = game.selectedItem === slot.item?.id ? 'rgba(217, 164, 65, 0.35)' : PALETTE.slotBg;
    ctx.beginPath();
    ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 6);
    ctx.fill();
    ctx.strokeStyle = game.selectedItem === slot.item?.id ? PALETTE.brass : 'rgba(107, 74, 42, 0.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 6);
    ctx.stroke();
    if (slot.item) {
      drawItemIcon(ctx, slot.item.id, slot.x + slot.w / 2, slot.y + 22, 40);
      ctx.textAlign = 'center';
      ctx.font = '10px Georgia, serif';
      ctx.fillStyle = PALETTE.textCream;
      ctx.fillText(slot.item.name, slot.x + slot.w / 2, slot.y + 48);
    } else {
      ctx.textAlign = 'center';
      ctx.font = '10px Georgia, serif';
      ctx.fillStyle = 'rgba(201, 177, 138, 0.5)';
      ctx.fillText('— empty —', slot.x + slot.w / 2, slot.y + 30);
    }
  }
}

function drawWinBanner(ctx, game) {
  if (!game.flags.served) return;
  const w = 460;
  const h = 52;
  const x = VIEW_W / 2 - w / 2;
  const y = 52;
  ctx.fillStyle = 'rgba(20, 12, 24, 0.88)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText('✦  The last order is served  ✦', VIEW_W / 2, y + 24);
  ctx.font = '12px Georgia, serif';
  ctx.fillStyle = PALETTE.textDim;
  ctx.fillText('Press R to play again', VIEW_W / 2, y + 42);
}

function drawHoverLabel(ctx, game) {
  if (!game.mouse || !game.hover) return;
  const spot = HOTSPOTS.find((entry) => entry.id === game.hover);
  if (!spot) return;
  ctx.textAlign = 'left';
  ctx.font = '12px Georgia, serif';
  const label = spot.hint;
  const w = ctx.measureText(label).width + 18;
  const x = Math.min(game.mouse.x + 14, VIEW_W - w - 8);
  const y = Math.min(game.mouse.y + 14, SCENE_H - 30);
  ctx.fillStyle = 'rgba(16, 10, 22, 0.92)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, 22, 5);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 22, 5);
  ctx.stroke();
  ctx.fillStyle = PALETTE.textCream;
  ctx.fillText(label, x + 9, y + 15);
}

export function render(ctx, game) {
  const t = game.time;
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawSky(ctx, t);
  drawSeaAndTown(ctx, t);
  drawGround(ctx);
  drawLantern(ctx, game, t);
  drawCat(ctx, game, t);
  drawSari(ctx, game, t);
  drawDarma(ctx, game, t);
  drawCart(ctx, game, t);
  drawRadio(ctx, game, t);
  drawPot(ctx, game, t);
  drawFireflies(ctx, t);
  drawStringLights(ctx, t);
  drawHotspotPlaques(ctx, game, t);
  drawTitleBar(ctx, game);
  drawWinBanner(ctx, game);
  drawDialogueBox(ctx, game);
  drawInventory(ctx, game);
  drawHoverLabel(ctx, game);
  // Keyboard hint, bottom-right corner of the scene.
  ctx.textAlign = 'right';
  ctx.font = '11px Georgia, serif';
  ctx.fillStyle = 'rgba(246, 234, 210, 0.65)';
  ctx.fillText('Click or press 1 · 2 · 3 — Tab cycles — R restarts', VIEW_W - 10, SCENE_H - 8);
}
