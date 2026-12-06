// rng.js — one job: a tiny seeded random generator, so the painted texture
// (grain, speckles, stars) is identical on every load and every screenshot.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A fixed scatter of points inside a rectangle, from one seed: used for
// cobble speckles, stars and wood grain so the scene never shimmers.
export function scatter(seed, count, x0, y0, x1, y1) {
  const rand = mulberry32(seed);
  const pts = [];
  for (let i = 0; i < count; i++) {
    pts.push({ x: x0 + rand() * (x1 - x0), y: y0 + rand() * (y1 - y0), r: 0.6 + rand() * 1.8, a: 0.12 + rand() * 0.3 });
  }
  return pts;
}
