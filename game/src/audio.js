// audio.js — one job: small synthesized sounds, made with the Web Audio
// oscillator alone. No sound files, no network: every note is computed here.
let ctx = null;
let muted = false;

function audioCtx() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function note(freq, at, dur, type, vol) {
  const ac = audioCtx();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, ac.currentTime + at);
  gain.gain.linearRampToValueAtTime(vol, ac.currentTime + at + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.05);
}

// One named sound per game event. Safe to call before any gesture: the
// context simply stays suspended until the player clicks.
export function playSound(name) {
  if (muted) return;
  const ac = audioCtx();
  if (!ac) return;
  if (ac.state === 'suspended') void ac.resume();
  if (name === 'click') {
    note(660, 0, 0.08, 'triangle', 0.12);
  } else if (name === 'collect') {
    note(523, 0, 0.12, 'triangle', 0.14);
    note(784, 0.09, 0.16, 'triangle', 0.14);
    note(1046, 0.18, 0.2, 'sine', 0.1);
  } else if (name === 'tune') {
    // A few bars of a keroncong-flavoured phrase.
    const phrase = [392, 494, 587, 494, 440, 587, 659, 587];
    phrase.forEach((freq, i) => note(freq, i * 0.16, 0.18, 'sine', 0.09));
  } else if (name === 'cook') {
    note(220, 0, 0.5, 'sine', 0.08);
    note(330, 0.15, 0.5, 'sine', 0.08);
    note(440, 0.3, 0.6, 'sine', 0.08);
  } else if (name === 'win') {
    const chord = [523, 659, 784, 1046];
    chord.forEach((freq) => note(freq, 0, 0.9, 'triangle', 0.1));
    note(1318, 0.25, 0.7, 'sine', 0.08);
  }
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}
