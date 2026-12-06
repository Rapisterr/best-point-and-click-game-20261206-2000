// art.js — one job: paint the scene. Every brushstroke is canvas code:
// a dusk sky, the sea, the cart, the lantern, the cat, Sari and Pak Darma.
// All texture comes from a seeded scatter, so the picture is identical on
// every load; animation is a pure function of the clock `t`.
import { CAT, DARMA, PALETTE, POT, SCENE_H, VIEW_W } from './config.js';
import { scatter } from './rng.js';

const STARS = scatter(11, 46, 0, 6, VIEW_W, 150);
const GROUND_SPECK = scatter(22, 130, 0, 278, VIEW_W, SCENE_H - 4);
const SKY_SPECK = scatter(33, 26, 0, 120, VIEW_W, 240);

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawSky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 250);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, 252);
  // Low sun, half-sunk into the sea haze.
  const sunX = 640;
  const sunY = 236;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 150);
  glow.addColorStop(0, 'rgba(255, 210, 122, 0.9)');
  glow.addColorStop(0.4, 'rgba(255, 170, 90, 0.35)');
  glow.addColorStop(1, 'rgba(255, 170, 90, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 150, sunY - 150, 300, 300);
  ctx.fillStyle = PALETTE.sun;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
  ctx.fill();
  // Stars fading in as dusk deepens.
  ctx.fillStyle = '#fff6dd';
  for (const s of STARS) {
    ctx.globalAlpha = s.a * (0.5 + 0.5 * Math.sin(t * 0.7 + s.x));
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Slow clouds, soft ellipses in the dusk.
  ctx.fillStyle = 'rgba(43, 30, 78, 0.55)';
  const clouds = [
    [180, 78, 120, 16],
    [420, 52, 150, 14],
    [900, 92, 170, 18],
    [1120, 58, 120, 13],
  ];
  for (const [x, y, w, h] of clouds) {
    ctx.beginPath();
    ctx.ellipse(x + Math.sin(t * 0.05 + x) * 6, y, w, h, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const s of SKY_SPECK) {
    ctx.globalAlpha = s.a * 0.4;
    ctx.fillStyle = '#ffd27a';
    ctx.fillRect(s.x, s.y, s.r, s.r);
  }
  ctx.globalAlpha = 1;
}

export function drawSeaAndTown(ctx, t) {
  // The sea band, catching the sun's path.
  ctx.fillStyle = PALETTE.sea;
  ctx.fillRect(0, 240, VIEW_W, 34);
  ctx.strokeStyle = PALETTE.seaShimmer;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) {
    const y = 246 + i * 5;
    const w = 180 - i * 28;
    const x = 640 - w / 2 + Math.sin(t * 0.6 + i) * 8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Town silhouettes on the far shore, with lit windows.
  ctx.fillStyle = '#241a3e';
  const roofs = [
    [40, 218, 90, 26],
    [150, 206, 70, 38],
    [240, 222, 110, 22],
    [980, 214, 80, 30],
    [1080, 222, 120, 22],
    [1210, 210, 60, 34],
  ];
  for (const [x, y, w, h] of roofs) {
    ctx.fillRect(x, y, w, h);
    ctx.beginPath();
    ctx.moveTo(x - 4, y);
    ctx.lineTo(x + w / 2, y - 12);
    ctx.lineTo(x + w + 4, y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255, 210, 122, 0.85)';
  const windows = [
    [70, 228], [170, 216], [280, 230], [1000, 224], [1120, 230], [1225, 220],
  ];
  for (const [x, y] of windows) ctx.fillRect(x, y, 6, 8);
}

export function drawGround(ctx) {
  const g = ctx.createLinearGradient(0, 272, 0, SCENE_H);
  g.addColorStop(0, PALETTE.groundLight);
  g.addColorStop(1, PALETTE.ground);
  ctx.fillStyle = g;
  ctx.fillRect(0, 272, VIEW_W, SCENE_H - 272);
  // Cobble speckles and a worn path to the cart.
  for (const s of GROUND_SPECK) {
    ctx.globalAlpha = s.a;
    ctx.fillStyle = '#d9b98a';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(217, 185, 138, 0.10)';
  ctx.beginPath();
  ctx.ellipse(640, 396, 520, 16, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawStringLights(ctx, t) {
  // A sagging wire from the cart awning to the lantern pole, warm bulbs.
  ctx.strokeStyle = '#1c1210';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(120, 168);
  ctx.quadraticCurveTo(460, 218, 792, 118);
  ctx.stroke();
  for (let i = 0; i <= 10; i++) {
    const u = i / 10;
    const x = 120 + (792 - 120) * u;
    const y = 168 + (118 - 168) * u + Math.sin(u * Math.PI) * 34;
    const flicker = 0.75 + 0.25 * Math.sin(t * 2.2 + i * 1.7);
    const glow = ctx.createRadialGradient(x, y + 8, 1, x, y + 8, 16);
    glow.addColorStop(0, `rgba(255, 205, 110, ${0.75 * flicker})`);
    glow.addColorStop(1, 'rgba(255, 205, 110, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 16, y - 8, 32, 32);
    ctx.fillStyle = '#ffd27a';
    ctx.beginPath();
    ctx.arc(x, y + 8, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawLantern(ctx, game, t) {
  const sway = Math.sin(t * 0.8) * 5;
  const x = 792 + sway;
  // The pole and its arm.
  ctx.strokeStyle = '#2e1c12';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(792, SCENE_H);
  ctx.lineTo(792, 96);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(792, 100);
  ctx.lineTo(760, 118);
  ctx.stroke();
  // Hanging cord.
  ctx.strokeStyle = '#1c1210';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(760, 118);
  ctx.lineTo(x, 128);
  ctx.stroke();
  // Glow on the ground when lit.
  if (game.flags.lanternLit) {
    const glow = ctx.createRadialGradient(x, 392, 6, x, 392, 120);
    glow.addColorStop(0, 'rgba(255, 190, 90, 0.30)');
    glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 120, 272, 240, 128);
  }
  const glow = ctx.createRadialGradient(x, 152, 4, x, 152, 70);
  glow.addColorStop(0, PALETTE.lanternGlow);
  glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 70, 82, 140, 140);
  // Paper lantern: ribbed red body, gold caps.
  ctx.fillStyle = PALETTE.lanternRed;
  ctx.beginPath();
  ctx.ellipse(x, 152, 26, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90, 10, 10, 0.6)';
  ctx.lineWidth = 1.5;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(x, 152, 26 - Math.abs(i) * 4, 30, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(x - 10, 120, 20, 7);
  ctx.fillRect(x - 10, 177, 20, 7);
  // Tassel.
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, 184);
  ctx.lineTo(x + Math.sin(t * 1.3) * 3, 198);
  ctx.stroke();
}

export function drawCat(ctx, game, t) {
  const x = CAT.x;
  const y = CAT.y;
  // Woven basket.
  ctx.fillStyle = '#7a5230';
  ctx.beginPath();
  ctx.ellipse(x, y + 8, 44, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(40, 20, 8, 0.5)';
  ctx.lineWidth = 1.5;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 40, y + 4 + i * 3);
    ctx.lineTo(x + 40, y + 4 + i * 3);
    ctx.stroke();
  }
  if (!game.flags.catAwake) {
    // Curled asleep: a breathing orange loaf with ears and tail.
    const breathe = Math.sin(t * 1.4) * 1.5;
    ctx.fillStyle = PALETTE.catOrange;
    ctx.beginPath();
    ctx.ellipse(x, y - 2 + breathe, 34, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x - 22, y - 10, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 30, y - 18);
    ctx.lineTo(x - 33, y - 28);
    ctx.lineTo(x - 25, y - 20);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 16, y - 20);
    ctx.lineTo(x - 14, y - 30);
    ctx.lineTo(x - 9, y - 20);
    ctx.closePath();
    ctx.fill();
    // Tail curled around the loaf.
    ctx.strokeStyle = PALETTE.catOrange;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(x + 18, y + 2, 16, 0.4, 2.4);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(120, 60, 20, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 18, y + 2, 16, 0.9, 1.6);
    ctx.stroke();
  } else {
    // Awake and sitting, glaring at the radio.
    ctx.fillStyle = PALETTE.catOrange;
    ctx.beginPath();
    ctx.ellipse(x, y - 4, 20, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x - 2, y - 26, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 12, y - 34);
    ctx.lineTo(x - 14, y - 44);
    ctx.lineTo(x - 6, y - 36);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 6, y - 36);
    ctx.lineTo(x + 10, y - 45);
    ctx.lineTo(x + 12, y - 34);
    ctx.closePath();
    ctx.fill();
    // Green eyes, narrowed.
    ctx.fillStyle = '#2e5d23';
    ctx.beginPath();
    ctx.ellipse(x - 7, y - 27, 3, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + 3, y - 27, 3, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    // Tail upright, annoyed.
    ctx.strokeStyle = PALETTE.catOrange;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x + 18, y + 6);
    ctx.quadraticCurveTo(x + 34, y - 8, x + 30, y - 26);
    ctx.stroke();
  }
}

// Sari stands behind the cart: head and shoulders above the counter, apron
// and skirt hidden by the cart body. She walks by sliding her x.
export function drawSari(ctx, game, t) {
  const x = game.sari.x;
  const bob = game.sari.walking ? Math.abs(Math.sin(t * 10)) * 3 : Math.sin(t * 1.2) * 1;
  const headY = 244 - bob; // Sari stands tall behind the counter: head and
  // shoulders clear of the awning shadow, so she reads as a character.
  // Hair: dark bun.
  ctx.fillStyle = '#1c1210';
  ctx.beginPath();
  ctx.arc(x, headY - 6, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, headY - 14, 15, Math.PI, 0);
  ctx.fill();
  // Face.
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath();
  ctx.arc(x, headY, 14, 0, Math.PI * 2);
  ctx.fill();
  // Smile.
  ctx.strokeStyle = '#7a3b2e';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x + 2, headY + 4, 4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Eyes.
  ctx.fillStyle = '#1c1210';
  ctx.beginPath();
  ctx.arc(x - 5, headY - 2, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 6, headY - 2, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // Kebaya top and apron, arms resting on the counter.
  ctx.fillStyle = PALETTE.sariTeal;
  ctx.beginPath();
  ctx.moveTo(x - 24, 302);
  ctx.quadraticCurveTo(x - 26, 266, x - 14, 260);
  ctx.lineTo(x + 14, 260);
  ctx.quadraticCurveTo(x + 26, 266, x + 24, 302);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2e3c6';
  ctx.beginPath();
  ctx.moveTo(x - 12, 302);
  ctx.lineTo(x - 8, 272);
  ctx.lineTo(x + 8, 272);
  ctx.lineTo(x + 12, 302);
  ctx.closePath();
  ctx.fill();
  // Arms reaching to the counter.
  ctx.strokeStyle = PALETTE.sariTeal;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 14, 280);
  ctx.lineTo(x - 30, 298);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 14, 280);
  ctx.lineTo(x + 30, 298);
  ctx.stroke();
  // A wooden spoon in her right hand when the pot is ready.
  if (game.flags.chili || game.flags.tamarind || game.flags.sugar) {
    ctx.strokeStyle = '#8a5a33';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 30, 298);
    ctx.lineTo(x + 38, 282);
    ctx.stroke();
    ctx.fillStyle = '#8a5a33';
    ctx.beginPath();
    ctx.ellipse(x + 39, 280, 4, 6, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Pak Darma, the traveller: tall, wide-brimmed hat, shawl, walking stick.
export function drawDarma(ctx, game, t) {
  const x = DARMA.x;
  const sway = Math.sin(t * 0.9) * 1.5;
  const feetY = DARMA.y;
  // Walking stick.
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 34, feetY - 2);
  ctx.lineTo(x + 30, feetY - 96);
  ctx.stroke();
  // Long coat.
  ctx.fillStyle = PALETTE.darmaCoat;
  ctx.beginPath();
  ctx.moveTo(x - 24, feetY);
  ctx.quadraticCurveTo(x - 28, feetY - 90, x - 14, feetY - 104);
  ctx.lineTo(x + 14, feetY - 104);
  ctx.quadraticCurveTo(x + 28, feetY - 90, x + 24, feetY);
  ctx.closePath();
  ctx.fill();
  // Shawl over the shoulders.
  ctx.fillStyle = '#c9a24a';
  ctx.beginPath();
  ctx.moveTo(x - 16, feetY - 100);
  ctx.quadraticCurveTo(x, feetY - 112, x + 16, feetY - 100);
  ctx.lineTo(x + 10, feetY - 88);
  ctx.quadraticCurveTo(x, feetY - 96, x - 10, feetY - 88);
  ctx.closePath();
  ctx.fill();
  // Head, weathered and kind.
  ctx.fillStyle = '#d9a878';
  ctx.beginPath();
  ctx.arc(x, feetY - 122 + sway, 15, 0, Math.PI * 2);
  ctx.fill();
  // Moustache and smile.
  ctx.strokeStyle = '#e8e0d0';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x - 7, feetY - 118 + sway);
  ctx.quadraticCurveTo(x, feetY - 114 + sway, x + 7, feetY - 118 + sway);
  ctx.stroke();
  ctx.strokeStyle = '#7a3b2e';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x + 1, feetY - 112 + sway, 4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Wide-brimmed hat.
  ctx.fillStyle = PALETTE.darmaHat;
  ctx.beginPath();
  ctx.ellipse(x, feetY - 132 + sway, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, feetY - 136 + sway, 13, Math.PI, 0);
  ctx.fill();
  // Eyes, half-closed in a smile when served.
  ctx.fillStyle = '#1c1210';
  const eyeH = game.flags.served ? 0.8 : 1.8;
  ctx.beginPath();
  ctx.ellipse(x - 6, feetY - 124 + sway, 2, eyeH, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + 6, feetY - 124 + sway, 2, eyeH, 0, 0, Math.PI * 2);
  ctx.fill();
  // The served bowl, held out when the dish is done.
  if (game.flags.served) {
    ctx.fillStyle = '#f2e3c6';
    ctx.beginPath();
    ctx.ellipse(x - 34, feetY - 84, 16, 8, 0, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = '#e2703a';
    ctx.beginPath();
    ctx.ellipse(x - 34, feetY - 84, 12, 4, 0, Math.PI, 0);
    ctx.fill();
  }
}

export function drawCart(ctx, game, t) {
  // Awning: red and cream stripes, sagging slightly.
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.awningRed : PALETTE.awningCream;
    const x0 = 84 + i * 70;
    ctx.beginPath();
    ctx.moveTo(x0, 168);
    ctx.lineTo(x0 + 70, 168);
    ctx.lineTo(x0 + 62, 208);
    ctx.lineTo(x0 + 8, 208);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.fillRect(84, 202, 560, 6);
  // Posts.
  ctx.fillStyle = PALETTE.cartWoodDark;
  ctx.fillRect(96, 208, 10, 96);
  ctx.fillRect(624, 208, 10, 96);
  // Hanging utensils under the awning.
  ctx.strokeStyle = '#2e1c12';
  ctx.lineWidth = 2;
  const tools = [150, 210, 560, 600];
  for (const x of tools) {
    ctx.beginPath();
    ctx.moveTo(x, 208);
    ctx.lineTo(x, 232);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath();
  ctx.arc(150, 238, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(210, 238, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(560, 238, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(600, 238, 6, 0, Math.PI * 2);
  ctx.fill();
  // Counter top.
  ctx.fillStyle = PALETTE.cartWoodLight;
  roundRect(ctx, 84, 296, 560, 14, 4);
  ctx.fill();
  // Body: planks with grain.
  ctx.fillStyle = PALETTE.cartWood;
  ctx.fillRect(92, 310, 544, 56);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = 1.5;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(92, 310 + i * 14);
    ctx.lineTo(636, 310 + i * 14);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(228, 310);
  ctx.lineTo(228, 366);
  ctx.moveTo(364, 310);
  ctx.lineTo(364, 366);
  ctx.moveTo(500, 310);
  ctx.lineTo(500, 366);
  ctx.stroke();
  // Spice drawer on the front, with a brass knob. It slides open when used.
  const open = game.flags.drawerOpen ? 14 : 0;
  ctx.fillStyle = PALETTE.cartWoodDark;
  roundRect(ctx, 136 + open * 0, 322, 84, 34, 4);
  ctx.fill();
  ctx.fillStyle = '#3a2110';
  ctx.fillRect(140, 326, 76, 26);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(178, 339, 5, 0, Math.PI * 2);
  ctx.fill();
  if (game.flags.drawerOpen) {
    ctx.fillStyle = '#7a2e1e';
    ctx.beginPath();
    ctx.ellipse(160, 330, 8, 4, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(192, 330, 8, 4, -0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Jars on the counter.
  const jars = [
    [250, '#c9a24a'],
    [280, '#7a3b6e'],
    [560, '#1f7a6d'],
    [590, '#b83a2e'],
  ];
  for (const [x, color] of jars) {
    ctx.fillStyle = color;
    roundRect(ctx, x, 272, 20, 24, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.fillRect(x + 3, 275, 4, 18);
  }
  // Wheels.
  ctx.fillStyle = '#2e1c12';
  for (const x of [150, 580]) {
    ctx.beginPath();
    ctx.arc(x, 380, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, 380, 9, 0, Math.PI * 2);
    ctx.stroke();
  }
  // A small chalkboard menu on the cart's side.
  ctx.fillStyle = '#1c1c22';
  roundRect(ctx, 648, 316, 46, 40, 4);
  ctx.fill();
  ctx.fillStyle = '#f6ead2';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('SOTO', 671, 332);
  ctx.fillText('SENJA', 671, 346);
}

export function drawRadio(ctx, game, t) {
  const x = 502;
  const y = 288;
  // Wooden case, brass dial, speaker grille.
  ctx.fillStyle = '#4e2e18';
  roundRect(ctx, x - 26, y - 18, 52, 34, 5);
  ctx.fill();
  ctx.fillStyle = '#f2e3c6';
  ctx.beginPath();
  ctx.arc(x - 12, y - 2, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
  ctx.lineWidth = 1;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 4 + i * 3, y - 8);
    ctx.lineTo(x + 4 + i * 3, y + 6);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(x + 18, y - 10, 3, 0, Math.PI * 2);
  ctx.fill();
  // Antenna.
  ctx.strokeStyle = '#888';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 20, y - 18);
  ctx.lineTo(x + 34, y - 38);
  ctx.stroke();
  // Music notes drift up while it plays.
  if (game.flags.radioOn) {
    ctx.fillStyle = 'rgba(246, 234, 210, 0.9)';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    const n1 = Math.sin(t * 1.6) * 4;
    const n2 = Math.cos(t * 1.3) * 4;
    ctx.fillText('♪', x - 30, y - 30 + n1);
    ctx.fillText('♫', x + 34, y - 44 + n2);
  }
}

export function drawPot(ctx, game, t) {
  const x = POT.x;
  const y = POT.y;
  // Stove ring.
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.ellipse(x, y + 12, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Pot body.
  ctx.fillStyle = '#2b2b30';
  ctx.beginPath();
  ctx.moveTo(x - 26, y - 6);
  ctx.lineTo(x + 26, y - 6);
  ctx.lineTo(x + 20, y + 10);
  ctx.quadraticCurveTo(x, y + 16, x - 20, y + 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e2703a';
  ctx.beginPath();
  ctx.ellipse(x, y - 6, 26, 5, 0, 0, Math.PI);
  ctx.fill();
  // Handles.
  ctx.strokeStyle = '#1c1c22';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 26, y - 2);
  ctx.lineTo(x - 34, y - 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 26, y - 2);
  ctx.lineTo(x + 34, y - 2);
  ctx.stroke();
  // Steam curls: idle wisps, a rolling boil while cooking.
  const strength = game.flags.cooking ? 1 : 0.45;
  ctx.strokeStyle = `rgba(246, 234, 210, ${0.55 * strength})`;
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 3; i++) {
    const phase = t * 1.8 + i * 2.1;
    const sx = x - 12 + i * 12;
    ctx.beginPath();
    ctx.moveTo(sx, y - 10);
    ctx.bezierCurveTo(
      sx + Math.sin(phase) * 6, y - 22,
      sx - Math.sin(phase + 1) * 6, y - 34,
      sx + Math.sin(phase + 2) * 4, y - 46 - (game.flags.cooking ? 8 : 0),
    );
    ctx.stroke();
  }
  // A ready glow around the pot when all ingredients are in.
  if (!game.flags.cooking && !game.flags.served && game.flags.chili && game.flags.tamarind && game.flags.sugar) {
    const pulse = 0.25 + 0.15 * Math.sin(t * 3);
    ctx.strokeStyle = `rgba(217, 164, 65, ${pulse + 0.25})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, y, 40, 24, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

// Fireflies drifting over the ground: pure functions of t, so a frozen t
// freezes them too.
export function drawFireflies(ctx, t) {
  for (let i = 0; i < 12; i++) {
    const baseX = 60 + ((i * 97) % 1160);
    const baseY = 300 + ((i * 53) % 80);
    const x = baseX + Math.sin(t * 0.5 + i * 2.3) * 14;
    const y = baseY + Math.cos(t * 0.7 + i * 1.9) * 8;
    const a = 0.35 + 0.35 * Math.sin(t * 2 + i * 1.3);
    const glow = ctx.createRadialGradient(x, y, 0.5, x, y, 10);
    glow.addColorStop(0, `rgba(255, 230, 140, ${Math.max(0, a)})`);
    glow.addColorStop(1, 'rgba(255, 230, 140, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 10, y - 10, 20, 20);
  }
}

// One inventory icon, drawn at (cx, cy) inside a slot of size s.
export function drawItemIcon(ctx, id, cx, cy, s) {
  const u = s / 48;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(u, u);
  if (id === 'spoon') {
    ctx.strokeStyle = '#8a5a33';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 16);
    ctx.lineTo(8, -8);
    ctx.stroke();
    ctx.fillStyle = '#a8763e';
    ctx.beginPath();
    ctx.ellipse(10, -12, 6, 9, 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'bowl') {
    ctx.fillStyle = '#f2e3c6';
    ctx.beginPath();
    ctx.ellipse(0, 2, 16, 9, 0, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = '#e2703a';
    ctx.beginPath();
    ctx.ellipse(0, 2, 12, 5, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#b83a2e';
    ctx.fillRect(-16, 0, 32, 2);
  } else if (id === 'chili') {
    ctx.fillStyle = '#c63a2e';
    ctx.beginPath();
    ctx.moveTo(-14, 8);
    ctx.quadraticCurveTo(-2, 16, 12, 2);
    ctx.quadraticCurveTo(16, -6, 10, -8);
    ctx.quadraticCurveTo(2, 2, -14, 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#2e5d23';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(10, -8);
    ctx.quadraticCurveTo(14, -14, 18, -12);
    ctx.stroke();
  } else if (id === 'tamarind') {
    ctx.fillStyle = '#5a3a22';
    ctx.beginPath();
    ctx.moveTo(-14, -4);
    ctx.quadraticCurveTo(0, 14, 14, -2);
    ctx.quadraticCurveTo(10, -10, 0, -8);
    ctx.quadraticCurveTo(-10, -10, -14, -4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#7a5230';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, -2);
    ctx.quadraticCurveTo(0, 6, 8, -2);
    ctx.stroke();
  } else if (id === 'sugar') {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.moveTo(-10, 8);
    ctx.lineTo(-12, -4);
    ctx.lineTo(-2, -12);
    ctx.lineTo(10, -8);
    ctx.lineTo(12, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.beginPath();
    ctx.moveTo(-8, 4);
    ctx.lineTo(-9, -2);
    ctx.lineTo(-2, -8);
    ctx.lineTo(2, -6);
    ctx.lineTo(-2, 4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
